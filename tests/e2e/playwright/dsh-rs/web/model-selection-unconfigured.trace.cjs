/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：未配置模型时对话框模型选择器展示与交互（feature=model-selection-unconfigured）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/model-selection-unconfigured/trace.zip
 *
 * BDD 场景：
 *   S1 未配置默认模型不显示、不挡输入：触发按钮兜底「请选择模型 / Select model」，composer 不含不可用文案与 deepseek-flash。
 *   S2 直接打开模型列表 + 空选态：无根「模型 / Model」行；仅两个 zhipu 测试模型、均未选中；搜索无匹配；Escape 关闭。
 *   S3 选择 GLM-4-Air：selectModel ok=true（provider=zhipu/model=glm-4-air）；同会话刷新与新会话保持，发送消息 fake SSE 回显 glm-4-air。
 *   S4 空目录实例：groups 容器带 hidden，role=status 空态「暂无可用模型 / No models available.」。
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'model-selection-unconfigured';
const TRIGGER_FALLBACK_RE = /^请选择模型$|^Select model$/;
const MENU_RE = /模型与推理等级|Model and reasoning effort/;
const SEARCH_RE = /搜索模型名称、ID 或连接|Search model name, ID, or connection/;
const SEND_RE = /Send message|发送消息/;
const TARGET_MODEL_NAME = 'GLM-4-Air';
const TARGET_MODEL_ID = 'glm-4-air';
const TARGET_PROVIDER = 'zhipu';
const OTHER_MODEL_NAME = 'GLM-4-Flash';
const EMPTY_MODELS_RE = /暂无可用模型|No models available\./;
const SEARCH_EMPTY_RE = /没有匹配的模型。|No matching models\./;

async function dismissLateKeyGuide(page) {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    const dialogs = page.locator('[role="dialog"], [role="alertdialog"]');
    if ((await dialogs.count()) > 0) break;
    await H.sleep(200);
  }
  const later = page.getByRole('button', { name: /^(Configure later|稍后配置)$/ });
  if ((await later.count()) > 0 && await later.first().isVisible().catch(() => false)) {
    await later.first().click();
    await H.waitUntil(async () => (await page.locator('[role="dialog"], [role="alertdialog"]').count()) === 0, 15000, 'API Key 引导关闭');
  }
}

async function adoptWorkspace(page, server) {
  await page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
  await page.getByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).first().click();
  await page.getByRole('button', { name: new RegExp(`^\\s*${server.workspaceName}\\s*$`) }).first().click();
  await page.getByRole('button', { name: /^(Open|打开)$/ }).click();
  await page.getByRole('button', { name: /^\s*(添加|Add)\s*$/ }).last().click();
  await page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
  await dismissLateKeyGuide(page);
}

