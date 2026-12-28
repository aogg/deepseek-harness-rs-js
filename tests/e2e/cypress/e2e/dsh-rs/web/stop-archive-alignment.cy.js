/**
 * E2E 测试：停止/归档官方 RC 对齐（feature=stop-archive-alignment）
 *
 * BDD 场景：
 *   S1 主会话停止：fake SSE 慢流式回复期间发送消息 → 出现“停止生成”按钮 → 点击停止 →
 *      `session.cancel` 返回 accepted，流终止、输入区恢复可编辑、会话进入已停止终态；记录该会话 ID 供 S3 复用。
 *   S2 运行中归档：会话运行中点“归档会话” → 后端按官方 RC 契约返回 `workspace/session-active`
 *      （details.sessionId / details.activity[0].kind=turn）→ 弹出官方 RC 确认框
 *      “停止并归档此会话？” → 点击“停止并归档” → 二次归档只带 stopActivity:true（不再带 stopSchedules:true）
 *      并成功，会话离开当前列表并进入归档视图。
 *   S3 已停止会话归档：S1 停止后的同一会话行菜单点“归档会话” → 不弹任何 dialog、不报错，
 *      归档直接成功，会话行离开列表，workspace.list.archivedSessionIds 包含该会话。
 *   S4 独立后台子代理 + 归档 stopActivity 清理：本 E2E fixture 未注册子代理 provider，未在界面
 *      拉起真实 running 子代理（NOT_RUN，见结果 md 未测范围）。
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 的 stop-archive-alignment
 * 分支独立进程拉起（fake 慢流式 SSE 回环服务、临时 DSH_HOME/工作区目录、settings.json 注入）；
 * 本用例经 cy.task('readState') 读取实例地址与工作区名。不访问外网；不使用固定 cy.wait(ms)，
 * 一律靠元素可见 / RPC 拦截 / 条件断言等待。选择器用角色/可访问名称/aria-label/可见文本，
 * 不用 CSS 类名与 DOM 层级。
 */

const SEND_RE = /Send message|发送消息/
const STOP_RE = /停止生成|Stop generating/
const NEW_SESSION_RE = /^New Session|新会话$/
const CONFIRM_ARCHIVE_RE = /停止并归档/
const VIEW_OPTIONS_RE = /视图选项|View options/
const ARCHIVED_FILTER_RE = /仅显示已归档|Archived only/
const DIALOG_SEL = '[role="dialog"], [role="alertdialog"]'
const CONFIRM_TITLE_RE = /停止并归档此会话？/
const ACTIVITY_LIST_ARIA = '将被停止的工作'
const DESC_PHRASE_RE = /仍有正在进行的工作|被停止的工作不会自动继续/
const STANDARD_PRESET_RE = /标准模式|Standard mode/
const PRESET_TRIGGER_RE = /空白模式|标准模式|Blank mode|Standard mode/

let state
// S1 已停止会话 ID，供 S3 复用定位（按会话 ID 定位，不影响 S2 运行中会话的前置）
let stoppedSessionId = null
// 页面错误收集（console.error / window error / unhandledrejection），按用例重置
let pageErrors = []

// 关掉首次引导弹窗（内测声明 / API Key 引导，可能不存在）；条件化轮询等待异步挂载，无弹窗不阻塞。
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

