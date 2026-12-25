/**
 * E2E 测试：流式滚动跟随与阅读位置保持（feature=chat-scroll-streaming）
 *
 * BDD 场景：
 *   S1 流式运行中向上滚轮：阅读位置保持、不回弹到底、历史窗口不塌缩、无 afterSeq 历史翻页请求
 *   S2 流式运行中向下滚轮：无 afterSeq 请求风暴，回底自动恢复 following 并钉住流式增长
 *   S3 pointer/回到底部按钮/发送新消息：按下态不回底、松手停留、按钮归位、新消息自动滚底
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 的 chat-scroll-streaming
 * 模式独立进程拉起（fake SSE 回环服务、临时 DSH_HOME/工作区目录、settings.json 注入）；
 * 本用例经 cy.task('readState') 读取实例地址与工作区名。单实例共享临时 DSH_HOME，
 * 每个 it 新建独立会话并发送自己的消息，场景数据互不污染。无固定 cy.wait(ms)；
 * 0.5s/1.7s 等时间点由 cy.task('sampleTimer') 计时采样，不作为就绪等待。
 */

// 滚动容器测量锚点：仅用于读取 scrollTop/scrollHeight/clientHeight，不作为样式/结构定位依据。
const SCROLL_SEL = '[data-conversation-scroll]'
// 阅读位置判定阈值（px）
const READING_GAP = 50
const PIN_TOLERANCE = 2
// 活跃流式输出期间的钉底容差：分块持续增长时，滚动写回与渲染存在短暂滞后，
// 40px 以内视为仍钉在底部（不 stranded 在阅读位置）。
const STREAM_PIN_TOLERANCE = 40
// 活跃流式下贴近尾部的最大允许滞后（px，约 3.3 行）：用于复合流程（阅读→回底→新消息）
// 长 transcript 场景；超过该值且回底按钮出现才判定脱离尾部。
const ACTIVE_STREAM_GAP = 80
const WHEEL_X = 720
const WHEEL_Y = 450

let state

// 读取当前滚动容器指标（top/floor/scrollHeight/clientHeight/回底按钮可见性）
// 回底按钮仅在控制器判定“离开底部”时挂载，是业务自身的 following/atBottom 信号。
function readMetrics() {
  return cy.get(SCROLL_SEL).then(($el) => {
    const e = $el[0]
    const doc = e.ownerDocument
    const btn = doc.querySelector('[aria-label="Back to bottom"], [aria-label="回到底部"]')
    const showToBottom = !!btn && btn.getClientRects().length > 0
    return {
      top: e.scrollTop,
      floor: Math.max(0, e.scrollHeight - e.clientHeight),
      gap: Math.max(0, Math.max(0, e.scrollHeight - e.clientHeight) - e.scrollTop),
      sh: e.scrollHeight,
      ch: e.clientHeight,
      showToBottom,
    }
  })
}

// 收集本次运行已捕获的 history 请求（session.history / subagent.history），带 afterSeq 即为翻页请求
function historyCallsWithAfterSeq() {
  return cy.get('@historySession.all').then((sessionCalls) => {
    return cy.get('@historySubagent.all').then((subagentCalls) => {
      const all = [...sessionCalls, ...subagentCalls]
      return all
        .map((call) => {
          const body = call.request && call.request.body
          const afterSeq = body && body.payload ? body.payload.afterSeq : undefined
          return { url: call.request.url, afterSeq }
        })
        .filter((item) => item.afterSeq !== undefined)
    })
  })
}

// 条件化向下滚轮循环：接近 live 底部即停止，迭代上限兜底防死循环
function scrollDownUntilBottom(iter = 0) {
  if (iter >= 30) return
  readMetrics().then((m) => {
    if (m.top >= m.floor - PIN_TOLERANCE) return
    cy.get(SCROLL_SEL).trigger('wheel', { deltaY: 400, clientX: WHEEL_X, clientY: WHEEL_Y, bubbles: true })
    scrollDownUntilBottom(iter + 1)
  })
}

// 条件化向上滚轮循环：进入阅读位置（离开底部 200px）即停止，迭代上限兜底
function scrollUpToReading(iter = 0) {
  if (iter >= 30) return
  readMetrics().then((m) => {
    if (m.floor - m.top >= 200) return
    cy.get(SCROLL_SEL).trigger('wheel', { deltaY: -240, clientX: WHEEL_X, clientY: WHEEL_Y, bubbles: true })
    scrollUpToReading(iter + 1)
  })
}

