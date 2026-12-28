/**
 * E2E 测试：插件市场（plugin-market）与插件热重载（HMR）对齐（feature=plugin-market-hmr）
 *
 * 被测改动（Rust 提交 6e6cac9）：
 *   - POST /__dsh-plugin-market：state / search / detail / set-indexes / refresh；索引落盘 profiles/web/plugin-market.json。
 *   - plugin_hmr：profile 变更 reconcile、revision 递增、客户端插件图失效；不重启进程刷新页面即反映安装/移除。
 *   - CLI：dsh plugin version-exemptions / allow-version / revoke-version。
 *
 * 环境说明：真实 dsh web 由外部启动器 launch-dsh.cjs 的 runPluginMarketHmrProfile 分支拉起
 * （全新临时 DSH_HOME、动态回环端口、本地回环静态市场索引、本地纯 Web 插件 fixture）；
 * 控制面 new-instance / restart / run-cli / current 经 cy.task('controlDsh') 调用。
 * 无固定 cy.wait(ms)：等待一律走元素可见、拦截/响应与状态断言。
 */

let server

// 读取控制面状态（baseUrl / home / marketIndexUrl / marketFixtureDir / dshVersion）
function readServer() {
  return cy.task('readState').then((info) => {
    expect(info, '外部启动的 dsh 实例状态').not.to.be.null
    expect(info.baseUrl, '实例 baseUrl').to.match(/^http:\/\/127\.0\.0\.1:\d+$/)
    server = info
    return info
  })
}

// 调用公开市场 RPC（同源，绝对地址避免 visit 前无 origin）；不强制按状态码抛错，由用例断言业务结果
function marketRequest(body) {
  const url = server ? `${server.baseUrl}/__dsh-plugin-market` : '/__dsh-plugin-market'
  return cy.request({
    method: 'POST',
    url,
    body,
    failOnStatusCode: false,
  }).then((response) => response)
}

// 打开设置面板 → 「插件」分节 → 「插件市场」标签
function openMarketTab() {
  // When(触发动作)：访问首页并关闭首次引导
  cy.visit(server.baseUrl)
  cy.dismissOnboarding()

  // When(触发动作)：点击侧边栏 Settings 触发按钮，等待设置模态面板出现
  cy.get('button[aria-label="Settings"], button[aria-label="设置"]').first().click()
  cy.get('[data-shortcut-modal="settings"][role="dialog"]', { timeout: 15000 }).should('be.visible')

  // When(触发动作)：左侧导航点击「插件」分节
  cy.get('[data-shortcut-modal="settings"] nav')
    .contains('button', /^(插件|Plugins)$/)
    .first()
    .click()

  // Then(预期结果)：「插件市场」标签可见并切换到市场面板
  cy.contains('[data-shortcut-modal="settings"] button', /^插件市场$/).should('be.visible').click()
  cy.contains('h3', /^插件市场$/).should('be.visible')
}

// 控制面执行一条 dsh plugin 子命令并返回结果
function runCli(args) {
  return cy.task('controlDsh', { action: 'run-cli', args }).then((result) => result)
}

// 调用公开的插件清单 RPC，读取 Host 当前挂载的全局插件条目
function pluginInventoryRequest() {
  return cy.request({
    method: 'POST',
    url: `${server.baseUrl}/api/pluginInventory.list`,
    body: {
      type: 'client-request',
      rpcId: `inventory-${Date.now()}`,
      method: 'pluginInventory.list',
      payload: null,
    },
    failOnStatusCode: false,
  })
}

// 轮询插件清单直到 Host 侧（不重启进程）反映出插件变更（时间上限 30s，非固定等待）
function waitInventory(predicate, deadline = Date.now() + 30000) {
  return pluginInventoryRequest().then((res) => {
    expect(res.status, 'pluginInventory.list 状态码').to.eq(200)
    const value = res.body && res.body.result && res.body.result.value
    const entries = (value && value.entries) || []
    if (predicate(entries)) return entries
    if (Date.now() >= deadline) {
      throw new Error(`等待 Host 插件清单反映变更超时，当前条目: ${entries.map((entry) => entry.entryId).join(', ')}`)
    }
    return waitInventory(predicate, deadline)
  })
}

