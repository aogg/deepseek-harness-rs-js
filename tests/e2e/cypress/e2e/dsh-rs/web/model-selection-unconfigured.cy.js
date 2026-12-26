/**
 * E2E 测试：未配置模型时对话框模型选择器展示与交互（feature=model-selection-unconfigured）
 *
 * BDD 场景：
 *   S1 未配置默认模型不显示、不挡输入：触发按钮兜底「请选择模型 / Select model」，composer 不含
 *      不可用文案与 deepseek-flash，输入框可编辑，无旧 composer block / data-current-model-state 属性。
 *   S2 直接打开模型列表 + 空选态：点击触发直接进入模型列表，无根「模型 / Model」行；仅两个 zhipu
 *      测试模型、均未选中；搜索无匹配 → 「没有匹配的模型。/ No matching models.」；Escape 直接关闭。
 *   S3 选择 GLM-4-Air：selectModel ok=true（provider=zhipu/model=glm-4-air），触发按钮更新；
 *      同会话刷新与新会话保持 GLM-4-Air，发送消息 fake SSE 回显 glm-4-air。
 *   S4 空目录实例：无 settings.json 的实例触发按钮为兜底文案，点击进入模型列表，groups 容器带 hidden，
 *      role=status 空态「暂无可用模型 / No models available.」。
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 的
 * model-selection-unconfigured 分支在独立进程拉起（main 实例注入 llm-pi-ai.providers.zhipu 两个测试模型、
 * 不写 agent-default-model；empty 实例全新临时 DSH_HOME、无 settings.json；fake 流式 SSE 回环服务）。
 * 本用例经 cy.task('readState') 读取 { mode, main, empty, fakePort }。无固定 cy.wait(ms)；
 * 选择器优先角色/aria-label/可见文本，禁用 CSS 类名与 DOM 结构定位。
 */

// 未选中兜底触发按钮可访问名称（中英容忍，精确匹配兜底文案）
const TRIGGER_FALLBACK_RE = /^请选择模型$|^Select model$/
const MENU_RE = /模型与推理等级|Model and reasoning effort/
const SEARCH_RE = /搜索模型名称、ID 或连接|Search model name, ID, or connection/
const SEND_RE = /Send message|发送消息/
const TARGET_MODEL_NAME = 'GLM-4-Air'
const TARGET_MODEL_ID = 'glm-4-air'
const TARGET_PROVIDER = 'zhipu'
const OTHER_MODEL_NAME = 'GLM-4-Flash'
const EMPTY_MODELS_RE = /暂无可用模型|No models available\./
const SEARCH_EMPTY_RE = /没有匹配的模型。|No matching models\./

let state
// 页面错误收集（console.error / window error / unhandledrejection），按用例重置
let pageErrors = []
// S3 探针：选择后 settings.replace 调用次数与 settings.json 原文（仅用于落盘行为观察，不作为正向落盘断言）
let settingsAfterSelect = null

// 关闭首次引导（内测声明 / API Key 引导弹窗，容错；复用 support 命令的递归轮询）。
function dismissOnboardingTolerant() {
  cy.dismissOnboarding()
}

// 工作区接入后 API Key 引导可能异步挂载：轮询等待最多 10s，若出现「Configure later / 稍后配置」按钮则点击并复核弹窗卸载。
function dismissLateKeyGuide() {
  cy.document().then((doc) => {
    const visibleDialogs = () =>
      [...doc.querySelectorAll('[role="dialog"], [role="alertdialog"]')].filter((d) => d.getClientRects().length > 0)
    const poll = (deadline) => {
      if (visibleDialogs().length > 0 || Date.now() > deadline) return Promise.resolve(visibleDialogs())
      return new Promise((res) => setTimeout(() => res(poll(deadline)), 200))
    }
    return poll(Date.now() + 10000).then((dialogs) => {
      const later = dialogs
        .flatMap((d) => [...d.querySelectorAll('button')])
        .find((b) => /^(Configure later|稍后配置)$/.test((b.textContent || '').trim()))
      if (later) {
        cy.wrap(later).click()
        cy.get('[role="dialog"], [role="alertdialog"]', { timeout: 15000 }).should('not.exist')
      }
    })
  })
}