// 容错版引导关闭：内测声明 / API Key 引导弹窗均为可选——本场景 settings.json 已内置模型，
// 不会出现“Add an API key”弹窗。条件化轮询（上限 8s）等待弹窗异步挂载；隐藏弹窗壳不计入；
// 无弹窗时不阻塞主界面。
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

// 新会话发送一条消息，等待流式内容足够高且视图 following 钉在底部
function openNewSessionAndSend(prompt) {
  // When(触发动作)：侧边栏进入新会话并在输入框发送消息
  cy.contains('button', /^New Session|新会话$/).first().should('be.visible').click()
  cy.get('[data-composer-input]:not([readonly])').should('be.visible').type(prompt)
  cy.findByRole('button', { name: /Send message|发送消息/ }).first().should('be.enabled').click()

  // Then(预期结果)：流式内容持续增长，视口钉在 live 底部（条件断言轮询，不用固定等待）
  cy.get(SCROLL_SEL).should(($el) => {
    const e = $el[0]
    const floor = Math.max(0, e.scrollHeight - e.clientHeight)
    expect(floor, '流式内容高度应增长到足够大').to.be.greaterThan(600)
    expect(e.scrollTop, 'following 状态应钉在 live 底部').to.be.closeTo(floor, PIN_TOLERANCE)
  }, { timeout: 30000 })
}

