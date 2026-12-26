/**
 * E2E 测试：对话框模型选择器可见性、模型切换与会话发送（feature=model-selection-session）
 *
 * BDD 场景：
 *   S1 对话框模型选择器座位渲染：触发按钮可见并显示当前模型名；页面无 modelSelectable 未定义 / 槽位崩溃报错
 *   S2 切换模型：打开菜单 → 模型列表 → 选择 GLM-4-Air；session.selectModel 返回 result.ok=true，触发按钮更新为新模型
 *   S3 会话发送：发送消息 → 用户消息上屏、fake SSE 助手回复渲染完成；选择器仍可见并显示所选模型，无槽位报错
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 的 model-selection-session 分支
 * 独立进程拉起（fake 流式 SSE 回环服务、临时 DSH_HOME/工作区目录、settings.json 注入两个测试模型）；
 * 本用例经 cy.task('readState') 读取实例地址与工作区名。无固定 cy.wait(ms)；
 * 选择器优先角色/aria-label/可见文本，禁用 CSS 类名与 DOM 结构定位。
 */

// 模型选择器触发按钮 aria-label（中英容忍）：未选中兜底为 "Select model" / "选择模型"
const TRIGGER_RE = /Select model, current|选择模型，当前|^Select model$|^选择模型$/
const MODEL_MENU_RE = /Model and reasoning effort|模型与推理等级/
const MODEL_SEARCH_RE = /Search model name, ID, or connection|搜索模型名称、ID 或连接/
const SEND_RE = /Send message|发送消息/
const DEFAULT_MODEL_NAME = 'GLM-4-Flash'
const TARGET_MODEL_NAME = 'GLM-4-Air'
const TARGET_MODEL_ID = 'glm-4-air'
const TARGET_PROVIDER = 'deepseek-official'

let state
// 页面错误收集（console.error / window error / unhandledrejection），按用例重置
let pageErrors = []

// 容错版引导关闭：内测声明 / API Key 引导弹窗均为可选；条件化轮询等待弹窗异步挂载，无弹窗时不阻塞主界面。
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

// 添加工作区：Choose workspace → Add workspace… → 点选临时工作区目录 → Open → 添加
function adoptWorkspace(workspaceName) {
  // When(触发动作)：打开工作区选择菜单并选择“添加工作区”
  cy.findByRole('button', { name: /Choose workspace|选择工作区/ }).should('be.visible').click()
  cy.findByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).should('be.visible').click()

  // When(触发动作)：在目录浏览器中点选临时工作区目录并 Open
  cy.contains('button', new RegExp(`^\\s*${workspaceName}\\s*$`)).first().should('be.visible').click()
  cy.findByRole('button', { name: /^(Open|打开)$/ }).should('be.enabled').click()

  // Then(预期结果)：确认面板出现，点“添加”完成工作区接入，输入框可见
  cy.contains('button', /^\s*(添加|Add)\s*$/).should('be.visible').click()
  cy.get('[data-composer-input]:not([readonly])').should('be.visible')
}

// 收集 console.error 与未捕获异常；本用例断言不含模型选择器槽位崩溃关键字
function attachErrorCapture() {
  cy.on('window:before:load', (win) => {
    const errors = []
    pageErrors = errors
    const origError = win.console.error
    win.console.error = (...args) => {
      errors.push(args.map((a) => String(a && a.message || a)).join(' '))
      if (typeof origError === 'function') origError.apply(win, args)
    }
    win.addEventListener('error', (event) => errors.push(String(event.message || (event.error && event.error.message) || event.error)))
    win.addEventListener('unhandledrejection', (event) => {
      errors.push(String(event.reason && event.reason.message || event.reason))
    })
  })
}

// 断言页面未出现模型选择器槽位崩溃 / 未定义错误
function assertNoModelSelectorErrors() {
  cy.wrap(null).then(() => {
    const bad = pageErrors.filter((msg) => /modelSelectable is not defined|slot entry crashed|ReferenceError/i.test(msg))
    expect(bad, '页面不应出现模型选择器槽位崩溃报错').to.have.length(0)
  })
}

// 打开模型菜单并进入模型列表 pane（返回菜单元素，供后续断言）
function openModelMenu() {
  // When(触发动作)：点击 composer 模型选择器触发按钮
  cy.findByRole('button', { name: TRIGGER_RE }).should('be.visible').click()
  // Then(预期结果)：模型菜单打开（role=menu，aria-label 为模型与推理等级）
  cy.findByRole('menu', { name: MODEL_MENU_RE }).should('be.visible')
  // When(触发动作)：点击根 pane 的「模型 / Model」行（可访问名称含当前模型值，按子串匹配），进入模型列表
  cy.findByRole('menuitem', { name: /Model|模型/ }).should('be.visible').click()
  // Then(预期结果)：模型搜索框可见，模型选项以 menuitemradio 渲染
  cy.findByRole('searchbox', { name: MODEL_SEARCH_RE }).should('be.visible')
}

