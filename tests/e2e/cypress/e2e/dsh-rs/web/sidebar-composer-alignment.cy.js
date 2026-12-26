/**
 * E2E 测试：dsh-rs 侧栏全局面板按钮与输入框图标按钮对齐（feature=sidebar-composer-alignment）
 *
 * BDD 场景：
 *   S1 侧栏「全局面板」按钮组：纵向同列、左缘 x 对齐（≤1px）、行高一致（约 32px）、16×16 图标 + 可见标签、
 *      圆角一致；点击面板后 aria-current="page" + 高亮背景，“返回对话”行出现并对齐；折叠态 36×36 仅图标。
 *   S2 输入框按钮组：commands(+)/reference(引用)/attachment(附件) 32×32 圆形、图标居中；发送主按钮 32×32 圆形；
 *      相邻按钮间隙 ≈12px。
 *   S3 权限选择器：触发器 28px 高、8px 圆角、标签非空、箭头非 0×0；点击后下拉菜单列出 ≥2 个带图标与文字的权限项。
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs（sidebar-composer-alignment profile）
 * 在独立进程拉起：全新临时 DSH_HOME/工作区目录、动态空闲回环端口、--js-dir 指向 JS 仓库；用例经
 * cy.task('readState') 读取实例地址。选择器仅使用 aria-label/role/data 属性/可见文本；样式断言用
 * getBoundingClientRect/getComputedStyle 读计算值。无固定 cy.wait(ms)。
 */

// 侧栏全局面板导航（aria-label 为语义属性，中/英容忍匹配）
const PANELS_NAV = 'nav[aria-label="全局面板"], nav[aria-label="Global panels"]'
// “返回对话”按钮可访问名称（中/英）
const CONVERSATION_BACK_RE = /返回对话|Back to conversation/
// 发送主按钮可访问名称（中/英）
const SEND_RE = /Send message|发送消息/
// 输入框工具按钮（+ / 引用 / 附件）
const COMPOSER_CONTROLS =
  '[data-composer-control="commands"], [data-composer-control="reference"], [data-composer-control="attachment"]'

// 容错版引导关闭：内测声明 / API Key 引导弹窗可能异步挂载，条件化轮询等待弹窗出现，无弹窗时不阻塞主界面。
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

// 接入启动器预置的临时工作区：Choose workspace → Add workspace… → 点选目录 → Open → Add
function adoptWorkspace(workspaceName) {
  // When(触发动作)：打开工作区选择菜单并选择“添加工作区”
  cy.findByRole('button', { name: /Choose workspace|选择工作区/ }).should('be.visible').click()
  cy.findByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).should('be.visible').click()

  // When：在目录浏览器中点选临时工作区目录并 Open
  cy.contains('button', new RegExp(`^\\s*${workspaceName}\\s*$`)).first().should('be.visible').click()
  cy.findByRole('button', { name: /^(Open|打开)$/ }).should('be.enabled').click()

  // Then(预期结果)：确认面板出现，点“添加”完成工作区接入，会话输入框可见
  cy.contains('button', /^\s*(添加|Add)\s*$/).should('be.visible').click()
  cy.get('[data-composer-input]:not([readonly])', { timeout: 15000 }).should('be.visible')
}

// 读取单个侧栏面板按钮的测量值（矩形 / 圆角 / 图标尺寸 / 标签文本 / 文本溢出）
function measurePanelRow(button) {
  const rect = button.getBoundingClientRect()
  const style = getComputedStyle(button)
  const glyph = button.querySelector('span[aria-hidden="true"] svg, svg[aria-hidden="true"]')
  const glyphRect = glyph ? glyph.getBoundingClientRect() : null
  const titleSpan = [...button.querySelectorAll('span')].find((s) => s.getAttribute('aria-hidden') !== 'true')
  const labelText = titleSpan ? titleSpan.textContent.trim() : button.getAttribute('aria-label') || ''
  return {
    ariaLabel: button.getAttribute('aria-label') || '',
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    radius: parseFloat(style.borderRadius) || 0,
    glyphW: glyphRect ? glyphRect.width : 0,
    glyphH: glyphRect ? glyphRect.height : 0,
    labelText,
    labelVisible: titleSpan ? titleSpan.offsetParent !== null || titleSpan.getBoundingClientRect().height > 0 : false,
    labelScrollWidth: titleSpan ? titleSpan.scrollWidth : 0,
    labelClientWidth: titleSpan ? titleSpan.clientWidth : 0,
  }
}