// 点击侧边栏「插件」进入插件中心
function openPluginCenter() {
  cy.contains('button', /^\s*插件\s*$/).first().click()
  cy.contains('h1', /^\s*插件中心\s*$/).should('be.visible')
}

// 「全局插件」分组默认折叠（存在 Agent 预设时）：若未展开则点击分组标题展开
function expandGlobalPlugins() {
  cy.get('section[data-plugin-scope="global"]').should('be.visible')
  cy.get('section[data-plugin-scope="global"] button[aria-expanded]').first().then(($toggle) => {
    if ($toggle.attr('aria-expanded') !== 'true') cy.wrap($toggle).click()
  })
  cy.get('section[data-plugin-scope="global"] button[aria-expanded]').first().should('have.attr', 'aria-expanded', 'true')
}

// 读取「全局插件」分组的插件数量
function readGlobalPluginCount() {
  return cy
    .get('section[data-plugin-scope="global"] [data-plugin-count]')
    .invoke('attr', 'data-plugin-count')
    .then((value) => Number(value))
}

// S4：CLI 版本豁免（纯子进程 + compatibility.json 落盘，界面无可见变化，按规范只断言不截图）
function assertCliVersionExemptions(info) {
  const pkgVersion = 'fixture-market-demo@1.0.0'
  // Given(前提条件)：初始无豁免记录（CLI 输出豁免映射 JSON 对象，空为 `{}`）
  runCli(['version-exemptions']).then((cli) => {
    expect(cli.status, 'version-exemptions 退出码').to.eq(0)
    const initial = JSON.parse(cli.stdout.trim() || '{}')
    expect(Object.keys(initial), '初始豁免应为空').to.have.length(0)
  })
  // When(触发动作)：allow-version 精确包名@版本 + 运行版本 + --accept-risk
  runCli(['allow-version', pkgVersion, '--dsh-version', info.dshVersion, '--accept-risk']).then((cli) => {
    expect(cli.status, 'allow-version 退出码').to.eq(0)
    expect(cli.stdout, 'allow-version 输出').to.include('allowed')
  })
  // Then(预期结果)：compatibility.json 落盘记录该精确豁免
  cy.task('readHomeFile', { home: info.home, rel: 'profiles/web/compatibility.json' }).then((text) => {
    expect(text, 'compatibility.json 应落盘').not.to.be.null
    const doc = JSON.parse(text)
    expect(doc.exemptions || doc, '豁免映射应包含该包@版本').to.have.property(pkgVersion)
  })
  // When：再次列出豁免
  runCli(['version-exemptions']).then((cli) => {
    expect(cli.status, 'version-exemptions 退出码').to.eq(0)
    const list = JSON.parse(cli.stdout.trim() || '{}')
    expect(list, '豁免列表应包含该包@版本').to.have.property(pkgVersion)
  })
  // When(触发动作)：revoke-version 撤销
  runCli(['revoke-version', pkgVersion, '--dsh-version', info.dshVersion]).then((cli) => {
    expect(cli.status, 'revoke-version 退出码').to.eq(0)
    expect(cli.stdout, 'revoke-version 输出').to.include('revoked')
  })
  runCli(['version-exemptions']).then((cli) => {
    expect(cli.status, '撤销后 version-exemptions 退出码').to.eq(0)
    const after = JSON.parse(cli.stdout.trim() || '{}')
    expect(Object.keys(after), '撤销后豁免应为空').to.have.length(0)
  })
}

