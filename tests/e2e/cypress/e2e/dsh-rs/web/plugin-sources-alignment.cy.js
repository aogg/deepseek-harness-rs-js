/**
 * E2E 测试：插件安装来源对齐官方 RC（feature=plugin-sources-alignment）
 *
 * 被测改动：
 *   - crates/boot/app-boot/src/plugin_source.rs：支持本地绝对目录、GitHub（github:owner/repo[#ref] 与
 *     https://github.com/owner/repo）、npm 包名/版本范围。
 *   - crates/host/dsh-cli/src/native_plugin.rs：bundle 插件通过 pnpm 安装/卸载（自动补 allowBuilds、保留 bundled 依赖）。
 *   - crates/host/dsh-host/src/node_plugin_host.rs + lib.rs：bundle 插件宿主半部由 Node sidecar 运行并代理 /api/<plugin>/*。
 *   - JS ui-settings-plugins.js 来源说明/placeholder 与 ui-code-graph.js 移除冲突的 context 视图注册。
 *
 * 场景：
 *   S1 本地目录 /home/user/dsh-context-local：卸载干净 → 插件中心安装 → 重启 → Web 对话与上下文插件视图正常
 *   S2 GitHub github:bowenliang123/dsh-context：同上
 *   S3 npm dsh-context：同上
 *   S4 CLI `dsh plugin --profile web add dsh-context`：卸载干净 → CLI 安装 → 重启 → Web 对话与上下文插件视图正常
 *
 * 环境：launch-dsh.cjs 控制面为每个场景新建独立临时 DSH_HOME/工作区/动态端口，并支持 restart 与 run-cli；
 * 本地 fake SSE 提供短回复。无固定 cy.wait(ms)。
 */

const CONTEXT_TAB = '上下文'
const PROFILE_PACKAGE = 'profiles/web/package.json'
const PROFILE_PLUGINS = 'profiles/web/plugins.json'
const PLUGIN_NODE_DIR = 'profiles/web/node_modules/dsh-context'

let server

function homeFile(rel) {
  return cy.task('readHomeFile', { home: server.home, rel })
}

function assertCleanProfile() {
  homeFile(PROFILE_PACKAGE).then((text) => {
    if (text !== null) {
      const doc = JSON.parse(text)
      expect(doc.dependencies && doc.dependencies['dsh-context'], '卸载后 dependencies 不应含 dsh-context').to.be.undefined
      const bundles = doc.dsh && doc.dsh.profile && doc.dsh.profile.bundles
      if (Array.isArray(bundles)) expect(bundles, '卸载后 bundles 不应含 dsh-context').not.to.include('dsh-context')
    }
  })
  homeFile(PROFILE_PLUGINS).then((text) => {
    if (text !== null) {
      const entries = JSON.parse(text)
      const hit = (Array.isArray(entries) ? entries : []).filter((e) => e && (e.id === 'dsh-context' || e.id === 'web:dsh-context'))
      expect(hit, '卸载后 plugins.json 不应含 dsh-context 记录').to.have.length(0)
    }
  })
  cy.task('statHomePath', { home: server.home, rel: PLUGIN_NODE_DIR }).then((st) => {
    expect(st.exists, '卸载后 node_modules/dsh-context 应不存在').to.eq(false)
  })
}

function uninstallViaCliAndAssertClean() {
  cy.task('controlDsh', { action: 'run-cli', args: ['remove', 'dsh-context'] }).then((result) => {
    expect(result.error, 'remove CLI 执行错误').to.be.null
    expect(result.status, `remove CLI 退出码（stdout=${result.stdout} stderr=${result.stderr}）`).to.eq(0)
  })
  assertCleanProfile()
}