// 添加工作区：Choose workspace → Add workspace… → 点选临时工作区目录 → Open → 添加
function adoptWorkspace(server) {
  // When(触发动作)：打开工作区选择菜单并选择“添加工作区”
  cy.findByRole('button', { name: /Choose workspace|选择工作区/ }).should('be.visible').click()
  cy.findByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).should('be.visible').click()

  // When(触发动作)：在目录浏览器中点选临时工作区目录并 Open
  cy.contains('button', new RegExp(`^\\s*${server.workspaceName}\\s*$`)).first().should('be.visible').click()
  cy.findByRole('button', { name: /^(Open|打开)$/ }).should('be.enabled').click()

  // Then(预期结果)：确认面板出现，点“添加”完成工作区接入，输入框可见
  cy.contains('button', /^\s*(添加|Add)\s*$/).should('be.visible').click()
  cy.get('[data-composer-input]:not([readonly])').should('be.visible')
  // 未配置提供商的实例可能在工作区接入后才弹出 API Key 引导，兜底关闭残留弹窗
  dismissLateKeyGuide()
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
    win.addEventListener('unhandledrejection', (event) => errors.push(String(event.reason && event.reason.message || event.reason)))
  })
}

// 断言页面未出现模型选择器槽位崩溃 / 未定义错误
function assertNoModelSelectorErrors() {
  cy.wrap(null).then(() => {
    const bad = pageErrors.filter((msg) => /modelSelectable is not defined|slot entry crashed|ReferenceError/i.test(msg))
    expect(bad, '页面不应出现模型选择器槽位崩溃报错').to.have.length(0)
  })
}

