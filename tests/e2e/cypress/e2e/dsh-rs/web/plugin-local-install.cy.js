/**
 * E2E 测试：插件中心从本地目录安装纯 Web 插件（feature=plugin-local-install）
 *
 * 被测改动：
 *   - 共享解析器 crates/boot/app-boot/src/plugin_source.rs：本地目录绝对路径（含 file:/link: 前缀）合法，
 *     相对路径 / .tgz 被拒绝。
 *   - Host Web 接口 /__dsh-plugin-manager 的 add 校验改用该解析器。
 *   - 前端插件中心「安装与移除」区块文案、label「插件来源」与 placeholder。
 *
 * BDD 场景：
 *   S1 打开插件中心：可见新文案「本地目录绝对路径」、label「插件来源」与 placeholder
 *   S2 相对路径被拒绝：界面 role=alert 提示绝对路径校验错误，且不写入 profile 依赖
 *   S3 本地目录绝对路径安装：检查操作 → 确认 → 状态「已完成」/「更新已提交」；物化 client.js 与依赖落盘
 *   S4 file: 前缀更新同名插件：v2 快照覆盖旧物化文件，dependencies 记录更新为 file: 形式
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 在独立进程拉起（全新临时
 * DSH_HOME、动态回环端口）；fixture 纯 Web 插件位于 JS 仓库 tests/e2e/fixtures/plugin-local-install/
 * （临时 DSH_HOME 之外），绝对路径由 Node 侧 cy.task('pluginFixture') 解析返回。
 * 无固定 cy.wait(ms)：等待一律走元素可见、拦截响应与操作状态断言。
 */

let server
let fixture

function homeFile(rel) {
  return cy.task('readHomeFile', { home: server.home, rel })
}

// 打开首页、关闭首次引导，并进入插件中心
function openPluginCenter() {
  // Given(前提条件)：打开真实 dsh web 首页并关闭首次引导
  cy.visit(server.baseUrl)
  cy.dismissOnboarding()
  // When(触发动作)：点击侧边栏「插件」按钮打开插件中心
  cy.findByRole('button', { name: /^\s*插件\s*$/ }).should('be.visible').click()
  // Then(预期结果)：插件中心标题与「安装与移除」区块可见
  cy.contains('h1', /^\s*插件中心\s*$/).should('be.visible')
  cy.contains('h3', /^\s*安装与移除\s*$/).should('be.visible')
}

// 定位「插件来源」输入框（label 包裹 input 的语义结构）
function sourceInput() {
  return cy.contains('label', /插件来源/).find('input')
}

// 点击「检查操作」并断言出现执行前确认提示
function checkOperation() {
  // When(触发动作)：点击「检查操作」
  cy.contains('button', /^\s*检查操作\s*$/).should('be.visible').and('not.be.disabled').click()
  // Then(预期结果)：出现确认提示与「确认」「取消」按钮
  cy.contains('插件将在浏览器中运行；确认信任此来源并安装？').should('be.visible')
  cy.contains('button', /^\s*确认\s*$/).should('be.visible').and('not.be.disabled')
}

// 点击「确认」，等待本次 add 请求返回，并记录 operationId
function confirmAndCaptureAdd(opIdBox) {
  // When(触发动作)：点击「确认」提交安装
  cy.contains('button', /^\s*确认\s*$/).should('be.visible').and('not.be.disabled').click()
  // Then(预期结果)：POST /__dsh-plugin-manager 的 add 请求成功受理并返回本次操作
  cy.wait('@pluginAdd', { timeout: 15000 }).then((interception) => {
    expect(interception.response, 'add 请求应有响应').to.be.an('object')
    expect(interception.response.statusCode, 'add 请求状态码').to.eq(200)
    const op = interception.response.body && interception.response.body.operation
    expect(op && op.operationId, '应返回本次操作 id').to.be.a('string').and.not.be.empty
    expect(op.action, '操作类型').to.eq('add')
    opIdBox.id = op.operationId
  })
}

// 轮询消费 status 轮询响应，直到本次操作的 phase 到达 succeeded（不依赖固定 sleep）
function waitForOperationSucceeded(opIdBox, attempts = 0) {
  cy.wait('@pluginStatus', { timeout: 30000 }).then((interception) => {
    const body = interception.response && interception.response.body
    const op = body && body.operation
    // 尚未产生操作时的 status 响应为 { operation: null }，跳过并继续等后续轮询
    if (op && op.operationId === opIdBox.id) {
      // Then(预期结果)：本次操作最终阶段为 succeeded
      expect(op.phase, `操作 ${opIdBox.id} 最终阶段`).to.eq('succeeded')
      return
    }
    if (attempts > 40) throw new Error(`等待操作 ${opIdBox.id} 成功状态超时`)
    waitForOperationSucceeded(opIdBox, attempts + 1)
  })
}

