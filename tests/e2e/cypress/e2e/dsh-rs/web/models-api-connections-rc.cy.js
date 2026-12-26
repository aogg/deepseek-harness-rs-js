/**
 * E2E 测试：dsh-rs 设置 → 模型 → API connections 页签（feature=models-api-connections-rc）
 *
 * 本次改动：API connections 页签直接运行官方 dsh 0.3.0-rc.5 的 ModelsSection 组件，
 * 覆盖 DeepSeek 内置行、添加/编辑/删除自定义提供商、Custom model API 创建与落盘校验。
 *
 * BDD 场景：
 *   S1 首屏：API connections 页签选中，DeepSeek 内置行与 Add model provider 入口可见
 *   S2 编辑自定义提供商并 Apply：保存提示可见，settings.json 的 llm-pi-ai.providers.<id> 落盘更新
 *   S3 删除自定义提供商：确认弹窗 → 确认后行消失，settings.json 对应提供商移除
 *   S4 Add model provider → Custom model API：空表单校验错误 → 填写创建成功落盘 → 清理自建提供商
 *
 * 环境说明：dsh web 实例由外部启动器 launch-dsh.cjs 在独立进程拉起（全新临时 DSH_HOME、
 * 动态回环端口），经 cy.task('readState') 读取 { port, home, baseUrl, pid }；落盘只读校验。
 * 无固定 cy.wait(ms)；选择器优先 aria-label / 可见文本 / id，不用 CSS 类名与 DOM 层级。
 * 每一个用户操作或状态变化都成对截图：<序号>a-<步骤名>-前 → 操作并断言 → <序号>b-<步骤名>-后。
 */

// 添加方式 / 字段文案按运行时中英文自适应
const CUSTOM_MODE_RE = /Custom model API|自定义模型 API/
const ADD_PROVIDER_RE = /Add model provider|添加模型提供商/
const CREATE_PROVIDER_RE = /Create provider|创建提供商/
const APPLY_RE = /^(Apply|应用)$/
const CANCEL_RE = /^(Cancel|取消)$/
const ADVANCED_RE = /Advanced settings|高级设置/
const ADD_MODEL_RE = /^(Add model|添加模型)$/
const SETTINGS_BUTTON_SEL = 'button[aria-label="Settings"], button[aria-label="设置"]'
const MODELS_NAV_RE = /^(Models|模型)$/

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// 行内操作按钮的可访问名称（与运行时一致：Edit/Delete <Display> (<id>)）
const editAria = (display, id) => `Edit ${display} (${id})`
const deleteAria = (display, id) => `Delete ${display} (${id})`
const deleteTitleRe = (display, id) => new RegExp(`Delete ${escapeRegExp(display)} \\(${escapeRegExp(id)}\\)\\?`)

let server

// 读取临时 DSH_HOME 下 settings.json（不存在返回 null）
function readSettings() {
  return cy.task('readHomeFile', { home: server.home, rel: 'settings.json' }).then((raw) => (raw ? JSON.parse(raw) : null))
}

// 进入设置 → Models → API connections 页签（每步成对截图）
function openModelsApi(prefix) {
  // When：点击设置触发按钮
  cy.shot(`${prefix}01a-打开设置-前`)
  cy.get(SETTINGS_BUTTON_SEL).first().click()
  cy.get('[data-shortcut-modal="settings"][role="dialog"]', { timeout: 15000 }).should('be.visible')
  cy.shot(`${prefix}01b-打开设置-后`)

  // When：进入 Models 分节
  cy.shot(`${prefix}02a-进入模型分节-前`)
  cy.get('[data-shortcut-modal="settings"][role="dialog"] nav')
    .contains('button', MODELS_NAV_RE)
    .first()
    .click()
  cy.get('#dsh-model-tab-api', { timeout: 15000 }).should('be.visible')
  cy.shot(`${prefix}02b-进入模型分节-后`)

  // When：切换到 API connections 页签
  cy.shot(`${prefix}03a-切换API连接页签-前`)
  cy.get('#dsh-model-tab-api').click()
  cy.get('#dsh-model-tab-api').should('have.attr', 'aria-selected', 'true')
  cy.get('#dsh-model-panel-api', { timeout: 15000 }).should('be.visible')
  cy.shot(`${prefix}03b-切换API连接页签-后`)
}