function assertInstalledProfile(sourceKind) {
  cy.task('statHomePath', { home: server.home, rel: PLUGIN_NODE_DIR }).then((st) => {
    expect(st.exists, 'node_modules/dsh-context 应存在').to.eq(true)
    expect(st.isSymlink, 'node_modules/dsh-context 应为真实目录而非符号链接').to.eq(false)
    expect(st.isDirectory, 'node_modules/dsh-context 应为目录').to.eq(true)
  })
  cy.task('statHomePath', { home: server.home, rel: `${PLUGIN_NODE_DIR}/lib/client.js` }).then((st) => {
    expect(st.exists, 'dsh-context lib/client.js 应存在').to.eq(true)
    expect(st.size, 'dsh-context client.js 大小').to.be.greaterThan(1000000)
  })
  cy.task('statHomePath', { home: server.home, rel: `${PLUGIN_NODE_DIR}/lib/index.js` }).then((st) => {
    expect(st.exists, 'dsh-context lib/index.js 应存在').to.eq(true)
    expect(st.size, 'dsh-context host index.js 大小').to.be.greaterThan(100000)
  })
  homeFile(PROFILE_PACKAGE).then((text) => {
    expect(text, 'profile package.json 应存在').to.be.a('string')
    const doc = JSON.parse(text)
    const dep = doc.dependencies && doc.dependencies['dsh-context']
    expect(dep, 'dependencies 应记录 dsh-context').to.be.a('string').and.not.empty
    if (sourceKind === 'local') expect(dep, '本地目录来源应记录为 file: 路径').to.match(/^file:\/home\/user\/dsh-context-local$/)
    if (sourceKind === 'github') expect(dep, 'GitHub 来源应记录 github/bowenliang123 仓库').to.match(/bowenliang123\/dsh-context|github:/)
    if (sourceKind === 'npm' || sourceKind === 'cli') expect(dep, 'npm 来源应记录 dsh-context 版本范围').to.match(/dsh-context|^\^?\d+\.\d+\.\d+/)
    const bundles = doc.dsh && doc.dsh.profile && doc.dsh.profile.bundles
    expect(bundles, 'dsh.profile.bundles 应包含 dsh-context').to.be.an('array').and.include('dsh-context')
  })
  homeFile(PROFILE_PLUGINS).then((text) => {
    expect(text, 'plugins.json 应存在').to.be.a('string')
    const entries = JSON.parse(text)
    const entry = (Array.isArray(entries) ? entries : []).find((e) => e && e.id === 'dsh-context')
    expect(entry, 'plugins.json 应记录 dsh-context').to.be.an('object')
    expect(entry.disabled, 'dsh-context 不应被禁用').to.eq(false)
  })
}

function dismissOnboardingTolerant() {
  cy.document().then((doc) => {
    const visibleDialogs = () =>
      [...doc.querySelectorAll('[role="dialog"], [role="alertdialog"]')].filter((d) => d.getClientRects().length > 0)
    const poll = (deadline) => {
      const dialogs = visibleDialogs()
      if (dialogs.length > 0 || Date.now() > deadline) return Promise.resolve(dialogs)
      return new Promise((res) => setTimeout(() => res(poll(deadline)), 200))
    }
    return poll(Date.now() + 8000).then((dialogs) => {
      const notice = dialogs.find((d) => /Internal Testing Notice|内测声明/i.test(d.getAttribute('aria-label') || ''))
      if (notice) {
        const btn = [...notice.querySelectorAll('button')].find((b) => /^(Continue|继续)$/.test(b.textContent.trim()))
        if (btn) cy.wrap(btn).click()
      }
      const later = dialogs
        .flatMap((d) => [...d.querySelectorAll('button')])
        .find((b) => /^(Configure later|稍后配置)$/.test(b.textContent.trim()))
      if (later) cy.wrap(later).click()
    })
  })
}

function openPluginCenter() {
  cy.task('controlDsh', { action: 'trace', message: `openPluginCenter visit ${server.baseUrl}` })
  cy.visit(server.baseUrl)
  dismissOnboardingTolerant()
  cy.findByRole('button', { name: /^\s*插件\s*$/ }).should('be.visible').click()
  cy.contains('h1', /^\s*插件中心\s*$/).should('be.visible')
  cy.contains('h3', /^\s*安装与移除\s*$/).should('be.visible')
}

function installViaWeb(source, shotPrefix) {
  openPluginCenter()
  cy.shot(`${shotPrefix}-01a-插件中心待安装-前`)
  cy.contains('label', /插件来源/).find('input').clear().type(source)
  cy.contains('button', /^\s*检查操作\s*$/).should('be.visible').and('not.be.disabled').click()
  cy.contains('插件将在浏览器中运行；确认信任此来源并安装？').should('be.visible')
  cy.contains('button', /^\s*确认\s*$/).should('be.visible').and('not.be.disabled').click()
  cy.contains('[role="status"]', /^\s*已完成\s*$/, { timeout: 180000 }).should('be.visible')
  cy.contains('更新已提交，重启应用后生效。', { timeout: 15000 }).should('be.visible')
  cy.get('[role="alert"]').should('not.exist')
  cy.shot(`${shotPrefix}-01b-安装完成-后`)
}

