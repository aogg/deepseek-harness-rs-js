/**
 * dsh-rs Playwright Trace E2E 公共支撑（供 tests/e2e/playwright/dsh-rs/web/*.trace.cjs 使用）
 *
 * 提供的功能：
 * - runFeature: 启动无头 Chromium(1440x900) + tracing(snapshots/screenshots/sources) + 步骤记录 + trace.zip/run-log.json 落盘
 * - startDsh: 启动真实 dsh web（独立临时 DSH_HOME / HOME、动态端口），返回 baseUrl 与 stop()
 * - dismissOnboarding: 循环关闭首次引导直到主界面就绪（无固定等待）
 * - waitUntil / waitFor / waitForSettings / readHomeFile: 条件等待与落盘断言
 * - 各类回环 fake 服务：流式 SSE、echo SSE、会话命令/提问工具调用 SSE、慢流 SSE、alpha2 捕获 SSE、MCP fixture、市场索引
 * - 发布包/静态服务/dist-web 信息解析等辅助
 */
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const assert = require('node:assert/strict');
const { spawn, spawnSync, execFileSync } = require('node:child_process');

const JS_REPO = process.env.DSH_JS_REPO || path.resolve(__dirname, '../../../../..');
const RUST_REPO = process.env.DSH_RS_REPO || '/home/user/Doubao/chats/38461371115827970';
const CHROMIUM = process.env.CHROMIUM_PATH || '/opt/vm/preinstall/ms-playwright/chromium-1169/chrome-linux/chrome';
const DEFAULT_BIN_CANDIDATES = [
  process.env.DSH_BIN,
  '/home/user/deepseek-harness-rs/target/debug/dsh',
  path.join(RUST_REPO, 'target/debug/dsh'),
  path.join(RUST_REPO, 'target/release/dsh'),
].filter(Boolean);
const DSH_BIN = DEFAULT_BIN_CANDIDATES.find((p) => fs.existsSync(p)) || DEFAULT_BIN_CANDIDATES[0];

function loadPlaywright() {
  for (const c of ['playwright', '/opt/vm/preinstall/npm-global/lib/node_modules/playwright']) {
    try { return require(c); } catch (_) { /* next */ }
  }
  throw new Error('未找到 playwright 模块');
}
const { chromium } = loadPlaywright();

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

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// 条件轮询：反复调用 fn 直到返回真值或超时（不是固定等待）
async function waitUntil(fn, timeoutMs, label, intervalMs = 150) {
  const deadline = Date.now() + timeoutMs;
  let lastErr;
  while (Date.now() < deadline) {
    try {
      const v = await fn();
      if (v) return v;
    } catch (e) { lastErr = e; }
    await sleep(intervalMs);
  }
  throw new Error(`等待超时 ${label}${lastErr ? `: ${lastErr.message}` : ''}`);
}

async function waitReady(port, child, timeoutMs = 60000, logs) {
  const url = `http://127.0.0.1:${port}/`;
  const deadline = Date.now() + timeoutMs;
  const getOut = () => (logs ? logs.out : output);
  let output = '';
  let last = 'no response';
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`dsh 提前退出（exit=${child.exitCode}）\n${getOut().slice(-4000)}`);
    }
    try {
      const res = await fetch(url);
      if (res.ok) {
        const html = await res.text();
        if (html.includes('__DSH_BOOT__')) {
          // 官方 rc.2 形如 globalThis["__DSH_BOOT__"]，需等两条 modulepreload 资源均可访问再判定就绪
          const preloads = [...html.matchAll(/<link rel="preload" as="script" href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')).slice(0, 2);
          if (preloads.length >= 2) {
            try {
              const sts = await Promise.all(preloads.map((u) => fetch(new URL(u, `http://127.0.0.1:${port}/`)).then((r) => r.status)));
              if (sts.every((s) => s === 200)) return html;
              last = `preload 资源未就绪: ${sts.join(',')}`;
            } catch (e) { last = `preload 请求失败: ${e.message}`; }
          } else last = `preload 尚未注入 (count=${preloads.length})`;
        } else last = `HTTP 200 但尚未注入 __DSH_BOOT__ (len=${html.length})`;
      } else last = `HTTP ${res.status}`;
    } catch (e) { last = e && e.message ? e.message : String(e); }
    await sleep(300);
  }
  throw new Error(`等待 dsh web 就绪超时 ${url}: ${last}\n--- dsh 输出 ---\n${getOut().slice(-4000)}`);
}