describe('dsh-rs Web 模型选择与会话发送（model-selection-session）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已拉起 fake SSE 模式的 dsh web（临时 DSH_HOME/工作区，动态回环端口）
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      state = info

      attachErrorCapture()
      cy.visit(state.baseUrl)
      dismissOnboardingTolerant()
      adoptWorkspace(state.workspaceName)
      cy.shot('01-首页工作区就绪')
    })
  })

  after(() => {
    // 清理：killDsh 为占位任务（外部启动器在 Cypress 退出后结束 dsh、关闭 fake SSE、删除临时目录）
    cy.task('killDsh')
  })

  it('S1 对话框模型选择器可见，显示当前模型名，无槽位崩溃报错', () => {
    // Given(前提条件)：新会话 composer 已就绪，错误收集已挂载
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()

    // Then(预期结果)：模型选择器触发按钮可见，可见文本包含当前默认模型名
    cy.findByRole('button', { name: TRIGGER_RE })
      .should('be.visible')
      .and('contain.text', DEFAULT_MODEL_NAME)
    cy.shot('02-S1-模型选择器可见')

    // Then(预期结果)：页面无 modelSelectable 未定义 / 槽位崩溃 / ReferenceError 报错
    assertNoModelSelectorErrors()
  })

  it('S2 切换到 GLM-4-Air：selectModel 成功，触发按钮更新为新模型', () => {
    // Given(前提条件)：已拦截 session.selectModel RPC
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()
    cy.intercept('POST', '**/api/session.selectModel').as('selectModel')

    // When(触发动作)：打开模型菜单 → 模型列表 → 选择 GLM-4-Air
    openModelMenu()
    cy.shot('03-S2-模型菜单打开')
    cy.findByRole('menuitemradio', { name: new RegExp(TARGET_MODEL_NAME) })
      .should('be.visible')
      .click()

    // Then(预期结果)：session.selectModel 返回 result.ok=true，请求体 provider/model 为目标模型
    cy.wait('@selectModel').then((intercept) => {
      expect(intercept.response.statusCode).to.eq(200)
      expect(intercept.response.body.result.ok, 'selectModel 应成功').to.eq(true)
      expect(intercept.response.body.result.value.selected.model).to.eq(TARGET_MODEL_ID)
      expect(intercept.response.body.result.value.selected.provider).to.eq(TARGET_PROVIDER)
      expect(intercept.request.body.payload.model).to.eq(TARGET_MODEL_ID)
      expect(intercept.request.body.payload.provider).to.eq(TARGET_PROVIDER)
    })

    // Then(预期结果)：菜单关闭，触发按钮更新为新模型名，不再显示默认模型
    cy.findByRole('menu', { name: MODEL_MENU_RE }).should('not.exist')
    cy.findByRole('button', { name: TRIGGER_RE })
      .should('be.visible')
      .and('contain.text', TARGET_MODEL_NAME)
      .and('not.contain.text', DEFAULT_MODEL_NAME)
    cy.shot('04-S2-模型列表')
    cy.shot('05-S2-切换完成')
    assertNoModelSelectorErrors()
  })

  it('S3 会话发送消息：回复渲染完成，选择器仍显示所选模型', () => {
    // Given(前提条件)：当前会话模型为 GLM-4-Air；composer 输入框可见可编辑
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()

    // 若重载后会话模型回到默认模型，重新选择 GLM-4-Air 以保证本场景断言确定性
    cy.findByRole('button', { name: TRIGGER_RE }).should('be.visible').then(($btn) => {
      if (!$btn.text().includes(TARGET_MODEL_NAME)) {
        cy.intercept('POST', '**/api/session.selectModel').as('selectModelRetry')
        openModelMenu()
        cy.findByRole('menuitemradio', { name: new RegExp(TARGET_MODEL_NAME) })
          .should('be.visible')
          .click()
        cy.wait('@selectModelRetry').then((intercept) => {
          expect(intercept.response.body.result.ok, '补选模型应成功').to.eq(true)
        })
        cy.findByRole('button', { name: TRIGGER_RE })
          .should('be.visible')
          .and('contain.text', TARGET_MODEL_NAME)
      }
    })

    // When(触发动作)：在输入框输入消息并点击发送按钮
    const prompt = '请输出一段流式测试内容'
    cy.get('[data-composer-input]:not([readonly])').should('be.visible').type(prompt)
    cy.shot('06-S3-发送前')
    cy.findByRole('button', { name: SEND_RE }).first().should('be.enabled').click()

    // Then(预期结果)：用户消息上屏（user 气泡包含输入文本）
    cy.get("[data-chat-flow-kind='user']", { timeout: 15000 })
      .should('contain.text', prompt)

    // Then(预期结果)：fake SSE 助手回复渲染完成（assistant-step 节点出现末段回复文本并回显所选模型 id，输入框恢复可编辑）
    cy.get("[data-chat-flow-kind='assistant-step']", { timeout: 30000 })
      .should('contain.text', '第40段')
      .and('contain.text', TARGET_MODEL_ID)
    cy.get('[data-composer-input]:not([readonly])').should('be.visible')
    cy.shot('07-S3-回复完成后')

    // Then(预期结果)：模型选择器仍可见并显示 GLM-4-Air，页面无槽位崩溃报错
    cy.findByRole('button', { name: TRIGGER_RE })
      .should('be.visible')
      .and('contain.text', TARGET_MODEL_NAME)
    assertNoModelSelectorErrors()
  })
})