// 读取 profiles/web/package.json 并返回 dependencies（文件尚不存在时视为空）
function readDependencies() {
  return homeFile('profiles/web/package.json').then((text) => {
    if (text === null) return {}
    const doc = JSON.parse(text)
    return doc.dependencies || {}
  })
}

// 断言界面操作已完成：状态「已完成」+「更新已提交，重启应用后生效。」，且无错误告警
function assertUiCompleted() {
  // Then(预期结果)：界面状态显示“已完成”，并提示更新已提交、重启后生效，无错误告警
  cy.contains('[role="status"]', /^\s*已完成\s*$/, { timeout: 30000 }).should('be.visible')
  cy.contains('更新已提交，重启应用后生效。', { timeout: 15000 }).should('be.visible')
  cy.get('[role="alert"]').should('not.exist')
}

describe('dsh-rs 插件中心从本地目录安装纯 Web 插件（plugin-local-install）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已拉起真实 dsh web（全新临时 DSH_HOME、动态端口）
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      expect(info.baseUrl, '实例 baseUrl').to.match(/^http:\/\/127\.0\.0\.1:\d+$/)
      expect(info.home, '临时 DSH_HOME').to.be.a('string').and.not.be.empty
      server = info
    })
    cy.task('pluginFixture').then((info) => {
      expect(info.v1Dir, 'v1 fixture 绝对路径').to.match(/^\/.*demo-plugin$/)
      expect(info.v2Dir, 'v2 fixture 绝对路径').to.match(/^\/.*demo-plugin-v2$/)
      fixture = info
    })
  })

  beforeEach(() => {
    // 统一的网络观测：按 action 给 POST /__dsh-plugin-manager 打别名，供等待操作状态
    cy.intercept('POST', '/__dsh-plugin-manager', (req) => {
      const action = req.body && req.body.action
      if (action === 'add') req.alias = 'pluginAdd'
      else if (action === 'status') req.alias = 'pluginStatus'
    }).as('pluginRpc')
  })

  after(() => {
    // 清理：killDsh 为占位任务（外部启动器在 Cypress 退出后结束 dsh 并删除临时 DSH_HOME）
    cy.task('killDsh')
  })

  it('S1 打开插件中心：新文案、label「插件来源」与 placeholder 可见', () => {
    // Given：打开插件中心（首页已关闭首次引导）
    openPluginCenter()

    // Then(预期结果)：说明文案包含本地目录绝对路径与 40 位提交 SHA 说明
    cy.contains('支持本地目录绝对路径（/abs/path 或 file:/abs/path）、GitHub（github:owner/repo[#ref] 或 https://github.com/owner/repo）与 npm 包名（如 dsh-context 或 dsh-context@版本）。')
      .should('be.visible')
    cy.contains('本地目录绝对路径').should('be.visible')

    // Then：操作下拉默认“安装 / 更新”
    cy.contains('label', /操作/).find('select').should('be.visible').and('have.value', 'add')
    cy.contains('label', /操作/).find('option:selected').should('have.text', '安装 / 更新')

    // Then：label 为“插件来源”，placeholder 为本地绝对路径 / github 提示
    cy.contains('label', /插件来源/).should('be.visible')
    sourceInput()
      .should('be.visible')
      .and('be.enabled')
      .and('have.attr', 'placeholder', '/abs/path/to/plugin、github:owner/repo 或 dsh-context')
      // 初始为空时“检查操作”禁用，说明未输入来源不能提交
    cy.contains('button', /^\s*检查操作\s*$/).should('be.visible').and('be.disabled')

    cy.shot('01-插件中心新文案')
  })

  it('S2 相对路径被拒绝：界面显示绝对路径校验错误且不写入依赖', () => {
    openPluginCenter()

    // When(触发动作)：输入相对路径并提交检查与确认
    sourceInput().clear().type('./relative/plugin', { parseSpecialCharSequences: false })
    sourceInput().should('have.value', './relative/plugin')
    checkOperation()

    // When：点击确认，拦截 add 请求的 400 校验失败
    cy.contains('button', /^\s*确认\s*$/).click()
    cy.wait('@pluginAdd', { timeout: 15000 }).then((interception) => {
      // Then(预期结果)：Host 校验拒绝，返回 400 与绝对路径提示
      expect(interception.response.statusCode, '相对路径应被拒绝').to.eq(400)
      expect(interception.response.body.error, '错误信息应提示绝对路径').to.include('绝对路径')
    })

    // Then：界面出现 role=alert 错误，文案含“绝对路径”
    cy.contains('[role="alert"]', /绝对路径/, { timeout: 15000 }).should('be.visible')

    // Then：未产生部分提交，profiles/web/package.json 未记录 demo-plugin
    readDependencies().then((deps) => {
      expect(deps['demo-plugin'], '被拒绝的相对路径不应写入依赖').to.be.undefined
    })

    cy.shot('02-相对路径被拒绝')
  })

  it('S3 本地目录绝对路径安装：检查→确认→已完成，client.js 物化且依赖落盘', () => {
    openPluginCenter()

    // When(触发动作)：输入 fixture 绝对路径，点击“检查操作”
    sourceInput().clear().type(fixture.v1Dir, { parseSpecialCharSequences: false })
    sourceInput().should('have.value', fixture.v1Dir)
    checkOperation()

    // Then：确认提示可见并截图
    cy.contains('插件将在浏览器中运行；确认信任此来源并安装？').should('be.visible')
    cy.shot('03-检查操作确认提示')

    // When：点击“确认”，等待本次 add 受理与最终 succeeded 状态
    const opIdBox = { id: '' }
    confirmAndCaptureAdd(opIdBox)
    waitForOperationSucceeded(opIdBox)

    // Then：界面显示“已完成”与“更新已提交，重启应用后生效。”，无错误告警
    assertUiCompleted()

    // Then：物化文件 profiles/web/node_modules/demo-plugin/lib/client.js 与 fixture 内容一致
    homeFile('profiles/web/node_modules/demo-plugin/lib/client.js')
      .should('not.be.null')
      .and('eq', fixture.v1Client)

    // Then：profiles/web/package.json 的 dependencies 记录该本地绝对路径来源
    readDependencies().then((deps) => {
      expect(deps['demo-plugin'], 'dependencies 应记录本地绝对路径来源').to.eq(fixture.v1Dir)
    })

    cy.shot('04-本地目录安装完成')
  })

  it('S4 file: 前缀更新同名插件：v2 快照覆盖旧文件且依赖更新为 file: 来源', () => {
    openPluginCenter()

    // Given(前提条件)：先安装 v1（绝对路径）作为更新基线，自包含不依赖其他用例
    sourceInput().clear().type(fixture.v1Dir, { parseSpecialCharSequences: false })
    checkOperation()
    const firstOp = { id: '' }
    confirmAndCaptureAdd(firstOp)
    waitForOperationSucceeded(firstOp)
    assertUiCompleted()
    homeFile('profiles/web/node_modules/demo-plugin/lib/client.js')
      .should('not.be.null')
      .and('eq', fixture.v1Client)

    // When(触发动作)：输入 file:<v2 绝对路径> 更新同名插件 demo-plugin
    const fileSpec = `file:${fixture.v2Dir}`
    sourceInput().clear().type(fileSpec, { parseSpecialCharSequences: false })
    sourceInput().should('have.value', fileSpec)
    checkOperation()

    // Then：确认提示可见并截图
    cy.contains('插件将在浏览器中运行；确认信任此来源并安装？').should('be.visible')
    cy.shot('05-file前缀更新确认')

    // When：点击“确认”，等待本次更新操作最终 succeeded
    const secondOp = { id: '' }
    confirmAndCaptureAdd(secondOp)
    waitForOperationSucceeded(secondOp)

    // Then：界面再次显示“已完成”与“更新已提交，重启应用后生效。”
    assertUiCompleted()

    // Then：物化文件已从 v1 覆盖为 v2 内容
    homeFile('profiles/web/node_modules/demo-plugin/lib/client.js')
      .should('not.be.null')
      .and('eq', fixture.v2Client)

    // Then：dependencies 记录更新为 file:<v2 绝对路径>
    readDependencies().then((deps) => {
      expect(deps['demo-plugin'], 'dependencies 应记录 file: 来源').to.eq(fileSpec)
    })

    cy.shot('06-file前缀更新完成')
  })
})