function readSettingsDoc(home, rel = 'settings.json') {
  const p = path.join(home, rel);
  if (!fs.existsSync(p)) return null;
  try { return JSON.parse(fs.readFileSync(p, 'utf-8')); } catch (_) { return null; }
}

function getPath(doc, dotted) {
  return dotted.split('.').reduce((o, k) => (o == null ? o : o[k]), doc);
}

function readHomeFile(home, rel) {
  const p = path.join(home, rel);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, 'utf-8');
}

// 轮询 settings.json，直到 expected 中所有点路径都等于期望值；返回匹配文档，超时抛错附当前快照
async function waitForSettings(home, expected, timeoutMs = 15000, rel = 'settings.json') {
  const deadline = Date.now() + timeoutMs;
  let lastDoc;
  while (Date.now() < deadline) {
    const doc = readSettingsDoc(home, rel);
    if (doc) {
      lastDoc = doc;
      if (Object.entries(expected).every(([k, v]) => JSON.stringify(getPath(doc, k)) === JSON.stringify(v))) return doc;
    }
    await sleep(120);
  }
  throw new Error(`settings.json 未落盘期望值 ${JSON.stringify(expected)}，当前=${JSON.stringify(lastDoc)}`);
}

// 关闭首次引导：内测声明 Continue + API Key 引导 Configure later 可能异步接续出现，循环检测
async function dismissOnboarding(page, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  const settingsBtn = page.getByRole('button', { name: /^(Settings|设置)$/ }).first();
  while (Date.now() < deadline) {
    for (const re of [/^(Continue|继续)$/, /^(Configure later|稍后配置)$/]) {
      const btn = page.getByRole('button', { name: re });
      const n = await btn.count().catch(() => 0);
      if (n > 0 && await btn.first().isVisible().catch(() => false)) {
        await btn.first().click();
        await waitUntil(async () => {
          const c = await btn.count().catch(() => 0);
          return c === 0 || !(await btn.first().isVisible().catch(() => false));
        }, 10000, `引导按钮关闭 ${re}`);
        break;
      }
    }
    const inert = await page.locator('#root').evaluate((el) => el.hasAttribute('inert')).catch(() => true);
    const settingsVisible = await settingsBtn.isVisible().catch(() => false);
    const newSessionVisible = await page.getByText(/^(New Session|新会话)$/).first().isVisible().catch(() => false);
    const dialogs = await page.locator('[role="dialog"], [role="alertdialog"]').count().catch(() => 0);
    if (!inert && settingsVisible && newSessionVisible && dialogs === 0) return;
    await sleep(150);
  }
  throw new Error('首次引导未能关闭（#root 仍 inert / Settings 不可见 / 仍有弹窗）');
}

