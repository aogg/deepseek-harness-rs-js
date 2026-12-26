// Cypress task 支撑（由 cypress.config.js 的 setupNodeEvents 通过 cy.task 调用）：
//   cy.task('readState') -> { port, home, baseUrl, pid } | null
//   cy.task('killDsh')   -> null（由外部启动器 launch-dsh.cjs 统一结束 dsh 并清理临时 DSH_HOME）
//   cy.task('readHomeFile', { home, rel }) -> string | null
//   cy.task('waitForSettings', { home, expect, timeoutMs }) -> object | null
//
// 说明：本环境的 Cypress 16.7.0（Electron/Chromium 无头）里，由 config-manager 进程 spawn 的 dsh
// 在 cy.visit 时会导致 spec 反复重入；因此实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs
// 在独立进程拉起（先启动 dsh web，再以 DSH_E2E_STATE 状态文件路径启动 cypress run）。
// 本模块只做只读状态/文件访问，不负责 spawn/kill 服务进程。
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 读取外部启动器写入的实例状态文件（DSH_E2E_STATE 环境变量指向）
async function readState() {
  const file = process.env.DSH_E2E_STATE;
  if (!file || !fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

// dsh 进程与临时 DSH_HOME 由外部启动器在 cypress 退出后兜底清理；此处保留 task 供用例显式调用
async function killDsh() {
  return null;
}

// 读取本场景临时 DSH_HOME 下的文件（如 settings.json），用于落盘断言；文件不存在返回 null。
async function readHomeFile(options = {}) {
  const { home, rel } = options;
  if (!home || !rel) return null;
  const p = path.join(home, rel);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, 'utf-8');
}

// 轮询等待 settings.json 中 expect（点路径期望值，如 { "security.approvalTimeoutSeconds": 180 }）全部匹配；
// 超时返回 null，由用例断言非空。用于等 RPC 落盘，避免固定 sleep。
async function waitForSettings(options = {}) {
  const { home, rel = 'settings.json', expect = {}, timeoutMs = 10000, intervalMs = 200 } = options;
  if (!home) return null;
  const p = path.join(home, rel);
  const deadline = Date.now() + timeoutMs;
  const getPath = (doc, dotted) => dotted.split('.').reduce((o, k) => (o == null ? o : o[k]), doc);
  while (Date.now() < deadline) {
    if (fs.existsSync(p)) {
      try {
        const doc = JSON.parse(fs.readFileSync(p, 'utf-8'));
        const matched = Object.entries(expect).every(([dotted, val]) => getPath(doc, dotted) === val);
        if (matched) return doc;
      } catch (_) { /* 配置文件可能正在写入，忽略后继续轮询 */ }
    }
    await delay(intervalMs);
  }
  return null;
}

// 采样时间点定时器：仅用于在指定毫秒数后返回，便于在 0.5s / 1.7s 等时间点采样滚动指标；
// 不是就绪等待条件（就绪等待一律走元素可见/状态断言/拦截等待）。
async function sampleTimer(options = {}) {
  const { ms = 0 } = options;
  await delay(Math.max(0, Number(ms) || 0));
  return { sampledAt: Date.now() };
}

// 调试用：把采样指标追加到 run 目录下的 JSONL，便于无头运行后回读趋势（测试支撑，不作为断言）。
async function debugRecord(options = {}) {
  const { label, data } = options
  const repo = process.env.DSH_JS_REPO || path.resolve(__dirname, '../../../..')
  const dir = path.join(repo, '.claude/ai-auto/tests/run')
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, 'debug-scroll.jsonl')
  const line = JSON.stringify({ label, at: Date.now(), ...(data || {}) })
  fs.appendFileSync(file, line + '\n')
  return file
}

// plugin-local-install 用例支撑：在 Node 侧解析 fixture 纯 Web 插件的绝对路径与预期文件内容，
// 供浏览器上下文里的 spec 通过 cy.task('pluginFixture') 读取（来源目录位于临时 DSH_HOME 之外）。
async function pluginFixture() {
  const repo = process.env.DSH_JS_REPO || path.resolve(__dirname, '../../../..');
  const base = path.join(repo, 'tests/e2e/fixtures/plugin-local-install');
  const v1 = path.join(base, 'demo-plugin');
  const v2 = path.join(base, 'demo-plugin-v2');
  return {
    v1Dir: v1,
    v2Dir: v2,
    v1Client: fs.readFileSync(path.join(v1, 'lib/client.js'), 'utf-8'),
    v2Client: fs.readFileSync(path.join(v2, 'lib/client.js'), 'utf-8'),
  };
}

// auxiliary-models-workspace 用例支撑：在 Node 侧递归创建临时目录（Cypress 16 已移除 cy.exec）。
// 目录建在本次临时 DSH_HOME 下，Cypress 退出后由外部启动器整体删除。
async function makeDirs(options = {}) {
  const { dirs = [] } = options;
  for (const dir of dirs) fs.mkdirSync(dir, { recursive: true });
  return { dirs };
}

// remote-connection 用例支撑：公开匿名配对请求。
// 后端契约：POST /__dsh-pairing/request，JSON body { id: <uuid>, secret: <43 位 base64url> }，
// 响应 { id, code(8 位), expiresInMs, pollIntervalMs }。这里在 Node 侧生成 id/secret 并发起请求，
// 模拟「另一台设备」申请配对；不携带任何已有会话 cookie。
async function rcPairingRequest(options = {}) {
  const { baseUrl } = options;
  if (!baseUrl) throw new Error('rcPairingRequest 缺少 baseUrl');
  const id = crypto.randomUUID();
  const secret = crypto.randomBytes(32).toString('base64url'); // 32 字节 → 43 字符
  const response = await fetch(`${baseUrl}/__dsh-pairing/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, secret }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`配对请求失败 HTTP ${response.status}: ${JSON.stringify(body)}`);
  }
  return { id, secret, code: body.code, expiresInMs: body.expiresInMs, pollIntervalMs: body.pollIntervalMs };
}

// remote-connection 用例支撑：配对状态轮询（模拟「另一台设备」等待审批结果）。
// POST /__dsh-pairing/status，body { id, secret }；终态 completed/denied/cancelled/expired 返回即止；
// 429 slow-down 按间隔重试。返回 { status, cookie }（cookie 仅记录，不作为断言依据）。
async function rcPairingStatus(options = {}) {
  const { baseUrl, id, secret, timeoutMs = 30000, intervalMs = 2000 } = options;
  if (!baseUrl || !id || !secret) throw new Error('rcPairingStatus 缺少 baseUrl/id/secret');
  const deadline = Date.now() + timeoutMs;
  let lastStatus = 'pending';
  // eslint-disable-next-line no-constant-condition
  while (Date.now() < deadline) {
    await delay(intervalMs);
    const response = await fetch(`${baseUrl}/__dsh-pairing/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, secret }),
    });
    const body = await response.json().catch(() => ({}));
    lastStatus = body.status || lastStatus;
    if (response.ok && ['completed', 'denied', 'cancelled', 'expired'].includes(lastStatus)) {
      const cookie = response.headers.get('set-cookie');
      return { status: lastStatus, cookie };
    }
  }
  return { status: lastStatus, cookie: null };
}

module.exports = {
  readState,
  killDsh,
  readHomeFile,
  waitForSettings,
  sampleTimer,
  debugRecord,
  pluginFixture,
  makeDirs,
  rcPairingRequest,
  rcPairingStatus,
};