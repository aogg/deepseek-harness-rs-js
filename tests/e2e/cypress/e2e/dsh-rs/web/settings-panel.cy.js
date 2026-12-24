/**
 * E2E 测试：dsh-rs Web 设置面板（feature=settings-panel）浏览与参数配置
 *
 * BDD 场景：
 *   S1 打开设置面板：载入真实 dsh web → 关闭首次引导 → 点击设置触发按钮 → 面板标题/分节导航可见
 *   S2 逐分节浏览：依次打开通用/模型/记忆/协作/安全盾/应用权限/智能体预设/对话菜单/提醒分节并截图
 *   S3 安全盾参数修改：审批超时 + 两个策略下拉“配置前→修改→配置后”，控件值与 settings.json 落盘一致
 *   S4 子智能体默认值修改：协作分节折叠区内推理强度 + 轮次上限“配置前→修改→配置后”并落盘
 *   S5 持久化校验：关闭面板、刷新页面后重开，安全盾/子智能体值仍保留；目录选择方式写入 localStorage
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 在独立进程拉起（全新临时
 * DSH_HOME、动态回环端口），本用例经 cy.task('readState') 读取实例地址；只验证界面行为与落盘结果。
 * 无固定 cy.wait(ms)。
 */

// 分节导航文案（en / zh，按运行时实际可见文本容忍匹配）
const SECTIONS = {
  general: ['General', '通用设置'],
  models: ['Models', '模型'],
  memory: ['记忆与上下文'],
  'agent-teams': ['Collaboration', '协作'],
  security: ['安全盾'],
  'computer-permissions': ['应用权限'],
  'agent-presets': ['Agent presets', 'Agent 预设'],
  'mini-menu': ['Conversation menus', '小菜单设置'],
  reminders: ['提醒', 'Reminders'],
}

// S3/S4 目标值（离线可改，不访问外部模型服务）
const EXPECTED = {
  timeout: 180,
  unattended: 'allow-safe-only',
  risk: 'ask',
  reasoning: 'medium',
  maxTurns: 12,
}

