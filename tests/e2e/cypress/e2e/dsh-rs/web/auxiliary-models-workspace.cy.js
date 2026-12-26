/**
 * E2E 测试：dsh-rs Web 辅助模型设置与多目录工作区（feature=auxiliary-models-workspace）
 *
 * BDD 场景：
 *   S1 模型设置「任务分工」页签：辅助模型区块（共享默认行、4 个槽位行、隐私提示、旧版任务分工）可见且无报错
 *   S2 共享默认辅助模型：修改为 deepseek-official/deepseek-flash + 推理等级 high → 保存 → settings.json 落盘 → 刷新后保留
 *   S3 任务槽位（标题）：改为使用主模型 primary → 保存 → settings.json 落盘 → 刷新后保留
 *   S4 多目录工作区：公开 RPC 创建工作区 → 侧栏菜单「工作区目录」→ 添加附加目录并保存 → workspace.list 落盘 → 刷新重开仍保留
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs（auxiliary-models-workspace profile）
 * 在独立进程拉起：全新临时 DSH_HOME（/tmp/dsh-e2e-auxiliary-models-workspace-*），预置仅含本地测试模型的
 * settings.json（deepseek-official: deepseek-flash / deepseek-pro，不访问外网），动态空闲回环端口。
 * 无固定 cy.wait(ms)；只用角色/aria-label/data 属性/可见文本选择器。
 */

const MODELS_SECTIONS = ['Models', '模型']

// 模型设置左侧导航：点击“模型”分节
function clickModelsSection() {
  cy.get('[data-shortcut-modal="settings"][role="dialog"] nav')
    .contains('button', new RegExp(`^\\s*(?:${MODELS_SECTIONS.join('|')})\\s*$`))
    .first()
    .should('be.enabled')
    .click()
}

// 打开设置面板（触发按钮可访问名称 Settings/设置）
function openSettingsPanel() {
  cy.get('button[aria-label="Settings"], button[aria-label="设置"]').first().click()
  cy.get('[data-shortcut-modal="settings"][role="dialog"]', { timeout: 15000 }).should('be.visible')
}

// 打开 设置 → 模型 → 任务分工（#dsh-model-tab-tasks）
function openModelTasksTab() {
  openSettingsPanel()
  clickModelsSection()
  cy.get('#dsh-model-tab-tasks', { timeout: 15000 }).should('be.visible').and('be.enabled').click()
  cy.get('#dsh-model-tab-tasks').should('have.attr', 'aria-selected', 'true')
  cy.get('#dsh-model-panel-tasks', { timeout: 15000 }).should('be.visible')
}

// 等辅助模型区块加载完成（非加载态），并断言无加载报错
function waitAuxiliaryModelsReady() {
  cy.get('[data-auxiliary-models]', { timeout: 15000 }).should('be.visible')
  cy.get('[data-auxiliary-models] [data-auxiliary-shared]', { timeout: 15000 }).should('be.visible')
  cy.get('[data-auxiliary-models] [role="alert"]').should('not.exist')
  cy.get('[data-auxiliary-models] select').should('have.length.greaterThan', 1).and('not.be.disabled')
}

// 关闭设置面板（Esc 由面板统一处理）
function closeSettingsPanel() {
  cy.get('[data-shortcut-modal="settings"][role="dialog"]').should('be.visible')
  cy.get('body').type('{esc}')
  cy.get('[data-shortcut-modal="settings"][role="dialog"]', { timeout: 15000 }).should('not.exist')
}

// 读取临时 DSH_HOME 下 settings.json 并解析（文件不存在返回 null）
function readSettingsJson(home) {
  return cy.task('readHomeFile', { home, rel: 'settings.json' }).then((raw) => (raw ? JSON.parse(raw) : null))
}

// 是否已在本轮 DSH_HOME 中处理过“内测声明”首次引导（该确认结果落盘，同一 home 后续刷新不再出现）
let onboardingHandled = false

// 打开页面并处理首次引导：首次进入等待内测声明弹窗并点击 Continue/继续（本 fixture 已配置本地模型密钥，
// 不会出现 API Key 引导弹窗）；之后刷新只等待主界面可交互。
function visitApp(baseUrl) {
  cy.visit(baseUrl)
  if (!onboardingHandled) {
    // Given(前提条件)：全新 DSH_HOME 首次进入会弹出内测声明（role=dialog，aria-label 含 Internal Testing Notice/内测声明）
    cy.get('[role="dialog"], [role="alertdialog"]', { timeout: 30000 }).should('be.visible')
    cy.contains('[role="dialog"] button, [role="alertdialog"] button', /^(Continue|继续)$/, { timeout: 15000 })
      .should('be.visible')
      .and('be.enabled')
      .click()
    onboardingHandled = true
  }
  // Then(预期结果)：引导弹窗不存在，#root 可交互，设置触发按钮可见
  cy.get('[role="dialog"], [role="alertdialog"]', { timeout: 15000 }).should('not.exist')
  cy.get('#root').should('not.have.attr', 'inert')
  cy.get('button[aria-label="Settings"], button[aria-label="设置"]', { timeout: 30000 }).first().should('be.visible')
}

