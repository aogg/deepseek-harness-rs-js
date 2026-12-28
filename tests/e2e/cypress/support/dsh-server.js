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
const { execFileSync } = require('node:child_process');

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

// alpha2-ui-alignment 用例支撑：读取启动器 fake LLM 服务捕获的请求体 JSONL。
// 返回 [{ at, path, body }]；文件不存在返回空数组。
async function readCapture(options = {}) {
  const { home } = options;
  if (!home) return [];
  const captureFile = path.join(home, 'captured-requests.jsonl');
  if (!fs.existsSync(captureFile)) return [];
  return fs.readFileSync(captureFile, 'utf-8')
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line));
}

// alpha2-ui-alignment 用例支撑：解码捕获请求体中的图片数据 URL（data:image/...;base64,...）。
// Node 侧 spawn python3 + PIL 解码，按出现顺序返回 [{ mime, width, height, bytes }]。
// 仅测试支撑：解码目的是校验请求图片尺寸/字节预算，不访问外网、不读写业务数据库。
async function decodeCaptureImagesOnce(captureFile) {
  if (!fs.existsSync(captureFile)) return [];
  const script = [
    'import json, sys, base64, re, io',
    'from PIL import Image',
    'records = []',
    "with open(sys.argv[1], 'r', encoding='utf-8') as f:",
    '    for line in f:',
    '        line = line.strip()',
    '        if line: records.append(json.loads(line))',
    "url_re = re.compile(r'data:image/([a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)')",
    'def walk(node, out):',
    '    if isinstance(node, dict):',
    '        for v in node.values(): walk(v, out)',
    '    elif isinstance(node, list):',
    '        for v in node: walk(v, out)',
    '    elif isinstance(node, str):',
    '        for m in url_re.finditer(node): out.append((m.group(1), m.group(2)))',
    'images = []',
    'for rec in records:',
    '    urls = []',
    "    walk(rec.get('body'), urls)",
    '    for mime, b64 in urls:',
    '        raw = base64.b64decode(b64)',
    '        im = Image.open(io.BytesIO(raw)); im.load()',
    "        images.append({'mime': mime, 'width': im.width, 'height': im.height, 'bytes': len(raw)})",
    'print(json.dumps(images))',
  ].join('\n');
  const out = execFileSync('python3', ['-c', script, captureFile], {
    encoding: 'utf-8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return JSON.parse(out || '[]');
}

// 轮询等待捕获到至少 minImages 张图（fake 服务写入 JSONL 可能略晚于助手回复上屏）。
async function decodeCaptureImages(options = {}) {
  const { home, minImages = 0, timeoutMs = 10000 } = options;
  if (!home) return [];
  const captureFile = path.join(home, 'captured-requests.jsonl');
  const deadline = Date.now() + timeoutMs;
  let images = [];
  do {
    images = await decodeCaptureImagesOnce(captureFile);
    if (images.length >= minImages) break;
    await delay(300);
  } while (Date.now() < deadline);
  return images;
}

// 查询临时 DSH_HOME 下路径的存在/类型/大小/符号链接状态（不读取大文件内容）
async function statHomePath(options = {}) {
  const { home, rel } = options;
  if (!home || !rel) return { exists: false };
  const p = path.join(home, rel);
  try {
    const st = fs.lstatSync(p);
    return {
      exists: true,
      isSymlink: st.isSymbolicLink(),
      isDirectory: st.isDirectory(),
      isFile: st.isFile(),
      size: st.size,
    };
  } catch (_) {
    return { exists: false };
  }
}

// 调用外部启动器控制面：new-instance / restart / run-cli（plugin-sources-alignment 专用）
async function controlDsh(options = {}) {
  const state = await readState();
  if (!state || !state.controlUrl) throw new Error('缺少启动器控制面地址');
  const action = options.action;
  if (!['new-instance', 'restart', 'run-cli', 'trace', 'current'].includes(action)) throw new Error(`未知控制动作: ${action}`);
  const response = await fetch(`${state.controlUrl}/${action}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ args: Array.isArray(options.args) ? options.args : [], message: options.message || '' }),
  });
  if (action === 'current') return state;
  const value = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(value.error || `控制动作失败: ${action}`);
  return value;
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
  readCapture,
  decodeCaptureImages,
  controlDsh,
  statHomePath,
};