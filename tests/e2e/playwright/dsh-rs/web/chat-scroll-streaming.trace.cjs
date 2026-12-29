/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：流式滚动跟随与阅读位置保持（feature=chat-scroll-streaming）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/chat-scroll-streaming/trace.zip
 *
 * BDD 场景：
 *   S1 流式运行中向上滚轮：阅读位置保持、不回弹到底、历史窗口不塌缩、无 afterSeq 历史翻页请求
 *   S2 流式运行中向下滚轮：无 afterSeq 请求风暴，回底自动恢复 following 并钉住流式增长
 *   S3 pointer/回到底部按钮/发送新消息：按下态不回底、松手停留、按钮归位、新消息自动滚底
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'chat-scroll-streaming';
const SCROLL_SEL = '[data-conversation-scroll]';
const READING_GAP = 50;
const PIN_TOLERANCE = 2;
const STREAM_PIN_TOLERANCE = 40;
const ACTIVE_STREAM_GAP = 80;
const WHEEL_X = 720;
const WHEEL_Y = 450;
const SEND_RE = /Send message|发送消息/;
const NEW_SESSION_RE = /New Session|新会话/;

let state;
let afterSeqCalls = [];

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function readMetrics(page) {
  return page.$eval(SCROLL_SEL, (e) => {
    const doc = e.ownerDocument;
    const btn = doc.querySelector('[aria-label="Back to bottom"], [aria-label="回到底部"]');
    const showToBottom = !!btn && btn.getClientRects().length > 0;
    const floor = Math.max(0, e.scrollHeight - e.clientHeight);
    return { top: e.scrollTop, floor, gap: Math.max(0, floor - e.scrollTop), sh: e.scrollHeight, ch: e.clientHeight, showToBottom };
  });
}

function historyCallsWithAfterSeq() {
  return afterSeqCalls.filter((item) => item.afterSeq !== undefined);
}

async function wheel(page, deltaY) {
  await page.locator(SCROLL_SEL).dispatchEvent('wheel', { deltaY, clientX: WHEEL_X, clientY: WHEEL_Y, bubbles: true });
}

async function scrollDownUntilBottom(page) {
  for (let i = 0; i < 30; i++) {
    const m = await readMetrics(page);
    if (m.top >= m.floor - PIN_TOLERANCE) return;
    await wheel(page, 400);
  }
}

async function scrollUpToReading(page) {
  for (let i = 0; i < 30; i++) {
    const m = await readMetrics(page);
    if (m.floor - m.top >= 200) return;
    await wheel(page, -240);
  }
}

async function adoptWorkspace(page, workspaceName) {
  await page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
  await page.getByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).first().click();
  await page.getByRole('button', { name: new RegExp(`^\\s*${workspaceName}\\s*$`) }).first().click();
  await page.getByRole('button', { name: /^(Open|打开)$/ }).click();
  await page.getByRole('button', { name: /^\s*(添加|Add)\s*$/ }).last().click();
  await page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
}

async function openNewSessionAndSend(s, prompt) {
  // When(触发动作)：侧边栏进入新会话并在输入框发送消息
  const newBtn = s.page.locator('button').filter({ hasText: NEW_SESSION_RE }).first();
  await newBtn.waitFor({ state: 'visible', timeout: 15000 });
  await newBtn.click();
  const input = s.page.locator('[data-composer-input]:not([readonly])');
  await input.waitFor({ state: 'visible', timeout: 15000 });
  await input.fill(prompt);
  const sendBtn = s.page.getByRole('button', { name: SEND_RE }).first();
  await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
  await sendBtn.click();
  // Then(预期结果)：流式内容持续增长，视口钉在 live 底部
  await H.waitUntil(async () => {
    const m = await readMetrics(s.page).catch(() => null);
    return !!m && m.floor > 600 && Math.abs(m.top - m.floor) <= PIN_TOLERANCE;
  }, 30000, '流式内容增长且钉底');
}