// 读取单个输入框工具按钮的测量值（矩形 / 圆角 / 图标尺寸）
function measureComposerControl(control) {
  const rect = control.getBoundingClientRect()
  const style = getComputedStyle(control)
  const icon = control.querySelector('svg')
  const iconRect = icon ? icon.getBoundingClientRect() : null
  return {
    control: control.getAttribute('data-composer-control'),
    left: rect.left,
    right: rect.right,
    width: rect.width,
    height: rect.height,
    radius: parseFloat(style.borderRadius) || 0,
    iconW: iconRect ? iconRect.width : 0,
    iconH: iconRect ? iconRect.height : 0,
  }
}

let server
let workspaceName = ''

describe('dsh-rs Web 侧栏面板与输入框按钮对齐（sidebar-composer-alignment）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已在独立进程拉起真实 dsh web（全新临时 DSH_HOME、临时工作区目录、
    // 动态空闲回环端口），用例经 readState 任务读取实例状态（baseUrl/home/port/pid/workspaceName）。
    cy.task('readState').then((info) => {
      expect(info, 'dsh 实例状态').not.to.be.null
      server = info
      workspaceName = info.workspaceName || ''
    })
  })

  after(() => {
    // 清理：killDsh 为占位任务（外部启动器在 Cypress 退出后结束 dsh 并删除临时 DSH_HOME）
    cy.task('killDsh')
  })

  it('S1 侧栏全局面板按钮组：对齐、图标标签、激活态与折叠态', () => {
    // When(触发动作)：打开首页并关闭首次引导，接入预置临时工作区
    cy.visit(server.baseUrl)
    dismissOnboardingTolerant()
    adoptWorkspace(workspaceName)

    // Then(预期结果)：全局面板导航可见，且至少注册了一个全局面板按钮
    cy.get(PANELS_NAV, { timeout: 15000 }).should('be.visible').as('panelsNav')
    cy.get('@panelsNav').find('button[type="button"]').should('have.length.greaterThan', 0)

    // Then：逐行读取测量值，断言左缘对齐、行高一致、图标 16×16、标签可见不溢出、圆角一致
    cy.get('@panelsNav').then(($nav) => {
      const rows = [...$nav.find('button[type="button"]')].map(measurePanelRow)
      expect(rows.length, '面板导航按钮数量').to.be.greaterThan(0)

      const lefts = rows.map((r) => r.left)
      const heights = rows.map((r) => r.height)
      const radii = rows.map((r) => r.radius)
      const leftSpread = Math.max(...lefts) - Math.min(...lefts)
      const heightSpread = Math.max(...heights) - Math.min(...heights)

      // 左缘 x 对齐：极差 ≤1px
      expect(leftSpread, '按钮左缘 x 极差（px）').to.be.at.most(1)
      // 行高一致：极差 ≤1px，行高约 32px（28–36px 容差）
      expect(heightSpread, '按钮行高极差（px）').to.be.at.most(1)
      heights.forEach((h) => {
        expect(h, '按钮行高（px）').to.be.within(28, 36)
      })
      // 圆角一致：极差 ≤1px，约 12px
      expect(Math.max(...radii) - Math.min(...radii), '按钮圆角极差（px）').to.be.at.most(1)
      expect(radii[0], '按钮圆角（px）').to.be.within(10, 14)

      rows.forEach((row) => {
        // 前导图标 16×16（容差 ±1px），图标可见
        expect(row.glyphW, `面板「${row.ariaLabel}」图标宽（px）`).to.be.within(15, 17)
        expect(row.glyphH, `面板「${row.ariaLabel}」图标高（px）`).to.be.within(15, 17)
        // 文字标签可见且非空
        expect(row.labelText, `面板「${row.ariaLabel}」文字标签`).not.to.be.empty
        expect(row.labelVisible, `面板「${row.ariaLabel}」标签可见`).to.be.true
        // 文本不溢出：scrollWidth 不超过 clientWidth +1px
        expect(row.labelScrollWidth - row.labelClientWidth, `面板「${row.ariaLabel}」标签溢出（px）`).to.be.at.most(1)
      })
    })
    cy.shot('01-侧栏全局面板组')

    // When(触发动作)：点击第一个非激活的全局面板按钮
    cy.get('@panelsNav').find('button[type="button"]').not('[aria-current="page"]').first().click()

    // Then(预期结果)：被点击按钮带 aria-current="page"，导航内存在激活按钮
    cy.get('@panelsNav').find('button[aria-current="page"]').should('have.length.greaterThan', 0)

    // Then：“返回对话”按钮出现，并与激活按钮左缘对齐、行高一致
    cy.get('@panelsNav').find('button').then(($buttons) => {
      const backEl = [...$buttons].find((b) => CONVERSATION_BACK_RE.test(b.getAttribute('aria-label') || ''))
      expect(backEl, '“返回对话”按钮出现').not.to.be.undefined
      expect(backEl.offsetParent !== null || backEl.getBoundingClientRect().height > 0, '“返回对话”按钮可见').to.be.true
      const back = measurePanelRow(backEl)
      cy.get('@panelsNav').find('button[aria-current="page"]').first().then(($active) => {
        const active = measurePanelRow($active[0])
        expect(Math.abs(back.left - active.left), '返回对话行与激活行左缘差（px）').to.be.at.most(1)
        expect(Math.abs(back.height - active.height), '返回对话行与激活行行高差（px）').to.be.at.most(1)
      })
    })
    cy.shot('02-面板激活态')

    // When(触发动作)：点击侧栏折叠开关（收起侧边栏 / Collapse sidebar）
    cy.get('button[aria-label="收起侧边栏"], button[aria-label="Collapse sidebar"]')
      .then(($toggle) => {
        // 折叠态仅在运行时开关可达时验证；不可达则记录原因，不阻断 S2/S3
        if ($toggle.length === 0) {
          cy.log('未找到侧栏折叠开关，跳过折叠态断言')
          return
        }
        cy.wrap($toggle.first()).click()
        // Then：等待折叠态沉降（面板行宽度收窄到 36px 附近，条件轮询，不写固定等待），
        // 折叠态面板行按钮 36×36、仅图标（文字标签不可见）
        cy.get('@panelsNav').find('button[type="button"]').should('have.length.greaterThan', 0)
        cy.get('@panelsNav').find('button[type="button"]').first().invoke('width').should('be.lte', 37)
        cy.get('@panelsNav').then(($nav) => {
          const rows = [...$nav.find('button[type="button"]')].map(measurePanelRow)
          rows.forEach((row) => {
            expect(row.width, `折叠面板「${row.ariaLabel}」宽（px）`).to.be.within(35, 37)
            expect(row.height, `折叠面板「${row.ariaLabel}」高（px）`).to.be.within(35, 37)
            expect(row.labelVisible, `折叠面板「${row.ariaLabel}」标签应隐藏`).to.be.false
          })
        })
        cy.shot('03-侧栏折叠态')
      })
  })

  it('S2 输入框工具按钮与发送主按钮：32×32 圆形、间隙 ≈12px', () => {
    // Given(前提条件)：新会话输入框已渲染
    cy.visit(server.baseUrl)
    dismissOnboardingTolerant()

    // Then(预期结果)：至少 commands(+) 按钮渲染；reference/attachment 按运行时能力条件渲染，存在即纳入断言
    cy.get(COMPOSER_CONTROLS, { timeout: 15000 }).should('have.length.greaterThan', 0)
    cy.get(COMPOSER_CONTROLS).then(($controls) => {
      const rows = [...$controls].map(measureComposerControl)
      rows.forEach((row) => {
        expect(row.width, `工具按钮「${row.control}」宽（px）`).to.be.within(31, 33)
        expect(row.height, `工具按钮「${row.control}」高（px）`).to.be.within(31, 33)
        // 圆形：border-radius ≥16px（999px 胶囊/圆形计算值）
        expect(row.radius, `工具按钮「${row.control}」圆角（px）`).to.be.at.least(16)
        // 图标可见且非 0×0
        expect(row.iconW, `工具按钮「${row.control}」图标宽（px）`).to.be.at.least(8)
        expect(row.iconH, `工具按钮「${row.control}」图标高（px）`).to.be.at.least(8)
      })

      // 相邻工具按钮间隙 ≈12px（容差 ±3px）
      for (let i = 1; i < rows.length; i += 1) {
        const gap = rows[i].left - rows[i - 1].right
        expect(gap, `工具按钮「${rows[i - 1].control}」→「${rows[i].control}」间隙（px）`).to.be.within(9, 15)
      }
    })

    // Then(预期结果)：发送主按钮 32×32 圆形（空输入态为 disabled，但尺寸/圆角仍可断言）
    cy.findByRole('button', { name: SEND_RE, exact: false })
      .first()
      .should('be.visible')
      .then(($send) => {
        const send = measureComposerControl($send[0])
        expect(send.width, '发送按钮宽（px）').to.be.within(31, 33)
        expect(send.height, '发送按钮高（px）').to.be.within(31, 33)
        expect(send.radius, '发送按钮圆角（px）').to.be.at.least(16)
      })
    cy.shot('04-输入框按钮组')
  })

  it('S3 权限选择器：28px 高、8px 圆角、标签与箭头可见，下拉菜单列选项', () => {
    // Given(前提条件)：新会话输入框已渲染，权限选择器控件存在
    cy.visit(server.baseUrl)
    dismissOnboardingTolerant()

    cy.get('[data-composer-control="permission"]', { timeout: 15000 }).should('be.visible').as('perm')

    // Then(预期结果)：触发器高度 28px（容差 ±1px）、圆角 ≈8px（容差 ±1px）、标签非空、箭头非 0×0
    cy.get('@perm').then(($trigger) => {
      const el = $trigger[0]
      const rect = el.getBoundingClientRect()
      const style = getComputedStyle(el)
      expect(rect.height, '权限触发器高度（px）').to.be.within(27, 29)
      expect(parseFloat(style.borderRadius), '权限触发器圆角（px）').to.be.within(7, 9)

      const spans = [...el.querySelectorAll('span')]
      const labelSpan = spans.find((s) => s.getAttribute('aria-hidden') !== 'true')
      const chevronSpan = spans.find((s) => s !== labelSpan && s.querySelector('svg') !== null)
      expect(labelSpan, '权限文字标签 span 存在').not.to.be.undefined
      expect(labelSpan.textContent.trim(), '权限文字标签非空').not.to.be.empty
      expect(labelSpan.offsetParent !== null || labelSpan.getBoundingClientRect().height > 0, '权限文字标签可见').to.be.true
      expect(chevronSpan, '下拉箭头 span 存在').not.to.be.undefined
      const chevronRect = chevronSpan.getBoundingClientRect()
      expect(chevronRect.width, '下拉箭头宽（px）').to.be.at.least(4)
      expect(chevronRect.height, '下拉箭头高（px）').to.be.at.least(4)
    })
    cy.shot('05-权限选择器静态')

    // When(触发动作)：点击权限触发器打开下拉菜单
    cy.get('@perm').click()

    // Then(预期结果)：菜单打开（aria-expanded=true），列出 ≥2 个权限项，每项含可见图标与可见文字
    cy.get('@perm').should('have.attr', 'aria-expanded', 'true')
    cy.get('[role="menu"], [role="listbox"]', { timeout: 15000 }).should('be.visible').as('permMenu')
    cy.get('@permMenu').find('[role="menuitem"], [role="option"]').should('have.length.greaterThan', 1)
    cy.get('@permMenu').find('[role="menuitem"], [role="option"]').then(($items) => {
      const items = [...$items]
      items.forEach((item) => {
        const icon = item.querySelector('svg')
        const iconRect = icon ? icon.getBoundingClientRect() : null
        expect(iconRect && iconRect.width > 0, '权限菜单项图标可见').to.be.true
        expect(item.textContent.trim(), '权限菜单项文字非空').not.to.be.empty
      })
    })
    cy.shot('06-权限下拉展开')

    // When(触发动作)：按 Esc 关闭菜单
    cy.get('body').type('{esc}')
    // Then：菜单关闭，触发器恢复
    cy.get('@perm').should('have.attr', 'aria-expanded', 'false')
  })
})
