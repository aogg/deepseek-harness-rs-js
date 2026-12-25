/**
 * E2E 测试：dsh-rs 宿主兼容 rs-js 的 dist/web 新布局（feature=dist-web-layout）
 *
 * BDD 场景：
 *   S1 --js-dir 启动：首页 HTML/静态资源/插件 manifest 全部来自 dist/web 新布局，页面正常渲染
 *   S2 真实用户操作：关闭引导 → 打开插件中心 → 返回会话 → 打开设置面板 → Esc 关闭
 *   S3 --js-url + --js-sha256 启动：宿主下载 dist/bundle 的 tar.gz 并解压到缓存（dist/web 新布局），首页正常渲染
 *
 * 环境说明：3 个真实 dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 的 dist-web-layout 多实例模式
 * 在独立进程拉起（各自全新临时 DSH_HOME、动态回环端口）：s1/s2 用 --js-dir 指向 JS 仓库；
 * s3 用 --js-url + --js-sha256 从本地回环静态 HTTP 服务加载 dist/bundle/dsh-js-bundle-*.tar.gz。
 * 本用例经 cy.task('readState') 只读读取实例状态；无固定 cy.wait(ms)。
 */

// 从 HTML 中提取入口脚本与入口样式路径（dist/web/index.html 中声明的 Vite 构建产物）
const INDEX_SCRIPT_RE = /\/assets\/index-[A-Za-z0-9_-]+\.js/
const INDEX_STYLE_RE = /\/assets\/index-[A-Za-z0-9_-]+\.css/

let state

function instance(key) {
  expect(state, '外部启动器写入的多实例状态').not.to.be.null
  const info = state.instances && state.instances[key]
  expect(info, `实例 ${key} 应存在`).to.be.an('object')
  return info
}

// 校验首页 HTML 与新布局 dist/web 成品一致（入口脚本名一致），并校验入口 JS/CSS 实际可访问
function assertDistWebServed(baseUrl, label) {
  cy.request(`${baseUrl}/`).then((res) => {
    // Then(预期结果)：首页 200，已注入 boot，标题与入口脚本都与 dist/web/index.html 一致
    expect(res.status, `${label} 首页状态码`).to.eq(200)
    expect(res.body, `${label} 首页应注入 window.__DSH_BOOT__`).to.include('window.__DSH_BOOT__')
    expect(res.body, `${label} 首页应包含标题 DeepSeek Harness`).to.include('DeepSeek Harness')
    expect(res.body, `${label} 首页应引用 dist/web/index.html 声明的入口脚本`).to.include(state.distWeb.indexScript)

    const scriptMatch = res.body.match(INDEX_SCRIPT_RE)
    expect(scriptMatch, `${label} 首页应引用 /assets/index-*.js`).not.to.be.null

    // When(触发动作)：请求入口 JS 与入口 CSS（新布局 dist/web/assets 下的构建产物）
    cy.request({ url: `${baseUrl}${scriptMatch[0]}`, encoding: 'utf8' }).then((assetRes) => {
      // Then(预期结果)：入口 JS 200、非 HTML 回退、有实际脚本内容
      expect(assetRes.status, `${label} 入口 JS 状态码`).to.eq(200)
      expect(assetRes.body.length, `${label} 入口 JS 应有内容`).to.be.greaterThan(1000)
      expect(String(assetRes.body).toLowerCase(), `${label} 入口 JS 不应回退为 index.html`).not.to.include('<!doctype html')
    })

    const styleMatch = res.body.match(INDEX_STYLE_RE)
    expect(styleMatch, `${label} 首页应引用 /assets/index-*.css`).not.to.be.null
    cy.request({ url: `${baseUrl}${styleMatch[0]}`, encoding: 'utf8' }).then((cssRes) => {
      expect(cssRes.status, `${label} 入口 CSS 状态码`).to.eq(200)
      expect(cssRes.body.length, `${label} 入口 CSS 应有内容`).to.be.greaterThan(500)
    })
  })

  // When(触发动作)：请求插件清单与其中首个插件脚本
  cy.request(`${baseUrl}/plugins/manifest.json`).then((manifestRes) => {
    // Then(预期结果)：manifest 200，条目数与 dist/web/plugins/manifest.json 一致，插件脚本可访问
    expect(manifestRes.status, `${label} manifest 状态码`).to.eq(200)
    expect(manifestRes.body.entries, `${label} manifest entries 应为数组`).to.be.an('array')
    expect(manifestRes.body.entries.length, `${label} manifest 条目数应与 dist/web 一致`).to.eq(state.distWeb.manifestEntries)

    const first = manifestRes.body.entries[0]
    expect(first && first.url, `${label} manifest 首条应有 url`).to.match(/^\/plugins\/.+\.js$/)
    cy.request({ url: `${baseUrl}${first.url}`, encoding: 'utf8' }).then((pluginRes) => {
      expect(pluginRes.status, `${label} 插件脚本 ${first.url} 状态码`).to.eq(200)
      expect(pluginRes.body.length, `${label} 插件脚本应有内容`).to.be.greaterThan(200)
    })
  })
}

