/**
 * E2E 测试：官方 @deepseek-ai/dsh@0.4.0-rc.1 停止操作流程（feature=official-rc-stop-flow）
 *
 * 目的：在云电脑里真实启动官方 dsh 0.4.0-rc.1 Web 服务，用无头浏览器走通并截图两类“停止”操作：
 *   S1 正常停止：会话流式运行中点击输入框右下角“停止生成”按钮（不点归档、不点任何归档确认框），
 *      流式终止、消息区出现“已停止”标记、输入框恢复可编辑；全程不触发 workspace/archiveSession，
 *      会话仍留在侧栏（没有被归档）。
 *   S2 停止并归档：会话流式运行中在侧栏会话行右键打开菜单 → 点“归档会话” → 首次归档被
 *      workspace/session-active 拒绝并弹出官方确认框“停止并归档此会话？”（活动清单：进行中的回合）
 *      → 点“停止并归档” → 二次归档携带 stopActivity:true 成功，会话从当前列表消失并进入归档集合。
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 的 official-rc-stop-flow
 * 分支独立进程拉起官方 dsh 0.4.0-rc.1（$DSH_OFFICIAL_BIN，默认 /home/user/official-dsh-rc/node_modules/.bin/dsh），
 * 配 fake 慢流式 OpenAI-compatible 回环 SSE、临时 DSH_HOME/工作区与 profile cordis.patch.yml。
 * 官方 Web 首次访问需要启动日志里的一次性 ?token=... 入口，状态文件提供 visitUrl。
 * 不使用固定 cy.wait(ms)；选择器用角色/可访问名称/aria-label/可见文本与业务数据属性。
 */

const SEND_RE = /发送消息|Send message/
const STOP_RE = /停止生成|Stop generating/
const NEW_SESSION_BUTTON_RE = /^\s*新会话\s*$|^\s*New Session\s*$/
const CHOOSE_WORKSPACE_RE = /选择工作区|Choose workspace/
const OPEN_RE = /^\s*(打开|Open)\s*$/
const ARCHIVE_MENU_RE = /归档会话|Archive session/
const CONFIRM_TITLE_RE = /停止并归档此会话？|Stop and archive this session\?/
const CONFIRM_ACTION_RE = /^\s*(停止并归档|Stop and archive)\s*$/
const ACTIVITY_LIST_ARIA = '将被停止的工作'
const DESC_RE = /仍有正在进行的工作|still has work in progress/
const DIALOG_SEL = '[role="dialog"], [role="alertdialog"]'
const SESSION_ROW_SEL = '[role="treeitem"][data-row-key^="session:"]'
const PROMPT_SLOW = '官方 RC 正常停止演示：请持续输出慢流式内容'

let state
let pageErrors = []

function attachErrorCapture() {
  cy.on('window:before:load', (win) => {
    const errors = []
    pageErrors = errors
    const origError = win.console.error
    win.console.error = (...args) => {
      errors.push(args.map((a) => String((a && a.message) || a)).join(' '))
      if (typeof origError === 'function') origError.apply(win, args)
    }
    win.addEventListener('error', (event) => errors.push(String(event.message || (event.error && event.error.message) || event.error)))
    win.addEventListener('unhandledrejection', (event) => {
      errors.push(String((event.reason && event.reason.message) || event.reason))
    })
  })
}

function assertNoCrashes() {
  cy.wrap(null).then(() => {
    const bad = pageErrors.filter((msg) => /TypeError|ReferenceError|is not defined|crashed/i.test(msg))
    expect(bad, '页面不应出现脚本报错').to.have.length(0)
  })
}

// 官方 0.4.0-rc.1 通过一次性 token URL 登录（303 换 dsh-auth Cookie），后续重新打开用同一个 visitUrl。
function visitApp() {
  cy.visit(state.visitUrl)
  // 欢迎声明理论上已由 profile patch 确认；若出现仍容错点掉，避免遮挡主界面。
  cy.get('body').then(($body) => {
    const btn = [...$body.find('button')].find((el) => /^(继续|Continue)$/.test((el.textContent || '').trim()) && el.getClientRects().length > 0)
    if (btn) cy.wrap(btn).click()
  })
}

// 新会话：重新打开带 token 的入口（Cypress 用例间会清空页面与 Cookie），再点侧栏“新会话”。
function startFreshSession() {
  visitApp()
  cy.contains('button', NEW_SESSION_BUTTON_RE).first().should('be.visible').click()
  cy.get('[data-composer-input][contenteditable="true"]').should('be.visible')
}

