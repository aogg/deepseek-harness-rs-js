/**
 * E2E 测试：dsh-rs 设置分区「界面主题」切换（feature=dsh-rs-settings-theme）
 *
 * BDD 场景：
 *   S1 默认官方主题：载入真实 dsh web → 关闭引导 → 打开设置 → 进入 dsh-rs 分区；
 *      两个主题单选存在，官方默认选中，html[data-dsh-rs-theme]=official，卡片/选项圆角非 0。
 *   S2 切换到「现在的」并刷新保持：点击「现在的」→ html 属性 current、localStorage=dsh.dsh-rs.theme=current，
 *      旧主题圆角仍非 0；刷新页面后重开设置，主题仍保持 current。
 *   S3 切回官方并刷新保持：点击「官方」→ html 属性/localStorage=official；刷新后仍保持 official。
 *
 * 说明：Cypress 在每个用例开始前会清空浏览器 localStorage，因此“选择 → 刷新持久化”必须在
 * 同一个用例内完成；跨用例不复用前一个用例写入的 localStorage。
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs（dsh-rs-settings-theme profile）
 * 在独立进程拉起（全新临时 DSH_HOME、动态空闲回环端口，预置本地测试模型 fixture），本用例经
 * cy.task('readState') 读取实例地址。只验证界面行为与本地持久化，不写数据库、不访问外网；无固定 cy.wait(ms)。
 */

const THEME_STORAGE_KEY = 'dsh.dsh-rs.theme'

// 设置面板对话框（与既有 settings-panel 用例同一宿主结构）
const SETTINGS_DIALOG = '[data-shortcut-modal="settings"][role="dialog"]'
// dsh-rs 分区根节点 / 主题卡片 / 单选组（业务插件同名测试钩子）
const DSH_RS_SECTION = '[data-dsh-rs-settings="1"]'
const THEME_CARD = '[data-dsh-rs-theme-card="1"]'
const THEME_GROUP = '[role="radiogroup"][aria-label="界面主题"]'

// 收集本场景的 console.error 与 pageerror，afterEach 断言为空
let runtimeErrors = []

// 主题单选项（role=radio + 业务钩子属性，不使用 CSS 类名）
function themeOption(themeId) {
  return cy.get(`${THEME_GROUP} [role="radio"][data-dsh-rs-theme-option="${themeId}"]`)
}

// 计算样式圆角断言：四角圆角值均 > 0px
function assertRadiusNonZero(selector, label) {
  cy.get(selector).should('be.visible').invoke('css', 'border-radius').then((radius) => {
    const corners = String(radius).trim().split(/\s+/).map((c) => parseFloat(c))
    expect(corners.length, `${label} 圆角角数`).to.be.greaterThan(0)
    corners.forEach((value, index) => {
      expect(value, `${label} 第 ${index + 1} 角圆角`).to.be.greaterThan(0)
    })
  })
}

// 打开设置面板：点击侧边栏 Settings/设置 触发按钮，等待设置对话框可见
function openSettingsPanel() {
  cy.get('button[aria-label="Settings"], button[aria-label="设置"]').first().should('be.visible').click()
  cy.get(SETTINGS_DIALOG, { timeout: 15000 }).should('be.visible')
}

// 进入 dsh-rs 分区：点击设置面板左侧导航文案为 dsh-rs 的按钮，等待分区内容可见
function openDshRsSection() {
  cy.get(`${SETTINGS_DIALOG} nav`).contains('button', 'dsh-rs').first().should('be.visible').click()
  cy.get(DSH_RS_SECTION, { timeout: 15000 }).should('be.visible')
}

// 读取 localStorage 中的主题值（未写入时为 null，业务侧回退 official）
function readStoredTheme() {
  return cy.window().then((win) => win.localStorage.getItem(THEME_STORAGE_KEY))
}