// S5 目标值：与 S3/S4 刻意不同，证明刷新后保留的是本轮新写入的值
const PERSISTED = {
  timeout: 240,
  unattended: 'allow-all',
  risk: 'deny',
  reasoning: 'high',
  maxTurns: 16,
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// 在设置面板左侧导航中按文案（中/英任一）点击对应分节
function clickSection(labels) {
  const re = new RegExp(`^\\s*(?:${labels.map(escapeRegExp).join('|')})\\s*$`)
  cy.get('[data-shortcut-modal="settings"][role="dialog"] nav').contains('button', re).first().should('be.enabled').click()
}

// 打开设置面板：首页已关闭引导后，点击侧边栏设置触发按钮（可访问名称 Settings/设置）
function openSettingsPanel() {
  cy.get('button[aria-label="Settings"], button[aria-label="设置"]').first().click()
  cy.get('[data-shortcut-modal="settings"][role="dialog"]', { timeout: 15000 }).should('be.visible')
}

// 修改数字型设置：编辑草稿（本地）→ 失焦提交一次 settings.mutate → 等落盘与控件恢复可用
function setNumberSetting(selector, value, expectSettings) {
  cy.get(selector).should('be.visible').and('not.be.disabled')
  cy.get(selector).clear().type(String(value)).blur()
  cy.get(selector).should('not.be.disabled').and('have.value', String(value))
  cy.task('waitForSettings', {
    home: currentHome(),
    expect: expectSettings,
    timeoutMs: 10000,
  }).should('not.be.null')
}

let server

function currentHome() {
  return server ? server.home : ''
}

// 修改下拉型设置：等控件可用 → 选择 → 等落盘并恢复可用
function setSelectSetting(selector, value, expectSettings) {
  cy.get(selector).should('be.visible').and('not.be.disabled').select(value)
  cy.get(selector).should('not.be.disabled').and('have.value', value)
  cy.task('waitForSettings', {
    home: currentHome(),
    expect: expectSettings,
    timeoutMs: 10000,
  }).should('not.be.null')
}

describe('dsh-rs Web 设置面板（settings-panel）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已在独立进程拉起真实 dsh web（全新临时 DSH_HOME、动态空闲回环端口），
    // 用例经 readState 任务读取实例状态（baseUrl/home/port/pid）。
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      server = info
    })
  })

  after(() => {
    // 清理：killDsh 为占位任务（外部启动器在 Cypress 退出后结束 dsh 并删除临时 DSH_HOME）
    cy.task('killDsh')
  })

  it('S1 打开设置面板：标题与左侧分节导航可见', () => {
    // When(触发动作)：打开首页并关闭首次引导，点击设置触发按钮
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openSettingsPanel()

    // Then(预期结果)：面板为模态对话框，标题可见，左侧导航存在至少 5 个分节按钮
    cy.get('[data-shortcut-modal="settings"][role="dialog"]').should('be.visible')
    cy.get('[data-shortcut-modal="settings"] nav button').should('have.length.greaterThan', 5)
    cy.contains('[data-shortcut-modal="settings"] nav button', /General|通用设置|Models|模型|安全盾|记忆/)
      .should('be.visible')
    cy.shot('01-设置面板打开')
  })

  it('S2 逐分节浏览：各分节内容可见并截图（模型/账号类只展示不填写）', () => {
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openSettingsPanel()

    const walk = [
      { labels: SECTIONS.general, check: /Agent preset/, shot: '02-通用设置分节' },
      { labels: SECTIONS.models, check: /API connections/, shot: '03-模型分节' },
      { labels: SECTIONS.memory, check: /记忆与上下文/, shot: '04-记忆与上下文分节' },
      { labels: SECTIONS['agent-teams'], check: /Ad hoc subagent settings|临时子代理设置/, shot: '05-协作分节' },
      { labels: SECTIONS.security, check: /审批行为/, shot: '06-安全盾分节' },
      { labels: SECTIONS['computer-permissions'], check: /已观察目标/, shot: '07-应用权限分节' },
      { labels: SECTIONS['agent-presets'], check: /Standard mode/i, shot: '08-智能体预设分节' },
      { labels: SECTIONS['mini-menu'], check: /Choose which conversation tabs|选择.*会话/i, shot: '09-对话菜单分节' },
    ]

    walk.forEach((item) => {
      // When：点击左侧导航分节
      clickSection(item.labels)
      // Then：右侧内容区渲染出该分节的真实内容（按分节特征文案判定），截图留存
      cy.contains('[data-shortcut-modal="settings"]', item.check, { timeout: 15000 }).should('be.visible')
      cy.shot(item.shot)
    })

    // When：打开“提醒”分节（懒加载 dsh-schedule 插件）
    clickSection(SECTIONS.reminders)
    // Then：提醒管理界面加载完成（启用/停用按钮与“刷新”按钮可见），无报错提示、无加载占位
    cy.contains('[data-shortcut-modal="settings"] button', /启用提醒|停用提醒|Enable reminders|Disable reminders/, { timeout: 20000 })
      .should('be.visible')
    cy.contains('[data-shortcut-modal="settings"] button', /刷新|Refresh/).should('be.visible')
    cy.contains(/正在读取提醒…|Loading reminders…/).should('not.exist')
    cy.get('[data-shortcut-modal="settings"] [role="alert"]').should('not.exist')
    cy.shot('10-提醒分节')
  })

  it('S3 安全盾参数：配置前 → 修改 → 配置后，控件值与 settings.json 落盘一致', () => {
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openSettingsPanel()

    // When：进入安全盾分节，等待控件加载完成（非禁用），记录配置前控件状态
    clickSection(SECTIONS.security)
    cy.get('#security-timeout', { timeout: 15000 }).should('be.visible').and('not.be.disabled')
    cy.get('#security-unattended').should('not.be.disabled')
    cy.get('#security-risk').should('not.be.disabled')
    cy.get('#security-timeout').invoke('val').should('not.equal', String(EXPECTED.timeout))
    cy.get('#security-unattended').invoke('val').should('not.equal', EXPECTED.unattended)
    cy.get('#security-risk').invoke('val').should('not.equal', EXPECTED.risk)
    cy.shot('11-安全盾-配置前')

    // When：修改审批超时与两个策略下拉（数字框失焦提交、下拉选择即提交，均等落盘后再改下一项）
    setNumberSetting('#security-timeout', EXPECTED.timeout, { 'security.approvalTimeoutSeconds': EXPECTED.timeout })
    setSelectSetting('#security-unattended', EXPECTED.unattended, { 'security.unattendedPolicy': EXPECTED.unattended })
    setSelectSetting('#security-risk', EXPECTED.risk, { 'security.riskToolPolicy': EXPECTED.risk })

    // Then：控件值已变为所选值，且无校验报错
    cy.get('#security-timeout').should('have.value', String(EXPECTED.timeout))
    cy.get('#security-unattended').should('have.value', EXPECTED.unattended)
    cy.get('#security-risk').should('have.value', EXPECTED.risk)
    cy.get('[data-shortcut-modal="settings"] [role="alert"]').should('not.exist')
    cy.shot('12-安全盾-配置后')
  })

  it('S4 子智能体默认值：折叠区内推理强度 + 轮次上限修改并落盘', () => {
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openSettingsPanel()

    // When：进入协作分节，展开“临时子代理设置”折叠区
    clickSection(SECTIONS['agent-teams'])
    cy.contains('summary', /临时子代理设置|Ad hoc subagent settings/).should('be.visible').click()

    // Then：折叠区展开后子智能体默认值控件可见，记录配置前状态
    cy.get('#sub-defaultReasoningEffort', { timeout: 15000 }).should('be.visible')
    cy.get('#sub-maxTurns').should('be.visible')
    cy.get('#sub-defaultReasoningEffort').invoke('val').should('not.equal', EXPECTED.reasoning)
    cy.get('#sub-maxTurns').invoke('val').should('not.equal', String(EXPECTED.maxTurns))
    cy.shot('13-子智能体默认值-配置前')

    // When：修改推理强度（下拉）与轮次上限（数字框，失焦提交），均等落盘后再改下一项
    setSelectSetting('#sub-defaultReasoningEffort', EXPECTED.reasoning, { 'subagent.defaultReasoningEffort': EXPECTED.reasoning })
    setNumberSetting('#sub-maxTurns', EXPECTED.maxTurns, { 'subagent.maxTurns': EXPECTED.maxTurns })

    // Then：控件值已变为所选值，且无报错
    cy.get('#sub-defaultReasoningEffort').should('have.value', EXPECTED.reasoning)
    cy.get('#sub-maxTurns').should('have.value', String(EXPECTED.maxTurns))
    cy.get('[data-shortcut-modal="settings"] [role="alert"]').should('not.exist')
    cy.shot('14-子智能体默认值-配置后')
  })

  it('S5 持久化校验：关闭面板刷新页面后变更仍保留，目录选择方式写入 localStorage', () => {
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openSettingsPanel()

    // Given：先经 UI 修改安全盾与子智能体默认值（本轮用与 S3/S4 不同的新值，自包含不依赖前面场景）
    clickSection(SECTIONS.security)
    cy.get('#security-timeout', { timeout: 15000 }).should('be.visible').and('not.be.disabled')
    setNumberSetting('#security-timeout', PERSISTED.timeout, { 'security.approvalTimeoutSeconds': PERSISTED.timeout })
    setSelectSetting('#security-unattended', PERSISTED.unattended, { 'security.unattendedPolicy': PERSISTED.unattended })
    setSelectSetting('#security-risk', PERSISTED.risk, { 'security.riskToolPolicy': PERSISTED.risk })

    clickSection(SECTIONS['agent-teams'])
    cy.contains('summary', /临时子代理设置|Ad hoc subagent settings/).should('be.visible').click()
    cy.get('#sub-defaultReasoningEffort', { timeout: 15000 }).should('be.visible')
    setSelectSetting('#sub-defaultReasoningEffort', PERSISTED.reasoning, { 'subagent.defaultReasoningEffort': PERSISTED.reasoning })
    setNumberSetting('#sub-maxTurns', PERSISTED.maxTurns, { 'subagent.maxTurns': PERSISTED.maxTurns })

    // When：按 Esc 关闭面板（面板打开时焦点在关闭按钮上，Esc 由面板统一处理）并刷新页面后重新打开设置
    cy.get('[data-shortcut-modal="settings"][role="dialog"]').should('be.visible')
    cy.get('body').type('{esc}')
    cy.get('[data-shortcut-modal="settings"][role="dialog"]', { timeout: 15000 }).should('not.exist')
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openSettingsPanel()

    // Then：刷新后安全盾值仍保留
    clickSection(SECTIONS.security)
    cy.get('#security-timeout', { timeout: 15000 }).should('be.visible').and('have.value', String(PERSISTED.timeout))
    cy.get('#security-unattended').should('have.value', PERSISTED.unattended)
    cy.get('#security-risk').should('have.value', PERSISTED.risk)
    cy.shot('15-持久化-刷新后安全盾')

    // Then：刷新后子智能体默认值仍保留
    clickSection(SECTIONS['agent-teams'])
    cy.contains('summary', /临时子代理设置|Ad hoc subagent settings/).should('be.visible').click()
    cy.get('#sub-defaultReasoningEffort', { timeout: 15000 }).should('have.value', PERSISTED.reasoning)
    cy.get('#sub-maxTurns').should('have.value', String(PERSISTED.maxTurns))
    cy.shot('16-持久化-刷新后子智能体')

    // Then：通用设置目录选择方式写入 localStorage（不落 settings.json）
    clickSection(SECTIONS.general)
    cy.get('[aria-label="Selection method"], [aria-label="选择方式"]', { timeout: 15000 })
      .first()
      .should('be.visible')
      .click()
    cy.contains('[role="menuitem"]', /System File Explorer|系统资源管理器/).first().click()
    cy.window().then((win) => {
      expect(win.localStorage.getItem('dsh.directory-picker-mode')).to.equal('native')
    })
    cy.shot('17-目录选择方式-localStorage')
  })
})