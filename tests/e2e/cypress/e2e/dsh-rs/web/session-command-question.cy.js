/**
 * E2E 测试：发送会话、执行命令与提问弹窗（feature=session-command-question）
 *
 * BDD 场景：
 *   S1 发送会话并执行命令：新会话选择“标准模式” → 发送“请执行命令 echo dsh-e2e-ok” → 模型返回 execute_native
 *      工具调用 → 真实执行 shell 命令（输出 dsh-e2e-ok）→ 最终助手回复渲染“命令执行完成，输出：dsh-e2e-ok”。
 *   S2 提问弹窗跳过文案对齐官方 dsh：发送“请向我提问” → 模型返回 ask_user_question 工具调用 → 提问弹窗
 *      （等待回答）出现 → 断言“跳过”按钮文案为官方文案“跳过”（不是“跳过本题”）→ 点击跳过后弹窗关闭，
 *      助手回复“已跳过提问，测试流程完成。”。
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 的 session-command-question 分支
 * 独立进程拉起（fake OpenAI-compatible SSE 服务仅绑定 127.0.0.1、临时 DSH_HOME/工作区目录、settings.json
 * 注入 fake provider 与默认模型）；本用例经 cy.task('readState') 读取实例地址与工作区名。
 * 不访问外网；不使用固定 cy.wait(ms)，一律靠 should 重试等待状态就绪。
 */

const SEND_RE = /Send message|发送消息/
const STANDARD_PRESET_RE = /标准模式|Standard mode/
const PRESET_TRIGGER_RE = /空白模式|标准模式|Blank mode|Standard mode/

let state
let pageErrors = []