// 侧栏工作区行 → 省略号操作菜单 →「工作区目录」弹窗可见
function openWorkspaceDirsDialog(title) {
  cy.contains('[role="treeitem"]', title, { timeout: 15000 }).should('be.visible').then(($row) => {
    const button = $row[0].querySelector('button[aria-label^="工作区“"], button[aria-label^="Workspace actions for"]')
    expect(button, '工作区行的省略号操作按钮应存在').not.to.be.null
    // 行操作按钮由 CSS :hover 显隐（无头环境无真实指针悬停），沿祖先链显现被隐藏的容器后按正常可见控件点击
    let node = button
    while (node && node !== $row[0]) {
      if (getComputedStyle(node).display === 'none') node.style.display = 'inline-flex'
      node = node.parentElement
    }
  })
  cy.get('button[aria-label^="工作区“"], button[aria-label^="Workspace actions for"]')
    .first()
    .should('be.visible')
    .click()
  cy.contains('[role="menuitem"]', /工作区目录|Workspace directories/, { timeout: 10000 }).should('be.visible').click()
  cy.contains('[role="dialog"]', /可添加多个本地目录|Attach additional local directories/, { timeout: 10000 }).should('be.visible')
}

// 通过公开 HTTP RPC 调用（POST /api/<method>，client-request envelope）
function rpc(baseUrl, method, payload, rpcId) {
  return cy.request({
    method: 'POST',
    url: `${baseUrl}/api/${method}`,
    headers: { 'content-type': 'application/json' },
    body: { type: 'client-request', rpcId, method, payload },
  })
}

let server