function assertNoModelSelectorErrors(s) {
  const bad = [...s.pageErrors.map((e) => e.message), ...s.consoleLogs.filter((c) => c.type === 'error').map((c) => c.text)]
    .filter((msg) => /modelSelectable is not defined|slot entry crashed|ReferenceError/i.test(msg));
  assert.deepEqual(bad, [], `页面不应出现模型选择器槽位崩溃报错: ${JSON.stringify(bad)}`);
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let main;
    let empty;
    let fake;
    const state = {};

    await s.step('准备：启动 fake 回显 SSE + main（仅 zhipu 两模型、无默认模型）与 empty（无 settings.json）双实例', async () => {
      fake = await H.startFakeStreamServerEcho({ chunks: 40, chunkMs: 20 });
      s.track(() => fake.close());
      const mainSettings = {
        'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
        locale: { preference: 'zh' },
        'llm-pi-ai': {
          providers: {
            zhipu: {
              displayName: '智谱 GLM',
              api: 'openai-completions',
              baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
              apiKeyEnv: 'FAKE_KEY',
              models: [
                { id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, input: ['text'] },
                { id: 'glm-4-air', name: 'GLM-4-Air', contextWindow: 128000, maxTokens: 4096, input: ['text'] },
              ],
            },
          },
        },
      };
      const mainWs = `ws-${Date.now()}-main`;
      const emptyWs = `ws-${Date.now()}-empty`;
      main = await s.dsh({ label: 'unconfigured-main', settings: mainSettings, workspaceName: mainWs });
      fs.mkdirSync(path.join(main.homeBase, mainWs), { recursive: true });
      empty = await s.dsh({ label: 'unconfigured-empty', workspaceName: emptyWs });
      fs.mkdirSync(path.join(empty.homeBase, emptyWs), { recursive: true });
      state.main = { baseUrl: main.baseUrl, home: main.home, workspaceName: mainWs };
      state.empty = { baseUrl: empty.baseUrl, home: empty.home, workspaceName: emptyWs };
    });

    // ===== S1 =====
    await s.step('S1 未配置默认模型：触发按钮兜底文案，composer 不挡输入、不含不可用文案', async () => {
      // Given(前提条件)：main 实例已打开页面并关闭首次引导、接入临时工作区
      await s.page.goto(state.main.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await adoptWorkspace(s.page, state.main);
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
      // Then(预期结果)：触发按钮可见，可见文本与 aria-label 均为兜底「请选择模型 / Select model」
      const trigger = s.page.getByRole('button', { name: TRIGGER_FALLBACK_RE }).first();
      await trigger.waitFor({ state: 'visible', timeout: 15000 });
      const aria = await trigger.getAttribute('aria-label');
      assert.match(aria || '', TRIGGER_FALLBACK_RE, '触发按钮 aria-label 应为兜底文案');
      const text = ((await trigger.textContent()) || '').trim();
      assert.match(text, /请选择模型|Select model/, '触发按钮可见文本应为兜底文案');
      // Then(预期结果)：composer 卡片不含 deepseek-flash、不含不可用 / Unavailable 文案
      const card = s.page.locator('[data-composer-card]').first();
      await card.waitFor({ state: 'visible', timeout: 10000 });
      const cardText = (await card.textContent()) || '';
      assert.ok(!cardText.includes('deepseek-flash'), 'composer 卡片不应含 deepseek-flash');
      assert.ok(!/不可用|Unavailable/.test(cardText), 'composer 卡片不应含不可用文案');
      // Then(预期结果)：输入框可编辑，placeholder 不是旧的不可用阻断文案
      const input = s.page.locator('[data-composer-input]:not([readonly])');
      await input.waitFor({ state: 'visible', timeout: 15000 });
      const ph = await input.getAttribute('placeholder');
      assert.ok(ph == null || !/当前模型不可用|This model is unavailable/.test(ph), 'placeholder 不应是不可用阻断文案');
      // Then(预期结果)：触发按钮不带旧的 data-current-model-state 属性
      assert.equal(await trigger.getAttribute('data-current-model-state'), null, '触发按钮不应带 data-current-model-state');
      assertNoModelSelectorErrors(s);
    });

    // ===== S2 =====
    await s.step('S2 直接打开模型列表 + 空选态：无根 Model 行，两个选项均未选中，搜索无匹配，Escape 直接关闭', async () => {
      // Given(前提条件)：main 实例触发按钮为兜底文案
      await s.page.goto(state.main.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      // When(触发动作)：点击触发按钮打开模型菜单
      await s.page.getByRole('button', { name: TRIGGER_FALLBACK_RE }).first().click();
      // Then(预期结果)：菜单直接进入模型列表，搜索框可见；无根「模型 / Model」menuitem 行
      const menu = s.page.getByRole('menu', { name: MENU_RE }).first();
      await menu.waitFor({ state: 'visible', timeout: 10000 });
      const search = s.page.getByRole('searchbox', { name: SEARCH_RE }).first();
      await search.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await menu.getByRole('menuitem', { name: /模型|Model/ }).count(), 0, '不应存在根 Model menuitem 行');
      // Then(预期结果)：列表仅两个 zhipu 测试模型，均未选中，不含 deepseek-flash
      await s.page.getByRole('menuitemradio', { name: OTHER_MODEL_NAME }).waitFor({ state: 'visible', timeout: 10000 });
      await s.page.getByRole('menuitemradio', { name: TARGET_MODEL_NAME }).waitFor({ state: 'visible', timeout: 10000 });
      const menuText = (await menu.textContent()) || '';
      assert.ok(!menuText.includes('deepseek-flash'), '菜单不应含 deepseek-flash');
      const radios = s.page.getByRole('menuitemradio');
      assert.equal(await radios.count(), 2, '应仅有 2 个模型选项');
      for (let i = 0; i < 2; i++) {
        assert.notEqual(await radios.nth(i).getAttribute('aria-checked'), 'true', '模型选项初始应均未选中');
      }
      // When(触发动作)：在搜索框输入不存在的模型名
      await search.fill('zzz-no-match');
      // Then(预期结果)：出现搜索无匹配提示
      const status = s.page.getByRole('status').first();
      await status.waitFor({ state: 'visible', timeout: 10000 });
      assert.match(((await status.textContent()) || '').trim(), SEARCH_EMPTY_RE, '搜索无匹配提示');
      // When(触发动作)：在搜索框内按 Escape
      await search.press('Escape');
      // Then(预期结果)：菜单关闭，触发按钮仍为兜底文案
      await H.waitUntil(async () => (await s.page.getByRole('menu', { name: MENU_RE }).count()) === 0, 10000, '模型菜单关闭');
      await s.page.getByRole('button', { name: TRIGGER_FALLBACK_RE }).first().waitFor({ state: 'visible', timeout: 10000 });
      assertNoModelSelectorErrors(s);
    });

    // ===== S3 =====
    await s.step('S3 选择 GLM-4-Air：selectModel 成功、触发更新；刷新与新会话保持，发送链路可用', async () => {
      // Given(前提条件)：main 实例打开并拦截 selectModel 与 settings.replace RPC
      await s.page.goto(state.main.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      let saveDefaultCount = 0;
      const onReq = (req) => { if (req.method() === 'POST' && /\/api\/settings\.replace/.test(req.url())) saveDefaultCount += 1; };
      s.page.on('request', onReq);
      // When(触发动作)：打开模型列表并选择 GLM-4-Air
      await s.page.getByRole('button', { name: TRIGGER_FALLBACK_RE }).first().click();
      await s.page.getByRole('searchbox', { name: SEARCH_RE }).first().waitFor({ state: 'visible', timeout: 10000 });
      const selectP = s.page.waitForResponse((r) => r.url().includes('/api/session.selectModel') && r.request().method() === 'POST', { timeout: 15000 });
      await s.page.getByRole('menuitemradio', { name: TARGET_MODEL_NAME }).click();
      // Then(预期结果)：selectModel 响应 200、ok=true，provider/model 为 zhipu/glm-4-air，请求体一致
      const resp = await selectP;
      assert.equal(resp.status(), 200, 'selectModel HTTP 状态');
      const reqBody = resp.request().postDataJSON();
      const body = await resp.json();
      assert.equal(body.result.ok, true, 'selectModel 应成功');
      assert.equal(body.result.value.selected.provider, TARGET_PROVIDER);
      assert.equal(body.result.value.selected.model, TARGET_MODEL_ID);
      assert.equal(reqBody.payload.provider, TARGET_PROVIDER);
      assert.equal(reqBody.payload.model, TARGET_MODEL_ID);
      // Then(预期结果)：菜单关闭，触发按钮更新为 GLM-4-Air，aria-label 含模型名
      await H.waitUntil(async () => (await s.page.getByRole('menu', { name: MENU_RE }).count()) === 0, 10000, '选择后菜单关闭');
      const trigger = s.page.getByRole('button', { name: new RegExp(TARGET_MODEL_NAME) }).first();
      await trigger.waitFor({ state: 'visible', timeout: 10000 });
      assert.match((await trigger.getAttribute('aria-label')) || '', new RegExp(TARGET_MODEL_NAME), '触发按钮 aria-label 应含模型名');
      // 观察：会话级选择不写默认模型，记录 settings.replace 调用次数与 settings.json 原文
      s.page.off('request', onReq);
      let settingsAfterSelect = null;
      try { settingsAfterSelect = fs.readFileSync(path.join(state.main.home, 'settings.json'), 'utf-8'); } catch (_) {}
      console.log('unconfigured-s3-saveDefault=', { count: saveDefaultCount }, 'settingsAfterSelect=', settingsAfterSelect);
      // When(触发动作)：刷新页面重新加载会话
      await s.page.goto(state.main.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      // Then(预期结果)：同会话刷新后触发按钮仍显示 GLM-4-Air，不是兜底文案
      await s.page.getByRole('button', { name: new RegExp(TARGET_MODEL_NAME) }).first().waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await s.page.getByRole('button', { name: TRIGGER_FALLBACK_RE }).count(), 0, '刷新后不应回到兜底文案');
      // When(触发动作)：进入新会话
      const newBtn = s.page.locator('button').filter({ hasText: /New Session|新会话/ }).first();
      await newBtn.waitFor({ state: 'visible', timeout: 15000 });
      await newBtn.click();
      // Then(预期结果)：新会话触发按钮仍显示 GLM-4-Air
      await s.page.getByRole('button', { name: new RegExp(TARGET_MODEL_NAME) }).first().waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await s.page.getByRole('button', { name: TRIGGER_FALLBACK_RE }).count(), 0, '新会话不应回到兜底文案');
      // When(触发动作)：在新会话输入消息并发送
      const prompt = '请输出一段流式测试内容';
      const input = s.page.locator('[data-composer-input]:not([readonly])');
      await input.waitFor({ state: 'visible', timeout: 15000 });
      await input.fill(prompt);
      const sendBtn = s.page.getByRole('button', { name: SEND_RE }).first();
      await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
      await sendBtn.click();
      // Then(预期结果)：用户消息上屏；fake SSE 回复完成并回显 glm-4-air
      await s.page.locator("[data-chat-flow-kind='user']").filter({ hasText: prompt }).first().waitFor({ state: 'visible', timeout: 15000 });
      const step = s.page.locator("[data-chat-flow-kind='assistant-step']").filter({ hasText: '第40段' }).filter({ hasText: TARGET_MODEL_ID }).first();
      await step.waitFor({ state: 'visible', timeout: 30000 });
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
      assertNoModelSelectorErrors(s);
    });

    // ===== S4 =====
    await s.step('S4 空目录实例：groups 容器 hidden，空态 status 文案可见', async () => {
      // Given(前提条件)：empty 实例无 settings.json 模型配置；打开页面、关闭引导并接入其工作区
      await s.page.goto(state.empty.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await dismissLateKeyGuide(s.page);
      await adoptWorkspace(s.page, state.empty);
      // When(触发动作)：查看空目录实例的触发按钮
      const trigger = s.page.getByRole('button', { name: TRIGGER_FALLBACK_RE }).first();
      await trigger.waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：点击触发按钮进入模型列表
      await trigger.click();
      await s.page.getByRole('menu', { name: MENU_RE }).first().waitFor({ state: 'visible', timeout: 10000 });
      // Then(预期结果)：groups 容器带 hidden 属性；空态 role=status 文案「暂无可用模型 / No models available.」
      assert.ok((await s.page.locator('[role="menu"] [hidden]').count()) > 0, 'menu 内应有 hidden groups 容器');
      const status = s.page.getByRole('status').first();
      await status.waitFor({ state: 'visible', timeout: 10000 });
      assert.match(((await status.textContent()) || '').trim(), EMPTY_MODELS_RE, '空目录空态文案');
      assertNoModelSelectorErrors(s);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();