// 关掉首次引导弹窗（内测声明 / API Key 引导，可能不存在）
function dismissOnboardingTolerant() {
  cy.document().then((doc) => {
    const visibleDialogs = () =>
      [...doc.querySelectorAll('[role="dialog"], [role="alertdialog"]')].filter((d) => d.getClientRects().length > 0)
    const poll = (deadline) => {
      const dialogs = visibleDialogs()
      if (dialogs.length > 0 || Date.now() > deadline) return Promise.resolve(dialogs)
      return new Promise((res) => setTimeout(() => res(poll(deadline)), 200))
    }
    return poll(Date.now() + 5000).then((dialogs) => {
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
  cy.findByRole('button', { name: /Choose workspace|选择工作区/ }).should('be.visible').click()
  cy.findByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).should('be.visible').click()
  cy.contains('button', new RegExp(`^\\s*${workspaceName}\\s*$`)).first().should('be.visible').click()
  cy.findByRole('button', { name: /^(Open|打开)$/ }).should('be.enabled').click()
  cy.contains('button', /^\s*(添加|Add)\s*$/).should('be.visible').click()
  cy.get('[data-composer-input]:not([readonly])').should('be.visible')
}

// 新会话页把 Agent 预设切到“标准模式”（空白模式不含 ask_user_question 工具）
function selectStandardPresetIfOnHero() {
  cy.get('body').then(($body) => {
    const $trigger = $body
      .find('button[aria-haspopup="menu"]')
      .filter((_, el) => PRESET_TRIGGER_RE.test((el.textContent || '').trim()))
      .first()
    if ($trigger.length === 0) return // 已在会话内（预设随会话固定）
    cy.wrap($trigger).should('be.visible').click()
    // 预设菜单可能同时挂载多份（动画/portal 副本），只点可见的第一项
    cy.findAllByRole('menuitem', { name: STANDARD_PRESET_RE }).filter(':visible').first().should('be.visible').click()
    cy.findAllByRole('button', { name: STANDARD_PRESET_RE }).filter(':visible').first().should('be.visible')
  })
}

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

function sendPrompt(prompt) {
  cy.get('[data-composer-input]:not([readonly])').should('be.visible').clear().type(prompt)
  cy.findByRole('button', { name: SEND_RE }).first().should('be.enabled').click()
}

describe('dsh-rs Web 发送会话、执行命令与提问弹窗文案（session-command-question）', () => {
  before(() => {
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      state = info
      attachErrorCapture()
      cy.visit(state.baseUrl)
      dismissOnboardingTolerant()
      adoptWorkspace(state.workspaceName)
      cy.shot('01-首页与工作区就绪')
    })
  })

  after(() => {
    cy.task('killDsh')
  })

  it('S1 发送会话并执行命令：execute_native 执行成功，助手回复命令输出', () => {
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()
    cy.get('[data-composer-input]:not([readonly])').should('be.visible')

    // 新会话默认“空白模式”，切到含 ask_user_question 的“标准模式”
    selectStandardPresetIfOnHero()
    cy.shot('02-S1-选择标准模式')

    const prompt = '请执行命令 echo dsh-e2e-ok 测试'
    sendPrompt(prompt)
    cy.shot('03-S1-发送消息前')

    // 用户消息上屏
    cy.get("[data-chat-flow-kind='user']", { timeout: 15000 }).should('contain.text', prompt)
    // 工具调用行渲染 execute_native 调用（“工具调用 · execute_native · echo”），最终回复包含真实命令输出
    cy.contains('execute_native', { timeout: 30000 }).should('be.visible')
    cy.contains('工具调用').should('be.visible')
    cy.contains('dsh-e2e-ok', { timeout: 30000 }).should('be.visible')
    // 助手最终回复渲染完成，输入框恢复可编辑
    cy.get("[data-chat-flow-kind='assistant-step']", { timeout: 30000 })
      .should('contain.text', '命令执行完成，输出：dsh-e2e-ok')
    cy.get('[data-composer-input]:not([readonly])').should('be.visible')
    cy.shot('04-S1-命令执行完成')

    cy.wrap(null).then(() => {
      const bad = pageErrors.filter((msg) => /TypeError|ReferenceError|is not defined|crashed/i.test(msg))
      expect(bad, '页面不应出现脚本报错').to.have.length(0)
    })
  })

  it('S2 提问弹窗跳过文案对齐官方 dsh：显示“跳过”且点击后跳过问题', () => {
    // 同一 DSH_HOME 下重新打开页面：恢复上次的标准模式会话；若停在首页则重新选择标准模式
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()
    selectStandardPresetIfOnHero()
    cy.get('[data-composer-input]:not([readonly])').should('be.visible')

    const prompt = '请向我提问一个颜色选择问题'
    sendPrompt(prompt)
    cy.shot('05-S2-发送提问前')

    // 提问弹窗出现：等待回答状态 + 问题标题 + 选项
    cy.get('[data-question-key]', { timeout: 30000 }).should('be.visible')
    cy.contains('请选择测试颜色').should('be.visible')
    cy.contains('等待回答').should('be.visible')
    cy.contains('红色').should('be.visible')
    cy.contains('蓝色').should('be.visible')

    // 跳过按钮文案对齐官方 dsh：精确为“跳过”，不是旧文案“跳过本题”
    cy.findByRole('button', { name: /^跳过$/ }).should('be.visible').and('not.contain.text', '跳过本题')
    cy.contains('button', '跳过本题').should('not.exist')
    cy.shot('06-S2-提问弹窗-跳过文案')

    // 点击跳过：弹窗关闭，助手收到跳过结果并给出最终回复
    cy.findByRole('button', { name: /^跳过$/ }).click()
    cy.get('[data-question-key]').should('not.exist')
    cy.get("[data-chat-flow-kind='assistant-step']", { timeout: 30000 })
      .should('contain.text', '已跳过提问，测试流程完成。')
    cy.get('[data-composer-input]:not([readonly])').should('be.visible')
    cy.shot('07-S2-点击跳过后完成')

    cy.wrap(null).then(() => {
      const bad = pageErrors.filter((msg) => /TypeError|ReferenceError|is not defined|crashed/i.test(msg))
      expect(bad, '页面不应出现脚本报错').to.have.length(0)
    })
  })
})