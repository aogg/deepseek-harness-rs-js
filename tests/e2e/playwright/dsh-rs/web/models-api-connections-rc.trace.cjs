/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：dsh-rs 设置 → 模型 → API connections（feature=models-api-connections-rc）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/models-api-connections-rc/trace.zip
 *
 * BDD 场景：
 *   S1 首屏：Models 设置页展示 DeepSeek 内置行与 Add model provider 入口
 *   S2 编辑自定义提供商并 Apply：保存提示可见，settings.json 的 llm-pi-ai.providers.<id> 落盘更新
 *   S3 删除自定义提供商：确认弹窗 → 确认后行消失，settings.json 对应提供商移除
 *   S4 Add model provider → Custom model API：空表单校验错误 → 填写创建成功落盘 → 清理自建提供商
 */
'use strict';

const assert = require('node:assert/strict');
const H = require('../lib/harness.cjs');

const FEATURE = 'models-api-connections-rc';
const SETTINGS_DIALOG = '[data-shortcut-modal="settings"][role="dialog"]';
const CUSTOM_MODE_RE = /Custom model API|自定义模型 API/;
const ADD_PROVIDER_RE = /Add model provider|添加模型提供商/;
const CREATE_PROVIDER_RE = /Create provider|创建提供商/;
const APPLY_RE = /^(Apply|应用)$/;
const CANCEL_RE = /^(Cancel|取消)$/;
const ADVANCED_RE = /Advanced settings|高级设置/;
const ADD_MODEL_RE = /^(Add model|添加模型)$/;
const MODELS_NAV_RE = /^\s*(Models|模型)\s*$/;

