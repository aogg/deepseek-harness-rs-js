/**
 * dsh-rs 界面 E2E（Playwright Trace）：设置面板浏览与安全盾参数持久化（feature = settings-panel）
 *
 * 运行：
 *   cd /home/user/deepseek-harness-rs-js
 *   PLAYWRIGHT_BROWSERS_PATH=/opt/vm/preinstall/ms-playwright NO_PROXY=127.0.0.1,localhost \
 *   node tests/e2e/playwright/dsh-rs/web/settings-panel.trace.cjs
 *
 * 产物：
 *   .claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/settings-panel/trace.zip
 *   .claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/settings-panel/run-log.json
 */
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');

function loadPlaywright() {
  for (const c of ['playwright', '/opt/vm/preinstall/npm-global/lib/node_modules/playwright']) {
    try { return require(c); } catch (_) { /* next */ }
  }
  throw new Error('未找到 playwright 模块');
}
const { chromium } = loadPlaywright();

const JS_REPO = process.env.DSH_JS_REPO || '/home/user/deepseek-harness-rs-js';
const DSH_BIN = process.env.DSH_BIN || '/home/user/deepseek-harness-rs/target/debug/dsh';
const CHROMIUM = process.env.CHROMIUM_PATH ||
  '/opt/vm/preinstall/ms-playwright/chromium-1169/chrome-linux/chrome';
const FEATURE = path.basename(__filename).replace(/\.trace\.cjs$/, '');
const RUN_DIR = path.join(JS_REPO, '.claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web', FEATURE);
const TRACE_FILE = path.join(RUN_DIR, 'trace.zip');
const LOG_FILE = path.join(RUN_DIR, 'run-log.json');

const STEP_TIMEOUT = 30000;

const steps = [];
const consoleLogs = [];
const pageErrors = [];
const failedRequests = [];

function findFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitForBoot(port, child, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  let last = 'no response';
  let out = '';
  child.stdout.on('data', (c) => { out += c.toString(); });
  child.stderr.on('data', (c) => { out += c.toString(); });
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`dsh 提前退出 exit=${child.exitCode}\n${out.slice(-2000)}`);
    try {
      const res = await fetch(`http://127.0.0.1:${port}/`);
      if (res.ok) {
        const html = await res.text();
        if (html.includes('window.__DSH_BOOT__')) return;
        last = `HTTP 200 但无 __DSH_BOOT__ (len=${html.length})`;
      } else last = `HTTP ${res.status}`;
    } catch (e) { last = e.message; }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`dsh 就绪超时: ${last}\n${out.slice(-2000)}`);
}

// 条件轮询：每 150ms 检查一次 fn，直到为真或超时（不是固定等待）
async function waitUntil(fn, timeoutMs, label) {
  const deadline = Date.now() + timeoutMs;
  let err;
  while (Date.now() < deadline) {
    try { if (await fn()) return; } catch (e) { err = e; }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`等待超时 ${label}${err ? `: ${err.message}` : ''}`);
}

// 关闭首次引导（内测声明 + API Key 引导可能异步接续出现，循环检测）
async function dismissOnboarding(page) {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    for (const re of [/^(Continue|继续)$/, /^(Configure later|稍后配置)$/]) {
      const btn = page.getByRole('button', { name: re });
      if (await btn.count().catch(() => 0)) {
        if (await btn.first().isVisible().catch(() => false)) {
          await btn.first().click();
          await waitUntil(async () => !(await btn.first().isVisible().catch(() => false)), 10000, `引导按钮关闭 ${re}`);
          break;
        }
      }
    }
    const rootText = await page.locator('#root').innerText().catch(() => '');
    const inert = await page.locator('#root').evaluate((el) => el.hasAttribute('inert')).catch(() => true);
    const settingsVisible = await page
      .getByRole('button', { name: /^(Settings|设置)$/ })
      .first().isVisible().catch(() => false);
    if (rootText.includes('New Session') && !inert && settingsVisible) return;
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('引导未能关闭');
}

