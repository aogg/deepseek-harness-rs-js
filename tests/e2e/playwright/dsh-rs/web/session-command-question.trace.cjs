/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：发送会话、执行命令与提问弹窗（feature=session-command-question）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/session-command-question/trace.zip
 *
 * BDD 场景：
 *   S1 发送会话并执行命令：新会话选择“标准模式” → 发送“请执行命令 echo dsh-e2e-ok” → 模型返回 execute_native
 *      工具调用 → 真实执行 shell 命令（输出 dsh-e2e-ok）→ 最终助手回复渲染“命令执行完成，输出：dsh-e2e-ok”。
 *   S2 提问弹窗跳过文案对齐官方 dsh：发送“请向我提问” → 模型返回 ask_user_question 工具调用 → 提问弹窗
 *      （等待回答）出现 → 断言“跳过”按钮文案为官方文案“跳过”→ 点击跳过后弹窗关闭，助手回复“已跳过提问，测试流程完成。”。
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'session-command-question';
const SEND_RE = /Send message|发送消息/;
const STANDARD_PRESET_RE = /标准模式|Standard mode/;
const PRESET_TRIGGER_RE = /空白模式|标准模式|Blank mode|Standard mode/;

async function adoptWorkspace(page, workspaceName) {
  await page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
  await page.getByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).first().click();
  await page.getByRole('button', { name: new RegExp(`^\\s*${workspaceName}\\s*$`) }).first().click();
  await page.getByRole('button', { name: /^(Open|打开)$/ }).click();
  await page.getByRole('button', { name: /^\s*(添加|Add)\s*$/ }).last().click();
  await page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
}

async function selectStandardPresetIfOnHero(page) {
  const triggers = page.locator('button[aria-haspopup="menu"]').filter({ hasText: PRESET_TRIGGER_RE });
  if ((await triggers.count()) === 0) return;
  await triggers.first().click();
  const item = page.getByRole('menuitem', { name: STANDARD_PRESET_RE }).filter({ visible: true }).first();
  await item.waitFor({ state: 'visible', timeout: 10000 });
  await item.click();
  await page.getByRole('button', { name: STANDARD_PRESET_RE }).first().waitFor({ state: 'visible', timeout: 10000 });
}

async function sendPrompt(page, prompt) {
  const input = page.locator('[data-composer-input]:not([readonly])');
  await input.waitFor({ state: 'visible', timeout: 15000 });
  await input.fill(prompt);
  await page.getByRole('button', { name: SEND_RE }).first().click();
}

function assertNoScriptErrors(s) {
  const bad = [...s.pageErrors.map((e) => e.message), ...s.consoleLogs.filter((c) => c.type === 'error').map((c) => c.text)]
    .filter((msg) => /TypeError|ReferenceError|is not defined|crashed/i.test(msg));
  assert.deepEqual(bad, [], `页面不应出现脚本报错: ${JSON.stringify(bad)}`);
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dsh;
    let fake;
    let state;
    await s.step('准备：启动 fake 工具调用 SSE + 真实 dsh web，接入临时工作区', async () => {
      fake = await H.startFakeSessionCommandQuestionServer();
      s.track(() => fake.close());
      const wsName = `ws-${Date.now()}`;
      dsh = await s.dsh({
        label: 'cmdq',
        settings: {
          'llm-pi-ai': {
            providers: {
              fake: {
                api: 'openai-completions',
                baseURL: `http://127.0.0.1:${fake.port}/v1`,
                apiKeyEnv: 'FAKE_KEY',
                models: [{ id: 'glm-4.5', name: 'GLM-4.5', contextWindow: 128000, maxTokens: 4096, input: ['text'] }],
              },
            },
          },
          'agent-default-model': { provider: 'fake', model: 'glm-4.5' },
          'agent-presets': { default: 'blank' },
          locale: { preference: 'zh' },
          'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
        },
      });
      fs.mkdirSync(path.join(dsh.homeBase, wsName), { recursive: true });
      state = { baseUrl: dsh.baseUrl, home: dsh.home, workspaceName: wsName };
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await adoptWorkspace(s.page, state.workspaceName);
    });

    // ===== S1 =====
    await s.step('S1 发送会话并执行命令：execute_native 执行成功，助手回复命令输出', async () => {
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
      // 新会话默认“空白模式”，切到含 ask_user_question 的“标准模式”
      await selectStandardPresetIfOnHero(s.page);
      const prompt = '请执行命令 echo dsh-e2e-ok 测试';
      await sendPrompt(s.page, prompt);
      // 用户消息上屏
      await s.page.locator("[data-chat-flow-kind='user']").filter({ hasText: prompt }).first().waitFor({ state: 'visible', timeout: 15000 });
      // 工具调用行渲染 execute_native 调用，最终回复包含真实命令输出
      await s.page.getByText('execute_native').first().waitFor({ state: 'visible', timeout: 30000 });
      await s.page.getByText('工具调用').first().waitFor({ state: 'visible', timeout: 10000 });
      await s.page.getByText('dsh-e2e-ok').first().waitFor({ state: 'visible', timeout: 30000 });
      // 助手最终回复渲染完成，输入框恢复可编辑
      await s.page.locator("[data-chat-flow-kind='assistant-step']").filter({ hasText: '命令执行完成，输出：dsh-e2e-ok' }).first().waitFor({ state: 'visible', timeout: 30000 });
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
      assertNoScriptErrors(s);
    });

    // ===== S2 =====
    await s.step('S2 提问弹窗跳过文案对齐官方 dsh：显示“跳过”且点击后跳过问题', async () => {
      // 同一 DSH_HOME 下重新打开页面：恢复上次的标准模式会话；若停在首页则重新选择标准模式
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await selectStandardPresetIfOnHero(s.page);
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
      const prompt = '请向我提问一个颜色选择问题';
      await sendPrompt(s.page, prompt);
      // 提问弹窗出现：等待回答状态 + 问题标题 + 选项
      await s.page.locator('[data-question-key]').first().waitFor({ state: 'visible', timeout: 30000 });
      await s.page.getByText('请选择测试颜色').first().waitFor({ state: 'visible' });
      await s.page.getByText('等待回答').first().waitFor({ state: 'visible' });
      await s.page.getByText('红色').first().waitFor({ state: 'visible' });
      await s.page.getByText('蓝色').first().waitFor({ state: 'visible' });
      // 跳过按钮文案对齐官方 dsh：精确为“跳过”，不是旧文案“跳过本题”
      const skipBtn = s.page.getByRole('button', { name: /^跳过$/ });
      await skipBtn.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await s.page.getByRole('button', { name: '跳过本题' }).count(), 0, '不应存在旧文案“跳过本题”');
      // 点击跳过：弹窗关闭，助手收到跳过结果并给出最终回复
      await skipBtn.click();
      await H.waitUntil(async () => (await s.page.locator('[data-question-key]').count()) === 0, 15000, '提问弹窗关闭');
      await s.page.locator("[data-chat-flow-kind='assistant-step']").filter({ hasText: '已跳过提问，测试流程完成。' }).first().waitFor({ state: 'visible', timeout: 30000 });
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
      assertNoScriptErrors(s);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();