describe('dsh-rs Web 未配置模型选择器展示与交互（model-selection-unconfigured）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已拉起 main / empty 双实例与 fake SSE；readState 读取实例地址与工作区名
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      state = info
      expect(state.main, 'main 实例状态').to.be.an('object')
      expect(state.empty, 'empty 实例状态').to.be.an('object')
      attachErrorCapture()
    })
  })

  after(() => {
    // 清理：dsh 进程与临时 DSH_HOME 由外部启动器在 Cypress 退出后兜底清理；此处只保留占位任务调用
    cy.task('killDsh')
  })

  it('S1 未配置默认模型：触发按钮兜底文案，composer 不挡输入、不含不可用文案', () => {
    // Given(前提条件)：main 实例已打开页面并关闭首次引导、接入临时工作区
    cy.visit(state.main.baseUrl)
    dismissOnboardingTolerant()
    adoptWorkspace(state.main)
    cy.shot('01a-工作区就绪-前')

    // Then(预期结果)：工作区接入后输入框可见，主界面渲染完成
    cy.get('[data-composer-input]:not([readonly])').should('be.visible')
    cy.shot('01b-工作区就绪-后')

    // When(触发动作)：观察 composer 模型座位触发按钮
    cy.shot('02a-触发按钮兜底文案-前')

    // Then(预期结果)：触发按钮可见，可见文本与 aria-label 均为兜底「请选择模型 / Select model」
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE }).should('be.visible')
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE })
      .invoke('attr', 'aria-label')
      .should('match', TRIGGER_FALLBACK_RE)
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE })
      .invoke('text')
      .then((text) => {
        expect((text || '').trim()).to.match(/请选择模型|Select model/)
      })

    // Then(预期结果)：旧行为不复现——composer 卡片不含 deepseek-flash、不含不可用 / Unavailable 文案
    cy.get('[data-composer-card]').should('be.visible').and('not.contain.text', 'deepseek-flash')
    cy.contains('[data-composer-card]', /不可用|Unavailable/).should('not.exist')

    // Then(预期结果)：输入框可编辑，placeholder 不是旧的「当前模型不可用，请先选择模型」阻断文案
    cy.get('[data-composer-input]:not([readonly])').should('be.visible')
    cy.get('[data-composer-input]').invoke('attr', 'placeholder').then((ph) => {
      expect(ph == null || !/当前模型不可用|This model is unavailable/.test(ph), 'placeholder 不应是不可用阻断文案').to.be.true
    })

    // Then(预期结果)：触发按钮不带旧的 data-current-model-state 属性
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE })
      .should('not.have.attr', 'data-current-model-state')
    cy.shot('02b-触发按钮兜底文案-后')

    // Then(预期结果)：页面无模型选择器槽位崩溃报错
    assertNoModelSelectorErrors()
  })

  it('S2 直接打开模型列表 + 空选态：无根 Model 行，两个选项均未选中，搜索无匹配，Escape 直接关闭', () => {
    // Given(前提条件)：main 实例触发按钮为兜底文案
    cy.visit(state.main.baseUrl)
    dismissOnboardingTolerant()

    // When(触发动作)：点击触发按钮打开模型菜单
    cy.shot('03a-打开模型列表-前')
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE }).should('be.visible').click()

    // Then(预期结果)：菜单直接进入模型列表，搜索框可见；无根「模型 / Model」menuitem 行
    cy.findByRole('menu', { name: MENU_RE }).should('be.visible')
    cy.findByRole('searchbox', { name: SEARCH_RE }).should('be.visible')
    cy.findByRole('menuitem', { name: /模型|Model/ }).should('not.exist')

    // Then(预期结果)：列表仅两个 zhipu 测试模型，均未选中，不含 deepseek-flash
    cy.findByRole('menuitemradio', { name: OTHER_MODEL_NAME }).should('be.visible')
    cy.findByRole('menuitemradio', { name: TARGET_MODEL_NAME }).should('be.visible')
    cy.contains('[role="menu"]', 'deepseek-flash').should('not.exist')
    cy.findAllByRole('menuitemradio').should('have.length', 2)
    cy.findAllByRole('menuitemradio').each((item) => {
      cy.wrap(item).should('not.have.attr', 'aria-checked', 'true')
    })
    cy.shot('03b-模型列表空选态-后')

    // When(触发动作)：在搜索框输入不存在的模型名
    cy.shot('04a-搜索无结果-前')
    cy.findByRole('searchbox', { name: SEARCH_RE }).type('zzz-no-match')

    // Then(预期结果)：模型列表被过滤为空，出现搜索无匹配提示「没有匹配的模型。/ No matching models.」
    cy.findByRole('status').should('be.visible').invoke('text').then((text) => {
      expect((text || '').trim()).to.match(SEARCH_EMPTY_RE)
    })
    cy.shot('04b-搜索无结果-后')

    // When(触发动作)：在搜索框内按 Escape
    cy.shot('05a-Esc关闭菜单-前')
    cy.findByRole('searchbox', { name: SEARCH_RE }).type('{esc}')

    // Then(预期结果)：菜单关闭，触发按钮仍为兜底文案
    cy.findByRole('menu', { name: MENU_RE }).should('not.exist')
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE }).should('be.visible')
    cy.shot('05b-Esc关闭菜单-后')
    assertNoModelSelectorErrors()
  })

  it('S3 选择 GLM-4-Air：selectModel 成功、触发更新；刷新与新会话保持，发送链路可用', () => {
    // Given(前提条件)：main 实例已拦截 session.selectModel 与 settings.replace RPC
    cy.visit(state.main.baseUrl)
    dismissOnboardingTolerant()
    cy.intercept('POST', '**/api/session.selectModel').as('selectModel')
    cy.intercept('POST', '**/api/settings.replace').as('saveDefault')

    // When(触发动作)：打开模型列表并选择 GLM-4-Air
    cy.shot('06a-选择GLM-4-Air-前')
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE }).should('be.visible').click()
    cy.findByRole('searchbox', { name: SEARCH_RE }).should('be.visible')
    cy.findByRole('menuitemradio', { name: TARGET_MODEL_NAME }).should('be.visible').click()

    // Then(预期结果)：selectModel 响应 200、ok=true，provider/model 为 zhipu/glm-4-air，请求体一致
    cy.wait('@selectModel').then((intercept) => {
      expect(intercept.response.statusCode).to.eq(200)
      expect(intercept.response.body.result.ok, 'selectModel 应成功').to.eq(true)
      expect(intercept.response.body.result.value.selected.provider).to.eq(TARGET_PROVIDER)
      expect(intercept.response.body.result.value.selected.model).to.eq(TARGET_MODEL_ID)
      expect(intercept.request.body.payload.provider).to.eq(TARGET_PROVIDER)
      expect(intercept.request.body.payload.model).to.eq(TARGET_MODEL_ID)
    })

    // Then(预期结果)：菜单关闭，触发按钮更新为 GLM-4-Air，aria-label 含模型名
    cy.findByRole('menu', { name: MENU_RE }).should('not.exist')
    cy.findByRole('button', { name: new RegExp(TARGET_MODEL_NAME) }).should('be.visible')
    cy.findByRole('button', { name: new RegExp(TARGET_MODEL_NAME) })
      .invoke('attr', 'aria-label')
      .should('contain', TARGET_MODEL_NAME)
    cy.shot('06b-选择完成-后')

    // Then(观察)：composer 座位选择按官方语义为会话级选择，不写默认模型；记录 settings.replace 调用次数与 settings.json 原文（探针，供结果 md 核对落盘行为）
    cy.get('@saveDefault.all').then((calls) => {
      cy.task('debugRecord', { label: 'unconfigured-s3-saveDefault', data: { count: calls.length, payloads: calls.map((c) => c.request.body) } })
    })
    cy.task('readHomeFile', { home: state.main.home, rel: 'settings.json' }).then((raw) => {
      settingsAfterSelect = raw || null
      cy.task('debugRecord', { label: 'unconfigured-s3-settingsAfterSelect', data: { raw } })
    })

    // When(触发动作)：刷新页面重新加载会话
    cy.shot('07a-刷新后状态-前')
    cy.visit(state.main.baseUrl)
    dismissOnboardingTolerant()

    // Then(预期结果)：同会话刷新后触发按钮仍显示 GLM-4-Air，不是兜底文案
    cy.findByRole('button', { name: new RegExp(TARGET_MODEL_NAME) }).should('be.visible')
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE }).should('not.exist')
    cy.shot('07b-刷新后状态-后')

    // When(触发动作)：进入新会话
    cy.shot('08a-新会话-前')
    cy.contains('button', /^New Session|新会话$/).first().should('be.visible').click()

    // Then(预期结果)：新会话触发按钮仍显示 GLM-4-Air（不是 deepseek-flash / 请选择模型）
    cy.findByRole('button', { name: new RegExp(TARGET_MODEL_NAME) }).should('be.visible')
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE }).should('not.exist')

    // When(触发动作)：在新会话输入消息并发送
    cy.shot('08b-发送前-前')
    const prompt = '请输出一段流式测试内容'
    cy.get('[data-composer-input]:not([readonly])').should('be.visible').type(prompt)
    cy.findByRole('button', { name: SEND_RE }).first().should('be.enabled').click()

    // Then(预期结果)：用户消息上屏；fake SSE 助手回复渲染完成并回显 glm-4-air，发送链路未被模型不可用阻断
    cy.get("[data-chat-flow-kind='user']", { timeout: 15000 }).should('contain.text', prompt)
    cy.get("[data-chat-flow-kind='assistant-step']", { timeout: 30000 })
      .should('contain.text', '第40段')
      .and('contain.text', TARGET_MODEL_ID)
    cy.get('[data-composer-input]:not([readonly])').should('be.visible')
    cy.shot('08c-回复完成-后')
    assertNoModelSelectorErrors()
  })

  it('S4 空目录实例：groups 容器 hidden，空态 status 文案可见', () => {
    // Given(前提条件)：empty 实例全新临时 DSH_HOME、无 settings.json 模型配置；页面已打开、关闭引导并接入其工作区
    cy.visit(state.empty.baseUrl)
    dismissOnboardingTolerant()
    dismissLateKeyGuide()
    adoptWorkspace(state.empty)

    // When(触发动作)：查看空目录实例的触发按钮
    cy.shot('09a-空目录触发按钮-前')
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE }).should('be.visible')
    cy.shot('09b-空目录空态-后')

    // When(触发动作)：点击触发按钮进入模型列表
    cy.shot('10a-空目录列表-前')
    cy.findByRole('button', { name: TRIGGER_FALLBACK_RE }).should('be.visible').click()
    cy.findByRole('menu', { name: MENU_RE }).should('be.visible')

    // Then(预期结果)：groups 容器带 hidden 属性；空态 role=status 文案「暂无可用模型 / No models available.」
    // 空目录 choices 为空，空态恒为 empty.models；搜索无匹配文案 search.empty 仅在目录有模型但被过滤为空时出现（见 S2）。
    cy.get('[role="menu"] [hidden]').should('exist')
    cy.findByRole('status').should('be.visible').invoke('text').then((text) => {
      expect((text || '').trim()).to.match(EMPTY_MODELS_RE)
    })
    cy.shot('10b-空目录空态-后')
    assertNoModelSelectorErrors()
  })
})