function adoptWorkspace(workspaceName) {
  cy.findByRole('button', { name: /Choose workspace|选择工作区/ }).should('be.visible').click()
  cy.findByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).should('be.visible').click()
  cy.contains('button', new RegExp(`^\\s*${workspaceName}\\s*$`)).first().should('be.visible').click()
  cy.findByRole('button', { name: /^(Open|打开)$/ }).should('be.enabled').click()
  cy.contains('button', /^\s*(添加|Add)\s*$/).should('be.visible').click()
  cy.get('[data-composer-input]:not([readonly])').should('be.visible')
}

function assertNoContextFailures() {
  cy.window().then((win) => {
    const raw = win.__DSH_PLUGIN_FAILURES__
    const list = Array.isArray(raw) ? raw : []
    const hit = list.filter((f) => /dsh-context/i.test(`${f && f.id ? f.id : ''} ${f && f.message ? f.message : ''} ${String(f)}`))
    expect(hit, 'dsh-context 不应出现在插件启动失败列表').to.have.length(0)
  })
}

function assertContextTabVisible() {
  cy.document().then((doc) => {
    const buttons = [...doc.querySelectorAll('button')]
    const tab = buttons.find((b) => (b.textContent || '').trim() === CONTEXT_TAB)
    expect(tab, `对话视图应出现 dsh-context 注册的“${CONTEXT_TAB}”标签`).to.exist
    expect(tab.getClientRects().length, '上下文标签应可见').to.be.greaterThan(0)
  })
}

function verifyWebConversation(shotPrefix) {
  cy.visit(server.baseUrl)
  dismissOnboardingTolerant()
  assertNoContextFailures()
  adoptWorkspace(server.workspaceName)

  cy.request({
    method: 'POST',
    url: `${server.baseUrl}/api/dsh-context/version`,
    body: {},
    headers: { 'content-type': 'application/json' },
    timeout: 90000,
  }).then((resp) => {
    expect(resp.status, 'dsh-context version 状态码').to.eq(200)
    expect(resp.body && resp.body.ok, 'dsh-context 宿主半部 version 应返回 ok:true').to.eq(true)
    expect(resp.body.value && resp.body.value.ready, 'dsh-context 应 ready').to.eq(true)
    expect(resp.body.value && resp.body.value.failed, 'dsh-context 不应 failed').to.eq(false)
    expect(resp.body.value && resp.body.value.current, 'dsh-context 应返回版本').to.match(/\d+\.\d+\.\d+/)
  })

  // 新会话发送消息，等待本地 fake SSE 的 4 段回复全部完成
  cy.contains('button', /^New Session|新会话$/).first().should('be.visible').click()
  cy.get('[data-composer-input]:not([readonly])').should('be.visible').type('请回复一条用于 dsh-context 上下文验证的消息')
  cy.findByRole('button', { name: /Send message|发送消息/ }).first().should('be.enabled').click()
  cy.contains(/第4段：模型 glm-4-flash 回复的流式测试内容/, { timeout: 30000 }).should('be.visible')
  cy.findByRole('button', { name: /Send message|发送消息/ }).first().should('not.be.disabled')
  assertNoContextFailures()
  assertContextTabVisible()
  cy.shot(`${shotPrefix}-02a-对话就绪-前`)

  cy.document().then((doc) => {
    const tab = [...doc.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === CONTEXT_TAB)
    cy.wrap(tab).click()
  })
  // dsh-context 的上下文视图（ContextView）可见：统计/当前上下文/时间线任一区块出现
  cy.get('body', { timeout: 30000 }).should(($body) => {
    const text = $body.text()
    expect(text, '应渲染 dsh-context 上下文视图内容').to.match(/上下文统计|当前上下文|时间线|上下文已用/)
  })
  cy.contains(/上下文统计|当前上下文|上下文已用/).first().should('be.visible')
  assertNoContextFailures()
  cy.shot(`${shotPrefix}-02b-上下文插件视图-后`)
}

function restartAndVerify(shotPrefix) {
  cy.task('controlDsh', { action: 'restart' }).then((next) => {
    expect(next.home, '重启后沿用同一临时 DSH_HOME').to.eq(server.home)
    expect(next.baseUrl, '重启后动态端口变化').not.to.eq(server.baseUrl)
    server = next
  })
  verifyWebConversation(shotPrefix)
}

const webScenarios = [
  { title: 'S1 本地目录 /home/user/dsh-context-local', source: '/home/user/dsh-context-local', kind: 'local', prefix: 'S1' },
  { title: 'S2 GitHub github:bowenliang123/dsh-context', source: 'github:bowenliang123/dsh-context', kind: 'github', prefix: 'S2' },
  { title: 'S3 npm dsh-context', source: 'dsh-context', kind: 'npm', prefix: 'S3' },
]