// 自定义模型 API 创建面板（按 id 后缀定位 tabpanel，避免 React 生成的 :r2: 前缀不稳定）
function customPanel() {
  return cy.get('[id$="-custom-panel"][role="tabpanel"]', { timeout: 15000 })
}

// 将提供商写入 settings.json 并断言落盘结构
function assertProviderPersisted({ id, display, modelId }) {
  cy.task('waitForSettings', {
    home: server.home,
    expect: { [`llm-pi-ai.providers.${id}.displayName`]: display },
    timeoutMs: 15000,
  }).should('not.be.null')
  readSettings().then((doc) => {
    const provider = doc['llm-pi-ai'] && doc['llm-pi-ai'].providers && doc['llm-pi-ai'].providers[id]
    expect(provider, `settings.json 存在 ${id} 提供商`).to.be.an('object')
    expect(provider.displayName).to.equal(display)
    expect(provider.api).to.equal('openai-completions')
    expect(provider.baseURL).to.equal('http://127.0.0.1:9/v1')
    expect(provider.models.map((m) => m.id)).to.deep.equal([modelId])
  })
}

// Add model provider → Custom model API，打开创建面板（两步成对截图）
function openAddCustom(prefix, firstStep) {
  const n1 = Number(firstStep)
  const step4 = String(n1).padStart(2, '0')
  const step5 = String(n1 + 1).padStart(2, '0')
  cy.shot(`${prefix}${step4}a-打开添加提供商-前`)
  cy.contains('button', ADD_PROVIDER_RE).should('be.visible').click()
  cy.contains('button', CUSTOM_MODE_RE).should('be.visible')
  cy.shot(`${prefix}${step4}b-打开添加提供商-后`)

  cy.shot(`${prefix}${step5}a-选择自定义模型API-前`)
  cy.contains('button', CUSTOM_MODE_RE).click()
  customPanel().should('be.visible')
  cy.shot(`${prefix}${step5}b-选择自定义模型API-后`)
}

// 在已打开的自定义创建面板填写基本信息（不提交）；步骤号 baseStep 成对截图
function fillCustomBasic(prefix, baseStep, { id, display }) {
  const step = String(baseStep).padStart(2, '0')
  cy.shot(`${prefix}${step}a-填写基本信息-前`)
  customPanel().find('input[aria-label="Provider ID"]').should('be.visible').type(id)
  customPanel().find('input[aria-label="Display name"]').should('be.visible').type(display)
  customPanel().find('select[aria-label="API protocol"]').should('be.visible').select(0)
  customPanel().find('input[aria-label="Base URL"]').should('be.visible').type('http://127.0.0.1:9/v1')
  customPanel().find('input[aria-label="API key"]').should('be.visible').type('e2e-dummy-key')
  cy.shot(`${prefix}${step}b-填写基本信息-后`)
}

// 在自定义创建面板添加一个模型行（步骤号 baseStep 成对截图）
function fillCustomModel(prefix, baseStep, { modelId, modelName }) {
  const step = String(baseStep).padStart(2, '0')
  cy.shot(`${prefix}${step}a-添加模型行-前`)
  customPanel().contains('button', ADD_MODEL_RE).should('be.visible').click()
  customPanel().find('input[aria-label^="Model ID"]').should('be.visible').type(modelId)
  customPanel().find('input[aria-label^="Display name "]').should('be.visible').type(modelName)
  cy.shot(`${prefix}${step}b-添加模型行-后`)
}

// 提交 Create provider 并断言列表行与 settings.json 落盘（步骤号 baseStep 成对截图）
function submitCreateProvider(prefix, baseStep, { id, display, modelId }) {
  const step = String(baseStep).padStart(2, '0')
  cy.shot(`${prefix}${step}a-提交创建提供商-前`)
  customPanel().contains('button', CREATE_PROVIDER_RE).should('be.enabled').click()
  cy.contains(display, { timeout: 15000 }).should('be.visible')
  assertProviderPersisted({ id, display, modelId })
  cy.shot(`${prefix}${step}b-提交创建提供商-后`)
}