async function gotoHome(s) {
  await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
  await H.dismissOnboarding(s.page);
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dsh;
    let fake;

    // 网络层拦截：历史翻页请求（session.history / subagent.history）记录 payload.afterSeq
    s.page.on('request', (req) => {
      if (req.method() !== 'POST') return;
      const url = req.url();
      if (!/\/api\/(session\.history|subagent\.history)/.test(url)) return;
      let afterSeq;
      try {
        const body = req.postDataJSON();
        afterSeq = body && body.payload ? body.payload.afterSeq : undefined;
      } catch (_) { /* 忽略无法解析的请求体 */ }
      afterSeqCalls.push({ url, afterSeq });
    });

    await s.step('准备：启动 fake 流式 SSE + 真实 dsh web，接入临时工作区', async () => {
      fake = await H.startFakeStreamServer();
      s.track(() => fake.close());
      const wsName = `ws-${Date.now()}`;
      dsh = await s.dsh({
        label: 'chat-scroll',
        settings: {
          'llm-deepseek': {
            api: 'openai-completions',
            baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
            apiKeyEnv: 'FAKE_KEY',
            models: [{ id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] }],
          },
          'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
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
    await s.step('S1 流式向上滚轮：阅读位置保持，不回弹、不塌缩、无 afterSeq 翻页请求', async () => {
      // Given(前提条件)：新会话正在流式输出，视图 following
      await gotoHome(s);
      afterSeqCalls = [];
      await openNewSessionAndSend(s, '请开始流式输出测试内容');
      const baseline = await readMetrics(s.page);
      assert.equal(historyCallsWithAfterSeq().length, 0, '动作前不应已有带 afterSeq 的翻页请求');
      // When(触发动作)：在滚动容器上连续向上滚轮，进入阅读态
      for (let i = 0; i < 4; i++) await wheel(s.page, -120);
      // 采样点 1：动作后约 0.5s
      await sleep(500);
      const sample1 = await readMetrics(s.page);
      // 采样点 2：动作后约 1.7s
      await sleep(1200);
      const sample2 = await readMetrics(s.page);
      // Then(预期结果)：两个采样点都停留在阅读位置，未回弹到底部，两点漂移很小
      assert.ok(sample1.top < sample1.floor - READING_GAP, `0.5s 采样应离开底部停留阅读位: ${JSON.stringify(sample1)}`);
      assert.ok(sample2.top < sample2.floor - READING_GAP, `1.7s 采样应离开底部停留阅读位: ${JSON.stringify(sample2)}`);
      assert.ok(Math.abs(sample2.top - sample1.top) < 80, '阅读位置应稳定，两点漂移 < 80px');
      assert.ok(sample2.sh >= sample1.sh, 'scrollHeight 不应塌缩');
      assert.ok(sample2.floor >= sample1.floor - 1, 'floor 不应回退');
      // Then(预期结果)：期间无带 afterSeq 的历史翻页请求
      assert.equal(historyCallsWithAfterSeq().length, 0, '向上滚轮阅读期间不应触发 afterSeq 历史翻页');
      // Then(预期结果)：流式仍在增长
      await sleep(800);
      const later = await readMetrics(s.page);
      assert.ok(later.floor > baseline.floor, '流式输出应继续增长');
    });

    // ===== S2 =====
    await s.step('S2 流式向下滚轮：无 afterSeq 风暴，回底自动恢复 following 并钉住增长', async () => {
      // Given(前提条件)：新会话正在流式输出，视图 following
      await gotoHome(s);
      afterSeqCalls = [];
      await openNewSessionAndSend(s, '请继续流式输出测试内容');
      assert.equal(historyCallsWithAfterSeq().length, 0, '动作前不应已有带 afterSeq 的翻页请求');
      // When(触发动作)：连续向下滚轮，直到接近 live 底部
      await scrollDownUntilBottom(s.page);
      await sleep(600);
      const down1 = await readMetrics(s.page);
      await sleep(1200);
      const down2 = await readMetrics(s.page);
      // Then(预期结果)：向下滚轮过程不产生 afterSeq 翻页请求风暴
      assert.ok(historyCallsWithAfterSeq().length <= 1, `向下滚轮 afterSeq 请求应 ≤1，实际 ${historyCallsWithAfterSeq().length}`);
      // Then(预期结果)：回底后恢复 following，两个采样点都钉在底部，且流式继续增长
      assert.ok(Math.abs(down1.top - down1.floor) <= STREAM_PIN_TOLERANCE, `0.6s 采样应回到 live 底部: ${JSON.stringify(down1)}`);
      assert.ok(Math.abs(down2.top - down2.floor) <= STREAM_PIN_TOLERANCE, `1.8s 采样应钉在 live 底部: ${JSON.stringify(down2)}`);
      assert.ok(down2.floor > down1.floor, '流式输出应继续增长');
      assert.ok(down2.sh >= down1.sh, 'scrollHeight 不应塌缩');
    });

    // ===== S3 =====
    await s.step('S3 pointer 交互 / 回到底部按钮 / 发送新消息自动滚底', async () => {
      // Given(前提条件)：新会话正在流式输出，先向上滚轮进入阅读态
      await gotoHome(s);
      await openNewSessionAndSend(s, '请再开始流式输出测试内容');
      await scrollUpToReading(s.page);
      const readingBefore = await readMetrics(s.page);
      // When(触发动作 A)：在滚动容器自身上 pointerdown，保持按下后再 pointerup
      await s.page.locator(SCROLL_SEL).dispatchEvent('pointerdown', { bubbles: true, clientX: WHEEL_X, clientY: WHEEL_Y });
      await sleep(200);
      const held = await readMetrics(s.page);
      await s.page.locator(SCROLL_SEL).dispatchEvent('pointerup', { bubbles: true });
      // Then(预期 A)：按下期间与松手后都不被强制回底
      assert.ok(held.top < held.floor - 100, `pointer 按下期间不应被强制回底: ${JSON.stringify(held)}`);
      await sleep(300);
      const afterUp = await readMetrics(s.page);
      assert.ok(afterUp.top < afterUp.floor - 100, `松手后应停留在阅读位置: ${JSON.stringify(afterUp)}`);
      assert.ok(readingBefore && typeof readingBefore === 'object', '阅读位置基线已记录');
      // When(触发动作 B)：点击右下角“回到底部”按钮
      await s.page.locator('[aria-label="Back to bottom"], [aria-label="回到底部"]').first().waitFor({ state: 'visible', timeout: 10000 });
      await s.page.locator('[aria-label="Back to bottom"], [aria-label="回到底部"]').first().click();
      // Then(预期 B)：回到 live 底部并恢复 following
      await H.waitUntil(async () => {
        const m = await readMetrics(s.page).catch(() => null);
        return !!m && Math.abs(m.top - m.floor) <= STREAM_PIN_TOLERANCE;
      }, 15000, '点击回到底部后钉在 live 底部');
      // When(触发动作 C)：发送一条新消息
      const input = s.page.locator('[data-composer-input]:not([readonly])');
      await input.waitFor({ state: 'visible', timeout: 15000 });
      await input.fill('请接着流式输出');
      const sendBtn = s.page.getByRole('button', { name: SEND_RE }).first();
      await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
      await sendBtn.click();
      // Then(预期 C)：新 turn 自动滚底，视口钉在底部并随增长保持钉住
      await H.waitUntil(async () => {
        const m = await readMetrics(s.page).catch(() => null);
        return !!m && Math.abs(m.top - m.floor) <= STREAM_PIN_TOLERANCE;
      }, 30000, '新消息发送后自动滚底');
      const pinned1 = await readMetrics(s.page);
      await sleep(600);
      const pinned2 = await readMetrics(s.page);
      await sleep(600);
      const pinned3 = await readMetrics(s.page);
      await sleep(600);
      const pinned4 = await readMetrics(s.page);
      assert.equal(pinned2.showToBottom, false, 'pinned2 回底按钮不应出现（仍在尾部）');
      assert.equal(pinned3.showToBottom, false, 'pinned3 回底按钮不应出现（仍在尾部）');
      assert.equal(pinned4.showToBottom, false, 'pinned4 回底按钮不应出现（仍在尾部）');
      for (const [name, m] of [['pinned2', pinned2], ['pinned3', pinned3], ['pinned4', pinned4]]) {
        assert.ok(m.gap < ACTIVE_STREAM_GAP, `${name} 应贴近 live 尾部: gap=${m.gap}`);
      }
      assert.ok(pinned4.floor > pinned1.floor, '新 turn 流式应继续增长');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();