// 启动真实 dsh web 实例（全新临时 DSH_HOME/HOME）并等待就绪
async function startDsh(opts = {}) {
  const label = opts.label || 'dsh';
  const home = opts.home || fs.mkdtempSync(path.join(os.tmpdir(), `dsh-pw-${label}-home-`));
  const homeBase = opts.homeBase || fs.mkdtempSync(path.join(os.tmpdir(), `dsh-pw-${label}-base-`));
  if (opts.settings) fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(opts.settings, null, 2));
  const port = opts.port || await findFreePort();
  const skipOnboarding = opts.skipOnboarding !== false;
  const baseArgs = ['web', '--port', String(port), '--js-dir', JS_REPO, '--no-open', ...(skipOnboarding ? ['--skip-onboarding'] : [])];
  const args = Array.isArray(opts.args) ? (opts.args[0] === 'web' ? opts.args : [...baseArgs, ...opts.args]) : baseArgs;
  const env = {
    ...process.env,
    DSH_HOME: home,
    HOME: homeBase,
    FAKE_KEY: 'fake',
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
    ...(opts.env || {}),
  };
  const child = spawn(opts.dshBin || DSH_BIN, args, { env, stdio: ['ignore', 'pipe', 'pipe'] });
  const logs = { out: '' };
  child.stdout.on('data', (c) => { logs.out += c.toString(); });
  child.stderr.on('data', (c) => { logs.out += c.toString(); });
  await waitReady(port, child, opts.timeoutMs || 60000, logs);
  const info = {
    label, port, home, homeBase, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid, child, logs, env, args,
    workspaceDir: opts.workspaceName ? path.join(homeBase, opts.workspaceName) : undefined,
    stop: async () => {
      if (!child || child.exitCode !== null) return;
      await new Promise((resolve) => {
        let done = false;
        const finish = () => { if (!done) { done = true; resolve(); } };
        child.once('exit', finish);
        try { child.kill('SIGTERM'); } catch (_) { finish(); }
        const t = setTimeout(() => { try { child.kill('SIGKILL'); } catch (_) { /* ignore */ } finish(); }, 5000);
        if (typeof t.unref === 'function') t.unref();
      });
    },
  };
  return info;
}