// 删除提供商并断言行消失与落盘移除（步骤号 baseStep、baseStep+1 成对截图）
function deleteProvider(prefix, baseStep, { id, display }) {
  const openStep = String(baseStep).padStart(2, '0')
  const confirmStep = String(baseStep + 1).padStart(2, '0')

  // When：点击该提供商行的 Delete（可访问名称精确匹配）
  cy.shot(`${prefix}${openStep}a-点击删除按钮-前`)
  cy.get(`button[aria-label="${deleteAria(display, id)}"]`).should('be.visible').click()
  // Then：body 层确认弹窗出现（settings 主对话框之外的第二个 dialog），标题与说明可见
  const confirmDialog = () => cy.get('[role="alertdialog"], [role="dialog"]', { timeout: 15000 }).last()
  const confirmButtonTextRe = new RegExp(`^${escapeRegExp(deleteAria(display, id))}$`)
  confirmDialog().should('be.visible')
  cy.contains(deleteTitleRe(display, id)).should('be.visible')
  confirmDialog().contains('button', CANCEL_RE).should('be.visible')
  // 确认按钮在弹窗内，文本为 “Delete <Display> (<id>)”（行内按钮仅文本 Delete，可能被弹窗遮罩覆盖）
  confirmDialog().contains('button', confirmButtonTextRe).should('be.visible')
  cy.shot(`${prefix}${openStep}b-删除确认弹窗-后`)

  // When：点击弹窗内确认删除按钮
  cy.shot(`${prefix}${confirmStep}a-确认删除-前`)
  confirmDialog().contains('button', confirmButtonTextRe).should('be.visible').and('be.enabled').click()
  // Then：列表中不再出现该提供商
  cy.contains(display, { timeout: 15000 }).should('not.exist')
  // Then：settings.json 的 providers 中不再包含该提供商
  readSettings().then((doc) => {
    const providers = doc['llm-pi-ai'] && doc['llm-pi-ai'].providers ? doc['llm-pi-ai'].providers : {}
    expect(providers[id], `${id} 应已从 settings.json 移除`).to.be.undefined
  })
  cy.shot(`${prefix}${confirmStep}b-确认删除-后`)
}

