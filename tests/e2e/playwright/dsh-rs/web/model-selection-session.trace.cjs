/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：对话框模型选择器可见性、模型切换与会话发送（feature=model-selection-session）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/model-selection-session/trace.zip
 *
 * BDD 场景：
 *   S1 对话框模型选择器座位渲染：触发按钮可见并显示当前模型名；页面无 modelSelectable 未定义 / 槽位崩溃报错
 *   S2 切换模型：打开菜单 → 模型列表 → 选择 GLM-4-Air；session.selectModel 返回 result.ok=true，触发按钮更新为新模型
 *   S3 会话发送：发送消息 → 用户消息上屏、fake SSE 助手回复渲染完成；选择器仍可见并显示所选模型，无槽位报错
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'model-selection-session';
const TRIGGER_RE = /Select model, current|选择模型，当前|^Select model$|^选择模型$/;
const MODEL_MENU_RE = /Model and reasoning effort|模型与推理等级/;
const MODEL_SEARCH_RE = /Search model name, ID, or connection|搜索模型名称、ID 或连接/;
const SEND_RE = /Send message|发送消息/;
const DEFAULT_MODEL_NAME = 'GLM-4-Flash';
const TARGET_MODEL_NAME = 'GLM-4-Air';
const TARGET_MODEL_ID = 'glm-4-air';
const TARGET_PROVIDER = 'deepseek-official';

async function adoptWorkspace(page, workspaceName) {
  await page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
  await page.getByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).first().click();
  await page.getByRole('button', { name: new RegExp(`^\\s*${workspaceName}\\s*$`) }).first().click();
  await page.getByRole('button', { name: /^(Open|打开)$/ }).click();
  await page.getByRole('button', { name: /^\s*(添加|Add)\s*$/ }).last().click();
  await page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
}