describe('dsh-rs Web 流式滚动跟随与阅读位置保持（chat-scroll-streaming）', () => {
  beforeEach(() => {
    // 网络层拦截：历史翻页请求（session.history / subagent.history），读取请求体 afterSeq；
    // 每个用例前重新注册，保证别名在该用例内可用。
    cy.intercept('POST', '**/api/session.history').as('historySession')
    cy.intercept('POST', '**/api/subagent.history').as('historySubagent')
  })

  before(() => {
    // Given(前提条件)：外部启动器已拉起 fake SSE 模式的 dsh web（临时 DSH_HOME/工作区，动态回环端口）
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      state = info

      cy.visit(state.baseUrl)
      dismissOnboardingTolerant()
      adoptWorkspace(state.workspaceName)
      cy.shot('01-首页与工作区就绪')
    })
  })

  after(() => {
    // 清理：killDsh 为占位任务（外部启动器在 Cypress 退出后结束 dsh、关闭 fake SSE、删除临时目录）
    cy.task('killDsh')
  })

  it('S1 流式向上滚轮：阅读位置保持，不回弹、不塌缩、无 afterSeq 翻页请求', () => {
    // Given(前提条件)：新会话正在流式输出，视图 following；记录基线滚动指标与历史请求基线
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()
    openNewSessionAndSend('请开始流式输出测试内容')

    let baseline
    readMetrics().then((m) => { baseline = m })
    historyCallsWithAfterSeq().then((beforeCalls) => {
      expect(beforeCalls, '动作前不应已有带 afterSeq 的翻页请求').to.have.length(0)
    })

    // When(触发动作)：在滚动容器上连续向上滚轮，进入阅读态
    cy.get(SCROLL_SEL).trigger('wheel', { deltaY: -120, clientX: WHEEL_X, clientY: WHEEL_Y, bubbles: true })
    cy.get(SCROLL_SEL).trigger('wheel', { deltaY: -120, clientX: WHEEL_X, clientY: WHEEL_Y, bubbles: true })
    cy.get(SCROLL_SEL).trigger('wheel', { deltaY: -120, clientX: WHEEL_X, clientY: WHEEL_Y, bubbles: true })
    cy.get(SCROLL_SEL).trigger('wheel', { deltaY: -120, clientX: WHEEL_X, clientY: WHEEL_Y, bubbles: true })

    // 采样点 1：动作后约 0.5s（sampleTimer 仅用于采样时间点，非就绪等待）
    cy.task('sampleTimer', { ms: 500 })
    let sample1
    readMetrics().then((m) => { sample1 = m })

    // 采样点 2：动作后约 1.7s（500ms + 1200ms）
    cy.task('sampleTimer', { ms: 1200 })
    let sample2
    readMetrics().then((m) => { sample2 = m })

    // Then(预期结果)：两个采样点都停留在阅读位置，未回弹到底部，两点漂移很小
    cy.wrap(null).then(() => {
      expect(sample1.top, '0.5s 采样：应离开底部停留阅读位').to.be.lessThan(sample1.floor - READING_GAP)
      expect(sample2.top, '1.7s 采样：应离开底部停留阅读位').to.be.lessThan(sample2.floor - READING_GAP)
      expect(Math.abs(sample2.top - sample1.top), '阅读位置应稳定，两点漂移 < 80px').to.be.lessThan(80)
      // 历史窗口不塌缩：scrollHeight 单调不减、floor 不回退
      expect(sample2.sh, 'scrollHeight 不应塌缩').to.be.greaterThanOrEqual(sample1.sh)
      expect(sample2.floor, 'floor 不应回退').to.be.greaterThanOrEqual(sample1.floor - 1)
    })
    cy.shot('02-S1-滚轮向上后阅读位置')

    // Then(预期结果)：期间无带 afterSeq 的 history 翻页请求
    historyCallsWithAfterSeq().then((calls) => {
      expect(calls, '向上滚轮阅读期间不应触发 afterSeq 历史翻页').to.have.length(0)
    })

    // Then(预期结果)：流式仍在增长（后续采样 floor 大于基线）
    cy.task('sampleTimer', { ms: 800 })
    readMetrics().then((m) => {
      expect(m.floor, '流式输出应继续增长').to.be.greaterThan(baseline.floor)
    })
    cy.shot('03-S1-1.7s 采样仍停留阅读位')
  })

  it('S2 流式向下滚轮：无 afterSeq 风暴，回底自动恢复 following 并钉住增长', () => {
    // Given(前提条件)：新会话正在流式输出，视图 following；记录历史请求基线
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()
    openNewSessionAndSend('请继续流式输出测试内容')
    historyCallsWithAfterSeq().then((beforeCalls) => {
      expect(beforeCalls, '动作前不应已有带 afterSeq 的翻页请求').to.have.length(0)
    })

    // When(触发动作)：连续向下滚轮，直到接近 live 底部（条件化循环，上限 30 次）
    scrollDownUntilBottom()

    // 采样点 1：回底后约 0.6s
    cy.task('sampleTimer', { ms: 600 })
    let down1
    readMetrics().then((m) => { down1 = m })

    // 采样点 2：约 1.8s
    cy.task('sampleTimer', { ms: 1200 })
    let down2
    readMetrics().then((m) => { down2 = m })

    // Then(预期结果)：向下滚轮过程不产生 afterSeq 翻页请求风暴
    // 阈值 ≤1：向下手势不触发 newer 追页；仅在真底部 returnLatest，新单会话 liveTail 为真时走无请求快路径
    historyCallsWithAfterSeq().then((calls) => {
      expect(calls, '向下滚轮不应触发连续 afterSeq 翻页（阈值 ≤1）').to.have.lengthOf.at.most(1)
    })

    // Then(预期结果)：回底后恢复 following，两个采样点都钉在底部，且流式继续增长、高度不塌缩
    cy.wrap(null).then(() => {
      cy.task('debugRecord', { label: 's2-down1', data: down1 })
      cy.task('debugRecord', { label: 's2-down2', data: down2 })
      expect(down1.top, '0.6s 采样：应回到 live 底部').to.be.closeTo(down1.floor, STREAM_PIN_TOLERANCE)
      expect(down2.top, '1.8s 采样：应钉在 live 底部').to.be.closeTo(down2.floor, STREAM_PIN_TOLERANCE)
      expect(down2.floor, '流式输出应继续增长').to.be.greaterThan(down1.floor)
      expect(down2.sh, 'scrollHeight 不应塌缩').to.be.greaterThanOrEqual(down1.sh)
    })
    cy.shot('05-S2-恢复 following 钉住增长')
  })

  it('S3 pointer 交互 / 回到底部按钮 / 发送新消息自动滚底', () => {
    // Given(前提条件)：新会话正在流式输出，先向上滚轮进入阅读态
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()
    openNewSessionAndSend('请再开始流式输出测试内容')
    scrollUpToReading()

    let readingBefore
    readMetrics().then((m) => { readingBefore = m; cy.task('debugRecord', { label: 's3-reading', data: m }) })
    cy.shot('06-S3-pointer 按下停留阅读位')

    // When(触发动作 A)：在滚动容器自身上 pointerdown（滚动条/指针按下态），保持按下后再 pointerup
    cy.get(SCROLL_SEL).then(($el) => {
      const rect = $el[0].getBoundingClientRect()
      cy.wrap({ width: rect.width, height: rect.height, top: rect.top, left: rect.left })
    })
    cy.get(SCROLL_SEL).trigger('pointerdown', { bubbles: true, clientX: WHEEL_X, clientY: WHEEL_Y })
    cy.task('sampleTimer', { ms: 200 })
    let held
    readMetrics().then((m) => { held = m })
    cy.get(SCROLL_SEL).trigger('pointerup', { bubbles: true })

    // Then(预期 A)：按下期间与松手后都不被强制回底，仍停留在阅读位置
    cy.wrap(null).then(() => {
      expect(held.top, 'pointer 按下期间不应被强制回底').to.be.lessThan(held.floor - 100)
    })
    cy.task('sampleTimer', { ms: 300 })
    let afterUp
    readMetrics().then((m) => { afterUp = m })
    cy.wrap(null).then(() => {
      cy.task('debugRecord', { label: 's3-after-up', data: afterUp })
      expect(afterUp.top, '松手后应停留在阅读位置').to.be.lessThan(afterUp.floor - 100)
      expect(readingBefore, '阅读位置基线已记录').to.be.an('object')
    })

    // When(触发动作 B)：点击右下角“回到底部”按钮
    cy.get('[aria-label="Back to bottom"], [aria-label="回到底部"]').should('be.visible').click()

    // Then(预期 B)：回到 live 底部并恢复 following（条件断言轮询，活跃流式下用放宽容差）
    cy.get(SCROLL_SEL).should(($el) => {
      const e = $el[0]
      const floor = Math.max(0, e.scrollHeight - e.clientHeight)
      expect(e.scrollTop, '点击回到底部后应钉在 live 底部').to.be.closeTo(floor, STREAM_PIN_TOLERANCE)
    }, { timeout: 15000 })
    readMetrics().then((m) => cy.task('debugRecord', { label: 's3-after-back', data: m }))
    cy.shot('07-S3-回到底部按钮归位')

    // When(触发动作 C)：发送一条新消息（真实数据，fake SSE 继续流式输出）
    cy.get('[data-composer-input]:not([readonly])').should('be.visible').type('请接着流式输出')
    cy.findByRole('button', { name: /Send message|发送消息/ }).first().should('be.enabled').click()

    // Then(预期 C)：新 turn 自动滚底，视口钉在底部并随增长保持钉住（三个条件采样）
    cy.get(SCROLL_SEL).should(($el) => {
      const e = $el[0]
      const floor = Math.max(0, e.scrollHeight - e.clientHeight)
      expect(e.scrollTop, '新消息发送后应自动滚底').to.be.closeTo(floor, STREAM_PIN_TOLERANCE)
    }, { timeout: 30000 })
    let pinned1
    readMetrics().then((m) => { pinned1 = m; cy.task('debugRecord', { label: 's3-pinned1', data: m }) })
    cy.task('sampleTimer', { ms: 600 })
    let pinned2
    readMetrics().then((m) => { pinned2 = m; cy.task('debugRecord', { label: 's3-pinned2', data: m }) })
    cy.task('sampleTimer', { ms: 600 })
    let pinned3
    readMetrics().then((m) => { pinned3 = m; cy.task('debugRecord', { label: 's3-pinned3', data: m }) })
    cy.task('sampleTimer', { ms: 600 })
    let pinned4
    readMetrics().then((m) => { pinned4 = m; cy.task('debugRecord', { label: 's3-pinned4', data: m }) })
    cy.wrap(null).then(() => {
      // 回底按钮不出现：控制器自身发布的 atBottom 信号仍为“在尾部”，未退回到阅读态；
      // 活跃流式下大段内容分块渲染存在短暂滞后，gap 以 80px（约 3.3 行）为活跃流上限，
      // 超过该值且回底按钮出现才视为脱离尾部。
      expect(pinned2.showToBottom, 'pinned2 回底按钮不应出现（仍在尾部）').to.be.false
      expect(pinned3.showToBottom, 'pinned3 回底按钮不应出现（仍在尾部）').to.be.false
      expect(pinned4.showToBottom, 'pinned4 回底按钮不应出现（仍在尾部）').to.be.false
      expect(pinned2.gap, 'pinned2 应贴近 live 尾部').to.be.lessThan(ACTIVE_STREAM_GAP)
      expect(pinned3.gap, 'pinned3 应贴近 live 尾部').to.be.lessThan(ACTIVE_STREAM_GAP)
      expect(pinned4.gap, 'pinned4 应贴近 live 尾部').to.be.lessThan(ACTIVE_STREAM_GAP)
      expect(pinned4.floor, '新 turn 流式应继续增长').to.be.greaterThan(pinned1.floor)
    })
    cy.shot('08-S3-发送新消息自动滚底')
  })
})
