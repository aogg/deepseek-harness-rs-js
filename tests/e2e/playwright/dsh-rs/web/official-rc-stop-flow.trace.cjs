/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：官方 @deepseek-ai/dsh@0.4.0-rc.1 停止操作流程（feature=official-rc-stop-flow）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/official-rc-stop-flow/trace.zip
 *
 * 目的：真实启动官方 dsh 0.4.0-rc.1 Web 服务，用无头 Chromium 走通两类“停止”操作：
 *   S1 正常停止：流式运行中点击“停止生成”按钮（不点归档、不点归档确认框），流式终止、出现“已停止”、
 *      输入框恢复可编辑；全程不触发 workspace/archiveSession，会话仍留在侧栏。
 *   S2 停止并归档：运行中右键会话行 → 归档会话 → 首次被 workspace/session-active 拒绝并弹出官方确认框
 *      “停止并归档此会话？” → 点“停止并归档” → 二次归档携带 stopActivity:true 成功并进入归档集合。
 */
'use strict';

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'official-rc-stop-flow';
const OFFICIAL_BIN = process.env.DSH_OFFICIAL_BIN || '/home/user/official-dsh-rc/node_modules/.bin/dsh';
const SEND_RE = /发送消息|Send message/;
const STOP_RE = /停止生成|Stop generating/;
const NEW_SESSION_BUTTON_RE = /^\s*新会话\s*$|^\s*New Session\s*$/;
const CHOOSE_WORKSPACE_RE = /选择工作区|Choose workspace/;
const OPEN_RE = /^\s*(打开|Open)\s*$/;
const ARCHIVE_MENU_RE = /归档会话|Archive session/;
const CONFIRM_TITLE_RE = /停止并归档此会话？|Stop and archive this session\?/;
const CONFIRM_ACTION_RE = /^\s*(停止并归档|Stop and archive)\s*$/;
const ACTIVITY_LIST_ARIA = '将被停止的工作';
const DESC_RE = /仍有正在进行的工作|still has work in progress/;
const DIALOG_SEL = '[role="dialog"], [role="alertdialog"]';
const SESSION_ROW_SEL = '[role="treeitem"][data-row-key^="session:"]';

async function findFreePort() {
  return new Promise((resolve, reject) => {
    const srv = require('node:net').createServer();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => { const p = srv.address().port; srv.close(() => resolve(p)); });
  });
}