// 新会话页把 Agent 预设切到“标准模式”（空白模式不含完整工具集；仅在 hero 上存在预设触发器时切换）
function selectStandardPresetIfOnHero() {
  cy.get('body').then(($body) => {
    const $trigger = $body
      .find('button[aria-haspopup="menu"]')
      .filter((_, el) => PRESET_TRIGGER_RE.test((el.textContent || '').trim()))
      .first()
    if ($trigger.length === 0) return // 已在会话内（预设随会话固定）
    cy.wrap($trigger).should('be.visible').click()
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

// 断言页面无脚本崩溃类报错
function assertNoCrashes() {
  cy.wrap(null).then(() => {
    const bad = pageErrors.filter((msg) => /TypeError|ReferenceError|is not defined|crashed/i.test(msg))
    expect(bad, '页面不应出现脚本报错').to.have.length(0)
  })
}

// 回到一个新会话并确保 composer 就绪
function startFreshSession() {
  cy.visit(state.baseUrl)
  dismissOnboardingTolerant()
  cy.contains('button', NEW_SESSION_RE).first().should('be.visible').click()
  selectStandardPresetIfOnHero()
  cy.get('[data-composer-input]:not([readonly])').should('be.visible')
}

describe('dsh-rs Web 停止/归档官方 RC 对齐（stop-archive-alignment）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已拉起 fake 慢流式 SSE 模式的 dsh web（临时 DSH_HOME/工作区，动态回环端口）
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      state = info
      attachErrorCapture()
      cy.visit(state.baseUrl)
      dismissOnboardingTolerant()
      adoptWorkspace(state.workspaceName)
    })
  })

  after(() => {
    // 清理：killDsh 为占位任务（外部启动器在 Cypress 退出后结束 dsh、关闭 fake SSE、删除临时目录）
    cy.task('killDsh')
  })

  it('S1 主会话运行中停止：cancel 返回 accepted，流终止且输入区恢复可编辑', () => {
    // Given(前提条件)：新临时 DSH_HOME；已拦截 session.cancel RPC
    cy.intercept('POST', '**/api/session.cancel').as('cancelReq')
    startFreshSession()

    const prompt = '请持续输出慢流式测试内容，用于停止回归'

    // When(触发动作)：输入消息并发送（发送前留证）
    cy.shot('01a-发送消息-前')
    cy.get('[data-composer-input]:not([readonly])').should('be.visible').clear().type(prompt)
    cy.findByRole('button', { name: SEND_RE }).first().should('be.enabled').click()

    // Then(预期)：用户消息上屏，流式运行中“停止生成”按钮出现
    cy.get("[data-chat-flow-kind='user']", { timeout: 15000 }).should('contain.text', prompt)
    cy.findByRole('button', { name: STOP_RE }, { timeout: 15000 }).should('be.visible')
    cy.shot('01b-停止按钮出现-后')

    // When(触发动作)：点击“停止生成”按钮（点击前留证）
    cy.shot('02a-点击停止-前')
    cy.findByRole('button', { name: STOP_RE }).first().click()

    // Then(预期)：session.cancel 返回 accepted（不再阻塞等待清理/空闲）
    cy.wait('@cancelReq').then((intercept) => {
      expect(intercept.response.statusCode, 'cancel RPC HTTP 状态').to.eq(200)
      expect(intercept.response.body.result.ok, 'session.cancel 应返回 accepted').to.eq(true)
    })

    // Then(预期)：停止按钮消失，输入框恢复可编辑，会话进入已停止终态
    cy.findByRole('button', { name: STOP_RE }).should('not.exist')
    cy.get('[data-composer-input]:not([readonly])').should('be.visible')

    // Then(预期)：会话进入已停止终态，界面出现“已停止”
    cy.contains('已停止', { timeout: 15000 }).should('be.visible')
    cy.shot('02b-停止完成-后')

    // Then(预期)：记录当前已停止会话 ID，供 S3 按 ID 定位归档
    cy.get('[role="treeitem"][data-workspace-session-id][aria-selected="true"]', { timeout: 15000 })
      .then(($row) => {
        stoppedSessionId = $row.attr('data-workspace-session-id')
        expect(stoppedSessionId, '当前会话行应带有 session id').to.be.a('string')
      })
    assertNoCrashes()
  })

  it('S2 运行中归档：workspace/session-active 拒绝后弹出官方 RC 确认框，停止并归档后进入归档视图', () => {
    // Given(前提条件)：已拦截 workspace.archiveSession RPC；准备一个正在流式运行的会话
    cy.intercept('POST', '**/api/workspace.archiveSession').as('archiveReq')
    startFreshSession()

    const prompt = '归档对齐：请持续输出流式内容'
    cy.get('[data-composer-input]:not([readonly])').should('be.visible').clear().type(prompt)
    cy.findByRole('button', { name: SEND_RE }).first().should('be.enabled').click()
    cy.get("[data-chat-flow-kind='user']", { timeout: 15000 }).should('contain.text', prompt)
    cy.findByRole('button', { name: STOP_RE }, { timeout: 15000 }).should('be.visible')
    cy.shot('03a-归档前流式-前')

    // 读取当前选中会话行的 ID（data-workspace-session-id 为业务数据锚点）。
    // 注意：Cypress 命令排队执行，DOM 读取结果必须在 .then 回调内消费，避免模板字符串在
    // 命令排队阶段就把尚未赋值的 rowId 插值成 "undefined"。
    cy.get('[role="treeitem"][data-workspace-session-id]', { timeout: 15000 })
      .filter('[aria-selected="true"]')
      .then(($row) => {
        const rowId = $row.attr('data-workspace-session-id')
        expect(rowId, '当前会话行应带有 session id').to.be.a('string')

        // When(触发动作 A)：侧栏会话行菜单 → 归档会话。行操作按钮为 hover 才 display:inline-flex
        // 揭示（无头合成事件无法触发 CSS :hover），用 force 跳过可见性检查直接派发按钮 onClick，
        // 打开菜单（menuOpen 状态使行操作区显示）后再点击菜单项。
        cy.wrap($row)
          .find('button[aria-label^="会话"], button[aria-label^="Session"]')
          .click({ force: true })
        cy.findByRole('menuitem', { name: /归档会话|Archive session/ }).should('be.visible').click()

        // Then(预期 A)：首次归档不含 stopActivity；后端按官方 RC 契约返回 workspace/session-active
        cy.wait('@archiveReq').then((intercept) => {
          expect(intercept.request.body.payload.stopActivity, '首次归档不应携带 stopActivity').not.to.be.true
          expect(intercept.response.body.result.ok, '运行中归档首次应被拒绝').to.eq(false)
          const error = intercept.response.body.result.error
          expect(error.code, '错误码应为 workspace/session-active').to.eq('workspace/session-active')
          expect(error.details.sessionId, 'details.sessionId 应为当前会话 ID').to.eq(rowId)
          expect(Array.isArray(error.details.activity), 'details.activity 应为数组').to.be.true
          expect(error.details.activity, '活动清单不应为空').to.have.length.greaterThan(0)
          expect(error.details.activity[0].kind, '首项活动种类应为 turn').to.eq('turn')
        })

        // Then(预期 A)：官方 RC 确认框标题、description、活动清单与按钮可见
        cy.contains(DIALOG_SEL, CONFIRM_TITLE_RE, { timeout: 15000 }).should('be.visible')
        cy.contains(DIALOG_SEL, DESC_PHRASE_RE, { timeout: 15000 }).should('be.visible')
        cy.get(`ul[aria-label="${ACTIVITY_LIST_ARIA}"]`, { timeout: 15000 }).should('be.visible')
        cy.contains(`ul[aria-label="${ACTIVITY_LIST_ARIA}"]`, /进行中的回合/, { timeout: 15000 }).should('be.visible')
        cy.findByRole('button', { name: /^取消$/ }).should('be.visible')
        cy.findByRole('button', { name: CONFIRM_ARCHIVE_RE }).should('be.visible')
        cy.shot('03b-确认框出现-后')

        // When(触发动作 B)：点击“停止并归档”（确认前留证）
        cy.shot('04a-确认归档-前')
        cy.findByRole('button', { name: CONFIRM_ARCHIVE_RE }).click()

        // Then(预期 B)：二次归档只携带 stopActivity:true（不再带 stopSchedules:true），且归档成功
        cy.wait('@archiveReq').then((intercept) => {
          expect(intercept.request.body.payload.stopActivity, '确认归档应携带 stopActivity:true').to.eq(true)
          expect(intercept.request.body.payload.stopSchedules, '确认归档不应再携带 stopSchedules:true').not.to.be.true
          expect(intercept.response.body.result.ok, '确认归档应成功').to.eq(true)
        })

        // Then(预期 B)：当前列表中该会话行消失
        cy.get(`[data-workspace-session-id="${rowId}"]`).should('not.exist')

        // Then(预期 B)：公开 RPC workspace.list 的 archivedSessionIds 包含目标会话
        cy.request({
          method: 'POST',
          url: `${state.baseUrl}/api/workspace.list`,
          headers: { 'content-type': 'application/json' },
          body: { type: 'client-request', rpcId: 'e2e-list', method: 'workspace.list', payload: {} },
        }).then((res) => {
          expect(res.body.result.ok, 'workspace.list 应成功').to.eq(true)
          expect(res.body.result.value.archivedSessionIds, '归档集合应包含目标会话').to.include(rowId)
        })

        // When(触发动作 B2)：视图选项切到“仅显示已归档”
        cy.findByRole('button', { name: VIEW_OPTIONS_RE }).click()
        cy.findByRole('menuitem', { name: ARCHIVED_FILTER_RE }).click()

        // Then(预期 B2)：归档视图中该会话行重新出现
        cy.get(`[data-workspace-session-id="${rowId}"]`, { timeout: 15000 }).should('be.visible')
        cy.shot('04b-归档视图-后')
        assertNoCrashes()
      })
  })

  it('S3 已停止会话归档：不弹确认框，归档直接成功且会话离开列表', () => {
    // Given(前提条件)：S1 停止后的会话仍在当前列表；已拦截 workspace.archiveSession RPC
    expect(stoppedSessionId, 'S1 已停止会话 ID 应已记录').to.be.a('string')
    cy.intercept('POST', '**/api/workspace.archiveSession').as('archiveIdleReq')

    // When(触发动作)：重新加载主界面，过滤切到“全部对话”，按会话 ID 定位 S1 已停止会话行（归档前可见）
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()
    cy.findByRole('button', { name: VIEW_OPTIONS_RE }).click()
    cy.findByRole('menuitem', { name: /全部对话|All conversations/ }).click()
    cy.get(`[data-workspace-session-id="${stoppedSessionId}"]`, { timeout: 15000 }).should('be.visible')
    cy.shot('05a-空闲会话归档-前')

    // When(触发动作)：行菜单 → 归档会话（行操作按钮 hover 揭示，无头下 force 派发 onClick）
    cy.get(`[data-workspace-session-id="${stoppedSessionId}"]`, { timeout: 15000 })
      .then(($row) => {
        cy.wrap($row)
          .find('button[aria-label^="会话"], button[aria-label^="Session"]')
          .click({ force: true })
        cy.findByRole('menuitem', { name: /归档会话|Archive session/ }).should('be.visible').click()

        // Then(预期)：空闲/已停止会话归档不弹窗、不报错；归档 RPC 直接成功且不带 stopActivity:true
        cy.wait('@archiveIdleReq').then((intercept) => {
          expect(intercept.request.body.payload.sessionId, '归档目标应为 S1 已停止会话').to.eq(stoppedSessionId)
          expect(intercept.request.body.payload.stopActivity, '空闲会话归档不应携带 stopActivity').not.to.be.true
          expect(intercept.response.body.result.ok, '空闲会话归档应直接成功').to.eq(true)
        })
        cy.get(DIALOG_SEL, { timeout: 15000 }).should('not.exist')
        cy.contains(CONFIRM_TITLE_RE, { timeout: 15000 }).should('not.exist')

        // Then(预期)：切回“隐藏已归档”过滤，已归档会话行离开当前列表
        cy.findByRole('button', { name: VIEW_OPTIONS_RE }).click()
        cy.findByRole('menuitem', { name: /隐藏已归档|Hide archived/ }).click()
        cy.get(`[data-workspace-session-id="${stoppedSessionId}"]`).should('not.exist')

        // Then(预期)：公开 RPC 回读 archivedSessionIds 包含该会话
        cy.request({
          method: 'POST',
          url: `${state.baseUrl}/api/workspace.list`,
          headers: { 'content-type': 'application/json' },
          body: { type: 'client-request', rpcId: 'e2e-list-idle', method: 'workspace.list', payload: {} },
        }).then((res) => {
          expect(res.body.result.ok, 'workspace.list 应成功').to.eq(true)
          expect(res.body.result.value.archivedSessionIds, '归档集合应包含已停止会话').to.include(stoppedSessionId)
        })
        cy.shot('05b-归档完成-后')
        assertNoCrashes()
      })
  })
})
