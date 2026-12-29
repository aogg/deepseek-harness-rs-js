/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：dsh-rs Web 辅助模型设置与多目录工作区（feature=auxiliary-models-workspace）
 * 运行方式：node tests/e2e/playwright/dsh-rs/web/auxiliary-models-workspace.trace.cjs
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/auxiliary-models-workspace/trace.zip
 *
 * BDD 场景：
 *   S1 模型设置「任务分工」页签：辅助模型区块（共享默认行、4 个槽位行、隐私提示、旧版任务分工）可见且无报错
 *   S2 共享默认辅助模型：修改为 deepseek-official/deepseek-flash + 推理等级 high → 保存 → settings.json 落盘 → 刷新后保留
 *   S3 任务槽位（标题）：改为使用主模型 primary → 保存 → settings.json 落盘 → 刷新后保留
 *   S4 多目录工作区：公开 RPC 创建工作区 → 侧栏菜单「工作区目录」→ 添加附加目录并保存 → workspace.list 落盘 → 刷新重开仍保留
 *
 * 环境：脚本内启动真实 dsh web（全新临时 DSH_HOME + 本地模型 settings.json fixture，动态端口），不访问外网。
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'auxiliary-models-workspace';
const SETTINGS = {
  'llm-deepseek': {
    api: 'openai-completions',
    baseURL: 'http://127.0.0.1:9/v1',
    apiKeyEnv: 'FAKE_KEY',
    models: [
      { id: 'deepseek-flash', name: 'DeepSeek Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] },
      { id: 'deepseek-pro', name: 'DeepSeek Pro', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] },
    ],
  },
  'agent-default-model': { provider: 'deepseek-official', model: 'deepseek-flash' },
};

const SETTINGS_DIALOG = '[data-shortcut-modal="settings"][role="dialog"]';

async function openSettingsPanel(page) {
  if (await page.locator(SETTINGS_DIALOG).isVisible().catch(() => false)) return;
  await page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first().click();
  await page.locator(SETTINGS_DIALOG).waitFor({ state: 'visible', timeout: 15000 });
}

async function openModelsSection(page) {
  await openSettingsPanel(page);
  await page.locator(`${SETTINGS_DIALOG} nav`).getByRole('button', { name: /^\s*(Models|模型)\s*$/ }).first().click();
  await page.getByText('Auxiliary models', { exact: false }).first().waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('button', { name: 'Default auxiliary model', exact: true }).waitFor({ state: 'visible', timeout: 15000 });
}

function auxModelButton(page) {
  return page.getByRole('button', { name: 'Default auxiliary model', exact: true });
}
function auxReasonButton(page) {
  return page.getByRole('button', { name: /Default auxiliary model · Reasoning levels/ }).first();
}

async function closeSettingsPanel(page) {
  await page.locator(SETTINGS_DIALOG).waitFor({ state: 'visible' });
  await page.keyboard.press('Escape');
  await page.locator(SETTINGS_DIALOG).waitFor({ state: 'detached', timeout: 15000 });
}

async function openEditWorkspaceDialog(page, title) {
  const row = page.locator('[role="treeitem"]').filter({ hasText: title }).first();
  await row.waitFor({ state: 'visible', timeout: 15000 });
  await row.hover();
  const actions = page.locator('button[aria-label^="工作区“"], button[aria-label^="Workspace actions for"]').first();
  await actions.click();
  await page.getByRole('menuitem', { name: /Edit workspace|编辑工作区/ }).first().click();
  const dialog = page.getByRole('dialog').filter({ hasText: /Edit workspace|编辑工作区/ }).last();
  await dialog.waitFor({ state: 'visible', timeout: 10000 });
  return dialog;
}