// Given：添加临时工作区（选择工作区 → 目录选择器 → 点工作区目录 → 打开）。
function adoptWorkspace(workspaceName) {
  cy.findByRole('button', { name: CHOOSE_WORKSPACE_RE }).should('be.visible').click()
  // 空工作区列表时“添加工作区”是唯一动作，官方直接打开“选择文件夹”对话框；若出现菜单则点“添加工作区…”。
  cy.get('body').then(($body) => {
    const addItem = [...$body.find('[role="menuitem"]')].find((el) => /添加工作区|Add workspace/.test(el.textContent || ''))
    if (addItem) cy.wrap(addItem).click()
  })
  cy.contains('button', new RegExp(`^\\s*${workspaceName}\\s*$`), { timeout: 20000 }).should('be.visible').click()
  cy.findByRole('button', { name: OPEN_RE }).should('be.enabled').click()
  cy.contains(workspaceName, { timeout: 20000 }).should('be.visible')
  cy.get('[data-composer-input][contenteditable="true"]').should('be.visible')
}

describe('官方 dsh 0.4.0-rc.1 停止操作流程（official-rc-stop-flow）', () => {
  before(() => {
    cy.task('readState').then((info) => {
      expect(info, '外部启动的官方 dsh 实例状态').not.to.be.null
      state = info
      expect(state.officialVersion, '官方版本').to.eq('0.4.0-rc.1')
      attachErrorCapture()
      visitApp()
      adoptWorkspace(state.workspaceName)
    })
  })

  after(() => {
    cy.task('killDsh')
  })

  it('S1 正常停止：点击“停止生成”后流终止并显示“已停止”，且不触发归档', () => {
    // Given(前提条件)：拦截 session.cancel 与 workspace/archiveSession（后者用于负向断言未发生）
    cy.intercept('POST', '**/api/session/cancel').as('cancelReq')
    cy.intercept('POST', '**/api/workspace/archiveSession').as('archiveWatch')
    startFreshSession()

    // When(触发动作)：新会话输入慢流式提示词并发送（发送前留证）
    cy.shot('01a-发送消息-前')
    cy.get('[data-composer-input][contenteditable="true"]').should('be.visible').clear().type(PROMPT_SLOW)
    cy.findByRole('button', { name: SEND_RE }).first().should('be.enabled').click()

    // Then(预期结果)：用户消息上屏，慢流式内容开始输出，“停止生成”按钮出现
    cy.contains(PROMPT_SLOW, { timeout: 20000 }).should('be.visible')
    cy.contains('第1段：官方 RC 0.4.0-rc.1 慢流式演示内容', { timeout: 20000 }).should('be.visible')
    cy.findByRole('button', { name: STOP_RE }, { timeout: 20000 }).should('be.visible')
    cy.shot('01b-运行中停止按钮-后')

    // Then(预期结果)：键盘聚焦“停止生成”按钮显示 Tooltip 文案，确认点的是正常停止按钮而非归档
    // （官方 Tooltip 只在键盘模态/焦点下显示，先派发原生 Tab keydown 把输入模态从 pointer 切到 keyboard）
    cy.document().then((doc) => {
      doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, which: 9, bubbles: true, cancelable: true }))
    })
    cy.findByRole('button', { name: STOP_RE }).first().focus()
    cy.contains(/停止生成|Stop generating/, { timeout: 5000 }).should('be.visible')
    cy.shot('02a-点击停止-前')

    // When(触发动作)：点击输入框右下角“停止生成”按钮（不触碰任何归档入口）
    cy.findByRole('button', { name: STOP_RE }).first().click()

    // Then(预期结果)：session/cancel RPC 成功返回 accepted
    cy.wait('@cancelReq').then((intercept) => {
      expect(intercept.response.statusCode, 'session/cancel HTTP 状态').to.eq(200)
      expect(intercept.response.body.result.ok, 'session/cancel 应返回 accepted').to.eq(true)
    })

    // Then(预期结果)：停止按钮消失、消息区出现“已停止”标记、输入框恢复可编辑
    cy.findByRole('button', { name: STOP_RE }).should('not.exist')
    cy.contains('已停止', { timeout: 20000 }).should('be.visible')
    cy.get('[data-composer-input][contenteditable="true"]').should('be.visible')
    cy.shot('02b-停止完成-后')

    // Then(预期结果)：全程未触发归档（仍是未归档会话，侧栏当前选中会话行仍在）
    cy.get('@archiveWatch.all').should('have.length', 0)
    cy.get(SESSION_ROW_SEL).filter('[aria-selected="true"]').should('be.visible')
    assertNoCrashes()
  })

  it('S2 停止并归档：运行中右键归档被拒后弹出官方确认框，点“停止并归档”后归档成功', () => {
    // Given(前提条件)：准备一个正在慢流式运行的新会话
    cy.intercept('POST', '**/api/workspace/archiveSession').as('archiveReq')
    startFreshSession()
    const prompt = '官方 RC 停止并归档演示：请持续输出慢流式内容'
    cy.get('[data-composer-input][contenteditable="true"]').should('be.visible').clear().type(prompt)
    cy.findByRole('button', { name: SEND_RE }).first().should('be.enabled').click()
    cy.contains('第1段：官方 RC 0.4.0-rc.1 慢流式演示内容', { timeout: 20000 }).should('be.visible')
    cy.findByRole('button', { name: STOP_RE }, { timeout: 20000 }).should('be.visible')

    // 当前选中会话行（运行时留证）
    cy.get(SESSION_ROW_SEL).filter('[aria-selected="true"]').should('be.visible').then(($row) => {
      const rowKey = $row.attr('data-row-key') || ''
      const rowId = rowKey.replace(/^session:/, '')
      expect(rowId, '当前会话行应带会话 ID').to.be.a('string').and.not.be.empty
      cy.shot('03a-运行中-前')

      // When(触发动作 A)：右键会话行打开官方上下文菜单（菜单中有“归档会话”）
      cy.wrap($row).rightclick()
      cy.findByRole('menuitem', { name: ARCHIVE_MENU_RE }).should('be.visible')
      cy.shot('03b-会话菜单-后')

      // When(触发动作 B)：点“归档会话”；首次归档不带 stopActivity，被 workspace/session-active 拒绝
      cy.findByRole('menuitem', { name: ARCHIVE_MENU_RE }).click()
      cy.wait('@archiveReq').then((intercept) => {
        const reqBody = intercept.request.body
        expect(reqBody.method, '归档 RPC 方法名').to.eq('workspace/archiveSession')
        const req = reqBody.payload && reqBody.payload.args && reqBody.payload.args.request
        expect(req && req.sessionId, '首次归档目标会话').to.eq(rowId)
        expect(req && req.stopActivity, '首次归档不应携带 stopActivity').not.to.be.true
        expect(intercept.response.body.result.ok, '运行中归档首次应被拒绝').to.eq(false)
        const error = intercept.response.body.result.error
        expect(error.code, '错误码应为 workspace/session-active').to.eq('workspace/session-active')
        expect(error.details.sessionId, 'details.sessionId 应为当前会话').to.eq(rowId)
        expect(Array.isArray(error.details.activity), 'details.activity 应为数组').to.be.true
        expect(error.details.activity, '活动清单不应为空').to.have.length.greaterThan(0)
        expect(error.details.activity[0].kind, '首项活动种类应为 turn').to.eq('turn')
      })

      // Then(预期 A)：弹出官方确认框“停止并归档此会话？”，含说明、活动清单与按钮
      cy.contains(DIALOG_SEL, CONFIRM_TITLE_RE, { timeout: 20000 }).should('be.visible')
      cy.contains(DIALOG_SEL, DESC_RE, { timeout: 20000 }).should('be.visible')
      cy.get(`ul[aria-label="${ACTIVITY_LIST_ARIA}"]`, { timeout: 20000 }).should('be.visible')
      cy.contains(`ul[aria-label="${ACTIVITY_LIST_ARIA}"]`, /进行中的回合/).should('be.visible')
      cy.findByRole('button', { name: /^\s*取消\s*$/ }).should('be.visible')
      cy.findByRole('button', { name: CONFIRM_ACTION_RE }).should('be.visible')
      // 确认框为点击“停止并归档”前的界面留证（与 03b 菜单、04b 归档完成均是不同画面）
      cy.shot('04a-停止并归档确认框-前')

      // When(触发动作 C)：点确认框里的“停止并归档”
      cy.findByRole('button', { name: CONFIRM_ACTION_RE }).click()

      // Then(预期 C)：二次归档携带 stopActivity:true 成功，回传归档集合包含该会话
      cy.wait('@archiveReq').then((intercept) => {
        const reqBody = intercept.request.body
        const req = reqBody.payload && reqBody.payload.args && reqBody.payload.args.request
        expect(req && req.sessionId, '二次归档目标会话').to.eq(rowId)
        expect(req && req.stopActivity, '确认归档应携带 stopActivity:true').to.eq(true)
        expect(intercept.response.body.result.ok, '确认归档应成功').to.eq(true)
        expect(intercept.response.body.result.value.archivedSessionIds, '归档集合应包含目标会话').to.include(rowId)
      })

      // Then(预期 D)：确认框消失、当前列表中该会话行消失（已归档），顶部出现“已停止并归档”提示
      cy.get(DIALOG_SEL).should('not.exist')
      cy.get(`[data-row-key="session:${rowId}"]`).should('not.exist')
      cy.contains('已停止并归档', { timeout: 20000 }).should('be.visible')
      cy.shot('04b-归档完成-后')
      assertNoCrashes()
    })
  })
})