describe('dsh-rs 插件安装来源对齐官方 RC（plugin-sources-alignment）', () => {
  beforeEach(() => {
    cy.task('controlDsh', { action: 'new-instance' }).then((fresh) => {
      expect(fresh, '新场景独立实例状态').to.be.an('object')
      expect(fresh.home, '独立临时 DSH_HOME').to.be.a('string').and.not.empty
      expect(fresh.baseUrl, '实例 baseUrl').to.match(/^http:\/\/127\.0\.0\.1:\d+$/)
      server = fresh
      cy.task('controlDsh', { action: 'trace', message: `hook set server ${fresh.baseUrl} home=${fresh.home}` })
    })
  })

  webScenarios.forEach((scenario) => {
    it(`${scenario.title}：卸载干净 → 插件中心安装 → 重启验证 Web 对话与上下文插件`, () => {
      // Given 打开全新实例的插件中心并先卸载 dsh-context 保证干净
      cy.task('controlDsh', { action: 'trace', message: `test S1 body start server=${server && server.baseUrl}` })
      openPluginCenter()
      uninstallViaCliAndAssertClean()

      // When 通过 Web 插件中心安装
      installViaWeb(scenario.source, scenario.prefix)
      assertInstalledProfile(scenario.kind)

      // Then 重启后 Web 对话与 dsh-context 功能正常
      restartAndVerify(scenario.prefix)
    })
  })

  it('S4 CLI：卸载干净 → dsh plugin --profile web add dsh-context → 重启验证 Web 对话与上下文插件', () => {
    // Given 打开插件中心并先卸载 dsh-context 保证干净
    openPluginCenter()
    uninstallViaCliAndAssertClean()
    cy.shot('S4-01a-插件中心卸载干净-前')

    // When 用 CLI 安装
    cy.task('controlDsh', { action: 'run-cli', args: ['add', 'dsh-context'] }).then((result) => {
      expect(result.error, 'add CLI 执行错误').to.be.null
      expect(result.status, `add CLI 退出码（stdout=${result.stdout} stderr=${result.stderr}）`).to.eq(0)
      expect(`${result.stdout}\n${result.stderr}`).to.match(/installed dsh-context|已安装|dsh-context/)
    })
    assertInstalledProfile('cli')

    // Then 重启后 Web 对话与 dsh-context 功能正常
    cy.task('controlDsh', { action: 'restart' }).then((next) => {
      expect(next.home, '重启后沿用同一临时 DSH_HOME').to.eq(server.home)
      expect(next.baseUrl, '重启后动态端口变化').not.to.eq(server.baseUrl)
      server = next
    })
    cy.visit(server.baseUrl)
    dismissOnboardingTolerant()
    assertNoContextFailures()
    adoptWorkspace(server.workspaceName)
    cy.request({ method: 'POST', url: `${server.baseUrl}/api/dsh-context/version`, body: {}, headers: { 'content-type': 'application/json' }, timeout: 90000 }).then((resp) => {
      expect(resp.status, 'dsh-context version 状态码').to.eq(200)
      expect(resp.body && resp.body.ok, 'dsh-context 宿主半部 version 应返回 ok:true').to.eq(true)
      expect(resp.body.value && resp.body.value.ready, 'dsh-context 应 ready').to.eq(true)
    })
    cy.contains('button', /^New Session|新会话$/).first().should('be.visible').click()
    cy.get('[data-composer-input]:not([readonly])').should('be.visible').type('请回复一条用于 CLI 安装后 dsh-context 上下文验证的消息')
    cy.findByRole('button', { name: /Send message|发送消息/ }).first().should('be.enabled').click()
    cy.contains(/第4段：模型 glm-4-flash 回复的流式测试内容/, { timeout: 30000 }).should('be.visible')
    cy.findByRole('button', { name: /Send message|发送消息/ }).first().should('not.be.disabled')
    assertNoContextFailures()
    assertContextTabVisible()
    cy.shot('S4-01b-CLI安装后对话就绪-后')

    cy.document().then((doc) => {
      const tab = [...doc.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === CONTEXT_TAB)
      cy.wrap(tab).click()
    })
    cy.get('body', { timeout: 30000 }).should(($body) => {
      const text = $body.text()
      expect(text, '应渲染 dsh-context 上下文视图内容').to.match(/上下文统计|当前上下文|时间线|上下文已用/)
    })
    cy.contains(/上下文统计|当前上下文|上下文已用/).first().should('be.visible')
    assertNoContextFailures()
    cy.shot('S4-02-上下文插件视图-后')
  })
})