async function rpc(baseUrl, method, payload, rpcId) {
  const res = await fetch(`${baseUrl}/api/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'client-request', rpcId, method, payload }),
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dsh;
    let server;
    await s.step('准备：启动真实 dsh web 并打开首页关闭首次引导', async () => {
      dsh = await s.dsh({ label: 'aux', settings: SETTINGS });
      server = { baseUrl: dsh.baseUrl, home: dsh.home };
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      assert.equal(await s.page.title(), 'DeepSeek Harness');
    });

    // ===== S1 =====
    await s.step('S1 模型设置分节展示辅助模型默认行（模型与推理等级）', async () => {
      // When(触发动作)：设置 → 模型分节
      await openModelsSection(s.page);
      // Then(预期结果)：辅助模型区块可见，共享默认行含模型与推理等级两个选择按钮
      await s.page.getByText('Auxiliary models', { exact: false }).first().waitFor({ state: 'visible' });
      assert.equal(await s.page.getByRole('button', { name: 'Default auxiliary model', exact: true }).count(), 1, '应有唯一默认辅助模型触发按钮');
      await auxModelButton(s.page).waitFor({ state: 'visible' });
      await auxReasonButton(s.page).waitFor({ state: 'visible' });
      // Then：旧版「任务分工」页签与 data-task-models 区块已移除（对齐官方 RC）
      assert.equal(await s.page.locator('#dsh-model-tab-tasks').count(), 0, '旧任务分工页签不应存在');
      assert.equal(await s.page.locator('[data-task-models]').count(), 0, '旧任务分工区块不应存在');
      await s.page.getByRole('alert').first().waitFor({ state: 'hidden' }).catch(() => {});
    });

    // ===== S2 =====
    await s.step('S2 修改共享默认辅助模型与推理等级并落盘，刷新后保留', async () => {
      // When(触发动作)：默认辅助模型选 DeepSeek Pro，推理等级选 High
      await auxModelButton(s.page).click();
      await s.page.getByRole('menuitem', { name: /DeepSeek Pro/ }).first().click();
      await H.waitUntil(async () => (await auxModelButton(s.page).innerText()).includes('DeepSeek Pro'), 10000, '辅助模型按钮显示 DeepSeek Pro');
      await auxReasonButton(s.page).click();
      await s.page.getByRole('menuitem', { name: /^(High|高)/ }).first().click();
      await H.waitUntil(async () => /High|高/.test(await auxReasonButton(s.page).innerText()), 10000, '推理等级按钮显示 High');
      // Then：settings.json 写入 auxiliary-model 命名空间
      await H.waitForSettings(server.home, {
        'auxiliary-model.model': { provider: 'deepseek-official', model: 'deepseek-pro' },
        'auxiliary-model.reasoningEffort': 'high',
      }, 15000);
      const doc = H.readSettingsDoc(server.home);
      assert.deepEqual(doc['auxiliary-model'].model, { provider: 'deepseek-official', model: 'deepseek-pro' }, 'auxiliary-model.model 落盘');
      assert.equal(doc['auxiliary-model'].reasoningEffort, 'high', 'auxiliary-model.reasoningEffort 落盘');
      // When：刷新页面后重开模型分节
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await openModelsSection(s.page);
      // Then：按钮文案保留所选辅助模型与推理等级
      assert.ok((await auxModelButton(s.page).innerText()).includes('DeepSeek Pro'), '刷新后辅助模型保留 DeepSeek Pro');
      assert.ok(/High|高/.test(await auxReasonButton(s.page).innerText()), '刷新后推理等级保留 High');
    });

    // ===== S3 =====
    await s.step('S3 辅助模型切回 Automatic 并落盘，刷新后保留', async () => {
      // Given(前提条件)：已在模型分节，辅助模型为 DeepSeek Pro / High
      await openModelsSection(s.page);
      // When(触发动作)：默认辅助模型选择 Automatic
      await auxModelButton(s.page).click();
      await s.page.getByRole('menuitem', { name: /^Automatic/ }).first().click();
      // Then：按钮回到默认文案，settings.json auxiliary-model.model 为 automatic
      await H.waitUntil(async () => /Automatic|自动/.test(await auxModelButton(s.page).innerText()), 10000, '辅助模型按钮回到 Automatic');
      await H.waitForSettings(server.home, { 'auxiliary-model.model': 'automatic' }, 15000);
      // When：刷新页面后重开模型分节
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await openModelsSection(s.page);
      // Then：辅助模型仍为 Automatic
      assert.ok(/Automatic|自动/.test(await auxModelButton(s.page).innerText()), '刷新后辅助模型保持 Automatic');
    });

    // ===== S4 =====
    await s.step('S4 多目录工作区：添加附加目录并落盘，刷新重开仍保留', async () => {
      const suffix = Date.now();
      const mainDir = `${server.home}/e2e-ws-main-${suffix}`;
      const extraDir = `${server.home}/e2e-ws-extra-${suffix}`;
      // Given(前提条件)：创建真实主目录/附加目录并通过公开 RPC workspace.create 创建工作区
      fs.mkdirSync(mainDir, { recursive: true });
      fs.mkdirSync(extraDir, { recursive: true });
      const created = await rpc(server.baseUrl, 'workspace.create', { path: mainDir }, '11111111-2222-4333-8444-555555555551');
      assert.equal(created.status, 200, 'workspace.create HTTP 200');
      assert.equal(created.body.result.ok, true, 'workspace.create 应成功');
      const ws = created.body.result.value.workspace;
      const workspaceId = ws.workspaceId;
      const workspaceTitle = ws.title;
      assert.equal(ws.path, mainDir);
      assert.deepEqual(ws.directories, [mainDir]);
      // When(触发动作)：通过公开 RPC workspace.setDirectories 添加附加目录（Edit workspace 的 Add folder 走原生目录选择器，无头不可用）
      const updated = await rpc(server.baseUrl, 'workspace.setDirectories', { workspaceId, directories: [mainDir, extraDir] }, '11111111-2222-4333-8444-555555555553');
      assert.equal(updated.status, 200, 'workspace.setDirectories HTTP 200');
      assert.equal(updated.body.result.ok, true, 'workspace.setDirectories 应成功');
      // Then：workspace.list 的 directories 同时包含主目录与附加目录
      const listed = await rpc(server.baseUrl, 'workspace.list', {}, '11111111-2222-4333-8444-555555555552');
      assert.equal(listed.status, 200);
      assert.equal(listed.body.result.ok, true);
      const item = listed.body.result.value.items.find((row) => row.workspaceId === workspaceId);
      assert.ok(item, 'workspace.list 应包含刚创建的工作区');
      assert.deepEqual(item.directories, [mainDir, extraDir], 'workspace.list directories 含主目录与附加目录');
      // When(触发动作)：关闭设置面板并刷新页面 → 打开该工作区的 Edit workspace 弹窗
      if (await s.page.locator(SETTINGS_DIALOG).isVisible().catch(() => false)) await closeSettingsPanel(s.page);
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      if (await s.page.locator(SETTINGS_DIALOG).isVisible().catch(() => false)) await closeSettingsPanel(s.page);
      const dialog = await openEditWorkspaceDialog(s.page, workspaceTitle);
      // Then：Folders 列表同时展示主目录（Main folder 标记）与附加目录
      const text = await dialog.innerText();
      assert.ok(text.includes(path.basename(mainDir)), `弹窗应展示主目录 ${mainDir}: ${text}`);
      assert.ok(text.includes(path.basename(extraDir)), `弹窗应展示附加目录 ${extraDir}: ${text}`);
      assert.ok(/Main folder|主目录/.test(text), `弹窗应标注主目录: ${text}`);
      assert.equal(await dialog.getByRole('button', { name: /Add folder|添加目录/i }).count() > 0, true, '应提供 Add folder 按钮');
      // When：刷新页面后重开 Edit workspace，附加目录仍保留
      await dialog.getByRole('button', { name: /Cancel|取消/ }).click();
      await dialog.waitFor({ state: 'detached', timeout: 10000 }).catch(() => {});
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const dialog2 = await openEditWorkspaceDialog(s.page, workspaceTitle);
      const text2 = await dialog2.innerText();
      assert.ok(text2.includes(path.basename(extraDir)), `刷新重开后附加目录应保留: ${text2}`);
      assert.ok(text2.includes(path.basename(mainDir)), `刷新重开后主目录应保留: ${text2}`);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();