async function openModelList(page) {
  await page.getByRole('button', { name: TRIGGER_RE }).first().click();
  await page.getByRole('menu', { name: MODEL_MENU_RE }).waitFor({ state: 'visible', timeout: 10000 });
  await page.getByRole('menuitem', { name: /Model|模型/ }).first().click();
  await page.getByRole('searchbox', { name: MODEL_SEARCH_RE }).waitFor({ state: 'visible', timeout: 10000 });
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
    let dsh;
    let fake;
    let state;
    await s.step('准备：启动 fake echo SSE + 真实 dsh web，接入临时工作区', async () => {
      fake = await H.startFakeStreamServerEcho({ chunks: 40, chunkMs: 20 });
      s.track(() => fake.close());
      const wsName = `ws-${Date.now()}`;
      dsh = await s.dsh({
        label: 'model-sel',
        settings: {
          'llm-deepseek': {
            api: 'openai-completions',
            baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
            apiKeyEnv: 'FAKE_KEY',
            models: [
              { id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] },
              { id: 'glm-4-air', name: 'GLM-4-Air', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] },
            ],
          },
          'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
        },
      });
      fs.mkdirSync(path.join(dsh.homeBase, wsName), { recursive: true });
      state = { baseUrl: dsh.baseUrl, home: dsh.home, workspaceName: wsName };
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await adoptWorkspace(s.page, state.workspaceName);
    });

    // ===== S1 =====
    await s.step('S1 对话框模型选择器可见，显示当前模型名，无槽位崩溃报错', async () => {
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      // Then(预期结果)：模型选择器触发按钮可见，可见文本包含当前默认模型名
      const trigger = s.page.getByRole('button', { name: TRIGGER_RE }).first();
      await trigger.waitFor({ state: 'visible', timeout: 15000 });
      assert.ok((await trigger.innerText()).includes(DEFAULT_MODEL_NAME), `触发按钮应显示 ${DEFAULT_MODEL_NAME}，实际 ${await trigger.innerText()}`);
      assertNoModelSelectorErrors(s);
    });

    // ===== S2 =====
    await s.step('S2 切换到 GLM-4-Air：selectModel 成功，触发按钮更新为新模型', async () => {
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      // When(触发动作)：打开模型菜单 → 模型列表 → 选择 GLM-4-Air
      await openModelList(s.page);
      const respP = s.page.waitForResponse((r) => r.url().includes('/api/session.selectModel') && r.request().method() === 'POST', { timeout: 15000 });
      await s.page.getByRole('menuitemradio', { name: new RegExp(TARGET_MODEL_NAME) }).first().click();
      // Then(预期结果)：session.selectModel 返回 result.ok=true，请求体 provider/model 为目标模型
      const resp = await respP;
      const reqBody = resp.request().postDataJSON();
      const respBody = await resp.json();
      assert.equal(resp.status(), 200, 'selectModel HTTP 200');
      assert.equal(respBody.result.ok, true, 'selectModel 应成功');
      assert.equal(respBody.result.value.selected.model, TARGET_MODEL_ID);
      assert.equal(respBody.result.value.selected.provider, TARGET_PROVIDER);
      assert.equal(reqBody.payload.model, TARGET_MODEL_ID);
      assert.equal(reqBody.payload.provider, TARGET_PROVIDER);
      // Then(预期结果)：菜单关闭，触发按钮更新为新模型名，不再显示默认模型
      await H.waitUntil(async () => (await s.page.getByRole('menu', { name: MODEL_MENU_RE }).count()) === 0, 10000, '模型菜单关闭');
      const trigger = s.page.getByRole('button', { name: TRIGGER_RE }).first();
      await H.waitUntil(async () => {
        const t = await trigger.innerText().catch(() => '');
        return t.includes(TARGET_MODEL_NAME) && !t.includes(DEFAULT_MODEL_NAME);
      }, 10000, `触发按钮显示 ${TARGET_MODEL_NAME}`);
      assertNoModelSelectorErrors(s);
    });

    // ===== S3 =====
    await s.step('S3 会话发送消息：回复渲染完成，选择器仍显示所选模型', async () => {
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const trigger = s.page.getByRole('button', { name: TRIGGER_RE }).first();
      await trigger.waitFor({ state: 'visible', timeout: 15000 });
      // 若重载后会话模型回到默认模型，重新选择 GLM-4-Air 以保证本场景断言确定性
      if (!(await trigger.innerText()).includes(TARGET_MODEL_NAME)) {
        await openModelList(s.page);
        const respP = s.page.waitForResponse((r) => r.url().includes('/api/session.selectModel') && r.request().method() === 'POST', { timeout: 15000 });
        await s.page.getByRole('menuitemradio', { name: new RegExp(TARGET_MODEL_NAME) }).first().click();
        const respBody = await (await respP).json();
        assert.equal(respBody.result.ok, true, '补选模型应成功');
        await H.waitUntil(async () => (await trigger.innerText()).includes(TARGET_MODEL_NAME), 10000, '补选后触发按钮更新');
      }
      // When(触发动作)：在输入框输入消息并点击发送按钮
      const prompt = '请输出一段流式测试内容';
      const input = s.page.locator('[data-composer-input]:not([readonly])');
      await input.waitFor({ state: 'visible' });
      await input.fill(prompt);
      await s.page.getByRole('button', { name: SEND_RE }).first().click();
      // Then(预期结果)：用户消息上屏
      const userBubble = s.page.locator("[data-chat-flow-kind='user']").filter({ hasText: prompt }).first();
      await userBubble.waitFor({ state: 'visible', timeout: 15000 });
      // Then(预期结果)：fake SSE 助手回复渲染完成（末段回复文本并回显所选模型 id）
      const assistant = s.page.locator("[data-chat-flow-kind='assistant-step']").filter({ hasText: '第40段' }).filter({ hasText: TARGET_MODEL_ID }).first();
      await assistant.waitFor({ state: 'visible', timeout: 30000 });
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
      // Then(预期结果)：模型选择器仍可见并显示 GLM-4-Air
      const trigger2 = s.page.getByRole('button', { name: TRIGGER_RE }).first();
      await trigger2.waitFor({ state: 'visible' });
      assert.ok((await trigger2.innerText()).includes(TARGET_MODEL_NAME), `回复完成后触发按钮应仍显示 ${TARGET_MODEL_NAME}`);
      assertNoModelSelectorErrors(s);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();