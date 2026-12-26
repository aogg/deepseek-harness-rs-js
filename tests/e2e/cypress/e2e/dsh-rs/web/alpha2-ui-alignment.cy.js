/**
 * E2E 测试：alpha.2 界面对齐（feature=alpha2-ui-alignment）
 *
 * BDD 场景：
 *   S1 团队默认协作方式热更新与新会话继承：设置「协作」分区开启协作、默认方式选自动协作并保存；
 *      刷新后配置保留；新建会话继承自动协作；默认改为单人后旧会话仍保留自动协作、再新建会话为单人。
 *   S2 图片请求尺寸/token 对齐：vision 模型下选择 256×256 / 5000×5000 / 8192×100 纯色 PNG
 *      与小字节预算模型下的 512×512 噪点 PNG，发送后从 fake LLM 捕获请求解码校验宽/高/字节数。
 *   S3 MCP 保存结果：本地 HTTP MCP fixture，添加 /old 成功（已连接、1 个工具）；
 *      编辑为 /broken 保存后旧连接工具保留、错误文案可见、配置落盘；刷新后条目仍在且地址为 /broken。
 *
 * 环境说明：dsh web 实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs 的 alpha2-ui-alignment 分支
 * 独立进程拉起（fake OpenAI-compatible SSE 捕获请求体、本地 HTTP MCP fixture、临时 DSH_HOME/工作区、
 * 两张 vision 模型 fixture）；本用例经 cy.task('readState') 读取实例地址与 fixture 路径。
 * 无固定 cy.wait(ms)；选择器优先 role、aria-label、data 属性、可见文本，禁用 CSS 类名与 DOM 层级定位。
 */

const SETTINGS_DIALOG = '[data-shortcut-modal="settings"][role="dialog"]'
const SEND_RE = /发送消息|Send message/
const MODEL_TRIGGER_RE = /选择模型，当前|Select model, current|^选择模型$|^Select model$/
const MODEL_MENU_RE = /模型与推理等级|Model and reasoning effort/

let state

// 关闭首次引导（内测声明 / API Key 引导弹窗均为可选；条件化轮询，无弹窗不阻塞）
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
  cy.findByRole('button', { name: /Choose workspace|选择工作区/ }).should('be.visible').click()
  cy.findByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).should('be.visible').click()
  // 目录行位于 listitem 内，作用域限定到列表行，避免误匹配面包屑按钮
  cy.get('[role="dialog"] [role="listitem"]')
    .contains('button', new RegExp(workspaceName))
    .first().should('be.visible').click()
  cy.findByRole('button', { name: /^(Open|打开)$/ }).should('be.enabled').click()
  cy.contains('button', /^\s*(添加|Add)\s*$/).should('be.visible').click()
  cy.get('[data-composer-input]:not([readonly])').should('be.visible')
}

function visitHome() {
  cy.visit(state.baseUrl)
  dismissOnboardingTolerant()
  adoptWorkspace(state.workspaceName)
}

function openSettings() {
  cy.get('button[aria-label="Settings"], button[aria-label="设置"]').first().click()
  cy.get(SETTINGS_DIALOG, { timeout: 15000 }).should('be.visible')
}

function closeSettings() {
  cy.get('body').type('{esc}')
  cy.get(SETTINGS_DIALOG).should('not.exist')
}

// 在设置面板左侧导航按文案点击分节
function openSettingsSection(label) {
  cy.get(`${SETTINGS_DIALOG} nav`).contains('button', label).first().should('be.enabled').click()
}

// 按名称定位 MCP 卡片（closest 到 article 标签，不使用 CSS 类选择器）
function mcpCard(name) {
  return cy.contains('strong', name).closest('article')
}

