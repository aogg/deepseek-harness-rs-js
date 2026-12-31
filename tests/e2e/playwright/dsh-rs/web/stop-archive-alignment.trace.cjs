/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：停止/归档官方 RC 对齐（feature=stop-archive-alignment）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/stop-archive-alignment/trace.zip
 *
 * BDD 场景：
 *   S1 主会话停止：fake SSE 慢流式回复期间发送消息 → 出现“停止生成”按钮 → 点击停止 →
 *      session.cancel 返回 accepted，流终止、输入区恢复可编辑、会话进入已停止终态；记录该会话 ID 供 S3 复用。
 *   S2 运行中归档：会话运行中点“归档会话” → 后端按官方 RC 契约返回 workspace/session-active
 *      （details.sessionId / details.activity[0].kind=turn）→ 弹出官方 RC 确认框“停止并归档此会话？” →
 *      点击“停止并归档” → 二次归档只带 stopActivity:true 并成功，会话离开当前列表并进入归档视图。
 *   S3 已停止会话归档：S1 停止后的同一会话行菜单点“归档会话” → 不弹任何 dialog、不报错，归档直接成功。
 *   S4 独立后台子代理：fixture 未注册子代理 provider，未测（NOT_RUN，记入结果 md 未测范围）。
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'stop-archive-alignment';
const SEND_RE = /Send message|发送消息/;
const STOP_RE = /停止生成|Stop generating/;
const NEW_SESSION_RE = /新会话|New Session/;
const CONFIRM_ARCHIVE_RE = /停止并归档/;
const VIEW_OPTIONS_RE = /视图选项|View options/;
const ARCHIVED_FILTER_RE = /仅显示已归档|Archived only/;
const CONFIRM_TITLE_RE = /停止并归档此会话？/;
const ACTIVITY_LIST_ARIA = '将被停止的工作';
const DESC_PHRASE_RE = /仍有正在进行的工作|被停止的工作不会自动继续/;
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

async function startFreshSession(s, baseUrl) {
  await s.page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await H.dismissOnboarding(s.page);
  const newBtn = s.page.locator('button').filter({ hasText: NEW_SESSION_RE }).first();
  await newBtn.waitFor({ state: 'visible', timeout: 15000 });
  await newBtn.click();
  // 等会话视图真正切到新会话（hero 的预设触发器出现）再继续输入，避免在切换窗口内输入的草稿被重新绑定清空
  await s.page.locator('button[aria-haspopup="menu"]').filter({ hasText: PRESET_TRIGGER_RE }).first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  await selectStandardPresetIfOnHero(s.page);
  await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
}

async function sendPrompt(page, prompt) {
  const input = page.locator('[data-composer-input]:not([readonly])');
  await input.waitFor({ state: 'visible', timeout: 15000 });
  await input.fill(prompt);
  const sendBtn = page.getByRole('button', { name: SEND_RE }).first();
  await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
  await sendBtn.click();
  await page.locator("[data-chat-flow-kind='user']").filter({ hasText: prompt }).first().waitFor({ state: 'visible', timeout: 15000 });
}

async function openRowMenu(page, row) {
  await row.hover();
  // 行操作按钮 hover 才 display:inline-flex 揭示，优先按 aria-label 前缀定位（会话/Session）
  const actionBtn = row.locator('button[aria-label^="会话"], button[aria-label^="Session"]').first();
  const btn = (await actionBtn.count()) > 0 ? actionBtn : row.locator('button').last();
  await btn.click({ force: true });
  const item = page.getByRole('menuitem', { name: /归档会话|Archive session/ }).first();
  await item.waitFor({ state: 'visible', timeout: 10000 });
  return item;
}