// 取真实工作区（通过公开 RPC workspace.create），返回 { workspace, dir }；dir 为刚创建的临时目录
async function createWorkspaceAndDir(page, homeBase, name) {
  const dir = path.join(homeBase, name || `ws-${Date.now()}`);
  fs.mkdirSync(dir, { recursive: true });
  const res = await page.evaluate(async (workspace_dir) => {
    for (const method of ['workspace.create', 'workspace.add']) {
      try {
        const r = await fetch(`/api/${method}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: workspace_dir, directory: workspace_dir }),
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok) return { method, status: r.status, body: j };
      } catch (e) { /* next */ }
    }
    return null;
  }, dir).catch(() => null);
  return { dir, res };
}

// ------------------------- fake servers -------------------------

// 流式 SSE（chat-scroll-streaming）：节流输出大段中文
function startFakeStreamServer({ chunks = 800, chunkMs = 22 } = {}) {
  const sockets = new Set();
  const server = http.createServer((req, res) => {
    const bufs = [];
    req.on('data', (c) => bufs.push(c));
    req.on('end', () => {
      sockets.add(res);
      res.on('close', () => sockets.delete(res));
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' });
      const write = (delta, finishReason) => {
        res.write(`data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 1, model: 'glm-4-flash', choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }] })}\n\n`);
      };
      const endStream = () => { res.write('data: [DONE]\n\n'); res.end(); sockets.delete(res); };
      let i = 0;
      write({ role: 'assistant', content: '' });
      const tick = () => {
        if (res.closed) return;
        i += 1;
        write({ content: `第${i}段：这是一段用于流式滚动回归测试的中文内容，长度保持稳定。\n` });
        if (i >= chunks) { write({}, 'stop'); endStream(); return; }
        setTimeout(tick, chunkMs);
      };
      setTimeout(tick, chunkMs);
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port, close: () => { for (const s of sockets) { try { s.destroy(); } catch (_) {} } try { server.close(); } catch (_) {} } }));
  });
}

// echo 流式 SSE：按请求体 model 回显模型名
function startFakeStreamServerEcho({ chunks = 40, chunkMs = 20 } = {}) {
  const sockets = new Set();
  const server = http.createServer((req, res) => {
    const bufs = [];
    req.on('data', (c) => bufs.push(c));
    req.on('end', () => {
      let requestedModel = 'glm-4-flash';
      try {
        const body = JSON.parse(Buffer.concat(bufs).toString('utf-8'));
        if (body && typeof body.model === 'string' && body.model) requestedModel = body.model;
      } catch (_) { /* ignore */ }
      sockets.add(res);
      res.on('close', () => sockets.delete(res));
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' });
      const write = (delta, finishReason) => {
        res.write(`data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 1, model: requestedModel, choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }] })}\n\n`);
      };
      const endStream = () => { res.write('data: [DONE]\n\n'); res.end(); sockets.delete(res); };
      let i = 0;
      write({ role: 'assistant', content: '' });
      const tick = () => {
        if (res.closed) return;
        i += 1;
        write({ content: `第${i}段：模型 ${requestedModel} 回复的流式测试内容，用于模型选择与会话发送回归。\n` });
        if (i >= chunks) { write({}, 'stop'); endStream(); return; }
        setTimeout(tick, chunkMs);
      };
      setTimeout(tick, chunkMs);
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port, close: () => { for (const s of sockets) { try { s.destroy(); } catch (_) {} } try { server.close(); } catch (_) {} } }));
  });
}

// 会话命令/提问工具调用 SSE
function startFakeSessionCommandQuestionServer() {
  const sockets = new Set();
  const requests = [];
  const server = http.createServer((req, res) => {
    const bufs = [];
    req.on('data', (c) => bufs.push(c));
    req.on('end', () => {
      let body = {};
      try { body = JSON.parse(Buffer.concat(bufs).toString('utf-8')); } catch (_) { /* ignore */ }
      const model = (body && typeof body.model === 'string' && body.model) || 'glm-4-flash';
      const messages = Array.isArray(body.messages) ? body.messages : [];
      const tools = Array.isArray(body.tools) ? body.tools : [];
      const last = messages[messages.length - 1] || {};
      const lastText = typeof last.content === 'string' ? last.content : JSON.stringify(last.content || '');
      requests.push({ tools: tools.map((t) => t && t.function && t.function.name), lastRole: last.role, lastText: lastText.slice(0, 400) });
      sockets.add(res);
      res.on('close', () => sockets.delete(res));
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' });
      const write = (delta, finishReason) => {
        res.write(`data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 1, model, choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }] })}\n\n`);
      };
      const endStream = () => { res.write('data: [DONE]\n\n'); res.end(); sockets.delete(res); };
      const finishText = (text) => {
        write({ role: 'assistant', content: '' });
        for (let i = 0; i < text.length; i += 16) write({ content: text.slice(i, i + 16) });
        write({}, 'stop');
        endStream();
      };
      let toolCallSeq = 0;
      const finishToolCall = (name, args) => {
        toolCallSeq += 1;
        const callId = `call_${Date.now()}_${toolCallSeq}`;
        write({ role: 'assistant', content: '' });
        write({ tool_calls: [{ index: 0, id: callId, type: 'function', function: { name, arguments: '' } }] });
        write({ tool_calls: [{ index: 0, function: { arguments: JSON.stringify(args) } }] });
        write({}, 'tool_calls');
        endStream();
      };
      if (/Generate the session title/i.test(lastText)) return finishText('命令与提问测试会话');
      if (last.role === 'tool') {
        if (/dsh-e2e-ok/.test(lastText)) return finishText('命令执行完成，输出：dsh-e2e-ok');
        return finishText('已跳过提问，测试流程完成。');
      }
      let human = '';
      for (let i = messages.length - 1; i >= 0; i--) {
        const m = messages[i];
        if (!m || m.role !== 'user') continue;
        const text = typeof m.content === 'string' ? m.content : JSON.stringify(m.content || '');
        if (/^<system-reminder>/i.test(text.replace(/^\s+/, ''))) continue;
        human = text;
        break;
      }
      if (/提问/.test(human)) {
        return finishToolCall('ask_user_question', {
          questions: [{ id: 'color', header: '测试提问', question: '请选择测试颜色', options: [{ label: '红色' }, { label: '蓝色' }] }],
        });
      }
      if (/执行命令/.test(human)) {
        return finishToolCall('execute_native', { program: 'echo', argv: ['dsh-e2e-ok'], description: '执行测试命令' });
      }
      return finishText(`收到测试消息：${human.slice(0, 40)}`);
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port, requests, close: () => { for (const s of sockets) { try { s.destroy(); } catch (_) {} } try { server.close(); } catch (_) {} } }));
  });
}

// 慢流式 SSE（停止/归档对齐），标题固定
function startFakeStopArchiveServer({ titlePrefix = '停止归档' } = {}) {
  const sockets = new Set();
  const chunks = 500;
  const chunkMs = 25;
  const server = http.createServer((req, res) => {
    const bufs = [];
    req.on('data', (c) => bufs.push(c));
    req.on('end', () => {
      let body = {};
      try { body = JSON.parse(Buffer.concat(bufs).toString('utf-8')); } catch (_) { /* ignore */ }
      const model = (body && typeof body.model === 'string' && body.model) || 'glm-4.5';
      const messages = Array.isArray(body.messages) ? body.messages : [];
      const last = messages[messages.length - 1] || {};
      const lastText = typeof last.content === 'string' ? last.content : JSON.stringify(last.content || '');
      sockets.add(res);
      res.on('close', () => sockets.delete(res));
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' });
      const write = (delta, finishReason) => {
        res.write(`data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 1, model, choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }] })}\n\n`);
      };
      const endStream = () => { res.write('data: [DONE]\n\n'); res.end(); sockets.delete(res); };
      const finishText = (text) => {
        write({ role: 'assistant', content: '' });
        for (let i = 0; i < text.length; i += 16) write({ content: text.slice(i, i + 16) });
        write({}, 'stop');
        endStream();
      };
      if (/Generate the session title/i.test(lastText)) {
        return finishText(lastText.includes('停止并归档') ? '官方RC停止并归档演示' : `${titlePrefix}测试会话`);
      }
      let i = 0;
      write({ role: 'assistant', content: '' });
      const tick = () => {
        if (res.closed) return;
        i += 1;
        write({ content: `第${i}段：用于停止与归档对齐回归的慢流式中文内容，长度保持稳定。\n` });
        if (i >= chunks) { write({}, 'stop'); endStream(); return; }
        setTimeout(tick, chunkMs);
      };
      setTimeout(tick, chunkMs);
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port, close: () => { for (const s of sockets) { try { s.destroy(); } catch (_) {} } try { server.close(); } catch (_) {} } }));
  });
}

// alpha2 捕获型 fake LLM
function startAlpha2FakeLlm(captureFile) {
  const sockets = new Set();
  const server = http.createServer((req, res) => {
    const bufs = [];
    req.on('data', (c) => bufs.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(bufs).toString('utf-8');
      let body = {};
      try { body = JSON.parse(raw); } catch (_) { body = { raw }; }
      try { fs.appendFileSync(captureFile, JSON.stringify({ at: Date.now(), path: req.url || '', body }) + '\n'); } catch (_) { /* ignore */ }
      sockets.add(res);
      res.on('close', () => sockets.delete(res));
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' });
      const model = (body && typeof body.model === 'string' && body.model) || 'vision-flash';
      const write = (delta, finishReason) => {
        res.write(`data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 1, model, choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }] })}\n\n`);
      };
      write({ role: 'assistant', content: '' });
      write({ content: '图片已收到，测试回复完成。\n' });
      write({}, 'stop');
      res.write('data: [DONE]\n\n');
      res.end();
      sockets.delete(res);
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port, close: () => { for (const s of sockets) { try { s.destroy(); } catch (_) {} } try { server.close(); } catch (_) {} } }));
  });
}

// alpha2 本地 HTTP JSON-RPC MCP fixture
function startAlpha2McpFixture() {
  const server = http.createServer((req, res) => {
    const bufs = [];
    req.on('data', (c) => bufs.push(c));
    req.on('end', () => {
      let body = {};
      try { body = JSON.parse(Buffer.concat(bufs).toString('utf-8')); } catch (_) { body = {}; }
      const p = (req.url || '').split('?')[0];
      if (p === '/broken') {
        res.writeHead(503, { 'content-type': 'application/json' });
        res.end('{"error":"503 Service Unavailable"}');
        return;
      }
      const method = body.method;
      let result = {};
      if (method === 'initialize') {
        result = { protocolVersion: (body.params && body.params.protocolVersion) || '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'alpha2-fixture', version: '1' } };
      } else if (method === 'tools/list') {
        result = { tools: [{ name: 'old', description: 'Fixture', inputSchema: { type: 'object', properties: {} } }] };
      } else if (method === 'tools/call') {
        result = { content: [{ type: 'text', text: String((body.params && body.params.name) || 'old') }] };
      }
      const out = JSON.stringify({ jsonrpc: '2.0', id: body.id == null ? null : body.id, result });
      res.writeHead(200, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(out) });
      res.end(out);
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port, close: () => { try { server.close(); } catch (_) {} } }));
  });
}

function generateAlpha2Fixtures(fixtureDir) {
  const script = [
    'import os, sys, random',
    'from PIL import Image',
    'out = sys.argv[1]',
    'Image.new("RGB", (256, 256), (64, 128, 200)).save(os.path.join(out, "img-256.png"))',
    'Image.new("RGB", (5000, 5000), (200, 80, 80)).save(os.path.join(out, "img-5000.png"))',
    'Image.new("RGB", (8192, 100), (80, 180, 90)).save(os.path.join(out, "img-8192.png"))',
    'random.seed(7)',
    'Image.frombytes("RGB", (512, 512), random.randbytes(512 * 512 * 3)).save(os.path.join(out, "img-noise.png"))',
  ].join('\n');
  execFileSync('python3', ['-c', script, fixtureDir], { stdio: ['ignore', 'pipe', 'pipe'] });
}

function startMarketIndexServer() {
  const indexPath = path.join(JS_REPO, 'tests/e2e/fixtures/plugin-market/index.json');
  const body = fs.readFileSync(indexPath);
  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && (req.url === '/index.json' || req.url === '/')) {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-cache' });
      res.end(body);
    } else {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('not found');
    }
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port, close: () => { try { server.close(); } catch (_) {} } }));
  });
}

function pickNonLoopbackIpv4() {
  const ifaces = os.networkInterfaces();
  for (const [, list] of Object.entries(ifaces)) {
    for (const iface of list || []) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return null;
}

function resolveDistWebInfo() {
  const distWebDir = path.join(JS_REPO, 'dist', 'web');
  const indexPath = path.join(distWebDir, 'index.html');
  const manifestPath = path.join(distWebDir, 'plugins', 'manifest.json');
  for (const file of [indexPath, manifestPath]) {
    if (!fs.existsSync(file)) throw new Error(`JS 仓库缺少 dist/web 新布局成品: ${file}`);
  }
  const indexHtml = fs.readFileSync(indexPath, 'utf-8');
  const scriptMatch = indexHtml.match(/\/assets\/index-[A-Za-z0-9_-]+\.js/);
  if (!scriptMatch) throw new Error(`dist/web/index.html 未找到 /assets/index-*.js 入口脚本: ${indexPath}`);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const entries = Array.isArray(manifest.entries) ? manifest.entries.length : 0;
  if (entries === 0) throw new Error(`dist/web/plugins/manifest.json 的 entries 为空: ${manifestPath}`);
  return { dir: distWebDir, indexScript: scriptMatch[0], manifestEntries: entries };
}

function resolveBundleInfo() {
  const bundleDir = path.join(JS_REPO, 'dist', 'bundle');
  if (!fs.existsSync(bundleDir)) throw new Error(`缺少 dist/bundle 目录: ${bundleDir}`);
  const names = fs.readdirSync(bundleDir).filter((name) => /^dsh-js-bundle-.*\.tar\.gz$/.test(name)).sort();
  if (names.length === 0) throw new Error(`dist/bundle 下没有 dsh-js-bundle-*.tar.gz: ${bundleDir}`);
  const name = names[names.length - 1];
  const bundlePath = path.join(bundleDir, name);
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(bundlePath)).digest('hex');
  const sumsPath = path.join(bundleDir, 'SHA256SUMS.txt');
  if (fs.existsSync(sumsPath)) {
    const line = fs.readFileSync(sumsPath, 'utf-8').split('\n').find((row) => row.trim().endsWith(name));
    if (!line) throw new Error(`SHA256SUMS.txt 未列出 ${name}`);
    const recorded = line.trim().split(/\s+/)[0].toLowerCase();
    if (recorded !== sha256) throw new Error(`bundle sha256 与 SHA256SUMS.txt 不一致: 实际 ${sha256}，记录 ${recorded}`);
  }
  return { name, path: bundlePath, sha256 };
}

function startBundleStaticServer(bundle) {
  return new Promise((resolve, reject) => {
    const size = fs.statSync(bundle.path).size;
    let downloads = 0;
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '').split('?')[0];
      if (urlPath === `/${bundle.name}`) {
        downloads += 1;
        res.writeHead(200, { 'Content-Type': 'application/gzip', 'Content-Length': size });
        fs.createReadStream(bundle.path).pipe(res);
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('not found');
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port, downloads: () => downloads, close: () => { try { server.close(); } catch (_) {} } }));
  });
}

function readAppBootVersion() {
  const cargoToml = path.join(RUST_REPO, 'crates/boot/app-boot/Cargo.toml');
  const text = fs.readFileSync(cargoToml, 'utf-8');
  const match = text.match(/^version\s*=\s*"([^"]+)"/m);
  return match ? match[1] : '0.0.0';
}

function runCli(args, env) {
  const r = spawnSync(DSH_BIN, args, { env: { ...process.env, ...env }, encoding: 'utf8', timeout: 240000, maxBuffer: 16 * 1024 * 1024 });
  return { status: r.status, signal: r.signal || null, stdout: r.stdout || '', stderr: r.stderr || '', error: r.error ? String(r.error.message || r.error) : null };
}

// ------------------------- trace 运行器 -------------------------
// 用法（每个 *.trace.cjs）：
//   const s = await H.openFeature(__filename);
//   await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
//   try { ... await s.step(...); await s.finalize(null); } catch (e) { await s.finalize(e); }
// trace.zip 输出到 s.traceFile（run/tests/e2e/playwright/dsh-rs/web/<feature>/trace.zip）

async function openFeature(scriptFile) {
  const FEATURE = path.basename(scriptFile).replace(/\.trace\.cjs$/, '');
  const RUN_DIR = path.join(JS_REPO, '.claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web', FEATURE);
  const TRACE_FILE = path.join(RUN_DIR, 'trace.zip');
  const LOG_FILE = path.join(RUN_DIR, 'run-log.json');
  fs.mkdirSync(RUN_DIR, { recursive: true });

  const steps = [];
  const cleanups = [];
  const consoleLogs = [];
  const pageErrors = [];
  const failedRequests = [];
  const startedAt = new Date().toISOString();
  let browser;
  let context;
  let traceStarted = false;
  let traceStopped = false;

  assert.ok(fs.existsSync(CHROMIUM), `Chromium 不存在: ${CHROMIUM}`);
  assert.ok(fs.existsSync(DSH_BIN), `dsh 二进制不存在: ${DSH_BIN}`);
  browser = await chromium.launch({ headless: true, executablePath: CHROMIUM, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: process.env.DSH_PW_LOCALE || 'zh-CN' });

  const newPage = async () => {
    const page = await context.newPage();
    page.on('console', (msg) => { if (['error', 'warning'].includes(msg.type())) consoleLogs.push({ type: msg.type(), text: msg.text(), page: page.url() }); });
    page.on('pageerror', (err) => pageErrors.push({ message: err.message, page: page.url() }));
    page.on('requestfailed', (req) => failedRequests.push({ url: req.url(), error: req.failure()?.errorText }));
    return page;
  };

  const shared = {
    feature: FEATURE, runDir: RUN_DIR, traceFile: TRACE_FILE, logFile: LOG_FILE,
    jsRepo: JS_REPO, rustRepo: RUST_REPO, dshBin: DSH_BIN, chromium: CHROMIUM,
    context, browser, consoleLogs, pageErrors, failedRequests,
    tracing: {
      start: async (opts) => { traceStarted = true; return context.tracing.start(opts); },
      stop: async (opts) => { traceStopped = true; return context.tracing.stop(opts); },
    },
    track: (fn) => cleanups.push(fn),
    trackDir: (dir) => cleanups.push(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {} }),
    newPage,
    page: await newPage(),
    // 启动真实 dsh 并自动登记清理（停止进程 + 删除临时 DSH_HOME/HOME）
    dsh: async (opts = {}) => {
      const info = await startDsh(opts);
      cleanups.push(() => info.stop());
      cleanups.push(() => { try { fs.rmSync(info.home, { recursive: true, force: true }); } catch (_) {} });
      cleanups.push(() => { try { fs.rmSync(info.homeBase, { recursive: true, force: true }); } catch (_) {} });
      return info;
    },
    step: async (name, fn, timeoutMs = 180000) => {
      const t0 = Date.now();
      try {
        await Promise.race([
          fn(),
          new Promise((_, rej) => { const t = setTimeout(() => rej(new Error(`步骤超时 ${timeoutMs}ms: ${name}`)), timeoutMs); if (t.unref) t.unref(); }),
        ]);
        steps.push({ name, status: 'PASS', ms: Date.now() - t0 });
        console.log(`[PASS] ${name} (${Date.now() - t0}ms)`);
      } catch (e) {
        steps.push({ name, status: 'FAIL', ms: Date.now() - t0, error: e && e.stack ? e.stack : String(e) });
        console.log(`[FAIL] ${name}: ${e && e.message ? e.message : e}`);
        throw e;
      }
    },
  };

  shared.finalize = async (fatalError) => {
    const errText = fatalError ? (fatalError.stack || String(fatalError)) : null;
    if (fatalError) console.error('[FAIL] scenario:', errText);
    for (const fn of cleanups.reverse()) {
      try { await fn(); } catch (e) { console.error('cleanup failed:', e && e.message); }
    }
    if (traceStarted && !traceStopped) {
      try { await context.tracing.stop({ path: TRACE_FILE }); traceStopped = true; } catch (e) { console.error('trace stop failed:', e.message); }
    } else if (!traceStarted) {
      try { await context.tracing.stop({ path: TRACE_FILE }); traceStopped = true; } catch (_) {}
    }
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
    const summary = {
      feature: FEATURE, startedAt, generatedAt: new Date().toISOString(),
      dshBin: DSH_BIN, jsRepo: JS_REPO,
      traceFile: TRACE_FILE,
      traceSizeBytes: fs.existsSync(TRACE_FILE) ? fs.statSync(TRACE_FILE).size : 0,
      steps, fatalError: errText, consoleLogs, pageErrors, failedRequests,
    };
    fs.writeFileSync(LOG_FILE, JSON.stringify(summary, null, 2));
    const failed = steps.filter((x) => x.status !== 'PASS').length;
    const exitCode = errText || failed || !summary.traceSizeBytes ? 1 : 0;
    console.log(`summary: ${steps.length - failed}/${steps.length} PASS, exit=${exitCode}, trace=${summary.traceSizeBytes} bytes`);
    process.exit(exitCode);
  };
  return shared;
}

module.exports = {
  JS_REPO, RUST_REPO, DSH_BIN, CHROMIUM, chromium,
  findFreePort, sleep, waitUntil, waitReady, readSettingsDoc, getPath, readHomeFile, waitForSettings,
  dismissOnboarding, startDsh, createWorkspaceAndDir,
  startFakeStreamServer, startFakeStreamServerEcho, startFakeSessionCommandQuestionServer, startFakeStopArchiveServer,
  startAlpha2FakeLlm, startAlpha2McpFixture, generateAlpha2Fixtures, startMarketIndexServer,
  pickNonLoopbackIpv4, resolveDistWebInfo, resolveBundleInfo, startBundleStaticServer, readAppBootVersion, runCli,
  openFeature,
};