function escapeRegExp(text) { return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
const editAria = (display, id) => `Edit ${display} (${id})`;
const deleteAria = (display, id) => `Delete ${display} (${id})`;

async function openSettingsPanel(page) {
  if (await page.locator(SETTINGS_DIALOG).isVisible().catch(() => false)) return;
  await page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first().click();
  await page.locator(SETTINGS_DIALOG).waitFor({ state: 'visible', timeout: 15000 });
}

async function ensureModelsApi(page) {
  await openSettingsPanel(page);
  if (!(await page.getByRole('button', { name: ADD_PROVIDER_RE }).first().isVisible().catch(() => false))) {
    await page.locator(`${SETTINGS_DIALOG} nav`).getByRole('button', { name: MODELS_NAV_RE }).first().click();
  }
  await page.getByRole('button', { name: ADD_PROVIDER_RE }).first().waitFor({ state: 'visible', timeout: 15000 });
}

function customPanel(page) {
  return page.locator('[id$="-custom-panel"][role="tabpanel"]');
}

async function assertProviderPersisted(server, { id, display, modelId }) {
  await H.waitForSettings(server.home, { [`llm-pi-ai.providers.${id}.displayName`]: display }, 15000);
  const doc = H.readSettingsDoc(server.home);
  const provider = doc['llm-pi-ai'] && doc['llm-pi-ai'].providers && doc['llm-pi-ai'].providers[id];
  assert.ok(provider && typeof provider === 'object', `settings.json 应存在 ${id} 提供商`);
  assert.equal(provider.displayName, display);
  assert.equal(provider.api, 'openai-completions');
  assert.equal(provider.baseURL, 'http://127.0.0.1:9/v1');
  assert.deepEqual(provider.models.map((m) => m.id), [modelId], `${id} 模型列表应只有 ${modelId}`);
}

async function openAddCustom(page) {
  await page.getByRole('button', { name: ADD_PROVIDER_RE }).first().click();
  const tab = page.getByRole('tab', { name: CUSTOM_MODE_RE });
  await tab.waitFor({ state: 'visible', timeout: 10000 });
  await tab.click();
  await customPanel(page).waitFor({ state: 'visible', timeout: 15000 });
}

async function fillCustomBasic(page, { id, display }) {
  const panel = customPanel(page);
  await panel.locator('input[aria-label="Provider ID"]').fill(id);
  await panel.locator('input[aria-label="Display name"]').fill(display);
  const proto = panel.locator('select[aria-label="API protocol"]');
  await proto.selectOption({ index: 0 });
  await panel.locator('input[aria-label="Base URL"]').fill('http://127.0.0.1:9/v1');
  await panel.locator('input[aria-label="API key"]').fill('e2e-dummy-key');
}

async function fillCustomModel(page, { modelId, modelName }) {
  const panel = customPanel(page);
  await panel.getByRole('button', { name: ADD_MODEL_RE }).click();
  await panel.locator('input[aria-label^="Model ID"]').first().fill(modelId);
  await panel.locator('input[aria-label^="Display name "]').first().fill(modelName);
}

async function submitCreateProvider(page, server, { id, display, modelId }) {
  const panel = customPanel(page);
  await panel.getByRole('button', { name: CREATE_PROVIDER_RE }).click();
  // Then：列表出现新提供商（编辑器关闭）
  await H.waitUntil(async () => (await customPanel(page).count()) === 0, 15000, '创建后自定义面板关闭');
  await page.getByText(display, { exact: false }).first().waitFor({ state: 'visible', timeout: 15000 });
  await assertProviderPersisted(server, { id, display, modelId });
}

async function deleteProvider(page, server, { id, display }) {
  // When：点击该提供商行的 Delete（可访问名称精确匹配）
  const delBtn = page.getByRole('button', { name: deleteAria(display, id) });
  await delBtn.waitFor({ state: 'visible', timeout: 15000 });
  await delBtn.click();
  // Then：确认弹窗出现，标题与说明可见
  const confirmDialog = page.locator('[role="alertdialog"], [role="dialog"]').last();
  await confirmDialog.waitFor({ state: 'visible', timeout: 15000 });
  const titleRe = new RegExp(`Delete ${escapeRegExp(display)} \\(${escapeRegExp(id)}\\)\\?`);
  await confirmDialog.getByText(titleRe).waitFor({ state: 'visible', timeout: 10000 });
  await confirmDialog.getByRole('button', { name: CANCEL_RE }).waitFor({ state: 'visible' });
  const confirmBtn = confirmDialog.getByRole('button', { name: new RegExp(`^${escapeRegExp(deleteAria(display, id))}$`) });
  await confirmBtn.waitFor({ state: 'visible' });
  // When：点击弹窗内确认删除按钮
  await confirmBtn.click();
  // Then：列表中不再出现该提供商，settings.json 的 providers 中不再包含
  await H.waitUntil(async () => (await page.getByText(display, { exact: false }).count()) === 0, 15000, `列表中移除 ${display}`);
  await H.waitUntil(async () => {
    const doc = H.readSettingsDoc(server.home) || {};
    const providers = (doc['llm-pi-ai'] && doc['llm-pi-ai'].providers) || {};
    return providers[id] === undefined;
  }, 15000, `settings.json 移除 ${id}`);
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dsh;
    let server;
    await s.step('准备：启动真实 dsh web（全新临时 DSH_HOME）并打开首页', async () => {
      dsh = await s.dsh({ label: 'models-api' });
      server = { home: dsh.home, baseUrl: dsh.baseUrl };
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      assert.equal(await s.page.title(), 'DeepSeek Harness');
    });

    // ===== S1 =====
    await s.step('S1 API connections 首屏：DeepSeek 内置行与添加入口可见', async () => {
      await ensureModelsApi(s.page);
      // Then(预期结果)：DeepSeek 内置行与 Add model provider 入口可见
      await s.page.getByText('deepseek-official').first().waitFor({ state: 'visible', timeout: 15000 });
      assert.ok((await s.page.getByText(/DeepSeek/).count()) > 0, '应展示 DeepSeek 文案');
      await s.page.getByRole('button', { name: ADD_PROVIDER_RE }).first().waitFor({ state: 'visible' });
    });

    // ===== S2 =====
    await s.step('S2 编辑自定义提供商并 Apply：保存提示与 settings.json 落盘更新', async () => {
      // Given(前提条件)：经 UI 创建自定义提供商 alpha-gateway
      await openAddCustom(s.page);
      await fillCustomBasic(s.page, { id: 'alpha-gateway', display: 'Alpha Gateway' });
      await fillCustomModel(s.page, { modelId: 'alpha-model', modelName: 'Alpha Model' });
      await submitCreateProvider(s.page, server, { id: 'alpha-gateway', display: 'Alpha Gateway', modelId: 'alpha-model' });
      // When：打开该提供商编辑器
      await s.page.getByRole('button', { name: editAria('Alpha Gateway', 'alpha-gateway') }).click();
      await s.page.getByRole('button', { name: ADVANCED_RE }).waitFor({ state: 'visible', timeout: 15000 });
      await s.page.getByRole('button', { name: CANCEL_RE }).waitFor({ state: 'visible' });
      await s.page.getByRole('button', { name: APPLY_RE }).waitFor({ state: 'visible' });
      // When：展开 Advanced settings，修改 Display name
      await s.page.getByRole('button', { name: ADVANCED_RE }).click();
      const displayInput = s.page.locator('input[aria-label="Display name"]:visible').first();
      await displayInput.waitFor({ state: 'visible', timeout: 10000 });
      const renamed = 'Alpha Gateway Renamed';
      await displayInput.fill(renamed);
      assert.equal(await displayInput.inputValue(), renamed, 'Display name 输入值应更新');
      // When：点击 Apply
      await s.page.getByRole('button', { name: APPLY_RE }).click();
      // Then：出现 Saved 成功提示
      await H.waitUntil(async () => /Saved|已保存/i.test((await s.page.locator('[role="status"]').first().textContent().catch(() => '')) || ''), 15000, 'Saved 状态提示');
      // Then：settings.json 落盘更新 displayName，原 api/baseURL/models 保留
      await H.waitForSettings(server.home, { 'llm-pi-ai.providers.alpha-gateway.displayName': renamed }, 15000);
      const doc = H.readSettingsDoc(server.home);
      const provider = doc['llm-pi-ai'].providers['alpha-gateway'];
      assert.equal(provider.displayName, renamed);
      assert.equal(provider.api, 'openai-completions');
      assert.equal(provider.baseURL, 'http://127.0.0.1:9/v1');
      assert.deepEqual(provider.models.map((m) => m.id), ['alpha-model']);
    });

    // ===== S3 =====
    await s.step('S3 删除自定义提供商：确认弹窗 → 确认后行消失并落盘移除', async () => {
      // Given(前提条件)：经 UI 创建自定义提供商 beta-gateway
      await ensureModelsApi(s.page);
      await openAddCustom(s.page);
      await fillCustomBasic(s.page, { id: 'beta-gateway', display: 'Beta Gateway' });
      await fillCustomModel(s.page, { modelId: 'beta-model', modelName: 'Beta Model' });
      await submitCreateProvider(s.page, server, { id: 'beta-gateway', display: 'Beta Gateway', modelId: 'beta-model' });
      // When/Then：删除确认弹窗 → 确认后行消失并落盘移除
      await deleteProvider(s.page, server, { id: 'beta-gateway', display: 'Beta Gateway' });
    });

    // ===== S4 =====
    await s.step('S4 Custom model API：空表单校验 → 创建成功落盘 → 清理', async () => {
      // Given(前提条件)：处于 Models 设置页
      await ensureModelsApi(s.page);
      // When：Add model provider → Custom model API
      await openAddCustom(s.page);
      // When：空表单直接提交 Create provider
      await customPanel(s.page).getByRole('button', { name: CREATE_PROVIDER_RE }).click();
      // Then：空表单出现校验错误（缺少 Base URL、至少一个模型）
      await customPanel(s.page).getByText(/A custom provider needs a base URL|需要填写 API 地址/).waitFor({ state: 'visible', timeout: 10000 });
      await customPanel(s.page).getByText(/A custom provider needs at least one model|至少需要一个模型/).waitFor({ state: 'visible', timeout: 10000 });
      // When：填写完整并提交创建 delta-gateway
      await fillCustomBasic(s.page, { id: 'delta-gateway', display: 'Delta Gateway' });
      await fillCustomModel(s.page, { modelId: 'delta-model', modelName: 'Delta Model' });
      await submitCreateProvider(s.page, server, { id: 'delta-gateway', display: 'Delta Gateway', modelId: 'delta-model' });
      // When/Then：清理自建 delta-gateway
      await deleteProvider(s.page, server, { id: 'delta-gateway', display: 'Delta Gateway' });
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();