describe('dsh-rs Web 设置分区「界面主题」（dsh-rs-settings-theme）', () => {
  let server

  before(() => {
    // Given(前提条件)：外部启动器已在独立进程拉起真实 dsh web（全新临时 DSH_HOME、动态空闲端口）
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      server = info
    })
  })

  beforeEach(() => {
    runtimeErrors = []
    // 捕获浏览器 console.error 与未捕获异常（pageerror），供 afterEach 断言
    cy.on('console', (type, message) => {
      if (type === 'error') runtimeErrors.push(`console.error: ${String(message)}`)
    })
    cy.on('pageerror', (error) => {
      runtimeErrors.push(`pageerror: ${error && error.message ? error.message : String(error)}`)
    })
  })

  afterEach(() => {
    // Then(预期结果)：本场景无 console.error / pageerror 脚本报错
    expect(runtimeErrors, '本场景 console.error / pageerror 列表').to.deep.equal([])
  })

  after(() => {
    // 清理：killDsh 为占位任务；外部启动器在 Cypress 退出后结束自有 dsh 并删除临时 DSH_HOME
    cy.task('killDsh')
  })

  it('S1 全新环境默认官方主题：单选选中、html 属性与圆角正确', () => {
    // When(触发动作)：打开首页并关闭首次引导，打开设置面板
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    cy.shot('01a-打开设置面板-前')
    openSettingsPanel()

    // Then(预期结果)：设置对话框可见，左侧导航存在分节按钮
    cy.get(`${SETTINGS_DIALOG} nav button`).should('have.length.greaterThan', 5)
    cy.shot('01b-打开设置面板-后')

    // When(触发动作)：点击左侧导航 dsh-rs 分区
    cy.shot('02a-进入dsh-rs分区-前')
    openDshRsSection()

    // Then(预期结果)：分区内容与「界面主题」单选组可见
    cy.contains(DSH_RS_SECTION, '界面主题').should('be.visible')
    cy.get(THEME_GROUP).should('be.visible')
    cy.shot('02b-进入dsh-rs分区-后')

    // Then(预期结果)：默认选中「官方」，html 属性为 official；本地未写入时回退 official
    cy.shot('03a-校验默认官方主题-前')
    cy.get(`${THEME_GROUP} [role="radio"]`).should('have.length', 2)
    themeOption('official').should('have.attr', 'aria-checked', 'true')
    themeOption('current').should('have.attr', 'aria-checked', 'false')
    cy.get('html').should('have.attr', 'data-dsh-rs-theme', 'official')
    readStoredTheme().should('be.oneOf', [null, 'official'])

    // Then(预期结果)：官方主题下卡片与官方选项四角圆角均 > 0px（官方 0.4 主题变量生效）
    assertRadiusNonZero(THEME_CARD, '主题卡片')
    assertRadiusNonZero(`${THEME_GROUP} [data-dsh-rs-theme-option="official"]`, '官方主题选项')
    cy.shot('03b-校验默认官方主题-后')
  })

  it('S2 切换到「现在的」并刷新保持：属性/本地存储/单选态同步，旧主题圆角不丢失', () => {
    // Given(前提条件)：已在 dsh-rs 分区，当前为官方主题
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openSettingsPanel()
    openDshRsSection()
    themeOption('official').should('have.attr', 'aria-checked', 'true')

    // When(触发动作)：点击「现在的」单选
    cy.shot('04a-切换到现在的-前')
    themeOption('current').should('have.attr', 'aria-checked', 'false').click()

    // Then(预期结果)：主题属性变为 current，localStorage 写入 current，选中态翻转
    cy.get('html').should('have.attr', 'data-dsh-rs-theme', 'current')
    readStoredTheme().should('equal', 'current')
    themeOption('current').should('have.attr', 'aria-checked', 'true')
    themeOption('official').should('have.attr', 'aria-checked', 'false')

    // Then(预期结果)：旧主题下卡片与「现在的」选项四角圆角仍 > 0px（变量补全后无圆角丢失）
    assertRadiusNonZero(THEME_CARD, '主题卡片')
    assertRadiusNonZero(`${THEME_GROUP} [data-dsh-rs-theme-option="current"]`, '现在的主题选项')
    cy.shot('04b-切换到现在的-后')

    // When(触发动作)：刷新页面，关闭引导后重开设置并进入 dsh-rs 分区
    cy.shot('05a-刷新保持现在的-前')
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openSettingsPanel()
    openDshRsSection()

    // Then(预期结果)：刷新后主题属性仍为 current，localStorage 仍为 current，单选保持选中
    cy.get('html').should('have.attr', 'data-dsh-rs-theme', 'current')
    readStoredTheme().should('equal', 'current')
    themeOption('current').should('have.attr', 'aria-checked', 'true')
    themeOption('official').should('have.attr', 'aria-checked', 'false')
    cy.shot('05b-刷新保持现在的-后')
  })

  it('S3 切回官方并刷新保持：官方主题属性/本地存储/单选态在刷新后保留', () => {
    // Given(前提条件)：全新用例 localStorage 已被清空，先切到「现在的」建立 current 前置状态
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openSettingsPanel()
    openDshRsSection()

    // When(触发动作)：点击「现在的」单选（前置状态建立）
    cy.shot('06a-前置切到现在的-前')
    themeOption('current').click()
    cy.get('html').should('have.attr', 'data-dsh-rs-theme', 'current')
    themeOption('current').should('have.attr', 'aria-checked', 'true')
    cy.shot('06b-前置切到现在的-后')

    // When(触发动作)：点击「官方」单选
    cy.shot('07a-切回官方-前')
    themeOption('official').click()

    // Then(预期结果)：切回后属性/localStorage 均为 official，官方单选选中
    cy.get('html').should('have.attr', 'data-dsh-rs-theme', 'official')
    readStoredTheme().should('equal', 'official')
    themeOption('official').should('have.attr', 'aria-checked', 'true')
    themeOption('current').should('have.attr', 'aria-checked', 'false')
    cy.shot('07b-切回官方-后')

    // When(触发动作)：刷新页面，关闭引导后重开设置并进入 dsh-rs 分区
    cy.shot('08a-刷新保持官方-前')
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openSettingsPanel()
    openDshRsSection()

    // Then(预期结果)：刷新后仍为 official，官方单选保持选中
    cy.get('html').should('have.attr', 'data-dsh-rs-theme', 'official')
    readStoredTheme().should('equal', 'official')
    themeOption('official').should('have.attr', 'aria-checked', 'true')
    themeOption('current').should('have.attr', 'aria-checked', 'false')
    cy.shot('08b-刷新保持官方-后')
  })
})