// 打开首页并完成首次引导关闭，返回后校验主界面可见
function openHomeAndDismiss(baseUrl) {
  // When(触发动作)：打开首页并关闭首次引导
  cy.visit(baseUrl)
  cy.dismissOnboarding()
  // Then(预期结果)：页面标题与主界面元素可见
  cy.title().should('eq', 'DeepSeek Harness')
  cy.contains('New Session').should('be.visible')
  cy.get('button[aria-label="Settings"], button[aria-label="设置"]').first().should('be.visible')
}

describe('dsh-rs 宿主兼容 rs-js dist/web 新布局（dist-web-layout）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已拉起 s1/s2（--js-dir）与 s3（--js-url + --js-sha256）三个独立实例
    cy.task('readState').then((info) => {
      expect(info, '外部启动器写入的状态文件').not.to.be.null
      expect(info.mode, '应为 dist-web-layout 多实例模式').to.eq('dist-web-layout')
      state = info
    })
  })

  after(() => {
    // 清理：killDsh 为占位任务（外部启动器在 Cypress 退出后结束 3 个 dsh、关闭静态服务并删除临时目录）
    cy.task('killDsh')
  })

  it('S1 --js-dir 启动后 dist/web 新布局首页与静态资源可访问', () => {
    // Given(前提条件)：JS 仓库前端成品位于 dist/web（无 web/dist）；s1 以 --js-dir 指向 JS 仓库、全新临时 DSH_HOME 启动
    const s = instance('s1')

    // When：请求首页/静态资源/插件清单
    assertDistWebServed(s.baseUrl, 'S1 --js-dir')

    // When：浏览器打开首页并关闭首次引导
    openHomeAndDismiss(s.baseUrl)

    // Then：首页加载完成，截图留存
    cy.shot('01-首页加载完成')
  })

  it('S2 真实用户操作：插件中心 → 返回会话 → 设置面板开关', () => {
    // Given(前提条件)：s2 是独立临时 DSH_HOME、--js-dir 启动的另一个实例
    const s = instance('s2')
    expect(s.port, 'S2 与 S1 应使用不同端口').not.to.eq(instance('s1').port)
    openHomeAndDismiss(s.baseUrl)

    // When(触发动作)：点击侧边栏“插件”按钮打开插件中心
    cy.findByRole('button', { name: /^\s*插件\s*$/ }).should('be.visible').click()
    // Then(预期结果)：插件中心标题与 Session plugins 区块可见
    cy.contains(/^\s*插件中心\s*$/).should('be.visible')
    cy.contains('Session plugins').should('be.visible')
    cy.shot('02-插件中心打开')

    // When(触发动作)：点击 Back to conversation 返回会话
    cy.contains('button', /Back to conversation/).should('be.visible').click()
    // Then(预期结果)：返回会话首页，New Session 可见
    cy.contains(/^\s*插件中心\s*$/).should('not.exist')
    cy.contains('New Session').should('be.visible')
    cy.shot('03-返回会话')

    // When(触发动作)：点击设置按钮打开设置面板
    cy.get('button[aria-label="Settings"], button[aria-label="设置"]').first().click()
    // Then(预期结果)：设置面板模态可见，默认分节内容渲染完成（Agent preset / 通用设置）
    cy.findByRole('dialog', { timeout: 20000 }).should('be.visible')
    cy.contains('[role="dialog"]', /Agent preset|通用设置/).should('be.visible')
    cy.shot('04-设置面板打开')

    // When(触发动作)：按 Esc 关闭设置面板
    cy.get('body').type('{esc}')
    // Then(预期结果)：对话框关闭，主界面恢复可交互
    cy.get('[role="dialog"]').should('not.exist')
    cy.contains('New Session').should('be.visible')
    cy.shot('05-设置面板关闭')
  })

  it('S3 --js-url + --js-sha256 下载 dist/bundle 压缩包，缓存为 dist/web 新布局且首页正常', () => {
    // Given(前提条件)：静态回环 HTTP 提供 dist/bundle/dsh-js-bundle-*.tar.gz；s3 以 --js-url/--js-sha256 启动
    const s = instance('s3')
    const cacheRel = `cache/js-bundles/${state.bundle.sha256}`

    // Then(预期结果)：缓存目录按 sha256 建 key，解压后是 dist/web 新布局（index.html + manifest.json 存在）
    cy.task('readHomeFile', { home: s.home, rel: `${cacheRel}/dist/web/index.html` })
      .should('not.be.null')
      .and('include', 'DeepSeek Harness')
    cy.task('readHomeFile', { home: s.home, rel: `${cacheRel}/dist/web/plugins/manifest.json` })
      .should('not.be.null')
      .then((text) => {
        const manifest = JSON.parse(text)
        expect(manifest.entries, '缓存内 dist/web manifest 应有 entries').to.be.an('array')
        expect(manifest.entries.length).to.eq(state.distWeb.manifestEntries)
      })
    // Then：缓存内不存在旧布局 web/dist/index.html
    cy.task('readHomeFile', { home: s.home, rel: `${cacheRel}/web/dist/index.html` }).should('be.null')

    // When(触发动作)：请求 s3 首页/入口资源/插件清单
    assertDistWebServed(s.baseUrl, 'S3 --js-url')

    // When(触发动作)：浏览器打开由网络 bundle 启动的首页并关闭首次引导
    openHomeAndDismiss(s.baseUrl)

    // Then(预期结果)：首页正常渲染，截图留存
    cy.shot('06-网络bundle首页加载完成')
  })
})