describe('dsh-rs Web 辅助模型与多目录工作区（auxiliary-models-workspace）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已在独立进程拉起真实 dsh web（全新临时 DSH_HOME + 本地模型 fixture）
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      server = info
    })
  })

  after(() => {
    // 清理：killDsh 为占位任务（外部启动器在 Cypress 退出后结束 dsh 并删除临时 DSH_HOME，含临时工作区目录）
    cy.task('killDsh')
  })

  it('S1 模型设置任务分工页签展示辅助模型区块与隐私提示', () => {
    // When(触发动作)：打开首页关闭引导 → 设置 → 模型 → 任务分工页签
    visitApp(server.baseUrl)
    openModelTasksTab()
    cy.shot('01-模型任务分工页签')

    // Then(预期结果)：辅助模型区块加载完成且无报错，共享默认行两个下拉可见可用
    waitAuxiliaryModelsReady()

    // Then：共享默认行含模型与推理等级两个下拉
    cy.get('[data-auxiliary-models] [data-auxiliary-shared] select')
      .should('have.length', 2)
      .and('be.visible')
    cy.get('[data-auxiliary-shared] select[aria-label="默认辅助模型 模型"], [data-auxiliary-shared] select[aria-label="Default auxiliary model Model"]')
      .should('be.visible')
    cy.get('[data-auxiliary-shared] select[aria-label="默认辅助模型 推理等级"], [data-auxiliary-shared] select[aria-label="Default auxiliary model Reasoning"]')
      .should('be.visible')

    // Then：4 个内置任务槽位行逐一看得到
    ;['session-title', 'timeline-report', 'auto-review', 'translation'].forEach((slotId) => {
      cy.get(`[data-auxiliary-slot="${slotId}"]`).should('be.visible')
    })
    cy.get('[data-auxiliary-models] [data-auxiliary-slot]').should('have.length', 4)

    // Then：隐私提示可见（标题/时间线/自动审查完全访问）
    cy.get('[data-auxiliary-notice="sessionLog"]').should('be.visible')
    cy.get('[data-auxiliary-notice="history"]').should('be.visible')
    cy.get('[data-auxiliary-notice="fullAccess"]').should('be.visible')

    // Then：旧版任务分工区块保留，页面无错误提示
    cy.get('[data-task-models]').should('be.visible')
    cy.get('[data-auxiliary-models] [role="alert"]').should('not.exist')
    cy.get('[data-task-models] [role="alert"]').should('not.exist')
    cy.shot('02-辅助模型区块')
  })

  it('S2 修改共享默认辅助模型与推理等级并落盘，刷新后保留', () => {
    // Given(前提条件)：进入模型设置任务分工页签，辅助模型区块就绪
    visitApp(server.baseUrl)
    openModelTasksTab()
    waitAuxiliaryModelsReady()

    // When(触发动作)：共享默认辅助模型选 deepseek-official/deepseek-flash，推理等级选 high
    cy.get('[data-auxiliary-shared] select[aria-label="默认辅助模型 模型"], [data-auxiliary-shared] select[aria-label="Default auxiliary model Model"]')
      .should('be.visible')
      .and('not.be.disabled')
      .select('route::deepseek-official::deepseek-flash')
      .should('have.value', 'route::deepseek-official::deepseek-flash')

    // Then：选中路由后模型目录提供 high 推理等级选项
    cy.get('[data-auxiliary-shared] select[aria-label="默认辅助模型 推理等级"], [data-auxiliary-shared] select[aria-label="Default auxiliary model Reasoning"]')
      .find('option[value="high"]')
      .should('exist')
    cy.get('[data-auxiliary-shared] select[aria-label="默认辅助模型 推理等级"], [data-auxiliary-shared] select[aria-label="Default auxiliary model Reasoning"]')
      .select('high')
      .should('have.value', 'high')
    cy.shot('03-共享默认-修改前')

    // When：点击“保存辅助模型”
    cy.contains('[data-auxiliary-models] button', /保存辅助模型|Save auxiliary models/).should('be.enabled').click()

    // Then：显示“已保存”，settings.json 写入 auxiliary-model 命名空间
    cy.get('[data-auxiliary-models] [role="status"]', { timeout: 15000 }).invoke('text').should('match', /已保存|Saved/)
    cy.get('[data-auxiliary-models] [role="alert"]').should('not.exist')
    cy.task('waitForSettings', {
      home: server.home,
      expect: { 'auxiliary-model.reasoningEffort': 'high' },
      timeoutMs: 15000,
    }).should('not.be.null')
    readSettingsJson(server.home).then((doc) => {
      expect(doc['auxiliary-model'], 'settings.json 的 auxiliary-model 命名空间').to.be.an('object')
      expect(doc['auxiliary-model'].model).to.deep.equal({ provider: 'deepseek-official', model: 'deepseek-flash' })
      expect(doc['auxiliary-model'].reasoningEffort).to.equal('high')
    })
    cy.get('[data-auxiliary-models]').scrollIntoView()
    cy.shot('04-共享默认-保存后')

    // When：关闭面板、刷新页面后重开模型任务分工
    closeSettingsPanel()
    visitApp(server.baseUrl)
    openModelTasksTab()
    waitAuxiliaryModelsReady()

    // Then：共享默认模型与推理等级控件值保留
    cy.get('[data-auxiliary-shared] select[aria-label="默认辅助模型 模型"], [data-auxiliary-shared] select[aria-label="Default auxiliary model Model"]')
      .should('have.value', 'route::deepseek-official::deepseek-flash')
    cy.get('[data-auxiliary-shared] select[aria-label="默认辅助模型 推理等级"], [data-auxiliary-shared] select[aria-label="Default auxiliary model Reasoning"]')
      .should('have.value', 'high')
    cy.shot('05-共享默认-刷新后保留')
  })

  it('S3 修改标题槽位为使用主模型并落盘，刷新后保留', () => {
    // Given(前提条件)：进入模型设置任务分工页签，辅助模型区块就绪
    visitApp(server.baseUrl)
    openModelTasksTab()
    waitAuxiliaryModelsReady()

    // When(触发动作)：标题槽位模型下拉改为“使用主模型”（primary）
    cy.get('[data-auxiliary-slot="session-title"] select[aria-label="标题 模型"], [data-auxiliary-slot="session-title"] select[aria-label="Titles Model"]')
      .should('be.visible')
      .and('not.be.disabled')
      .select('primary')
      .should('have.value', 'primary')

    // When：点击“保存辅助模型”
    cy.contains('[data-auxiliary-models] button', /保存辅助模型|Save auxiliary models/).should('be.enabled').click()

    // Then：显示已保存，settings.json 写入 auxiliary-model-session-title.model = "primary"
    cy.get('[data-auxiliary-models] [role="status"]', { timeout: 15000 }).invoke('text').should('match', /已保存|Saved/)
    cy.get('[data-auxiliary-models] [role="alert"]').should('not.exist')
    cy.task('waitForSettings', {
      home: server.home,
      expect: { 'auxiliary-model-session-title.model': 'primary' },
      timeoutMs: 15000,
    }).should('not.be.null')
    readSettingsJson(server.home).then((doc) => {
      expect(doc['auxiliary-model-session-title'], 'settings.json 的 auxiliary-model-session-title 命名空间').to.be.an('object')
      expect(doc['auxiliary-model-session-title'].model).to.equal('primary')
    })
    cy.get('[data-auxiliary-models]').scrollIntoView()
    cy.shot('06-标题槽位-保存后')

    // When：关闭面板、刷新页面后重开模型任务分工
    closeSettingsPanel()
    visitApp(server.baseUrl)
    openModelTasksTab()
    waitAuxiliaryModelsReady()

    // Then：标题槽位模型值仍为 primary
    cy.get('[data-auxiliary-slot="session-title"] select[aria-label="标题 模型"], [data-auxiliary-slot="session-title"] select[aria-label="Titles Model"]')
      .should('have.value', 'primary')
    cy.shot('07-标题槽位-刷新后保留')
  })

  it('S4 多目录工作区：添加附加目录并落盘，刷新重开仍保留', () => {
    const suffix = Date.now()
    const mainDir = `${server.home}/e2e-ws-main-${suffix}`
    const extraDir = `${server.home}/e2e-ws-extra-${suffix}`
    let workspaceId = ''
    let workspaceTitle = ''

    // Given(前提条件)：创建真实主目录/附加目录（Node 侧 mkdir），并通过公开 RPC workspace.create 创建工作区
    cy.task('makeDirs', { dirs: [mainDir, extraDir] }).its('dirs').should('deep.equal', [mainDir, extraDir])
    rpc(server.baseUrl, 'workspace.create', { path: mainDir }, '11111111-2222-4333-8444-555555555551').then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body.result.ok, 'workspace.create 应成功').to.eq(true)
      workspaceId = response.body.result.value.workspace.workspaceId
      workspaceTitle = response.body.result.value.workspace.title
      expect(response.body.result.value.workspace.path).to.eq(mainDir)
      expect(response.body.result.value.workspace.directories).to.deep.eq([mainDir])
    }).then(() => {
      // When(触发动作)：打开页面并关闭引导，侧栏出现该工作区行
      visitApp(server.baseUrl)
      openWorkspaceDirsDialog(workspaceTitle)

      // Then：弹窗出现，主目录只读输入等于工作区主目录
      cy.contains('[role="dialog"]', /可添加多个本地目录|Attach additional local directories/)
        .should('be.visible')
        .as('dirDialog')
      cy.get('@dirDialog')
        .find('input[aria-label="主目录"], input[aria-label="Main directory"]')
        .should('be.visible')
        .and('have.attr', 'readonly')
      cy.get('@dirDialog')
        .find('input[aria-label="主目录"], input[aria-label="Main directory"]')
        .should('have.value', mainDir)
      cy.shot('08-工作区目录弹窗')

      // When：点击“添加目录”，在“附加目录 1”输入附加目录绝对路径
      cy.get('@dirDialog').contains('button', /添加目录|Add directory/).should('be.enabled').click()
      cy.get('@dirDialog')
        .find('input[aria-label="附加目录 1"], input[aria-label="Extra directory 1"]')
        .should('be.visible')
        .and('not.be.disabled')
        .type(extraDir)
        .should('have.value', extraDir)
      cy.get('[data-workspace-directory="extra"] input').should('have.value', extraDir)
      cy.shot('09-添加附加目录后')

      // When：点击“保存目录”
      cy.get('@dirDialog').contains('button', /保存目录|Save directories/).should('be.enabled').click()

      // Then：保存成功（无报错、弹窗关闭），workspace.list 的 directories 同时包含主目录与附加目录
      cy.get('@dirDialog').find('[role="alert"]').should('not.exist')
      cy.contains(/可添加多个本地目录|Attach additional local directories/, { timeout: 15000 }).should('not.exist')
      rpc(server.baseUrl, 'workspace.list', {}, '11111111-2222-4333-8444-555555555552').then((listResponse) => {
        expect(listResponse.status).to.eq(200)
        expect(listResponse.body.result.ok).to.eq(true)
        const item = listResponse.body.result.value.items.find((row) => row.workspaceId === workspaceId)
        expect(item, 'workspace.list 应包含刚创建的工作区').to.be.an('object')
        expect(item.directories).to.deep.equal([mainDir, extraDir])
      })

      // When：刷新页面后重开该工作区的“工作区目录”弹窗
      visitApp(server.baseUrl)
      openWorkspaceDirsDialog(workspaceTitle)
      cy.contains('[role="dialog"]', /可添加多个本地目录|Attach additional local directories/)
        .should('be.visible')
        .as('dirDialog2')

      // Then：主目录与附加目录输入仍为保存的路径（持久化保留）
      cy.get('@dirDialog2')
        .find('input[aria-label="主目录"], input[aria-label="Main directory"]')
        .should('have.value', mainDir)
      cy.get('@dirDialog2')
        .find('input[aria-label="附加目录 1"], input[aria-label="Extra directory 1"]')
        .should('be.visible')
        .and('have.value', extraDir)
      cy.shot('10-保存目录后-刷新重开')
    })
  })
})