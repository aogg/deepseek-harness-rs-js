/**
 * E2E 测试：dsh-rs Web 设置 → 远程连接分区（feature=remote-connection）
 *
 * BDD 场景：
 *   S1 available 态：「远程连接」分节与访问地址/二维码登录/配对申请/设备管理四张卡真实数据渲染
 *   S2 available 态：生成真实 SVG 二维码与倒计时 → 取消 → 重新生成
 *   S3 公开匿名接口发起配对申请 → UI 批准 → 提示「已批准申请」、请求消失、设备列表新增非当前设备
 *   S4 非当前设备「退出登录」→ 确认弹层 → 确认后退出成功提示与设备行移除
 *   S5 unreachable-host 态：访问地址提示文案，二维码卡不出现生成按钮
 *
 * 环境说明：5 个真实 dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 的
 * remote-connection 多实例模式在独立进程拉起（render/qr/pairing/device 为
 * `--host 0.0.0.0 --public-url http://<非回环IPv4>:<port>/` 的 available 实例；loopback 为
 * 默认 `--host 127.0.0.1`、无 public-url 的 unreachable-host 实例），各自全新临时 DSH_HOME、
 * 独立动态端口。用例经 cy.task('readState') 只读读取实例地址；配对请求/状态轮询走 Node 侧
 * rcPairingRequest / rcPairingStatus 任务（公开匿名接口）。无固定 cy.wait(ms)。
 */

let state

// 读取启动器写入的多实例状态；key ∈ render / qr / pairing / device / loopback
function inst(key) {
  expect(state, '外部启动的 dsh 实例状态').not.to.be.null
  const info = state.instances && state.instances[key]
  expect(info, `实例 ${key} 应存在`).to.be.an('object')
  return info
}

// 打开设置面板并进入「远程连接」分节：首页 → 关闭首次引导 → 设置触发按钮 → nav 点击「远程连接」
function openRcSection(server) {
  // When(触发动作)：访问实例首页并关闭首次引导
  cy.visit(server.baseUrl)
  cy.dismissOnboarding()

  // When(触发动作)：点击侧边栏设置触发按钮，等待设置模态面板出现
  cy.get('button[aria-label="Settings"], button[aria-label="设置"]').first().click()
  cy.get('[data-shortcut-modal="settings"][role="dialog"]', { timeout: 15000 }).should('be.visible')

  // When(触发动作)：左侧导航点击「远程连接」
  cy.get('[data-shortcut-modal="settings"] nav').contains('button', /^远程连接$/).first().click()

  // Then(预期结果)：远程连接分节容器渲染完成
  cy.get('[data-dsh-remote-connection]', { timeout: 20000 }).should('be.visible')
}