// 读取临时 DSH_HOME/settings.json 中按点路径取值
function readSettingsDoc(home) {
  const p = path.join(home, 'settings.json');
  if (!fs.existsSync(p)) return null;
  try { return JSON.parse(fs.readFileSync(p, 'utf-8')); } catch (_) { return null; }
}

function getPath(doc, dotted) {
  return dotted.split('.').reduce((o, k) => (o == null ? o : o[k]), doc);
}

// 条件轮询 settings.json，直到所有点路径期望值都满足；返回匹配的文档，超时抛错并附当前快照
async function waitForSettings(home, expected, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  let lastDoc = null;
  while (Date.now() < deadline) {
    const doc = readSettingsDoc(home);
    if (doc) {
      lastDoc = doc;
      const matched = Object.entries(expected).every(([k, v]) => getPath(doc, k) === v);
      if (matched) return doc;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`settings.json 未落盘期望值 ${JSON.stringify(expected)}，当前=${JSON.stringify(lastDoc)}`);
}

async function step(name, fn) {
  const started = Date.now();
  try {
    await fn();
    steps.push({ name, status: 'PASS', ms: Date.now() - started });
    console.log(`[PASS] ${name} (${Date.now() - started}ms)`);
  } catch (e) {
    steps.push({ name, status: 'FAIL', ms: Date.now() - started, error: e.message });
    console.log(`[FAIL] ${name}: ${e.message}`);
  }
}

async function main() {
  fs.mkdirSync(RUN_DIR, { recursive: true });
  assert.ok(fs.existsSync(DSH_BIN), `dsh 二进制不存在: ${DSH_BIN}`);
  assert.ok(fs.existsSync(CHROMIUM), `Chromium 不存在: ${CHROMIUM}`);

  const port = await findFreePort();
  const home = fs.mkdtempSync(path.join(os.tmpdir(), `dsh-pw-${FEATURE}-`));
  const child = spawn(DSH_BIN, ['web', '--port', String(port), '--js-dir', JS_REPO, '--no-open', '--skip-onboarding'], {
    env: { ...process.env, DSH_HOME: home, NO_PROXY: '127.0.0.1,localhost' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let browser;
  let context;
  const traceStopped = { done: false };
  try {
    await waitForBoot(port, child);
    browser = await chromium.launch({
      headless: true,
      executablePath: CHROMIUM,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });
    context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.tracing.start({
      snapshots: true,
      screenshots: true,
      sources: true,
      title: FEATURE,
    });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (['error', 'warning'].includes(msg.type())) consoleLogs.push({ type: msg.type(), text: msg.text() });
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('requestfailed', (req) => failedRequests.push({ url: req.url(), error: req.failure()?.errorText }));

    const url = `http://127.0.0.1:${port}/`;
    const settingsButton = page.getByRole('button', { name: /^(Settings|设置)$/ }).first();
    const dialog = page.locator('[data-shortcut-modal="settings"][role="dialog"]');
    // 分节按钮按可访问名称精确匹配（中英文任一，按运行时 locale 容忍）
    const navButton = (labels) => {
      const list = Array.isArray(labels) ? labels : [labels];
      return dialog.locator('nav')
        .getByRole('button', { name: new RegExp(`^\\s*(?:${list.join('|')})\\s*$`) }).first();
    };

    async function openSettings() {
      await settingsButton.waitFor({ state: 'visible', timeout: 15000 });
      await settingsButton.click();
      await dialog.waitFor({ state: 'visible', timeout: 15000 });
    }

    async function clickSection(labels) {
      const btn = navButton(labels);
      await btn.waitFor({ state: 'visible', timeout: 15000 });
      await btn.click();
    }

    await step('S1 打开首页并关闭首次引导', async () => {
      // Given(前提条件)：全新临时 DSH_HOME 下首次打开会依次出现内测声明与 API Key 引导
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.locator('#root').waitFor({ state: 'visible', timeout: 20000 });
      // When(触发动作)：循环关闭首次引导按钮
      await dismissOnboarding(page);
      // Then(预期结果)：标题正确，New Session 入口与设置按钮可见
      assert.equal(await page.title(), 'DeepSeek Harness');
      await page.getByText('New Session').first().waitFor({ state: 'visible', timeout: 20000 });
      assert.equal(await settingsButton.isVisible(), true, '设置按钮应可见');
    });

    await step('S2 打开设置面板', async () => {
      // Given：主界面已就绪
      // When(触发动作)：点击设置按钮
      await openSettings();
      // Then(预期结果)：设置模态框可见，左侧分节导航 ≥ 5 项且包含「安全盾」
      const navButtons = dialog.locator('nav').getByRole('button');
      await navButtons.first().waitFor({ state: 'visible', timeout: 15000 });
      const count = await navButtons.count();
      assert.ok(count >= 5, `设置面板左侧分节按钮应有至少 5 个，实际 ${count}`);
      assert.equal(await navButton('安全盾').isVisible(), true, '左侧导航应有「安全盾」分节');
    });

    await step('S3 浏览设置分节（通用设置 / 模型 / 安全盾），默认关闭的提醒/协作分区不显示', async () => {
      // Given：设置面板已打开，提醒与协作插件开关默认关闭
      // When(触发动作)：依次点击各分节按钮，并检查左侧分节导航
      // Then(预期结果)：每个分节都渲染出各自真实内容，加载占位消失且无报错；默认关闭的提醒/协作分区不在导航中

      // 允许的旧版「提醒」管理器分区已随旧桥接入口移除，协作分区需插件启用后出现
      const navLabels = (await dialog.locator('nav').getByRole('button').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim());
      const flat = navLabels.join(' | ');
      assert.ok(!navLabels.some((x) => /^(提醒|Reminders)$/.test(x)), `默认关闭提醒时设置导航不应有提醒分区，实际: ${flat}`);
      assert.ok(!navLabels.some((x) => /^(协作|Collaboration)$/.test(x)), `默认关闭协作时设置导航不应有协作分区，实际: ${flat}`);

      await clickSection(['General', '通用设置']);
      await dialog.getByText(/目录选择器|Directory picker/).first().waitFor({ state: 'visible', timeout: 15000 });

      await clickSection(['Models', '模型']);
      await dialog.getByText(/API 连接|API connections|模型管理|填入各提供商的 API 密钥|添加模型提供商|Add model provider/).first()
        .waitFor({ state: 'visible', timeout: 15000 });

      await clickSection(['安全盾', 'Security']);
      await dialog.getByText(/审批行为|Approval behavior/).first().waitFor({ state: 'visible', timeout: 15000 });
      await dialog.getByText(/审批超时|Approval timeout/).first().waitFor({ state: 'visible', timeout: 15000 });

      assert.equal(await dialog.getByRole('alert').count(), 0, '设置面板不应出现 role=alert 错误');
    });

    await step('S4 安全盾：修改审批超时 300→180 并落盘', async () => {
      // Given：进入安全盾分节，审批超时默认 300
      await clickSection('安全盾');
      const timeoutInput = dialog.getByRole('spinbutton').first();
      await timeoutInput.waitFor({ state: 'visible', timeout: 15000 });
      await waitUntil(async () => !(await timeoutInput.isDisabled()), 15000, '审批超时控件可编辑');
      await waitUntil(async () => (await timeoutInput.inputValue()) === '300', 10000, '审批超时初始值为 300');
      // When(触发动作)：输入 180 并按 Enter 提交
      await timeoutInput.fill('180');
      await timeoutInput.press('Enter');
      // Then(预期结果)：控件恢复可用且值为 180；settings.json 落盘 security.approvalTimeoutSeconds=180
      const doc = await waitForSettings(home, { 'security.approvalTimeoutSeconds': 180 });
      assert.equal(doc.security.approvalTimeoutSeconds, 180, 'settings.json 审批超时应为 180');
      await waitUntil(async () => !(await timeoutInput.isDisabled()) && (await timeoutInput.inputValue()) === '180',
        10000, '控件显示 180 且恢复可用');
      assert.equal(await dialog.getByRole('alert').count(), 0, '修改审批超时后不应出现错误提示');
    });

    await step('S5 安全盾：无人确认策略改为 allow-safe-only 并落盘', async () => {
      // Given：安全盾分节已加载
      const unattended = dialog.locator('#security-unattended');
      await unattended.waitFor({ state: 'visible', timeout: 15000 });
      await waitUntil(async () => !(await unattended.isDisabled()), 15000, '无人确认控件可编辑');
      assert.notEqual(await unattended.inputValue(), 'allow-safe-only', '初始无人确认策略不应已是 allow-safe-only');
      // When(触发动作)：选择 allow-safe-only
      await unattended.selectOption('allow-safe-only');
      // Then(预期结果)：控件值为 allow-safe-only；settings.json 落盘；无报错
      const doc = await waitForSettings(home, {
        'security.approvalTimeoutSeconds': 180,
        'security.unattendedPolicy': 'allow-safe-only',
      });
      assert.equal(doc.security.unattendedPolicy, 'allow-safe-only', 'settings.json 无人确认策略应为 allow-safe-only');
      await waitUntil(async () => (await unattended.inputValue()) === 'allow-safe-only', 10000, '控件值为 allow-safe-only');
      assert.equal(await dialog.getByRole('alert').count(), 0, '修改无人确认策略后不应出现错误提示');
    });

    await step('S6 Esc 关闭面板 → 刷新 → 重开验证持久化', async () => {
      // Given：S4/S5 已写入 180 与 allow-safe-only
      // When(触发动作)：Esc 关闭面板、刷新页面、重新打开设置并进入安全盾
      await page.keyboard.press('Escape');
      await waitUntil(async () => (await dialog.count()) === 0, 10000, '设置面板关闭');
      await page.reload({ waitUntil: 'networkidle' });
      await dismissOnboarding(page);
      await openSettings();
      await clickSection('安全盾');
      const timeoutInput = dialog.getByRole('spinbutton').first();
      const unattended = dialog.locator('#security-unattended');
      await timeoutInput.waitFor({ state: 'visible', timeout: 15000 });
      await waitUntil(async () => !(await timeoutInput.isDisabled()) && (await timeoutInput.inputValue()) === '180',
        15000, '刷新后审批超时为 180');
      await waitUntil(async () => (await unattended.inputValue()) === 'allow-safe-only',
        10000, '刷新后无人确认策略为 allow-safe-only');
      // Then(预期结果)：界面值与 settings.json 落盘值一致
      const doc = readSettingsDoc(home);
      assert.ok(doc && doc.security, '刷新后 settings.json 应仍含 security 命名空间');
      assert.equal(doc.security.approvalTimeoutSeconds, 180, '落盘审批超时仍应为 180');
      assert.equal(doc.security.unattendedPolicy, 'allow-safe-only', '落盘无人确认策略仍应为 allow-safe-only');
      assert.equal(await dialog.getByRole('alert').count(), 0, '持久化校验页面不应出现错误提示');
    });
  } catch (e) {
    steps.push({ name: 'setup', status: 'FAIL', error: e && e.stack ? e.stack : String(e) });
    console.error('[FAIL] setup:', e);
  } finally {
    if (context) {
      try {
        await context.tracing.stop({ path: TRACE_FILE });
        traceStopped.done = true;
      } catch (e) { console.error('trace stop 失败:', e.message); }
      await context.close().catch(() => {});
    }
    if (browser) await browser.close().catch(() => {});
    try { child.kill('SIGKILL'); } catch (_) { /* ignore */ }
    try { fs.rmSync(home, { recursive: true, force: true }); } catch (_) { /* ignore */ }
  }

  const summary = {
    feature: FEATURE,
    generatedAt: new Date().toISOString(),
    dshBin: DSH_BIN,
    jsRepo: JS_REPO,
    traceFile: TRACE_FILE,
    traceSizeBytes: traceStopped.done && fs.existsSync(TRACE_FILE) ? fs.statSync(TRACE_FILE).size : 0,
    steps,
    consoleLogs,
    pageErrors,
    failedRequests,
  };
  fs.writeFileSync(LOG_FILE, JSON.stringify(summary, null, 2));
  const failed = steps.filter((s) => s.status !== 'PASS').length;
  console.log(`summary: ${steps.length - failed}/${steps.length} PASS, trace=${summary.traceSizeBytes} bytes`);
  process.exit(failed || !traceStopped.done ? 1 : 0);
}

main().catch((e) => {
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
});