describe('dsh-rs 插件市场与热重载（plugin-market-hmr）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已拉起真实 dsh web（临时 DSH_HOME、动态端口、离线 fixture）
    readServer()
  })

  after(() => {
    // 清理：killDsh 为占位任务（外部启动器在 Cypress 退出后结束 dsh 并删除临时目录）
    cy.task('killDsh')
  })

  it('S1 市场索引配置、关键词搜索与空/非法索引负向', () => {
    // Given(前提条件)：全新 profile，市场尚未配置索引
    openMarketTab()

    // Then(预期结果)：初始空态文案可见
    cy.contains('尚未配置插件市场索引。点击“索引设置”添加索引地址。').should('be.visible')
    cy.shot('01a-市场空态-前')

    // When(触发动作)：打开索引配置面板
    cy.contains('button', /^索引设置$/).should('be.visible').click()
    cy.contains('label', /索引地址/).find('textarea').should('be.visible')

    // When(触发动作)：填入回环 fixture 索引地址并保存
    readServer().then((info) => {
      cy.contains('label', /索引地址/).find('textarea').clear().type(info.marketIndexUrl, { parseSpecialCharSequences: false })
      cy.contains('button', /^保存索引$/).should('be.visible').and('not.be.disabled').click()
    })

    // Then(预期结果)：市场条目列表出现两个离线条目；HTTP 状态源 ok、搜索 total=2
    marketRequest({ action: 'state' }).then((res) => {
      expect(res.status, 'state 请求状态码').to.eq(200)
      const sources = res.body.sources || []
      expect(sources, '应有一个索引源').to.have.length(1)
      expect(sources[0].ok, '回环索引应读取成功').to.eq(true)
    })
    marketRequest({ action: 'search', query: '', limit: 100 }).then((res) => {
      expect(res.status, 'search 请求状态码').to.eq(200)
      expect(res.body.total, '索引条目总数').to.eq(2)
      const names = (res.body.entries || []).map((entry) => entry.name)
      expect(names).to.include('fixture-market-demo')
      expect(names).to.include('fixture-market-two')
    })
    cy.contains('fixture-market-demo').should('be.visible')
    cy.contains('fixture-market-two').should('be.visible')
    cy.shot('01b-索引加载出列表-后')

    // When(触发动作)：输入宽关键词 fixture-market 并点击搜索（命中两个条目）
    cy.get('input[placeholder="搜索插件名称、描述或关键词"]').as('searchBox').should('be.visible')
    cy.get('@searchBox').clear().type('fixture-market')
    cy.contains('button', /^搜索$/).click()

    // Then：搜索框已带关键词，列表仍命中两个条目
    marketRequest({ action: 'search', query: 'fixture-market', limit: 100 }).then((res) => {
      expect(res.body.total, '宽关键词命中数').to.eq(2)
    })
    cy.get('@searchBox').should('have.value', 'fixture-market')
    cy.contains('fixture-market-demo').should('be.visible')
    cy.contains('fixture-market-two').should('be.visible')
    cy.shot('02a-宽关键词命中两条-前')

    // When(触发动作)：收窄关键词为 fixture-market-two 并点击搜索
    cy.get('@searchBox').clear().type('fixture-market-two')
    cy.contains('button', /^搜索$/).click()

    // Then(预期结果)：列表仅收窄到匹配条目
    marketRequest({ action: 'search', query: 'fixture-market-two', limit: 100 }).then((res) => {
      expect(res.body.total, '关键词命中数').to.eq(1)
      expect(res.body.entries[0].name).to.eq('fixture-market-two')
    })
    cy.contains('fixture-market-two').should('be.visible')
    cy.contains('fixture-market-demo').should('not.exist')
    cy.shot('02b-搜索结果-后')

    // 负向 1：清空索引并保存 → 回到空态
    cy.contains('button', /^索引设置$/).click()
    cy.contains('label', /索引地址/).find('textarea').clear()
    cy.contains('button', /^保存索引$/).click()
    cy.contains('尚未配置插件市场索引。点击“索引设置”添加索引地址。', { timeout: 15000 }).should('be.visible')
    cy.shot('03a-负向空索引-前')

    // 负向 2：填入非法 ftp 协议地址保存 → 后端拒绝并出现错误告警，合法索引不被写入
    cy.contains('button', /^索引设置$/).click()
    cy.contains('label', /索引地址/).find('textarea').clear().type('ftp://example.com/index.json')
    cy.contains('button', /^保存索引$/).click()
    marketRequest({ action: 'set-indexes', indexes: ['ftp://example.com/index.json'], refresh: false }).then((res) => {
      expect(res.status, '非法协议索引应被拒绝').to.eq(400)
      expect(res.body.error, '错误信息应说明索引地址非法').to.include('索引地址')
    })
    cy.get('[role="alert"]', { timeout: 15000 }).should('be.visible')
    cy.shot('03b-负向非法协议-后')
  })

  it('S2 条目详情：详情面板展示标题与版本', () => {
    // Given(前提条件)：先写入合法回环索引（上一用例负向步骤清空了索引），再打开市场面板加载条目
    readServer().then((info) => {
      marketRequest({ action: 'set-indexes', indexes: [info.marketIndexUrl], refresh: true }).then((res) => {
        expect(res.status, 'set-indexes 状态码').to.eq(200)
      })
      openMarketTab()
      marketRequest({ action: 'search', query: '', limit: 100 }).then((res) => {
        expect(res.body.total, '索引条目总数').to.eq(2)
      })
      cy.contains('fixture-market-demo', { timeout: 15000 }).should('be.visible')
    })
    cy.shot('05a-详情前-前')

    // When(触发动作)：点击第一条目的「详情」
    cy.contains('li', 'fixture-market-demo').contains('button', /^详情$/).click()

    // Then(预期结果)：详情面板出现条目标题与版本行；README 区块可见（离线可能为拉取错误说明）
    cy.contains('h4', /Fixture Market Demo|测试市场示例插件/).should('be.visible')
    cy.contains('版本 1.0.0').should('be.visible')
    cy.contains('button', /^关闭$/).should('be.visible')
    cy.shot('05b-详情面板-后')

    // When：关闭详情面板
    cy.contains('button', /^关闭$/).click()
    cy.contains('h4', /Fixture Market Demo/).should('not.exist')
  })

  it('S3 HMR：安装/移除本地纯 Web 插件不重启进程即反映，并断言 S4 CLI 版本豁免', () => {
    let preRevision
    let beforeCount

    // Given(前提条件)：记录安装前 revision；插件中心「全局插件」清单不含 demo-plugin
    readServer().then((info) => {
      cy.visit(info.baseUrl)
      cy.dismissOnboarding()
      marketRequest({ action: 'state' }).then((res) => {
        preRevision = res.body.revision
      })
      openPluginCenter()
      expandGlobalPlugins()
      readGlobalPluginCount().then((count) => {
        beforeCount = count
        expect(beforeCount, '安装前全局插件数量').to.be.greaterThan(0)
      })
      cy.get('section[data-plugin-scope="global"]').contains('demo-plugin').should('not.exist')
      cy.get('section[data-plugin-scope="global"]').scrollIntoView()
      cy.shot('06a-安装前清单-前')

      // When(触发动作)：控制面 CLI 安装本地纯 Web 插件（不重启进程）
      runCli(['add', info.marketFixtureDir]).then((cli) => {
        expect(cli.status, 'CLI add 退出码').to.eq(0)
        expect(cli.error, 'CLI add 无系统错误').to.be.null
      })

      // Then：Host 侧 HMR reconcile 挂载该插件（进程未重启，同一 pid）
      waitInventory((entries) => entries.some((entry) => entry.entryId === 'demo-plugin'))
      cy.task('controlDsh', { action: 'current' }).then((current) => {
        expect(current.pid, '进程 pid 保持不变').to.eq(info.pid)
      })
      // revision 应在安装 reconcile 后递增
      marketRequest({ action: 'state' }).then((res) => {
        expect(res.body.revision, 'HMR revision 应较安装前递增').to.be.greaterThan(preRevision)
      })

      // When：刷新页面（进程不重启），读取启动清单
      cy.visit(info.baseUrl)
      cy.dismissOnboarding()
      cy.window().its('__DSH_BOOT__').then((boot) => {
        const entries = boot.entries || []
        const bootEntry = entries.find((entry) => entry.id === 'demo-plugin')
        expect(bootEntry, '启动清单应包含 demo-plugin').to.be.an('object')
        expect(bootEntry.url, '外部客户端资源路由').to.match(/^\/plugins\/external\//)
      })
      // 外部客户端资源路由 200（同源相对路径，基于当前访问的 dsh origin）
      cy.window().its('__DSH_BOOT__').then((boot) => {
        const entry = (boot.entries || []).find((e) => e.id === 'demo-plugin')
        cy.request({ url: entry.url, failOnStatusCode: false }).then((res) => {
          expect(res.status, '外部客户端资源路由状态码').to.eq(200)
        })
      })

      // Then(预期结果)：插件中心「全局插件」清单出现 demo-plugin 且数量 +1
      openPluginCenter()
      expandGlobalPlugins()
      cy.get('section[data-plugin-scope="global"]').contains('demo-plugin', { timeout: 15000 }).scrollIntoView().should('be.visible')
      readGlobalPluginCount().then((count) => {
        expect(count, '安装后全局插件数量').to.eq(beforeCount + 1)
      })
      cy.shot('06b-安装后清单-后')

      // 移除前：在插件清单搜索 demo，命中 demo-plugin 卡片（与 06b 画面不同，作为移除步骤的「前」）
      cy.findByRole('searchbox', { name: /Search plugins|搜索插件/i }).clear().type('demo')
      cy.get('section[data-plugin-scope="global"]').contains('demo-plugin').scrollIntoView().should('be.visible')
      cy.contains('sidebar-workbench-suite').should('not.exist')
      cy.shot('07a-移除前搜索命中-前')

      // When(触发动作)：控制面 CLI 移除插件，等待 Host 清单反映后刷新（进程仍不重启）
      runCli(['remove', 'demo-plugin']).then((cli) => {
        expect(cli.status, 'CLI remove 退出码').to.eq(0)
      })
      waitInventory((entries) => !entries.some((entry) => entry.entryId === 'demo-plugin'))
      cy.task('controlDsh', { action: 'current' }).then((current) => {
        expect(current.pid, '进程 pid 保持不变').to.eq(info.pid)
      })
      cy.visit(info.baseUrl)
      cy.dismissOnboarding()
      cy.window().its('__DSH_BOOT__').then((boot) => {
        const removed = (boot.entries || []).find((e) => e.id === 'demo-plugin')
        expect(removed, '启动清单不再包含 demo-plugin').to.be.undefined
      })

      // Then(预期结果)：插件中心「全局插件」清单不再包含 demo-plugin，数量回到安装前
      openPluginCenter()
      expandGlobalPlugins()
      cy.get('section[data-plugin-scope="global"]').contains('demo-plugin').should('not.exist')
      readGlobalPluginCount().then((count) => {
        expect(count, '移除后全局插件数量').to.eq(beforeCount)
      })
      // 在插件清单搜索框搜索 demo：无匹配项，界面明确反映移除已生效
      cy.findByRole('searchbox', { name: /Search plugins|搜索插件/i }).clear().type('demo')
      cy.contains(/No matching plugins\.|没有匹配的插件。/).scrollIntoView().should('be.visible')
      cy.shot('07b-移除后搜索无结果-后')

      // ===== S4：CLI 版本豁免（纯子进程 + compatibility.json 落盘，无界面变化，不截图） =====
      assertCliVersionExemptions(info)
    })
  })

})