describe('dsh-rs Web alpha.2 界面对齐（alpha2-ui-alignment）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已拉起 fake SSE + HTTP MCP fixture 的 dsh web（临时 DSH_HOME/工作区，动态回环端口）
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      state = info
    })
  })

  after(() => {
    // 清理：killDsh 为占位任务（外部启动器在 Cypress 退出后结束 dsh、关闭 fake 服务、删除临时目录）
    cy.task('killDsh')
  })

  it('S1 团队默认协作方式热更新：新会话继承默认，旧会话保留已持久化配置', () => {
    // Given(前提条件)：全新临时 DSH_HOME，工作区已接入，设置面板「协作」分节可写
    visitHome()

    // When(触发动作)：打开设置面板，进入「协作」分节
    openSettings()
    cy.shot('01a-S1-协作分区打开-前')
    openSettingsSection('协作')

    // Then(预期结果)：协作设置渲染——启用协作功能开关、新会话默认方式下拉、保存按钮可见
    cy.get('[data-team-settings]').should('be.visible')
    cy.contains('[data-team-settings]', '启用协作功能').should('be.visible')
    cy.contains('[data-team-settings]', '新会话默认方式').should('be.visible')
    cy.contains('[data-team-settings]', '保存').should('be.visible')
    cy.shot('01b-S1-协作分区打开-后')

    // When(触发动作)：勾选启用协作功能，下拉选择「自动协作」，点击保存
    cy.shot('02a-S1-保存自动协作-前')
    cy.contains('[data-team-settings] label', '启用协作功能').find('input[type="checkbox"]').check()
    cy.contains('[data-team-settings] label', '新会话默认方式').find('select').select('自动协作')
    cy.contains('[data-team-settings] button', '保存').click()

    // Then(预期结果)：保存成功出现 role=status 文案；settings.json 落盘 enabled=true / defaultMode=auto
    cy.get('[data-team-settings] [role="status"]').should('contain.text', '设置已保存并生效。')
    cy.task('waitForSettings', {
      home: state.home,
      expect: { 'agent-teams.enabled': true, 'agent-teams.defaultMode': 'auto' },
    }).should('not.be.null')
    cy.shot('02b-S1-保存自动协作-后')

    // When(触发动作)：刷新页面后重开设置，核对协作配置是否保留
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()
    openSettings()
    cy.shot('03a-S1-刷新后保留-前')
    openSettingsSection('协作')

    // Then(预期结果)：开关仍为启用，默认方式仍为自动协作（配置已持久化）
    cy.contains('[data-team-settings] label', '启用协作功能').find('input[type="checkbox"]').should('be.checked')
    cy.contains('[data-team-settings] label', '新会话默认方式').find('select').should('have.value', 'auto')
    cy.shot('03b-S1-刷新后保留-后')
    closeSettings()

    // 先在当前（默认）会话发送一条消息，使其脱离 blank 状态；
    // 否则下一次「新建会话」会复用这个空白会话，无法观察到新会话对最新默认方式的继承。
    const promptA = '会话 A：占用默认会话'
    cy.get('[data-composer-input]:not([readonly])').should('be.visible').type(promptA)
    cy.findByRole('button', { name: SEND_RE }).first().should('be.enabled').click()
    cy.get("[data-chat-flow-kind='assistant-step']", { timeout: 30000 }).should('be.visible')

    // When(触发动作)：新建会话，打开协作弹窗
    cy.intercept('POST', '**/__dsh-agent-team').as('teamViewNew')
    cy.get('button[aria-label="新建会话"], button[aria-label="New session"]').first().should('be.visible').click()
    cy.shot('04a-S1-新会话协作弹窗-前')
    cy.get('[aria-label="协作"]').first().should('be.visible').click()

    // Then(预期结果)：新会话「当前方式」=自动协作（继承当时最新默认）
    cy.wait('@teamViewNew')
    cy.get('[role="dialog"]', { timeout: 15000 }).should('be.visible')
    cy.get('[aria-label="当前方式"]').should('have.value', 'auto')
    cy.shot('04b-S1-新会话协作弹窗-后')
    cy.get('body').type('{esc}')
    // 发送一条唯一定位的消息；该会话后续仍为当前会话，用于校验旧会话保留已持久化配置
    const prompt = '会话 B：协作方式校验（旧会话保留）'
    cy.get('[data-composer-input="true"]').should('be.visible').type(prompt)
    cy.findByRole('button', { name: SEND_RE }).first().should('be.enabled').click()
    cy.get("[data-chat-flow-kind='assistant-step']", { timeout: 30000 }).should('be.visible')

    // When(触发动作)：回设置把默认方式改为「单人」并保存
    openSettings()
    cy.shot('05a-S1-改默认单人-前')
    cy.contains('[data-team-settings] label', '新会话默认方式').find('select').select('单人')
    cy.contains('[data-team-settings] button', '保存').click()

    // Then(预期结果)：再次出现保存成功 status 文案；落盘 defaultMode=off
    cy.get('[data-team-settings] [role="status"]').should('contain.text', '设置已保存并生效。')
    cy.task('waitForSettings', {
      home: state.home,
      expect: { 'agent-teams.defaultMode': 'off' },
    }).should('not.be.null')
    cy.shot('05b-S1-改默认单人-后')
    closeSettings()

    // When(触发动作)：当前会话即旧会话 B，直接再次打开协作弹窗
    cy.shot('06a-S1-旧会话保留自动-前')
    cy.get('[aria-label="协作"]').first().should('be.visible').click()

    // Then(预期结果)：旧会话「当前方式」仍=自动协作（旧会话保留已持久化配置，不被新默认覆盖）
    cy.get('[role="dialog"]', { timeout: 15000 }).should('be.visible')
    cy.get('[aria-label="当前方式"]').should('have.value', 'auto')
    cy.shot('06b-S1-旧会话保留自动-后')
    cy.get('body').type('{esc}')

    // When(触发动作)：再新建会话，打开协作弹窗
    cy.get('button[aria-label="新建会话"], button[aria-label="New session"]').first().should('be.visible').click()
    cy.shot('07a-S1-新会话单人-前')
    cy.get('[aria-label="协作"]').first().should('be.visible').click()

    // Then(预期结果)：新会话「当前方式」=单人（新默认生效）
    cy.get('[role="dialog"]', { timeout: 15000 }).should('be.visible')
    cy.get('[aria-label="当前方式"]').should('have.value', 'off')
    cy.shot('07b-S1-新会话单人-后')
  })

  it('S2 图片请求尺寸与字节预算对齐：小图不放大、网格投影、单边上限、字节预算多轮压缩', () => {
    // Given(前提条件)：vision 模型条目 inputModalities 含 image；fake LLM 捕获全部请求体；4 张 fixture PNG 已生成
    visitHome()

    // 选择一张 fixture 图片到 composer（隐藏文件输入，force 允许隐藏控件）
    function pickImage(fileName) {
      cy.get('input[data-file-picker]').selectFile(`${state.fixtureDir}/${fileName}`, { force: true })
    }

    function sendImageMessage(prompt) {
      let replyCount = 0
      cy.document().then((doc) => { replyCount = doc.querySelectorAll("[data-chat-flow-kind='assistant-step']").length })
      cy.get('[data-composer-input]:not([readonly])').should('be.visible').type(prompt)
      cy.findByRole('button', { name: SEND_RE }).first().should('be.enabled').click()
      // Then(预期结果)：用户消息上屏、新的助手回复条数 +1、输入框恢复可编辑。
      // 按条数等待，避免匹配到上一条已存在的助手回复而提前进入后续断言。
      cy.get("[data-chat-flow-kind='user']", { timeout: 15000 }).should('be.visible')
      cy.get("[data-chat-flow-kind='assistant-step']", { timeout: 30000 }).should('have.length', replyCount + 1)
      cy.get('[data-composer-input]:not([readonly])').should('be.visible')
    }

    // Case ① 256×256 纯色 PNG：小图不放大
    cy.shot('01a-S2-256预览出现-前')
    pickImage('img-256.png')
    cy.get('[data-draft-image-rail] img', { timeout: 15000 }).should('be.visible')
    cy.shot('01b-S2-256预览出现-后')
    cy.shot('02a-S2-256发送前-前')
    sendImageMessage('图 1：256×256 纯色图，请描述。')
    cy.get("[data-chat-flow-kind='user'] img", { timeout: 15000 }).should('be.visible')
    cy.shot('02b-S2-256发送后-后')

    // Case ② 5000×5000 纯色 PNG：alpha.2 token 网格投影到 1302×1302
    cy.get('button[aria-label="新建会话"], button[aria-label="New session"]').first().should('be.visible').click()
    cy.shot('03a-S2-5000发送前-前')
    pickImage('img-5000.png')
    cy.get('[data-draft-image-rail] img', { timeout: 15000 }).should('be.visible')
    sendImageMessage('图 2：5000×5000 纯色图，请描述。')
    cy.get("[data-chat-flow-kind='user'] img", { timeout: 15000 }).should('be.visible')
    cy.shot('03b-S2-5000发送后-后')

    // Case ③ 8192×100 纯色 PNG：单边 4096 上限 → 4096×50
    cy.get('button[aria-label="新建会话"], button[aria-label="New session"]').first().should('be.visible').click()
    cy.shot('04a-S2-8192发送前-前')
    pickImage('img-8192.png')
    cy.get('[data-draft-image-rail] img', { timeout: 15000 }).should('be.visible')
    sendImageMessage('图 3：8192×100 纯色图，请描述。')
    cy.get("[data-chat-flow-kind='user'] img", { timeout: 15000 }).should('be.visible')
    cy.shot('04b-S2-8192发送后-后')

    // Case ④ 小字节预算模型（imageTargetBytes=40000）下 512×512 噪点 PNG：字节预算多轮 ×3/4
    // 在已稳定的会话内切换模型（新会话基线投影期间 composer 会反复重挂载，触发按钮尚不稳定）。
    // When(触发动作)：打开模型菜单，进入模型列表，切换到 Vision Small Bytes 模型
    cy.findByRole('button', { name: MODEL_TRIGGER_RE }).should('be.visible').click()
    cy.findByRole('menu', { name: MODEL_MENU_RE }).should('be.visible')
    cy.findByRole('menuitem', { name: /模型|Model/ }).should('be.visible').click()
    cy.findByRole('menuitemradio', { name: /Vision Small Bytes/ }).should('be.visible').click()
    cy.findByRole('button', { name: MODEL_TRIGGER_RE }).should('contain.text', 'Vision Small Bytes')
    cy.shot('05a-S2-噪点图发送前-前')
    pickImage('img-noise.png')
    cy.get('[data-draft-image-rail] img', { timeout: 15000 }).should('be.visible')
    sendImageMessage('图 4：512×512 噪点图，请描述。')
    cy.get("[data-chat-flow-kind='user'] img", { timeout: 15000 }).should('be.visible')
    cy.shot('05b-S2-噪点图发送后-后')

    // Then(预期结果)：解码 fake LLM 捕获请求中的图片，按发送顺序校验尺寸与字节数
    cy.task('decodeCaptureImages', { home: state.home, minImages: 5, timeoutMs: 10000 }).then((images) => {
      // 前三条消息各自携带 1 张图；第四条消息（切到小字节预算模型后）会在历史回放中带上
      // 第三条的宽图，再附当前噪点图，因此共 5 张：[256, 5000, wide, 历史回放 wide, 噪点]
      expect(images, '捕获请求中的图片数量应为 5').to.have.length(5)
      const [img256, img5000, imgWide, , imgNoise] = images
      // ① 小图不放大
      expect(img256.width, '256×256 小图请求宽').to.eq(256)
      expect(img256.height, '256×256 小图请求高').to.eq(256)
      // ② 5000×5000 网格投影
      expect(img5000.width, '5000×5000 请求宽').to.eq(1302)
      expect(img5000.height, '5000×5000 请求高').to.eq(1302)
      // ③ 单边 4096 上限
      expect(imgWide.width, '8192×100 请求宽').to.eq(4096)
      expect(imgWide.height, '8192×100 请求高').to.eq(50)
      // ④ 噪点图：尺寸小于源尺寸；编码字节数 ≤ 40000；边长落在 512 反复 floor(×3/4) 链上
      expect(imgNoise.width, '噪点图请求宽应小于 512').to.be.lessThan(512)
      expect(imgNoise.height, '噪点图请求高应小于 512').to.be.lessThan(512)
      expect(imgNoise.bytes, '噪点图编码字节数 ≤ imageTargetBytes 40000').to.be.at.most(40000)
      const chain = [512, 384, 288, 216, 162, 121, 90, 67, 50, 37, 28, 21]
      expect(chain, '噪点图请求宽应在 ×3/4 尺寸链上').to.include(imgNoise.width)
      expect(chain, '噪点图请求高应在 ×3/4 尺寸链上').to.include(imgNoise.height)
    })
  })

  it('S3 MCP 保存失败保留旧连接与工具，配置已落盘', () => {
    // Given(前提条件)：本地 HTTP MCP fixture 起于回环端口，/old 正常回 1 个工具，/broken 回 503
    visitHome()

    // When(触发动作)：打开设置面板，进入「技能与 MCP」分节，切到 MCP 选项卡
    openSettings()
    cy.shot('01a-S3-MCP分区-前')
    openSettingsSection('技能与 MCP')
    cy.findByRole('tab', { name: 'MCP' }).should('be.visible').click()

    // Then(预期结果)：tablist 下 MCP 选项卡选中，空态提示可见
    cy.get('[role="tablist"][aria-label="能力类型"]').should('be.visible')
    cy.findByRole('tab', { name: 'MCP' }).should('have.attr', 'aria-selected', 'true')
    cy.shot('01b-S3-MCP分区-后')

    // When(触发动作)：点击「添加 MCP」打开编辑器表单
    cy.shot('02a-S3-添加表单-前')
    cy.contains('button', '添加 MCP').should('be.visible').click()

    // Then(预期结果)：表单默认 stdio 字段可见——名称、连接方式、启用服务器、保存/取消；
    // 服务器地址仅在 HTTP/HTTPS 方式下渲染，切到 HTTP 后再断言
    cy.contains('label', '名称').should('be.visible')
    cy.contains('label', '连接方式').should('be.visible')
    cy.contains('label', '启用服务器').should('be.visible')
    cy.contains('button', '保存').should('be.visible')
    cy.contains('button', '取消').should('be.visible')
    cy.shot('02b-S3-添加表单-后')

    // When(触发动作)：填写 name=fixture、HTTP、endpoint=/old、勾选启用，保存；拦截 serverSave 响应校验契约字段
    cy.intercept('POST', '**/api/capabilities.serverSave').as('serverSaveOk')
    cy.contains('label', '名称').find('input').type('fixture')
    cy.contains('label', '连接方式').find('select').select('HTTP / HTTPS')
    cy.contains('label', '服务器地址').should('be.visible')
    cy.contains('label', '服务器地址').find('input').type(`http://127.0.0.1:${state.mcpPort}/old`)
    cy.contains('label', '启用服务器').find('input[type="checkbox"]').check()
    cy.shot('03a-S3-连接成功-前')
    cy.contains('button', '保存').click()

    // Then(预期结果)：卡片显示「已连接」与「1 个工具」；响应 saved=true、applied=true、preservedPrevious=false
    cy.wait('@serverSaveOk').then((intercept) => {
      const value = intercept.response.body.result.value || intercept.response.body.value
      expect(value.saved, '首次保存 saved=true').to.eq(true)
      expect(value.applied, '首次保存 applied=true').to.eq(true)
      expect(value.preservedPrevious, '首次保存 preservedPrevious=false').to.eq(false)
      expect(value.toolCount, '首次保存工具数=1').to.eq(1)
    })
    mcpCard('fixture').should('be.visible')
    mcpCard('fixture').find('[data-state="connected"]').should('contain.text', '已连接')
    mcpCard('fixture').contains('1 个工具').should('be.visible')
    cy.shot('03b-S3-连接成功-后')

    // When(触发动作)：编辑该条目，把服务器地址改为 /broken，保存；再次拦截响应
    cy.intercept('POST', '**/api/capabilities.serverSave').as('serverSaveBroken')
    mcpCard('fixture').contains('button', '编辑').click()
    cy.contains('label', '服务器地址').find('input').clear().type(`http://127.0.0.1:${state.mcpPort}/broken`)
    cy.shot('04a-S3-改坏地址-前')
    cy.contains('button', '保存').click()

    // Then(预期结果)：响应 applied=false、preservedPrevious=true、toolCount 仍=1（旧连接工具保留）；
    // 错误文案可见（表单 role=alert 或卡片错误行，以运行时实际渲染为准）
    cy.wait('@serverSaveBroken').then((intercept) => {
      const value = intercept.response.body.result.value || intercept.response.body.value
      expect(value.saved, '改坏地址保存 saved=true').to.eq(true)
      expect(value.applied, '新配置连接失败 applied=false').to.eq(false)
      expect(value.preservedPrevious, '旧连接保留 preservedPrevious=true').to.eq(true)
      expect(value.toolCount, '旧连接工具数仍=1').to.eq(1)
    })
    mcpCard('fixture').should('be.visible')
    mcpCard('fixture').contains('1 个工具').should('be.visible')
    mcpCard('fixture').should('contain.text', '保留原有')
    cy.shot('04b-S3-改坏地址-后')

    // When(触发动作)：刷新页面后重开 MCP 列表，核对配置已落盘且条目仍在
    cy.visit(state.baseUrl)
    dismissOnboardingTolerant()
    openSettings()
    cy.shot('05a-S3-刷新后保留-前')
    openSettingsSection('技能与 MCP')
    cy.findByRole('tab', { name: 'MCP' }).click()

    // Then(预期结果)：fixture 条目仍在，详情地址为 /broken；落盘文件同样包含 /broken
    mcpCard('fixture').should('be.visible')
    mcpCard('fixture').contains('/broken').should('be.visible')
    cy.task('readHomeFile', { home: state.home, rel: 'capabilities/settings.json' }).then((raw) => {
      expect(raw, 'capabilities/settings.json 已落盘').not.to.be.null
      expect(raw, '落盘配置包含 /broken 地址').to.contain('/broken')
    })
    cy.shot('05b-S3-刷新后保留-后')
  })
})