// 启动官方 dsh 0.4.0-rc.1：写入 profiles/web 的 package.json / cordis.yml / pnpm-workspace.yaml / cordis.patch.yml，
// 并从启动日志解析一次性 ?token=... 入口（303 换 dsh-auth Cookie）。
async function startOfficialDsh({ fakePort, homeBase, workspaceName }) {
  assert.ok(fs.existsSync(OFFICIAL_BIN), `未找到官方 dsh 0.4.0-rc.1 可执行入口: ${OFFICIAL_BIN}`);
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-official-rc-home-'));
  const profileDir = path.join(home, 'profiles', 'web');
  fs.mkdirSync(profileDir, { recursive: true });
  fs.writeFileSync(path.join(profileDir, 'package.json'), JSON.stringify({
    name: 'dsh-profile-web',
    private: true,
    dependencies: {},
    dsh: { profile: { bundles: ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app'] } },
  }, null, 2));
  fs.writeFileSync(path.join(profileDir, 'cordis.yml'), '# dsh profile root — composed from bundle patches and cordis.patch.yml\n[]\n');
  fs.writeFileSync(path.join(profileDir, 'pnpm-workspace.yaml'), 'packages:\n  - .\n\nnodeLinker: hoisted\nautoInstallPeers: false\n');
  fs.writeFileSync(path.join(profileDir, 'cordis.patch.yml'), [
    '- id: locale',
    '  config:',
    '    preference: zh',
    '- id: ui-settings-general',
    '  config:',
    "    welcomeNoticeVersion: '2026-09-28.1'",
    '- id: llm-pi-ai',
    '  config:',
    '    providers:',
    '      fake:',
    '        displayName: Fake GLM',
    '        api: openai-completions',
    `        baseURL: http://127.0.0.1:${fakePort}/api/paas/v4`,
    '        apiKeyEnv: FAKE_KEY',
    '        models:',
    '          - id: glm-4.5',
    '            name: GLM-4.5',
    '            contextWindow: 128000',
    '            maxTokens: 4096',
    '            input: [text]',
    '- id: agent-default-model',
    '  config:',
    '    provider: fake',
    '    model: glm-4.5',
    '',
  ].join('\n'));
  const port = await findFreePort();
  const env = {
    ...process.env,
    DSH_HOME: home,
    HOME: homeBase,
    FAKE_KEY: 'fake',
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
  };
  const child = spawn(OFFICIAL_BIN, ['web', '--port', String(port), '--no-open'], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let output = '';
  child.stdout.on('data', (c) => { output += c.toString(); });
  child.stderr.on('data', (c) => { output += c.toString(); });
  let visitUrl = '';
  const deadline = Date.now() + 120000;
  let last = '尚未输出 dsh web 入口';
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`官方 dsh 提前退出（exit=${child.exitCode}）\n${output.slice(-4000)}`);
    const match = output.replace(/\u001b\[[0-9;]*m/g, '').match(/dsh web:\s*(http:\/\/127\.0\.0\.1:\d+\/\?token=[A-Za-z0-9_-]+)/);
    if (match) {
      try {
        const response = await fetch(match[1], { redirect: 'manual' });
        const cookie = response.headers.get('set-cookie') || '';
        if (response.status >= 300 && response.status < 400 && cookie.includes('dsh-auth')) {
          visitUrl = match[1];
          break;
        }
        last = `token 入口 HTTP ${response.status} cookie=${cookie ? '有' : '无'}`;
      } catch (e) { last = e && e.message ? e.message : String(e); }
    }
    await H.sleep(300);
  }
  if (!visitUrl) {
    try { child.kill('SIGKILL'); } catch (_) {}
    throw new Error(`等待官方 dsh web 就绪超时: ${last}\n--- 输出 ---\n${output.slice(-4000)}`);
  }
  return {
    port, home, homeBase, baseUrl: `http://127.0.0.1:${port}`, visitUrl, workspaceName,
    stop: async () => {
      try { child.kill('SIGKILL'); } catch (_) {}
      try { fs.rmSync(home, { recursive: true, force: true }); } catch (_) {}
    },
  };
}

async function visitApp(s, state) {
  if (!state.authed) {
    await s.page.goto(state.visitUrl, { waitUntil: 'domcontentloaded' });
    state.authed = true;
  } else {
    await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
  }
  // 欢迎声明理论上已由 profile patch 确认；若出现仍容错点掉
  const cont = s.page.getByRole('button', { name: /^(继续|Continue)$/ }).first();
  if ((await cont.count()) > 0 && await cont.isVisible().catch(() => false)) await cont.click();
  await s.page.locator('[data-composer-input]').first().waitFor({ state: 'visible', timeout: 30000 });
}

async function startFreshSession(s, state) {
  await visitApp(s, state);
  const newBtn = s.page.locator('button').filter({ hasText: NEW_SESSION_BUTTON_RE }).first();
  await newBtn.waitFor({ state: 'visible', timeout: 15000 });
  await newBtn.click();
  await s.page.locator('[data-composer-input][contenteditable="true"]').waitFor({ state: 'visible', timeout: 15000 });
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
    let archiveTriggered = 0;

    await s.step('准备：启动 fake 官方 RC 慢流 SSE + 官方 dsh 0.4.0-rc.1 web，token 登录并接入工作区', async () => {
      fake = await H.startFakeStopArchiveServer({ titlePrefix: '官方RC' });
      s.track(() => fake.close());
      const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-official-rc-homebase-'));
      s.track(() => { try { fs.rmSync(homeBase, { recursive: true, force: true }); } catch (_) {} });
      const workspaceName = `ws-${Date.now()}`;
      fs.mkdirSync(path.join(homeBase, workspaceName), { recursive: true });
      dsh = await startOfficialDsh({ fakePort: fake.port, homeBase, workspaceName });
      s.track(() => dsh.stop());
      state = { officialVersion: '0.4.0-rc.1', baseUrl: dsh.baseUrl, visitUrl: dsh.visitUrl, workspaceName, authed: false };
      assert.equal(state.officialVersion, '0.4.0-rc.1', '官方版本');
      await visitApp(s, state);
      // Given：添加临时工作区（选择工作区 → 目录选择器 → 点工作区目录 → 打开）
      await s.page.getByRole('button', { name: CHOOSE_WORKSPACE_RE }).first().click();
      const addItem = s.page.getByRole('menuitem').filter({ hasText: /添加工作区|Add workspace/ }).first();
      if ((await addItem.count()) > 0 && await addItem.isVisible().catch(() => false)) await addItem.click();
      await s.page.getByRole('button', { name: new RegExp(`^\\s*${workspaceName}\\s*$`) }).first().click();
      await s.page.getByRole('button', { name: OPEN_RE }).click();
      await s.page.getByText(workspaceName).first().waitFor({ state: 'visible', timeout: 20000 });
      await s.page.locator('[data-composer-input][contenteditable="true"]').waitFor({ state: 'visible', timeout: 15000 });
      s.page.on('request', (req) => {
        if (req.method() === 'POST' && /\/api\/(workspace\/archiveSession|workspace\.archiveSession)/.test(req.url())) archiveTriggered += 1;
      });
    });

    // ===== S1 =====
    await s.step('S1 正常停止：点击“停止生成”后流终止并显示“已停止”，且不触发归档', async () => {
      archiveTriggered = 0;
      await startFreshSession(s, state);
      // When(触发动作)：新会话输入慢流式提示词并发送
      const prompt = '官方 RC 正常停止演示：请持续输出慢流式内容';
      const input = s.page.locator('[data-composer-input][contenteditable="true"]');
      await input.click();
      await input.fill(prompt);
      const sendBtn = s.page.getByRole('button', { name: SEND_RE }).first();
      await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
      await sendBtn.click();
      // Then(预期结果)：用户消息上屏，慢流式内容开始输出，“停止生成”按钮出现
      await s.page.getByText(prompt).first().waitFor({ state: 'visible', timeout: 20000 });
      await s.page.getByText(/第1段：/).first().waitFor({ state: 'visible', timeout: 20000 });
      const stopBtn = s.page.getByRole('button', { name: STOP_RE }).first();
      await stopBtn.waitFor({ state: 'visible', timeout: 20000 });
      // Then：键盘聚焦“停止生成”按钮，确认点的是正常停止按钮
      await s.page.keyboard.press('Tab');
      await stopBtn.focus();
      // When(触发动作)：点击输入框右下角“停止生成”按钮（不触碰任何归档入口）
      const cancelP = s.page.waitForResponse((r) => /\/api\/session\/cancel/.test(r.url()) && r.request().method() === 'POST', { timeout: 15000 });
      await stopBtn.click();
      // Then(预期结果)：session/cancel RPC 成功返回 accepted
      const cancelResp = await cancelP;
      assert.equal(cancelResp.status(), 200, 'session/cancel HTTP 状态');
      const cancelBody = await cancelResp.json();
      assert.equal(cancelBody.result.ok, true, 'session/cancel 应返回 accepted');
      // Then(预期结果)：停止按钮消失、消息区出现“已停止”标记、输入框恢复可编辑
      await H.waitUntil(async () => (await s.page.getByRole('button', { name: STOP_RE }).count()) === 0, 15000, '停止按钮消失');
      await s.page.getByText('已停止').first().waitFor({ state: 'visible', timeout: 20000 });
      await s.page.locator('[data-composer-input][contenteditable="true"]').waitFor({ state: 'visible', timeout: 10000 });
      // Then(预期结果)：全程未触发归档（侧栏当前选中会话行仍在）
      assert.equal(archiveTriggered, 0, '正常停止不应触发归档');
      await s.page.locator(`${SESSION_ROW_SEL}[aria-selected="true"]`).first().waitFor({ state: 'visible', timeout: 15000 });
      assertNoCrashes(s);
    });

    // ===== S2 =====
    await s.step('S2 停止并归档：运行中右键归档被拒后弹出官方确认框，点“停止并归档”后归档成功', async () => {
      // Given(前提条件)：准备一个正在慢流式运行的新会话
      await startFreshSession(s, state);
      const prompt = '官方 RC 停止并归档演示：请持续输出慢流式内容';
      const input = s.page.locator('[data-composer-input][contenteditable="true"]');
      await input.click();
      await input.fill(prompt);
      const sendBtn = s.page.getByRole('button', { name: SEND_RE }).first();
      await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
      await sendBtn.click();
      await s.page.getByText(/第1段：/).first().waitFor({ state: 'visible', timeout: 20000 });
      await s.page.getByRole('button', { name: STOP_RE }).first().waitFor({ state: 'visible', timeout: 20000 });
      // 当前选中会话行（运行时留证）
      const row = s.page.locator(`${SESSION_ROW_SEL}[aria-selected="true"]`).first();
      await row.waitFor({ state: 'visible', timeout: 15000 });
      const rowKey = (await row.getAttribute('data-row-key')) || '';
      const rowId = rowKey.replace(/^session:/, '');
      assert.ok(rowId, '当前会话行应带会话 ID');
      // When(触发动作 A)：右键会话行打开官方上下文菜单（菜单中有“归档会话”）
      await row.click({ button: 'right' });
      const archiveItem = s.page.getByRole('menuitem', { name: ARCHIVE_MENU_RE }).first();
      await archiveItem.waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作 B)：点“归档会话”；首次归档不带 stopActivity，被 workspace/session-active 拒绝
      const firstP = s.page.waitForResponse((r) => /\/api\/workspace\/archiveSession/.test(r.url()) && r.request().method() === 'POST', { timeout: 15000 });
      await archiveItem.click();
      const firstResp = await firstP;
      const reqBody = firstResp.request().postDataJSON();
      const firstBody = await firstResp.json();
      assert.equal(reqBody.method, 'workspace/archiveSession', '归档 RPC 方法名');
      const req = reqBody.payload && reqBody.payload.args && reqBody.payload.args.request;
      assert.equal(req && req.sessionId, rowId, '首次归档目标会话');
      assert.notEqual(req && req.stopActivity, true, '首次归档不应携带 stopActivity');
      assert.equal(firstBody.result.ok, false, '运行中归档首次应被拒绝');
      const error = firstBody.result.error;
      assert.equal(error.code, 'workspace/session-active', '错误码应为 workspace/session-active');
      assert.equal(error.details.sessionId, rowId, 'details.sessionId 应为当前会话');
      assert.ok(Array.isArray(error.details.activity), 'details.activity 应为数组');
      assert.ok(error.details.activity.length > 0, '活动清单不应为空');
      assert.equal(error.details.activity[0].kind, 'turn', '首项活动种类应为 turn');
      // Then(预期 A)：弹出官方确认框“停止并归档此会话？”，含说明、活动清单与按钮
      const dialog = s.page.locator(DIALOG_SEL).filter({ hasText: CONFIRM_TITLE_RE }).last();
      await dialog.waitFor({ state: 'visible', timeout: 20000 });
      await dialog.getByText(DESC_RE).waitFor({ state: 'visible', timeout: 20000 });
      const activityList = dialog.locator(`ul[aria-label="${ACTIVITY_LIST_ARIA}"]`);
      await activityList.waitFor({ state: 'visible', timeout: 20000 });
      await activityList.getByText(/进行中的回合/).waitFor({ state: 'visible', timeout: 10000 });
      await dialog.getByRole('button', { name: /^\s*取消\s*$/ }).waitFor({ state: 'visible', timeout: 10000 });
      const confirmBtn = dialog.getByRole('button', { name: CONFIRM_ACTION_RE });
      await confirmBtn.waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作 C)：点确认框里的“停止并归档”
      const secondP = s.page.waitForResponse((r) => /\/api\/workspace\/archiveSession/.test(r.url()) && r.request().method() === 'POST', { timeout: 15000 });
      await confirmBtn.click();
      // Then(预期 C)：二次归档携带 stopActivity:true 成功，回传归档集合包含该会话
      const secondResp = await secondP;
      const reqBody2 = secondResp.request().postDataJSON();
      const req2 = reqBody2.payload && reqBody2.payload.args && reqBody2.payload.args.request;
      const secondBody = await secondResp.json();
      assert.equal(req2 && req2.sessionId, rowId, '二次归档目标会话');
      assert.equal(req2 && req2.stopActivity, true, '确认归档应携带 stopActivity:true');
      assert.equal(secondBody.result.ok, true, '确认归档应成功');
      assert.ok(secondBody.result.value.archivedSessionIds.includes(rowId), '归档集合应包含目标会话');
      // Then(预期 D)：确认框消失、当前列表中该会话行消失，顶部出现“已停止并归档”提示
      await H.waitUntil(async () => (await s.page.locator(DIALOG_SEL).count()) === 0, 15000, '确认框消失');
      await H.waitUntil(async () => (await s.page.locator(`[data-row-key="session:${rowId}"]`).count()) === 0, 15000, '已归档会话行消失');
      await s.page.getByText('已停止并归档').first().waitFor({ state: 'visible', timeout: 20000 });
      assertNoCrashes(s);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();