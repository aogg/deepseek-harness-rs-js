// 复制到 <DSH_JS_REPO>/tests/e2e/cypress/support/e2e.js
// 公共命令：截图（关键截图目录 + 序号命名）与首次引导关闭。
// @testing-library/cypress 已安装，提供 cy.findByRole / cy.findByLabelText 等语义命令。
require('@testing-library/cypress/add-commands')

// 引导弹窗按钮文案（中英）：
//   第一步“内测声明 / Internal Testing Notice”→ Continue / 继续
//   第二步“添加 API Key 开始使用 / Add an API key to get started”→ Configure later / 稍后配置
const NOTICE_BUTTON_RE = /^(Continue|继续)$/
const KEY_BUTTON_RE = /^(Configure later|稍后配置)$/
const SETTINGS_BUTTON_SEL = 'button[aria-label="Settings"], button[aria-label="设置"]'
const DIALOG_SEL = '[role="dialog"], [role="alertdialog"]'

Cypress.Commands.add('shot', (name) => {
  // 实际保存位置：<run>/tests/e2e/cypress/e2e/<cypress 自动追加的 spec 子目录>/关键截图/<name>.png
  cy.screenshot(`关键截图/${name}`, { overwrite: true })
})

function isRendered(el) {
  return !!(el && typeof el.getClientRects === 'function' && el.getClientRects().length > 0)
}

function hasVisibleButton($body, re) {
  return Array.from($body.find('button')).some(
    (el) => re.test((el.textContent || '').trim()) && isRendered(el)
  )
}

// 当前引导/主界面状态：notice（内测声明）| key（API Key 引导）| ready（无引导，主界面可交互）| pending（过渡中/未稳定）
function onboardingState($body) {
  if (hasVisibleButton($body, NOTICE_BUTTON_RE)) return 'notice'
  if (hasVisibleButton($body, KEY_BUTTON_RE)) return 'key'
  const root = $body.find('#root')[0]
  const settings = $body.find(SETTINGS_BUTTON_SEL)[0]
  if (root && !root.hasAttribute('inert') && isRendered(settings)) {
    // 首屏主界面先于引导弹窗挂载（引导状态需等设置异步返回后决定）：
    // 仅在连续多次轮询都保持 ready 时才认定为“确实没有引导弹窗”，避免误判后返回。
    const view = root.ownerDocument && root.ownerDocument.defaultView
    if (!view) return 'ready'
    // 机器负载高时 settings.describe 可能较晚返回，仅在连续 2s 都保持 ready 时才认定确实无引导弹窗
    const now = Date.now()
    if (!view.__dshOnboardingReadySince) {
      view.__dshOnboardingReadySince = now
      return 'pending'
    }
    return now - view.__dshOnboardingReadySince >= 2000 ? 'ready' : 'pending'
  }
  const view = $body[0] && $body[0].ownerDocument && $body[0].ownerDocument.defaultView
  if (view) view.__dshOnboardingReadySince = 0
  return 'pending'
}

// 关闭首次引导（容错）：
// - 全新 DSH_HOME 首次打开依次弹出内测声明（Continue）与 API Key 引导（Configure later）；
// - 同一 DSH_HOME 后续访问已完成内测声明确认，只有 API Key 引导（或已被之前场景/配置跳过）；
// - 无任何引导弹窗时直接返回；
// - 无论是否需要点击，最终都确认 #root 未 inert、Settings 触发按钮可见、无残留引导弹窗。
// 不使用固定 sleep：靠 body 状态轮询（should 重试）等待异步挂载的引导弹窗。
Cypress.Commands.add('dismissOnboarding', () => {
  const handle = (remaining) => {
    cy.get('body', { timeout: 30000 })
      .should(($body) => {
        expect(onboardingState($body), '引导/主界面状态').not.to.equal('pending')
      })
      .then(($body) => {
        const state = onboardingState($body)
        if (state === 'notice' && remaining > 0) {
          // When：内测声明弹窗 → 点击“继续 / Continue”，随后继续处理 API Key 引导
          cy.contains('button', NOTICE_BUTTON_RE, { timeout: 15000 })
            .should('be.visible')
            .and('be.enabled')
            .click()
          // 等待该弹窗完成关闭（状态离开 notice），避免对已卸载的按钮重复操作
          cy.get('body', { timeout: 15000 }).should(($b) => {
            expect(onboardingState($b), '内测声明关闭后的状态').not.to.equal('notice')
          })
          handle(remaining - 1)
          return
        }
        if (state === 'key' && remaining > 0) {
          // When：API Key 引导弹窗 → 点击“稍后配置 / Configure later”
          cy.contains('button', KEY_BUTTON_RE, { timeout: 15000 })
            .should('be.visible')
            .and('be.enabled')
            .click()
          cy.get('body', { timeout: 15000 }).should(($b) => {
            expect(onboardingState($b), 'API Key 引导关闭后的状态').not.to.equal('key')
          })
          handle(remaining - 1)
          return
        }
        // Then：无引导弹窗残留，#root 解除 inert，Settings 触发按钮可见（主界面可交互）
        cy.get('#root', { timeout: 15000 }).should('not.have.attr', 'inert')
        cy.get(DIALOG_SEL, { timeout: 15000 }).should('not.exist')
        cy.get(SETTINGS_BUTTON_SEL).first().should('be.visible')
      })
  }
  handle(4)
})