// 复制到 <DSH_JS_REPO>/tests/e2e/cypress/support/e2e.js
// 公共命令：截图（关键截图目录 + 序号命名）与首次引导关闭。
// @testing-library/cypress 已安装，提供 cy.findByRole / cy.findByLabelText 等语义命令。
require('@testing-library/cypress/add-commands')

// 引导弹窗按钮文案（中英）：
//   第一步“内测声明 / Internal Testing Notice”→ Continue / 继续
//   第二步“添加 API Key 开始使用 / Add an API key to get started”→ Configure later / 稍后配置
const NOTICE_BUTTON_RE = /^(Continue|继续)$/
const KEY_BUTTON_RE = /^(Configure later|稍后配置)$/

Cypress.Commands.add('shot', (name) => {
  // 实际保存位置：<run>/tests/e2e/cypress/e2e/<cypress 自动追加的 spec 子目录>/关键截图/<name>.png
  cy.screenshot(`关键截图/${name}`, { overwrite: true })
})

// 关闭首次引导：确定性两步（内测声明 → API Key 引导）。
// 全新 DSH_HOME 首次打开会先后弹出两个弹窗（第二个在第一个确认后异步挂载）；
// 内测声明确认结果会落盘 settings.json，所以同一家目录再次刷新时只有 API Key 引导弹窗。
Cypress.Commands.add('dismissOnboarding', () => {
  // Given：页面已加载，等待任一引导弹窗出现（role=dialog，aria-label 为弹窗标题）
  cy.get('[role="dialog"], [role="alertdialog"]', { timeout: 30000 }).should('be.visible').then(($dialogs) => {
    const noticeOpen = [...$dialogs].some((d) =>
      /Internal Testing Notice|内测声明/i.test(d.getAttribute('aria-label') || '')
    )
    // When：若内测声明弹窗存在，先点“继续 / Continue”
    if (noticeOpen) {
      cy.contains('[role="dialog"] button', NOTICE_BUTTON_RE, { timeout: 15000 }).should('be.visible').and('be.enabled').click()
    }
  })

  // When：API Key 引导弹窗（内测声明确认后到达，或刷新后的首个弹窗）→ 点“稍后配置 / Configure later”
  cy.contains('[role="dialog"] button, [role="alertdialog"] button', KEY_BUTTON_RE, { timeout: 30000 })
    .should('be.visible')
    .and('be.enabled')
    .click()

  // Then：所有引导弹窗关闭，且 #root 解除 inert（主界面可交互）
  cy.get('[role="dialog"], [role="alertdialog"]', { timeout: 15000 }).should('not.exist')
  cy.get('#root').should('not.have.attr', 'inert')
  cy.get('button[aria-label="Settings"], button[aria-label="设置"]').first().should('be.visible')
})