describe('dsh-rs Web Models API connections（models-api-connections-rc）', () => {
  before(() => {
    // Given(前提条件)：外部启动器已在独立进程拉起真实 dsh web（全新临时 DSH_HOME、动态空闲端口）
    cy.task('readState').then((info) => {
      expect(info, '外部启动的 dsh 实例状态').not.to.be.null
      server = info
    })
  })

  after(() => {
    // 清理：killDsh 为占位任务；启动器在 Cypress 退出后兜底结束 dsh 并删除临时 DSH_HOME
    cy.task('killDsh')
  })

  it('S1 API connections 首屏：DeepSeek 内置行与添加入口可见', () => {
    // Given(前提条件)：全新 DSH_HOME，前端已加载并关闭首次引导（无引导时直接返回）
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()

    openModelsApi('S1-')

    // Then：API connections 页签选中，DeepSeek 内置行与 Add model provider 入口可见
    cy.shot('S1-04a-首屏内容校验-前')
    cy.get('#dsh-model-tab-api').should('have.attr', 'aria-selected', 'true')
    cy.contains(/DeepSeek/).should('be.visible')
    cy.contains('deepseek-official').should('be.visible')
    cy.contains('button', ADD_PROVIDER_RE).should('be.visible')
    cy.shot('S1-04b-首屏内容校验-后')
  })

  it('S2 编辑自定义提供商并 Apply：保存提示与 settings.json 落盘更新', () => {
    // Given(前提条件)：经 UI 创建自定义提供商 alpha-gateway（步骤 04-08）
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openModelsApi('S2-')
    openAddCustom('S2-', '04')
    fillCustomBasic('S2-', 6, { id: 'alpha-gateway', display: 'Alpha Gateway' })
    fillCustomModel('S2-', 7, { modelId: 'alpha-model', modelName: 'Alpha Model' })
    submitCreateProvider('S2-', 8, { id: 'alpha-gateway', display: 'Alpha Gateway', modelId: 'alpha-model' })

    // When：打开该提供商编辑器
    cy.shot('S2-09a-打开编辑器-前')
    cy.get(`button[aria-label="${editAria('Alpha Gateway', 'alpha-gateway')}"]`).should('be.visible').click()
    cy.contains('button', ADVANCED_RE).should('be.visible')
    cy.contains('button', CANCEL_RE).should('be.visible')
    cy.contains('button', APPLY_RE).should('be.visible')
    cy.shot('S2-09b-打开编辑器-后')

    // When：展开 Advanced settings，暴露 Display name 字段
    cy.shot('S2-10a-展开高级设置-前')
    cy.contains('button', ADVANCED_RE).click()
    cy.get('input[aria-label="Display name"]:visible').should('be.visible')
    cy.shot('S2-10b-展开高级设置-后')

    // When：修改 Display name
    const renamed = 'Alpha Gateway Renamed'
    cy.shot('S2-11a-修改显示名-前')
    cy.get('input[aria-label="Display name"]:visible').clear().type(renamed)
    cy.get('input[aria-label="Display name"]:visible').should('have.value', renamed)
    cy.shot('S2-11b-修改显示名-后')

    // When：点击 Apply
    cy.shot('S2-12a-点击Apply-前')
    cy.contains('button', APPLY_RE).should('be.visible').click()
    // Then：出现 Saved 成功提示（role=status, aria-live=polite）
    cy.get('[role="status"]', { timeout: 15000 }).invoke('text').should('match', /Saved|已保存/i)
    // Then：settings.json 落盘更新 displayName，原 api/baseURL/models 保留
    cy.task('waitForSettings', {
      home: server.home,
      expect: { 'llm-pi-ai.providers.alpha-gateway.displayName': renamed },
      timeoutMs: 15000,
    }).should('not.be.null')
    readSettings().then((doc) => {
      const provider = doc['llm-pi-ai'] && doc['llm-pi-ai'].providers && doc['llm-pi-ai'].providers['alpha-gateway']
      expect(provider, 'settings.json 存在 alpha-gateway 提供商').to.be.an('object')
      expect(provider.displayName).to.equal(renamed)
      expect(provider.api).to.equal('openai-completions')
      expect(provider.baseURL).to.equal('http://127.0.0.1:9/v1')
      expect(provider.models.map((m) => m.id)).to.deep.equal(['alpha-model'])
    })
    cy.shot('S2-12b-点击Apply-后')
  })

  it('S3 删除自定义提供商：确认弹窗 → 确认后行消失并落盘移除', () => {
    // Given(前提条件)：经 UI 创建自定义提供商 beta-gateway（步骤 04-08）
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openModelsApi('S3-')
    openAddCustom('S3-', '04')
    fillCustomBasic('S3-', 6, { id: 'beta-gateway', display: 'Beta Gateway' })
    fillCustomModel('S3-', 7, { modelId: 'beta-model', modelName: 'Beta Model' })
    submitCreateProvider('S3-', 8, { id: 'beta-gateway', display: 'Beta Gateway', modelId: 'beta-model' })

    // When/Then：删除确认弹窗 → 确认后行消失并落盘移除（步骤 09、10）
    deleteProvider('S3-', 9, { id: 'beta-gateway', display: 'Beta Gateway' })
  })

  it('S4 Custom model API：空表单校验 → 创建成功落盘 → 清理', () => {
    // Given(前提条件)：处于 API connections 页签
    cy.visit(server.baseUrl)
    cy.dismissOnboarding()
    openModelsApi('S4-')

    // When：Add model provider → Custom model API
    openAddCustom('S4-', '04')

    // When：空表单直接提交 Create provider
    cy.shot('S4-06a-空表单提交-前')
    customPanel().contains('button', CREATE_PROVIDER_RE).should('be.enabled').click()
    // Then：空表单出现校验错误（缺少 Base URL、至少一个模型）
    customPanel().contains(/A custom provider needs a base URL|需要填写 API 地址/).should('be.visible')
    customPanel().contains(/A custom provider needs at least one model|至少需要一个模型/).should('be.visible')
    cy.shot('S4-06b-空表单提交-后')

    // When：填写完整并提交创建 delta-gateway（步骤 07-09）
    fillCustomBasic('S4-', 7, { id: 'delta-gateway', display: 'Delta Gateway' })
    fillCustomModel('S4-', 8, { modelId: 'delta-model', modelName: 'Delta Model' })
    submitCreateProvider('S4-', 9, { id: 'delta-gateway', display: 'Delta Gateway', modelId: 'delta-model' })

    // When/Then：清理自建 delta-gateway（删除确认弹窗 → 确认后行消失并落盘移除，步骤 10-11）
    deleteProvider('S4-', 10, { id: 'delta-gateway', display: 'Delta Gateway' })
  })
})