async function rpc(baseUrl, method, payload, rpcId) {
  const res = await fetch(`${baseUrl}/api/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'client-request', rpcId, method, payload }),
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

function assertNoCrashes(s) {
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
    let stoppedSessionId = null;
    await s.step('准备：启动 fake 慢流 SSE + 真实 dsh web，接入临时工作区', async () => {
      fake = await H.startFakeStopArchiveServer({ titlePrefix: '停止归档' });
      s.track(() => fake.close());
      const wsName = `ws-${Date.now()}`;
      dsh = await s.dsh({
        label: 'stop-archive',
        settings: {
          'llm-pi-ai': {
            providers: {
              fake: {
                displayName: 'Fake GLM',
                api: 'openai-completions',
                baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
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
    await s.step('S1 主会话运行中停止：cancel 返回 accepted，流终止且输入区恢复可编辑', async () => {
      // Given(前提条件)：新会话 composer 就绪，慢流式 fake SSE 在线
      await startFreshSession(s, state.baseUrl);
      // When(触发动作)：输入消息并发送
      const prompt = '请持续输出慢流式测试内容，用于停止回归';
      await sendPrompt(s.page, prompt);
      // Then(预期)：流式运行中“停止生成”按钮出现
      const stopBtn = s.page.getByRole('button', { name: STOP_RE }).first();
      await stopBtn.waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：点击“停止生成”按钮
      const cancelP = s.page.waitForResponse((r) => r.url().includes('/api/session.cancel') && r.request().method() === 'POST', { timeout: 15000 });
      await stopBtn.click();
      // Then(预期)：session.cancel 返回 accepted
      const cancelResp = await cancelP;
      assert.equal(cancelResp.status(), 200, 'cancel RPC HTTP 状态');
      const cancelBody = await cancelResp.json();
      assert.equal(cancelBody.result.ok, true, 'session.cancel 应返回 accepted');
      // Then(预期)：停止按钮消失，输入框恢复可编辑，界面出现“已停止”
      await H.waitUntil(async () => (await s.page.getByRole('button', { name: STOP_RE }).count()) === 0, 15000, '停止按钮消失');
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
      await s.page.getByText('已停止').first().waitFor({ state: 'visible', timeout: 15000 });
      // Then(预期)：记录当前已停止会话 ID
      const selectedRow = s.page.locator('[role="treeitem"][data-workspace-session-id][aria-selected="true"]').first();
      await selectedRow.waitFor({ state: 'visible', timeout: 15000 });
      stoppedSessionId = await selectedRow.getAttribute('data-workspace-session-id');
      assert.ok(typeof stoppedSessionId === 'string' && stoppedSessionId.length > 0, '当前会话行应带有 session id');
      assertNoCrashes(s);
    });

    // ===== S2 =====
    await s.step('S2 运行中归档：workspace/session-active 拒绝后弹出官方 RC 确认框，停止并归档后进入归档视图', async () => {
      // Given(前提条件)：准备一个正在流式运行的会话
      await startFreshSession(s, state.baseUrl);
      const prompt = '归档对齐：请持续输出流式内容';
      await sendPrompt(s.page, prompt);
      await s.page.getByRole('button', { name: STOP_RE }).first().waitFor({ state: 'visible', timeout: 15000 });
      // 读取当前选中会话行的 ID
      const row = s.page.locator('[role="treeitem"][data-workspace-session-id][aria-selected="true"]').first();
      await row.waitFor({ state: 'visible', timeout: 15000 });
      const rowId = await row.getAttribute('data-workspace-session-id');
      assert.ok(rowId, '当前会话行应带有 session id');
      // When(触发动作 A)：侧栏会话行菜单 → 归档会话
      const archiveItem = await openRowMenu(s.page, row);
      const firstP = s.page.waitForResponse((r) => r.url().includes('/api/workspace.archiveSession') && r.request().method() === 'POST', { timeout: 15000 });
      await archiveItem.click();
      // Then(预期 A)：首次归档不含 stopActivity；后端返回 workspace/session-active
      const firstResp = await firstP;
      const firstReq = firstResp.request().postDataJSON();
      const firstBody = await firstResp.json();
      assert.notEqual(firstReq.payload.stopActivity, true, '首次归档不应携带 stopActivity');
      assert.equal(firstBody.result.ok, false, '运行中归档首次应被拒绝');
      const error = firstBody.result.error;
      assert.equal(error.code, 'workspace/session-active', '错误码应为 workspace/session-active');
      assert.equal(error.details.sessionId, rowId, 'details.sessionId 应为当前会话 ID');
      assert.ok(Array.isArray(error.details.activity), 'details.activity 应为数组');
      assert.ok(error.details.activity.length > 0, '活动清单不应为空');
      assert.equal(error.details.activity[0].kind, 'turn', '首项活动种类应为 turn');
      // Then(预期 A)：官方 RC 确认框标题、description、活动清单与按钮可见
      const dialog = s.page.locator('[role="dialog"], [role="alertdialog"]').filter({ hasText: CONFIRM_TITLE_RE }).last();
      await dialog.waitFor({ state: 'visible', timeout: 15000 });
      await dialog.getByText(DESC_PHRASE_RE).waitFor({ state: 'visible', timeout: 15000 });
      const activityList = dialog.locator(`ul[aria-label="${ACTIVITY_LIST_ARIA}"]`);
      await activityList.waitFor({ state: 'visible', timeout: 15000 });
      await activityList.getByText(/进行中的回合/).waitFor({ state: 'visible', timeout: 15000 });
      await dialog.getByRole('button', { name: /^取消$/ }).waitFor({ state: 'visible' });
      const confirmBtn = dialog.getByRole('button', { name: CONFIRM_ARCHIVE_RE });
      await confirmBtn.waitFor({ state: 'visible' });
      // When(触发动作 B)：点击“停止并归档”
      const secondP = s.page.waitForResponse((r) => r.url().includes('/api/workspace.archiveSession') && r.request().method() === 'POST', { timeout: 15000 });
      await confirmBtn.click();
      // Then(预期 B)：二次归档携带 stopActivity:true，不再带 stopSchedules:true，且归档成功
      const secondResp = await secondP;
      const secondReq = secondResp.request().postDataJSON();
      const secondBody = await secondResp.json();
      assert.equal(secondReq.payload.stopActivity, true, '确认归档应携带 stopActivity:true');
      assert.notEqual(secondReq.payload.stopSchedules, true, '确认归档不应再携带 stopSchedules:true');
      assert.equal(secondBody.result.ok, true, '确认归档应成功');
      // Then(预期 B)：当前列表中该会话行消失
      await H.waitUntil(async () => (await s.page.locator(`[data-workspace-session-id="${rowId}"]`).count()) === 0, 15000, '归档后会话行消失');
      // Then(预期 B)：workspace.list 的 archivedSessionIds 包含目标会话
      const listed = await rpc(state.baseUrl, 'workspace.list', {}, 'e2e-list');
      assert.equal(listed.body.result.ok, true, 'workspace.list 应成功');
      assert.ok(listed.body.result.value.archivedSessionIds.includes(rowId), '归档集合应包含目标会话');
      // When(触发动作 B2)：视图选项切到“仅显示已归档”
      await s.page.getByRole('button', { name: VIEW_OPTIONS_RE }).click();
      await s.page.getByRole('menuitem', { name: ARCHIVED_FILTER_RE }).click();
      // Then(预期 B2)：归档视图中该会话行重新出现
      await s.page.locator(`[data-workspace-session-id="${rowId}"]`).first().waitFor({ state: 'visible', timeout: 15000 });
      assertNoCrashes(s);
    });

    // ===== S3 =====
    await s.step('S3 已停止会话归档：不弹确认框，归档直接成功且会话离开列表', async () => {
      assert.ok(stoppedSessionId, 'S1 已停止会话 ID 应已记录');
      // When(触发动作)：重新加载主界面，过滤切到“全部对话”，按会话 ID 定位 S1 已停止会话行
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await s.page.getByRole('button', { name: VIEW_OPTIONS_RE }).click();
      await s.page.getByRole('menuitem', { name: /全部对话|All conversations/ }).click();
      const row = s.page.locator(`[data-workspace-session-id="${stoppedSessionId}"]`).first();
      await row.waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：行菜单 → 归档会话
      const archiveItem = await openRowMenu(s.page, row);
      const idleP = s.page.waitForResponse((r) => r.url().includes('/api/workspace.archiveSession') && r.request().method() === 'POST', { timeout: 15000 });
      await archiveItem.click();
      // Then(预期)：空闲/已停止会话归档不弹窗、不报错；归档 RPC 直接成功且不带 stopActivity:true
      const idleResp = await idleP;
      const idleReq = idleResp.request().postDataJSON();
      const idleBody = await idleResp.json();
      assert.equal(idleReq.payload.sessionId, stoppedSessionId, '归档目标应为 S1 已停止会话');
      assert.notEqual(idleReq.payload.stopActivity, true, '空闲会话归档不应携带 stopActivity');
      assert.equal(idleBody.result.ok, true, '空闲会话归档应直接成功');
      assert.equal(await s.page.locator('[role="dialog"], [role="alertdialog"]').filter({ hasText: CONFIRM_TITLE_RE }).count(), 0, '空闲会话归档不应弹出确认框');
      // Then(预期)：切回“隐藏已归档”过滤，已归档会话行离开当前列表
      await s.page.getByRole('button', { name: VIEW_OPTIONS_RE }).click();
      await s.page.getByRole('menuitem', { name: /隐藏已归档|Hide archived/ }).click();
      await H.waitUntil(async () => (await s.page.locator(`[data-workspace-session-id="${stoppedSessionId}"]`).count()) === 0, 15000, '已停止会话离开当前列表');
      // Then(预期)：workspace.list archivedSessionIds 包含该会话
      const listed = await rpc(state.baseUrl, 'workspace.list', {}, 'e2e-list-idle');
      assert.equal(listed.body.result.ok, true, 'workspace.list 应成功');
      assert.ok(listed.body.result.value.archivedSessionIds.includes(stoppedSessionId), '归档集合应包含已停止会话');
      assertNoCrashes(s);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();