describe('dsh-rs Web 设置 → 远程连接（remote-connection）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已拉起全部实例，readState 任务读取 { mode, publicIp, instances }
    cy.task('readState').then((info) => {
      expect(info, '外部启动器写入的状态文件').not.to.be.null
      state = info
    })
  })

  after(() => {
    // 清理：dsh 进程与临时 DSH_HOME 由外部启动器在 Cypress 退出后兜底清理；此处只保留占位任务调用
    cy.task('killDsh')
  })

  it('S1 available 态：分节与四张卡真实数据渲染', () => {
    // Given(前提条件)：render 实例为 available 态（0.0.0.0 绑定 + 非回环 public-url），全新临时 DSH_HOME
    const s = inst('render')
    openRcSection(s)

    // Then(预期结果)：访问地址卡展示 advertised public URL，复制链接按钮可用，且 available 态无 availability 提示
    cy.get('[data-dsh-rc-address-card]').should('be.visible')
    cy.get('[data-dsh-rc-url]').invoke('text').should('equal', s.publicUrl)
    cy.get('[data-dsh-rc-copy]').should('be.visible').and('be.enabled')
    cy.get('[data-dsh-rc-availability]').should('not.exist')

    // Then(预期结果)：二维码卡处于未生成态，出现「生成二维码」按钮
    cy.get('[data-dsh-rc-qr-card]').should('be.visible')
    cy.get('[data-dsh-rc-generate]').should('be.visible')

    // Then(预期结果)：配对申请卡渲染
    cy.get('[data-dsh-rc-pairing-card]').should('be.visible')

    // Then(预期结果)：设备管理卡至少列出当前设备，当前设备带「当前设备」徽章且无退出登录按钮
    cy.get('[data-dsh-rc-devices-card]').should('be.visible')
    cy.get('[data-dsh-rc-device]', { timeout: 20000 }).should('have.length.greaterThanOrEqual', 1)
    cy.get('[data-dsh-rc-device]')
      .filter((i, el) => el.innerText.includes('当前设备'))
      .should('have.length.greaterThan', 0)
    cy.get('[data-dsh-rc-device]').each(($row) => {
      if ($row.text().includes('当前设备')) {
        cy.wrap($row).find('[aria-label^="退出登录"]').should('not.exist')
      }
    })
    cy.shot('01-available-远程连接分节四卡')
  })

  it('S2 available 态：生成二维码 → 取消 → 重新生成', () => {
    // Given(前提条件)：qr 实例为 available 态，二维码卡处于未生成态
    const s = inst('qr')
    openRcSection(s)
    cy.get('[data-dsh-rc-generate]').should('contain.text', '生成二维码')

    // When(触发动作)：点击「生成二维码」
    cy.get('[data-dsh-rc-generate]').click()

    // Then(预期结果)：出现真实 SVG 二维码与倒计时文案「N 秒后过期」
    cy.get('[data-dsh-rc-qr] svg', { timeout: 20000 }).should('be.visible')
    cy.get('[data-dsh-rc-countdown]').invoke('text').should('match', /^\d+\s*秒后过期/)
    cy.shot('02-二维码-生成中')

    // When(触发动作)：点击「取消」
    cy.get('[data-dsh-rc-cancel]').click()

    // Then(预期结果)：二维码 SVG 消失，回到按钮态：存在未消费的已取消 ticket，按钮文案为「重新生成」，无残留二维码/倒计时
    cy.get('[data-dsh-rc-qr]', { timeout: 15000 }).should('not.exist')
    cy.get('[data-dsh-rc-countdown]').should('not.exist')
    cy.get('[data-dsh-rc-generate]').should('be.visible').and('contain.text', '重新生成')
    cy.shot('03-二维码-已取消')

    // When(触发动作)：再次点击「生成二维码」（重新生成）
    cy.get('[data-dsh-rc-generate]').click()

    // Then(预期结果)：SVG 二维码与倒计时重新出现
    cy.get('[data-dsh-rc-qr] svg', { timeout: 20000 }).should('be.visible')
    cy.get('[data-dsh-rc-countdown]').invoke('text').should('match', /^\d+\s*秒后过期/)
    cy.shot('04-二维码-重新生成')
  })

  it('S3 配对申请：公开接口发起请求 → 批准 → 请求消失并新增非当前设备', () => {
    // Given(前提条件)：pairing 实例为 available 态，全新临时 DSH_HOME；测试进程经公开匿名接口发起配对请求
    const s = inst('pairing')
    cy.task('rcPairingRequest', { baseUrl: s.baseUrl }).then((pair) => {
      expect(pair.code, '配对码应为 8 位').to.match(/^[A-Z0-9]{8}$/)
      const row = `[data-dsh-rc-request="${pair.id}"]`

      openRcSection(s)

      // Then(预期结果)：配对卡轮询出该请求行，展示格式化配对码（XXXX XXXX）与来源 IP
      cy.get('[data-dsh-rc-request]', { timeout: 20000 }).should('have.length.greaterThan', 0)
      cy.get(row, { timeout: 20000 }).should('be.visible')
      cy.get(row).should('contain.text', pair.code.slice(0, 4))
      cy.get(row).should('contain.text', '127.0.0.1')
      cy.get(row).scrollIntoView()
      cy.shot('05-配对申请-待批准')

      // When(触发动作)：在该行点击「批准」
      cy.get(row).contains('button', '批准').click()

      // Then(预期结果)：出现审批提示「已批准申请」，该请求从待审批列表消失
      cy.get('[data-dsh-rc-pairing-card] [role="status"]', { timeout: 15000 })
        .should('contain.text', '已批准申请')
      cy.get(row, { timeout: 15000 }).should('not.exist')

      // When(触发动作)：模拟另一台设备轮询配对状态，直到会话建立（completed）
      cy.task('rcPairingStatus', {
        baseUrl: s.baseUrl,
        id: pair.id,
        secret: pair.secret,
        timeoutMs: 20000,
        intervalMs: 2000,
      }).then((result) => {
        expect(result.status, '配对会话应已建立').to.eq('completed')
      })

      // When(触发动作)：刷新页面并重开远程连接分区，强制重新拉取设备列表
      openRcSection(s)

      // Then(预期结果)：设备列表出现第二台非当前设备（带退出登录按钮）
      cy.get('[data-dsh-rc-device]', { timeout: 20000 }).should('have.length.greaterThanOrEqual', 2)
      cy.get('[data-dsh-rc-device]')
        .filter((i, el) => !el.innerText.includes('当前设备'))
        .should('have.length.greaterThan', 0)
      cy.get('[data-dsh-rc-device]')
        .filter((i, el) => !el.innerText.includes('当前设备'))
        .find('[aria-label^="退出登录"]')
        .should('be.visible')
      cy.get('[data-dsh-rc-device]').filter((i, el) => !el.innerText.includes('当前设备')).scrollIntoView()
      cy.shot('07-设备列表-新增第二台设备')
    })
  })

  it('S4 设备管理：退出登录确认弹层 → 确认后提示与设备行移除', () => {
    // Given(前提条件)：device 实例为 available 态；先完成一次配对批准以产生非当前设备
    const s = inst('device')
    cy.task('rcPairingRequest', { baseUrl: s.baseUrl }).then((pair) => {
      const row = `[data-dsh-rc-request="${pair.id}"]`

      openRcSection(s)
      cy.get(row, { timeout: 20000 }).should('be.visible')
      cy.get(row).contains('button', '批准').click()
      cy.get('[data-dsh-rc-pairing-card] [role="status"]', { timeout: 15000 })
        .should('contain.text', '已批准申请')
      cy.get(row, { timeout: 15000 }).should('not.exist')
      cy.task('rcPairingStatus', {
        baseUrl: s.baseUrl,
        id: pair.id,
        secret: pair.secret,
        timeoutMs: 20000,
        intervalMs: 2000,
      }).then((result) => {
        expect(result.status).to.eq('completed')
      })

      // When(触发动作)：刷新页面重开分区，等待非当前设备出现
      openRcSection(s)
      cy.get('[data-dsh-rc-device]', { timeout: 20000 }).should('have.length.greaterThanOrEqual', 2)
      cy.get('[data-dsh-rc-device]')
        .filter((i, el) => !el.innerText.includes('当前设备'))
        .then(($rows) => {
          expect($rows.length, '应至少有一台非当前设备').to.be.greaterThan(0)
          cy.wrap($rows.first()).find('[aria-label^="退出登录"]').click()
        })

      // Then(预期结果)：出现退出登录确认弹层，含「关闭」与确认按钮
      cy.get('[role="dialog"][aria-modal="true"]', { timeout: 15000 }).should('be.visible')
      cy.contains('[role="dialog"] button', '关闭').should('be.visible')
      cy.get('[data-dsh-rc-logout-confirm]').should('be.visible')
      cy.shot('08-退出登录-确认弹层')

      // When(触发动作)：点击确认退出登录
      cy.get('[data-dsh-rc-logout-confirm]').click()

      // Then(预期结果)：出现退出成功提示「已退出 <设备名> 的相关登录」，非当前设备行全部移除，当前设备仍在
      cy.get('[data-dsh-rc-action-notice]', { timeout: 15000 })
        .invoke('text')
        .should('match', /已退出 .* 的相关登录/)
      cy.get('[data-dsh-rc-device]', { timeout: 15000 })
        .filter((i, el) => !el.innerText.includes('当前设备'))
        .should('have.length', 0)
      cy.get('[data-dsh-rc-device]').should('have.length.greaterThanOrEqual', 1)
      cy.get('[data-dsh-rc-action-notice]').scrollIntoView()
      cy.shot('09-退出登录-完成提示')
    })
  })

  it('S5 unreachable-host 态：无法跨设备登录提示，且无生成二维码按钮', () => {
    // Given(前提条件)：loopback 实例默认 --host 127.0.0.1、无 --public-url，全新临时 DSH_HOME
    const s = inst('loopback')
    openRcSection(s)

    // Then(预期结果)：访问地址为回环地址，并展示 unreachable-host 提示文案
    cy.get('[data-dsh-rc-url]').invoke('text').should('contain', 'http://127.0.0.1:')
    cy.get('[data-dsh-rc-availability="unreachable-host"]').should('be.visible')

    // Then(预期结果)：二维码卡不出现「生成二维码」按钮，仅展示 role=note 提示
    cy.get('[data-dsh-rc-generate]').should('not.exist')
    cy.get('[data-dsh-rc-qr-card] [role="note"]').should('be.visible')
    cy.shot('10-unreachable-host-提示态')
  })
})
