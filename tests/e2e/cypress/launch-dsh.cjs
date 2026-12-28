// 外部启动器：在 Cypress 进程（Electron config-manager）之外启动真实 `dsh web`，
// 等待就绪后把实例状态写入状态文件，再拉起 `npx cypress run`；Cypress 退出后兜底清理 dsh 与临时 DSH_HOME。
//
// 背景：在本环境的 Cypress 16.7.0 / Electron 150 headless 构建中，由 config-manager 进程内
// spawn 出来的 dsh 无法被渲染器访问（AUT 导航挂起、before hook 被反复重入）；而由外部独立进程
// 启动的 dsh 可正常渲染。因此本启动器作为 Cypress 的父进程，先独立拉起 dsh，再把端口/家目录通过
// 状态文件交给测试用例（cy.task('readState')）读取。
//
// 用法（JS 仓库根目录）：
//   node tests/e2e/cypress/launch-dsh.cjs --browser electron --config retries=0 \
//     --spec "tests/e2e/cypress/e2e/dsh-rs/web/settings-panel.cy.js"
//
// 双模式：
//   1. 默认单实例模式（settings-panel 等既有 spec）：状态文件为 { port, home, baseUrl, pid }。
//   2. dist-web-layout 多实例模式（--spec 含 dist-web-layout.cy.js）：
//      独立拉起 3 个实例——s1/s2 以 --js-dir 指向 JS 仓库（前端成品位于 dist/web），
//      s3 以 --js-url + --js-sha256 从本地回环静态 HTTP 服务加载 dist/bundle/*.tar.gz；
//      每个实例各自独立临时 DSH_HOME 与动态空闲端口。状态文件为
//      { mode: 'dist-web-layout', jsRepo, distWeb, bundle, instances: { s1, s2, s3 } }。
//
// 退出：透传 cypress 退出码；无论 Cypress 成功/失败，都按 pid 结束本启动器拉起的 dsh、
// 关闭本地静态服务并清理全部临时目录。
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { spawn, spawnSync, execFileSync } = require('node:child_process');

const JS_REPO = process.env.DSH_JS_REPO || path.resolve(__dirname, '../../..');
const RUST_REPO = process.env.DSH_RS_REPO || '/home/user/Doubao/chats/38461371115827970';

function resolveDshBin() {
  const candidates = [
    process.env.DSH_BIN,
    path.join(RUST_REPO, 'target/debug/dsh'),
    path.join(RUST_REPO, 'target/release/dsh'),
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error(`未找到 dsh 二进制，已尝试: ${candidates.join(', ')}`);
}

function findFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitReady(port, home, child, timeoutMs) {
  const url = `http://127.0.0.1:${port}/`;
  const deadline = Date.now() + timeoutMs;
  let output = '';
  child.stdout.on('data', (c) => { output += c.toString(); });
  child.stderr.on('data', (c) => { output += c.toString(); });
  let last = 'no response';
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`dsh 提前退出（exit=${child.exitCode}）\n${output.slice(-4000)}`);
    }
    try {
      const response = await fetch(url);
      if (response.ok) {
        const html = await response.text();
        if (html.includes('window.__DSH_BOOT__')) return html;
        last = `HTTP 200 但尚未注入 __DSH_BOOT__ (len=${html.length})`;
      } else {
        last = `HTTP ${response.status}`;
      }
    } catch (error) {
      last = error && error.message ? error.message : String(error);
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`等待 dsh web 就绪超时 ${url}: ${last}\n--- dsh 输出 ---\n${output.slice(-4000)}`);
}

function readSpecArg(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--spec' && i + 1 < argv.length) return argv[i + 1];
    if (argv[i].startsWith('--spec=')) return argv[i].slice('--spec='.length);
  }
  return '';
}

// 选取第一个非 internal 的 IPv4 地址（构造 available 态 --public-url 用）；找不到返回 null。
function pickNonLoopbackIpv4() {
  const ifaces = os.networkInterfaces();
  for (const [, list] of Object.entries(ifaces)) {
    for (const iface of list || []) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return null;
}

// 读取 JS 仓库 dist/web 新布局的关键信息（入口脚本、manifest 条目数），供用例断言服务端返回的
// HTML/manifest 与 dist/web 成品一致。
function resolveDistWebInfo() {
  const distWebDir = path.join(JS_REPO, 'dist', 'web');
  const indexPath = path.join(distWebDir, 'index.html');
  const manifestPath = path.join(distWebDir, 'plugins', 'manifest.json');
  for (const file of [indexPath, manifestPath]) {
    if (!fs.existsSync(file)) {
      throw new Error(`JS 仓库缺少 dist/web 新布局成品: ${file}（请先在 JS 仓库执行 npm run build）`);
    }
  }
  const indexHtml = fs.readFileSync(indexPath, 'utf-8');
  const scriptMatch = indexHtml.match(/\/assets\/index-[A-Za-z0-9_-]+\.js/);
  if (!scriptMatch) throw new Error(`dist/web/index.html 未找到 /assets/index-*.js 入口脚本: ${indexPath}`);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const entries = Array.isArray(manifest.entries) ? manifest.entries.length : 0;
  if (entries === 0) throw new Error(`dist/web/plugins/manifest.json 的 entries 为空: ${manifestPath}`);
  return { dir: distWebDir, indexScript: scriptMatch[0], manifestEntries: entries };
}

// 定位 dist/bundle 下的发布压缩包并计算 sha256（与 SHA256SUMS.txt 交叉校验）。
function resolveBundleInfo() {
  const bundleDir = path.join(JS_REPO, 'dist', 'bundle');
  if (!fs.existsSync(bundleDir)) throw new Error(`缺少 dist/bundle 目录: ${bundleDir}`);
  const names = fs
    .readdirSync(bundleDir)
    .filter((name) => /^dsh-js-bundle-.*\.tar\.gz$/.test(name))
    .sort();
  if (names.length === 0) throw new Error(`dist/bundle 下没有 dsh-js-bundle-*.tar.gz: ${bundleDir}`);
  const name = names[names.length - 1];
  const bundlePath = path.join(bundleDir, name);
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(bundlePath)).digest('hex');
  const sumsPath = path.join(bundleDir, 'SHA256SUMS.txt');
  if (fs.existsSync(sumsPath)) {
    const line = fs
      .readFileSync(sumsPath, 'utf-8')
      .split('\n')
      .find((row) => row.trim().endsWith(name));
    if (!line) throw new Error(`SHA256SUMS.txt 未列出 ${name}`);
    const recorded = line.trim().split(/\s+/)[0].toLowerCase();
    if (recorded !== sha256) {
      throw new Error(`bundle sha256 与 SHA256SUMS.txt 不一致: 实际 ${sha256}，记录 ${recorded}`);
    }
  }
  return { name, path: bundlePath, sha256 };
}

// 本地回环静态服务：只提供 dist/bundle 下的 bundle 文件（--js-url 测试用）。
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
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port, downloads: () => downloads });
    });
  });
}

// 本地回环 fake OpenAI-compatible 流式 SSE 服务：节流持续输出中文内容，供滚动流式 E2E 使用。
// 仅绑定 127.0.0.1，不访问外网；结束时由启动器兜底关闭连接与服务。
function startFakeStreamServer() {
  const chunks = 800
  const chunkMs = 22
  const sockets = new Set()
  const server = http.createServer((req, res) => {
    const bufs = []
    req.on('data', (c) => bufs.push(c))
    req.on('end', () => {
      sockets.add(res)
      res.on('close', () => sockets.delete(res))
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' })
      const open = JSON.stringify({
        id: 'x', object: 'chat.completion.chunk', created: 1, model: 'glm-4-flash',
        choices: [{ index: 0, delta: { role: 'assistant', content: '' }, finish_reason: null }],
      })
      res.write(`data: ${open}\n\n`)
      let i = 0
      const tick = () => {
        if (res.closed) return
        i += 1
        const content = `第${i}段：这是一段用于流式滚动回归测试的中文内容，长度保持稳定。\n`
        const chunk = JSON.stringify({
          id: 'x', object: 'chat.completion.chunk', created: 1, model: 'glm-4-flash',
          choices: [{ index: 0, delta: { content }, finish_reason: null }],
        })
        res.write(`data: ${chunk}\n\n`)
        if (i >= chunks) {
          const stop = JSON.stringify({
            id: 'x', object: 'chat.completion.chunk', created: 1, model: 'glm-4-flash',
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
          })
          res.write(`data: ${stop}\n\n`)
          res.write('data: [DONE]\n\n')
          res.end()
          sockets.delete(res)
          return
        }
        setTimeout(tick, chunkMs)
      }
      setTimeout(tick, chunkMs)
    })
  })
  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port }))
  })
}

// 本地回环 fake OpenAI-compatible 流式 SSE 服务（model-selection-session 用）：
// 按请求体 model 字段回显模型名，节流输出中文内容；仅绑定 127.0.0.1，不访问外网；
// 结束时由启动器兜底关闭连接与服务。
function startFakeStreamServerEcho({ chunks = 40, chunkMs = 20 } = {}) {
  const sockets = new Set()
  const server = http.createServer((req, res) => {
    const bufs = []
    req.on('data', (c) => bufs.push(c))
    req.on('end', () => {
      let requestedModel = 'glm-4-flash'
      try {
        const body = JSON.parse(Buffer.concat(bufs).toString('utf-8'))
        if (body && typeof body.model === 'string' && body.model) requestedModel = body.model
      } catch (_) { /* 容错：保留默认模型 */ }
      sockets.add(res)
      res.on('close', () => sockets.delete(res))
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' })
      const open = JSON.stringify({
        id: 'x', object: 'chat.completion.chunk', created: 1, model: requestedModel,
        choices: [{ index: 0, delta: { role: 'assistant', content: '' }, finish_reason: null }],
      })
      res.write(`data: ${open}\n\n`)
      let i = 0
      const tick = () => {
        if (res.closed) return
        i += 1
        const content = `第${i}段：模型 ${requestedModel} 回复的流式测试内容，用于模型选择与会话发送回归。\n`
        const chunk = JSON.stringify({
          id: 'x', object: 'chat.completion.chunk', created: 1, model: requestedModel,
          choices: [{ index: 0, delta: { content }, finish_reason: null }],
        })
        res.write(`data: ${chunk}\n\n`)
        if (i >= chunks) {
          const stop = JSON.stringify({
            id: 'x', object: 'chat.completion.chunk', created: 1, model: requestedModel,
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
          })
          res.write(`data: ${stop}\n\n`)
          res.write('data: [DONE]\n\n')
          res.end()
          sockets.delete(res)
          return
        }
        setTimeout(tick, chunkMs)
      }
      setTimeout(tick, chunkMs)
    })
  })
  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port }))
  })
}

// plugin-market-hmr 用：本地回环静态服务，只吐出离线市场索引 fixture（GET /index.json），不访问外网。
function startMarketIndexServer() {
  const indexPath = path.join(JS_REPO, 'tests/e2e/fixtures/plugin-market/index.json')
  const body = fs.readFileSync(indexPath)
  const server = http.createServer((req, res) => {
    if (req.method === 'GET' && (req.url === '/index.json' || req.url === '/')) {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-cache' })
      res.end(body)
    } else {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('not found')
    }
  })
  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }))
  })
}

// 读取 app-boot crate 的 CARGO_PKG_VERSION（兼容性豁免判定所用运行版本），供 CLI 子命令 --dsh-version 使用。
function readAppBootVersion() {
  const cargoToml = path.join(RUST_REPO, 'crates/boot/app-boot/Cargo.toml')
  const text = fs.readFileSync(cargoToml, 'utf-8')
  const match = text.match(/^version\s*=\s*"([^"]+)"/m)
  return match ? match[1] : '0.0.0'
}

// chat-scroll-streaming 单实例模式：fake SSE + 临时 DSH_HOME/工作区目录 + settings.json 注入。
async function runScrollStreamingProfile(dshBin, cypressArgs) {
  const fake = await startFakeStreamServer()
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-scroll-home-'))
  // 目录选择器默认列出 dsh 进程 HOME；把 HOME 指向临时 homeBase，工作区子目录建在其中，
  // 浏览根目录即可看到该工作区行；全部位于系统临时目录，结束时随启动器兜底清理。
  const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-scroll-homebase-'))
  const workspaceName = `ws-${Date.now()}`
  const workspaceDir = path.join(homeBase, workspaceName)
  fs.mkdirSync(workspaceDir, { recursive: true })
  const registry = { children: [], homes: [home, homeBase] }

  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    for (const child of registry.children) {
      try { child.kill('SIGKILL') } catch (_) { /* 已退出则忽略 */ }
    }
    for (const socket of fake.sockets) { try { socket.destroy() } catch (_) { /* 忽略 */ } }
    try { fake.server.close() } catch (_) { /* 忽略 */ }
    for (const dir of registry.homes) {
      try { fs.rmSync(dir, { recursive: true, force: true }) } catch (_) { /* 忽略 */ }
    }
  }
  process.on('exit', cleanup)

  let code
  try {
    const port = await findFreePort()
    const settings = {
      'llm-deepseek': {
        api: 'openai-completions',
        baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
        apiKeyEnv: 'FAKE_KEY',
        models: [{ id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] }],
      },
      'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
    }
    fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2))

    const env = {
      ...process.env,
      DSH_HOME: home,
      HOME: homeBase,
      FAKE_KEY: 'fake',
      NO_PROXY: '127.0.0.1,localhost',
      no_proxy: '127.0.0.1,localhost',
    }
    const child = spawn(dshBin, ['web', '--port', String(port), '--js-dir', JS_REPO], {
      env, stdio: ['ignore', 'pipe', 'pipe'], detached: false,
    })
    registry.children.push(child)
    await waitReady(port, home, child, 60000)

    const state = {
      mode: 'chat-scroll-streaming',
      port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid,
      fakePort: fake.port, workspaceDir, workspaceName: path.basename(workspaceDir),
    }
    const stateFile = path.join(home, 'state.json')
    fs.writeFileSync(stateFile, JSON.stringify(state))

    code = await spawnCypress(cypressArgs, { DSH_E2E_STATE: stateFile, DSH_E2E_HOME: home })
  } finally {
    cleanup()
  }
  process.exit(code)
}

// model-selection-session 单实例模式：fake SSE（按请求体 model 回显）+ 临时 DSH_HOME/工作区目录 + 两个测试模型 fixture。
async function runModelSelectionSessionProfile(dshBin, cypressArgs) {
  const fake = await startFakeStreamServerEcho({ chunks: 40, chunkMs: 20 })
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-model-select-home-'))
  const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-model-select-homebase-'))
  const workspaceName = `ws-${Date.now()}`
  const workspaceDir = path.join(homeBase, workspaceName)
  fs.mkdirSync(workspaceDir, { recursive: true })
  const registry = { children: [], homes: [home, homeBase] }

  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    for (const child of registry.children) {
      try { child.kill('SIGKILL') } catch (_) { /* 已退出则忽略 */ }
    }
    for (const socket of fake.sockets) { try { socket.destroy() } catch (_) { /* 忽略 */ } }
    try { fake.server.close() } catch (_) { /* 忽略 */ }
    for (const dir of registry.homes) {
      try { fs.rmSync(dir, { recursive: true, force: true }) } catch (_) { /* 忽略 */ }
    }
  }
  process.on('exit', cleanup)

  let code
  try {
    const port = await findFreePort()
    const settings = {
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
    }
    fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2))

    const env = {
      ...process.env,
      DSH_HOME: home,
      HOME: homeBase,
      FAKE_KEY: 'fake',
      NO_PROXY: '127.0.0.1,localhost',
      no_proxy: '127.0.0.1,localhost',
    }
    const child = spawn(dshBin, ['web', '--port', String(port), '--js-dir', JS_REPO], {
      env, stdio: ['ignore', 'pipe', 'pipe'], detached: false,
    })
    registry.children.push(child)
    await waitReady(port, home, child, 60000)

    const state = {
      mode: 'model-selection-session',
      port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid,
      fakePort: fake.port, workspaceDir, workspaceName: path.basename(workspaceDir),
    }
    const stateFile = path.join(home, 'state.json')
    fs.writeFileSync(stateFile, JSON.stringify(state))

    code = await spawnCypress(cypressArgs, { DSH_E2E_STATE: stateFile, DSH_E2E_HOME: home })
  } finally {
    cleanup()
  }
  process.exit(code)
}

// session-command-question 单实例模式：fake OpenAI-compatible 流式 SSE 服务。
// 不访问外网，按会话消息内容确定性返回：
//   - 消息含“执行命令” → 返回 execute_native 工具调用（echo dsh-e2e-ok），工具结果回来后给出最终回复；
//   - 消息含“提问” → 返回 ask_user_question 工具调用（单题“请选择测试颜色”），用户跳过/回答后给出最终回复；
//   - 无 tools 的标题生成请求 → 返回固定会话标题。
function startFakeSessionCommandQuestionServer() {
  const sockets = new Set()
  const requests = []
  const server = http.createServer((req, res) => {
    const bufs = []
    req.on('data', (c) => bufs.push(c))
    req.on('end', () => {
      let body = {}
      try { body = JSON.parse(Buffer.concat(bufs).toString('utf-8')) } catch (_) { /* 容错 */ }
      const model = (body && typeof body.model === 'string' && body.model) || 'glm-4-flash'
      const messages = Array.isArray(body.messages) ? body.messages : []
      const tools = Array.isArray(body.tools) ? body.tools : []
      const last = messages[messages.length - 1] || {}
      const lastText = typeof last.content === 'string' ? last.content : JSON.stringify(last.content || '')
      requests.push({ tools: tools.map((t) => t && t.function && t.function.name), lastRole: last.role, lastText: lastText.slice(0, 400) })
      sockets.add(res)
      res.on('close', () => sockets.delete(res))
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' })
      const write = (delta, finishReason) => {
        res.write(`data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 1, model, choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }] })}\n\n`)
      }
      const endStream = () => {
        res.write('data: [DONE]\n\n')
        res.end()
        sockets.delete(res)
      }
      const finishText = (text) => {
        write({ role: 'assistant', content: '' })
        for (let i = 0; i < text.length; i += 16) write({ content: text.slice(i, i + 16) })
        write({}, 'stop')
        endStream()
      }
      const finishToolCall = (name, args) => {
        write({ role: 'assistant', content: '' })
        write({ tool_calls: [{ index: 0, id: 'call_1', type: 'function', function: { name, arguments: '' } }] })
        write({ tool_calls: [{ index: 0, function: { arguments: JSON.stringify(args) } }] })
        write({}, 'tool_calls')
        endStream()
      }

      // 会话标题生成请求不带 tools
      if (/Generate the session title/i.test(lastText)) return finishText('命令与提问测试会话')
      if (last.role === 'tool') {
        if (/"answers"/.test(lastText)) return finishText('已跳过提问，测试流程完成。')
        return finishText('命令执行完成，输出：dsh-e2e-ok')
      }
      // 找到最近一条真实用户消息（跳过 system-reminder 注入的提醒消息）
      let human = ''
      for (let i = messages.length - 1; i >= 0; i--) {
        const m = messages[i]
        if (!m || m.role !== 'user') continue
        const text = typeof m.content === 'string' ? m.content : JSON.stringify(m.content || '')
        if (/^<system-reminder>/i.test(text.replace(/^\s+/, ''))) continue
        human = text
        break
      }
      if (/提问/.test(human)) {
        return finishToolCall('ask_user_question', {
          questions: [{
            id: 'color',
            header: '测试提问',
            question: '请选择测试颜色',
            options: [{ label: '红色' }, { label: '蓝色' }],
          }],
        })
      }
      if (/执行命令/.test(human)) {
        return finishToolCall('execute_native', { program: 'echo', argv: ['dsh-e2e-ok'], description: '执行测试命令' })
      }
      return finishText(`收到测试消息：${human.slice(0, 40)}`)
    })
  })
  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port, requests }))
  })
}

// session-command-question 单实例模式：fake SSE + 临时 DSH_HOME/工作区目录 + settings.json 注入。
async function runSessionCommandQuestionProfile(dshBin, cypressArgs) {
  const fake = await startFakeSessionCommandQuestionServer()
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-session-cmd-home-'))
  const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-session-cmd-homebase-'))
  const workspaceName = `ws-${Date.now()}`
  const workspaceDir = path.join(homeBase, workspaceName)
  fs.mkdirSync(workspaceDir, { recursive: true })
  const registry = { children: [], homes: [home, homeBase] }

  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    for (const child of registry.children) {
      try { child.kill('SIGKILL') } catch (_) { /* 已退出则忽略 */ }
    }
    for (const socket of fake.sockets) { try { socket.destroy() } catch (_) { /* 忽略 */ } }
    try { fake.server.close() } catch (_) { /* 忽略 */ }
    for (const dir of registry.homes) {
      try { fs.rmSync(dir, { recursive: true, force: true }) } catch (_) { /* 忽略 */ }
    }
  }
  process.on('exit', cleanup)

  let code
  try {
    const port = await findFreePort()
    const settings = {
      'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
      locale: { preference: 'zh' },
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
    }
    fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2))

    const env = {
      ...process.env,
      DSH_HOME: home,
      HOME: homeBase,
      FAKE_KEY: 'fake',
      NO_PROXY: '127.0.0.1,localhost',
      no_proxy: '127.0.0.1,localhost',
    }
    const child = spawn(dshBin, ['web', '--port', String(port), '--js-dir', JS_REPO, '--no-open'], {
      env, stdio: ['ignore', 'pipe', 'pipe'], detached: false,
    })
    registry.children.push(child)
    await waitReady(port, home, child, 60000)

    const state = {
      mode: 'session-command-question',
      port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid,
      fakePort: fake.port, workspaceDir, workspaceName: path.basename(workspaceDir),
    }
    const stateFile = path.join(home, 'state.json')
    fs.writeFileSync(stateFile, JSON.stringify(state))

    code = await spawnCypress(cypressArgs, { DSH_E2E_STATE: stateFile, DSH_E2E_HOME: home })
  } finally {
    cleanup()
  }
  process.exit(code)
}

// stop-archive-alignment 单实例模式：fake OpenAI-compatible 慢流式 SSE 服务。
// 标题生成请求返回固定会话标题；普通消息节流持续输出大量中文内容（慢流，保证停止按钮在窗口内可见）。
// 仅绑定 127.0.0.1，不访问外网；结束时由启动器兜底关闭连接与服务。
function startFakeStopArchiveServer() {
  const sockets = new Set()
  const chunks = 500
  const chunkMs = 25
  const server = http.createServer((req, res) => {
    const bufs = []
    req.on('data', (c) => bufs.push(c))
    req.on('end', () => {
      let body = {}
      try { body = JSON.parse(Buffer.concat(bufs).toString('utf-8')) } catch (_) { /* 容错 */ }
      const model = (body && typeof body.model === 'string' && body.model) || 'glm-4.5'
      const messages = Array.isArray(body.messages) ? body.messages : []
      const last = messages[messages.length - 1] || {}
      const lastText = typeof last.content === 'string' ? last.content : JSON.stringify(last.content || '')
      sockets.add(res)
      res.on('close', () => sockets.delete(res))
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' })
      const write = (delta, finishReason) => {
        res.write(`data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 1, model, choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }] })}\n\n`)
      }
      const endStream = () => {
        res.write('data: [DONE]\n\n')
        res.end()
        sockets.delete(res)
      }
      const finishText = (text) => {
        write({ role: 'assistant', content: '' })
        for (let i = 0; i < text.length; i += 16) write({ content: text.slice(i, i + 16) })
        write({}, 'stop')
        endStream()
      }

      // 会话标题生成请求不带 tools
      if (/Generate the session title/i.test(lastText)) return finishText('停止归档对齐测试会话')

      let i = 0
      write({ role: 'assistant', content: '' })
      const tick = () => {
        if (res.closed) return
        i += 1
        const content = `第${i}段：用于停止与归档对齐回归的慢流式中文内容，长度保持稳定。\n`
        write({ content })
        if (i >= chunks) {
          write({}, 'stop')
          endStream()
          return
        }
        setTimeout(tick, chunkMs)
      }
      setTimeout(tick, chunkMs)
    })
  })
  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port }))
  })
}

// stop-archive-alignment 单实例模式：fake 慢流式 SSE + 临时 DSH_HOME/工作区目录 + settings.json 注入。
async function runStopArchiveAlignmentProfile(dshBin, cypressArgs) {
  const fake = await startFakeStopArchiveServer()
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-stop-archive-home-'))
  const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-stop-archive-homebase-'))
  const workspaceName = `ws-${Date.now()}`
  const workspaceDir = path.join(homeBase, workspaceName)
  fs.mkdirSync(workspaceDir, { recursive: true })
  const registry = { children: [], homes: [home, homeBase] }

  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    for (const child of registry.children) {
      try { child.kill('SIGKILL') } catch (_) { /* 已退出则忽略 */ }
    }
    for (const socket of fake.sockets) { try { socket.destroy() } catch (_) { /* 忽略 */ } }
    try { fake.server.close() } catch (_) { /* 忽略 */ }
    for (const dir of registry.homes) {
      try { fs.rmSync(dir, { recursive: true, force: true }) } catch (_) { /* 忽略 */ }
    }
  }
  process.on('exit', cleanup)

  let code
  try {
    const port = await findFreePort()
    const settings = {
      'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
      locale: { preference: 'zh' },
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
    }
    fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2))

    const env = {
      ...process.env,
      DSH_HOME: home,
      HOME: homeBase,
      FAKE_KEY: 'fake',
      NO_PROXY: '127.0.0.1,localhost',
      no_proxy: '127.0.0.1,localhost',
    }
    const child = spawn(dshBin, ['web', '--port', String(port), '--js-dir', JS_REPO, '--no-open'], {
      env, stdio: ['ignore', 'pipe', 'pipe'], detached: false,
    })
    registry.children.push(child)
    await waitReady(port, home, child, 60000)

    const state = {
      mode: 'stop-archive-alignment',
      port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid,
      fakePort: fake.port, workspaceDir, workspaceName,
    }
    const stateFile = path.join(home, 'state.json')
    fs.writeFileSync(stateFile, JSON.stringify(state))

    code = await spawnCypress(cypressArgs, { DSH_E2E_STATE: stateFile, DSH_E2E_HOME: home })
  } finally {
    cleanup()
  }
  process.exit(code)
}

// official-rc-stop-flow 单实例模式：在官方 @deepseek-ai/dsh@0.4.0-rc.1（独立安装目录）上验证
// “正常停止”与“停止并归档”操作流程。fake 慢流式 SSE 回环服务持续输出中文内容，保证“停止生成”
// 按钮在操作窗口内可见；官方 web 首次访问需要启动日志里的 ?token=... 入口（换取 dsh-auth Cookie），
// 因此状态文件同时提供 baseUrl 与 visitUrl。临时 DSH_HOME/工作区目录与 settings.json 账号隔离。
function startFakeOfficialRcServer() {
  const sockets = new Set()
  const chunks = 500
  const chunkMs = 25
  const server = http.createServer((req, res) => {
    const bufs = []
    req.on('data', (c) => bufs.push(c))
    req.on('end', () => {
      let body = {}
      try { body = JSON.parse(Buffer.concat(bufs).toString('utf-8')) } catch (_) { /* 容错 */ }
      const model = (body && typeof body.model === 'string' && body.model) || 'glm-4.5'
      const messages = Array.isArray(body.messages) ? body.messages : []
      const last = messages[messages.length - 1] || {}
      const lastText = typeof last.content === 'string' ? last.content : JSON.stringify(last.content || '')
      sockets.add(res)
      res.on('close', () => sockets.delete(res))
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' })
      const write = (delta, finishReason) => {
        res.write(`data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 1, model, choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }] })}\n\n`)
      }
      const endStream = () => {
        res.write('data: [DONE]\n\n')
        res.end()
        sockets.delete(res)
      }
      const finishText = (text) => {
        write({ role: 'assistant', content: '' })
        for (let i = 0; i < text.length; i += 16) write({ content: text.slice(i, i + 16) })
        write({}, 'stop')
        endStream()
      }
      if (/Generate the session title/i.test(lastText)) return finishText(lastText.includes('停止并归档') ? '官方RC停止并归档演示' : '官方RC正常停止演示')
      let i = 0
      write({ role: 'assistant', content: '' })
      const tick = () => {
        if (res.closed) return
        i += 1
        write({ content: `第${i}段：官方 RC 0.4.0-rc.1 慢流式演示内容，用于展示运行中与停止操作。\n` })
        if (i >= chunks) {
          write({}, 'stop')
          endStream()
          return
        }
        setTimeout(tick, chunkMs)
      }
      setTimeout(tick, chunkMs)
    })
  })
  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port }))
  })
}

async function runOfficialRcStopFlowProfile(dshBin, cypressArgs) {
  const officialBin = process.env.DSH_OFFICIAL_BIN || '/home/user/official-dsh-rc/node_modules/.bin/dsh'
  if (!fs.existsSync(officialBin)) {
    throw new Error(`未找到官方 dsh 0.4.0-rc.1 可执行入口: ${officialBin}`)
  }
  const fake = await startFakeOfficialRcServer()
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-official-rc-home-'))
  const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-official-rc-homebase-'))
  const workspaceName = `ws-${Date.now()}`
  const workspaceDir = path.join(homeBase, workspaceName)
  fs.mkdirSync(workspaceDir, { recursive: true })
  const registry = { children: [], homes: [home, homeBase] }

  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    for (const child of registry.children) {
      try { child.kill('SIGKILL') } catch (_) { /* 已退出则忽略 */ }
    }
    for (const socket of fake.sockets) { try { socket.destroy() } catch (_) { /* 忽略 */ } }
    try { fake.server.close() } catch (_) { /* 忽略 */ }
    for (const dir of registry.homes) {
      try { fs.rmSync(dir, { recursive: true, force: true }) } catch (_) { /* 忽略 */ }
    }
  }
  process.on('exit', cleanup)

  let code
  try {
    const port = await findFreePort()
    // 官方 0.4.0-rc.1 的 Web profile 用户层是 $DSH_HOME/profiles/web/cordis.patch.yml
    // （不再读取 0.4.0-alpha.1 的 settings.json）；预写同款 profile 模板 + 配置补丁：
    // 中文界面、已确认欢迎声明、回环 fake OpenAI-compatible provider、默认模型与标准预设。
    const profileDir = path.join(home, 'profiles', 'web')
    fs.mkdirSync(profileDir, { recursive: true })
    fs.writeFileSync(path.join(profileDir, 'package.json'), JSON.stringify({
      name: 'dsh-profile-web',
      private: true,
      dependencies: {},
      dsh: { profile: { bundles: ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app'] } },
    }, null, 2))
    fs.writeFileSync(path.join(profileDir, 'cordis.yml'), '# dsh profile root — composed from bundle patches and cordis.patch.yml\n[]\n')
    fs.writeFileSync(path.join(profileDir, 'pnpm-workspace.yaml'), 'packages:\n  - .\n\nnodeLinker: hoisted\nautoInstallPeers: false\n')
    const patchYaml = [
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
      `        baseURL: http://127.0.0.1:${fake.port}/api/paas/v4`,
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
    ].join('\n')
    fs.writeFileSync(path.join(profileDir, 'cordis.patch.yml'), patchYaml)

    const env = {
      ...process.env,
      DSH_HOME: home,
      HOME: homeBase,
      FAKE_KEY: 'fake',
      NO_PROXY: '127.0.0.1,localhost',
      no_proxy: '127.0.0.1,localhost',
    }
    const child = spawn(officialBin, ['web', '--port', String(port), '--no-open'], {
      env, stdio: ['ignore', 'pipe', 'pipe'], detached: false,
    })
    registry.children.push(child)
    let output = ''
    child.stdout.on('data', (c) => { output += c.toString() })
    child.stderr.on('data', (c) => { output += c.toString() })

    // 官方 web 启动后在日志打印带 token 的一次性入口；用该 URL 换 dsh-auth Cookie 作为就绪判据。
    let visitUrl = ''
    const deadline = Date.now() + 120000
    let last = '尚未输出 dsh web 入口'
    while (Date.now() < deadline) {
      if (child.exitCode !== null) {
        throw new Error(`官方 dsh 提前退出（exit=${child.exitCode}）\n${output.slice(-4000)}`)
      }
      const match = output.replace(/\u001b\[[0-9;]*m/g, '').match(/dsh web:\s*(http:\/\/127\.0\.0\.1:\d+\/\?token=[A-Za-z0-9_-]+)/)
      if (match) {
        try {
          const response = await fetch(match[1], { redirect: 'manual' })
          const cookie = response.headers.get('set-cookie') || ''
          if (response.status >= 300 && response.status < 400 && cookie.includes('dsh-auth')) {
            visitUrl = match[1]
            break
          }
          last = `token 入口 HTTP ${response.status} cookie=${cookie ? '有' : '无'}`
        } catch (error) {
          last = error && error.message ? error.message : String(error)
        }
      }
      await new Promise((r) => setTimeout(r, 300))
    }
    if (!visitUrl) throw new Error(`等待官方 dsh web 就绪超时: ${last}\n--- 输出 ---\n${output.slice(-4000)}`)

    const state = {
      mode: 'official-rc-stop-flow',
      officialVersion: '0.4.0-rc.1',
      port, home, baseUrl: `http://127.0.0.1:${port}`, visitUrl, pid: child.pid,
      fakePort: fake.port, workspaceDir, workspaceName,
    }
    const stateFile = path.join(home, 'state.json')
    fs.writeFileSync(stateFile, JSON.stringify(state))

    code = await spawnCypress(cypressArgs, { DSH_E2E_STATE: stateFile, DSH_E2E_HOME: home })
  } finally {
    cleanup()
  }
  process.exit(code)
}

// model-selection-unconfigured 双实例模式：主实例注入 llm-pi-ai 第三方 provider（两个测试模型），
// 不写 agent-default-model；空目录实例为全新临时 DSH_HOME、不写 settings.json。fake SSE 回环服务
// 按请求体 model 回显；两个实例各自独立临时 DSH_HOME/工作区目录与动态空闲端口。
async function startUnconfiguredInstance(dshBin, registry, { key, label, settings, homeBase }) {
  const port = await findFreePort()
  const home = fs.mkdtempSync(path.join(os.tmpdir(), `dsh-e2e-unconfigured-${label}-`))
  const workspaceName = `ws-${Date.now()}-${key}`
  const workspaceDir = path.join(homeBase, workspaceName)
  fs.mkdirSync(workspaceDir, { recursive: true })
  registry.homes.push(home)
  if (settings) fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2))
  const env = {
    ...process.env,
    DSH_HOME: home,
    HOME: homeBase,
    FAKE_KEY: 'fake',
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
  }
  const child = spawn(dshBin, ['web', '--port', String(port), '--js-dir', JS_REPO], {
    env, stdio: ['ignore', 'pipe', 'pipe'], detached: false,
  })
  registry.children.push(child)
  try {
    await waitReady(port, home, child, 60000)
  } catch (error) {
    throw new Error(`实例 ${key}（${label}）启动失败: ${error.message}`)
  }
  return { key, port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid, workspaceDir, workspaceName }
}

async function runModelSelectionUnconfiguredProfile(dshBin, cypressArgs) {
  const fake = await startFakeStreamServerEcho({ chunks: 40, chunkMs: 20 })
  const mainHomeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-unconfigured-main-homebase-'))
  const emptyHomeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-unconfigured-empty-homebase-'))
  const registry = { children: [], homes: [mainHomeBase, emptyHomeBase] }

  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    for (const child of registry.children) {
      try { child.kill('SIGKILL') } catch (_) { /* 已退出则忽略 */ }
    }
    for (const socket of fake.sockets) { try { socket.destroy() } catch (_) { /* 忽略 */ } }
    try { fake.server.close() } catch (_) { /* 忽略 */ }
    for (const dir of registry.homes) {
      try { fs.rmSync(dir, { recursive: true, force: true }) } catch (_) { /* 忽略 */ }
    }
  }
  process.on('exit', cleanup)

  let code
  try {
    const mainSettings = {
      'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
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
    }
    const started = await Promise.all([
      startUnconfiguredInstance(dshBin, registry, { key: 'main', label: 'main', settings: mainSettings, homeBase: mainHomeBase }),
      startUnconfiguredInstance(dshBin, registry, { key: 'empty', label: 'empty', settings: null, homeBase: emptyHomeBase }),
    ])
    const instances = {}
    started.forEach((info) => { instances[info.key] = info })

    const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-unconfigured-state-'))
    registry.homes.push(stateDir)
    const stateFile = path.join(stateDir, 'state.json')
    fs.writeFileSync(stateFile, JSON.stringify({
      mode: 'model-selection-unconfigured',
      main: instances.main,
      empty: instances.empty,
      fakePort: fake.port,
    }))

    code = await spawnCypress(cypressArgs, {
      DSH_E2E_STATE: stateFile,
      DSH_E2E_HOME: stateDir,
    })
  } finally {
    cleanup()
  }
  process.exit(code)
}

// sidebar-composer-alignment 单实例模式：临时 DSH_HOME/工作区目录 + 本地占位模型 fixture。
// 本 spec 只校验侧栏/输入框/权限选择器静态样式，不发送消息、不访问外网；启动器预置一个空工作区目录，
// 用例经 UI「Choose workspace → Add workspace…」接入该目录后，会话 composer 才会渲染权限选择器。
async function runSidebarComposerAlignmentProfile(dshBin, cypressArgs) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-sidebar-align-home-'))
  const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-sidebar-align-homebase-'))
  const workspaceName = `ws-${Date.now()}`
  const workspaceDir = path.join(homeBase, workspaceName)
  fs.mkdirSync(workspaceDir, { recursive: true })
  const registry = { children: [], homes: [home, homeBase] }

  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    for (const child of registry.children) {
      try { child.kill('SIGKILL') } catch (_) { /* 已退出则忽略 */ }
    }
    for (const dir of registry.homes) {
      try { fs.rmSync(dir, { recursive: true, force: true }) } catch (_) { /* 忽略 */ }
    }
  }
  process.on('exit', cleanup)

  let code
  try {
    const port = await findFreePort()
    const settings = {
      'llm-deepseek': {
        api: 'openai-completions',
        baseURL: 'http://127.0.0.1:9/v1',
        apiKeyEnv: 'FAKE_KEY',
        models: [
          { id: 'deepseek-flash', name: 'DeepSeek Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] },
        ],
      },
      'agent-default-model': { provider: 'deepseek-official', model: 'deepseek-flash' },
    }
    fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2))

    const env = {
      ...process.env,
      DSH_HOME: home,
      HOME: homeBase,
      FAKE_KEY: 'fake',
      NO_PROXY: '127.0.0.1,localhost',
      no_proxy: '127.0.0.1,localhost',
    }
    const child = spawn(dshBin, ['web', '--port', String(port), '--js-dir', JS_REPO], {
      env, stdio: ['ignore', 'pipe', 'pipe'], detached: false,
    })
    registry.children.push(child)
    await waitReady(port, home, child, 60000)

    const state = {
      mode: 'sidebar-composer-alignment',
      port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid,
      workspaceDir, workspaceName,
    }
    const stateFile = path.join(home, 'state.json')
    fs.writeFileSync(stateFile, JSON.stringify(state))

    code = await spawnCypress(cypressArgs, { DSH_E2E_STATE: stateFile, DSH_E2E_HOME: home })
  } finally {
    cleanup()
  }
  process.exit(code)
}

// dsh-rs-settings-theme 单实例模式：全新临时 DSH_HOME，预置本地测试模型 fixture settings.json，
// 让模型引导（DeepSeek onboarding）判定 provider-ready 自动跳过；并预置欢迎声明确认版本，
// 避免内测声明弹窗在异步挂载窗口内干扰设置面板操作。不访问外网。
async function runDshRsSettingsThemeProfile(dshBin, cypressArgs) {
  const port = await findFreePort();
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-dsh-rs-settings-theme-'));
  const settings = {
    'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
    'llm-deepseek': {
      api: 'openai-completions',
      baseURL: 'http://127.0.0.1:9/v1',
      apiKeyEnv: 'FAKE_KEY',
      models: [
        { id: 'deepseek-flash', name: 'DeepSeek Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] },
      ],
    },
    'agent-default-model': { provider: 'deepseek-official', model: 'deepseek-flash' },
  };
  fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2));

  const env = {
    ...process.env,
    DSH_HOME: home,
    FAKE_KEY: 'fake',
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
  };
  const child = spawn(dshBin, ['web', '--port', String(port), '--js-dir', JS_REPO], {
    env, stdio: ['ignore', 'pipe', 'pipe'], detached: false,
  });

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    try { child.kill('SIGKILL'); } catch (_) { /* 已退出则忽略 */ }
    try { fs.rmSync(home, { recursive: true, force: true }); } catch (_) { /* 忽略 */ }
  };
  process.on('exit', cleanup);

  let code;
  try {
    await waitReady(port, home, child, 60000);
    const state = { port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid };
    const stateFile = path.join(home, 'state.json');
    fs.writeFileSync(stateFile, JSON.stringify(state));

    code = await spawnCypress(cypressArgs, {
      DSH_E2E_STATE: stateFile,
      DSH_E2E_HOME: home,
      DSH_E2E_BASE_URL: state.baseUrl,
    });
  } finally {
    cleanup();
  }
  process.exit(code);
}

async function startInstance(dshBin, spec, registry) {
  const port = await findFreePort();
  const home = fs.mkdtempSync(path.join(os.tmpdir(), `dsh-e2e-${spec.label}-`));
  registry.homes.push(home);
  const env = {
    ...process.env,
    DSH_HOME: home,
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
  };
  const child = spawn(dshBin, ['web', '--port', String(port), ...spec.args], {
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: false,
  });
  registry.children.push(child);
  try {
    await waitReady(port, home, child, spec.timeoutMs || 60000);
  } catch (error) {
    throw new Error(`实例 ${spec.key}（${spec.label}）启动失败: ${error.message}`);
  }
  return { port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid };
}

function spawnCypress(cypressArgs, extraEnv) {
  return new Promise((resolve) => {
    const cy = spawn('npx', ['cypress', 'run', ...cypressArgs], {
      env: { ...process.env, ...extraEnv },
      stdio: 'inherit',
    });
    cy.on('exit', (code) => resolve(code == null ? 0 : code));
    cy.on('error', (err) => {
      console.error(`启动 Cypress 失败: ${err && err.message}`);
      resolve(2);
    });
  });
}

// dist-web-layout 多实例模式：s1/s2 用 --js-dir 指向 JS 仓库 dist/web；s3 用 --js-url + --js-sha256 加载 dist/bundle。
async function runDistWebLayoutProfile(dshBin, cypressArgs) {
  const distWeb = resolveDistWebInfo();
  const bundle = resolveBundleInfo();
  const staticInfo = await startBundleStaticServer(bundle);
  const bundleUrl = `http://127.0.0.1:${staticInfo.port}/${bundle.name}`;
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-dist-web-layout-state-'));
  const stateFile = path.join(stateDir, 'state.json');
  const registry = { children: [], homes: [stateDir] };

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    for (const child of registry.children) {
      try { child.kill('SIGKILL'); } catch (_) { /* 已退出则忽略 */ }
    }
    try { staticInfo.server.close(); } catch (_) { /* 忽略 */ }
    for (const dir of registry.homes) {
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) { /* 忽略 */ }
    }
  };
  process.on('exit', cleanup);

  let code;
  try {
    const specs = [
      { key: 's1', label: 'dist-web-layout-s1', args: ['--js-dir', JS_REPO], timeoutMs: 60000 },
      { key: 's2', label: 'dist-web-layout-s2', args: ['--js-dir', JS_REPO], timeoutMs: 60000 },
      {
        key: 's3',
        label: 'dist-web-layout-s3',
        args: ['--js-url', bundleUrl, '--js-sha256', bundle.sha256],
        timeoutMs: 120000,
      },
    ];
    const started = await Promise.all(specs.map((spec) => startInstance(dshBin, spec, registry)));
    const instances = {};
    specs.forEach((spec, index) => { instances[spec.key] = started[index]; });

    const state = {
      mode: 'dist-web-layout',
      jsRepo: JS_REPO,
      distWeb: { dir: distWeb.dir, indexScript: distWeb.indexScript, manifestEntries: distWeb.manifestEntries },
      bundle: {
        name: bundle.name,
        sha256: bundle.sha256,
        url: bundleUrl,
        staticPort: staticInfo.port,
        downloads: staticInfo.downloads(),
      },
      instances,
    };
    fs.writeFileSync(stateFile, JSON.stringify(state));

    code = await spawnCypress(cypressArgs, {
      DSH_E2E_STATE: stateFile,
      DSH_E2E_MODE: 'dist-web-layout',
    });
  } finally {
    cleanup();
  }
  process.exit(code);
}

// auxiliary-models-workspace 单实例模式：全新临时 DSH_HOME，仅预置本地测试 fixture settings.json，
// 让模型目录（models.catalog）拥有可选的 deepseek-official 模型路由与推理等级（不访问外网）。
async function runAuxiliaryModelsWorkspaceProfile(dshBin, cypressArgs) {
  const port = await findFreePort();
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-auxiliary-models-workspace-'));
  const settings = {
    'llm-deepseek': {
      api: 'openai-completions',
      baseURL: 'http://127.0.0.1:9/v1',
      apiKeyEnv: 'FAKE_KEY',
      models: [
        { id: 'deepseek-flash', name: 'DeepSeek Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] },
        { id: 'deepseek-pro', name: 'DeepSeek Pro', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] },
      ],
    },
    'agent-default-model': { provider: 'deepseek-official', model: 'deepseek-flash' },
  };
  fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2));

  const env = {
    ...process.env,
    DSH_HOME: home,
    FAKE_KEY: 'fake',
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
  };
  const child = spawn(dshBin, ['web', '--port', String(port), '--js-dir', JS_REPO], {
    env, stdio: ['ignore', 'pipe', 'pipe'], detached: false,
  });

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    try { child.kill('SIGKILL'); } catch (_) { /* 已退出则忽略 */ }
    try { fs.rmSync(home, { recursive: true, force: true }); } catch (_) { /* 忽略 */ }
  };
  process.on('exit', cleanup);

  let code;
  try {
    await waitReady(port, home, child, 60000);
    const state = { port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid };
    const stateFile = path.join(home, 'state.json');
    fs.writeFileSync(stateFile, JSON.stringify(state));

    code = await spawnCypress(cypressArgs, {
      DSH_E2E_STATE: stateFile,
      DSH_E2E_HOME: home,
      DSH_E2E_BASE_URL: state.baseUrl,
    });
  } finally {
    cleanup();
  }
  process.exit(code);
}

// remote-connection 多实例模式：每个场景独立实例（独立临时 DSH_HOME + 动态端口）。
//   render/qr/pairing：--host 0.0.0.0 --public-url http://<非回环IPv4>:<port>/ → availability=available
//   loopback：默认 --host 127.0.0.1、无 --public-url → availability=unreachable-host
// 状态文件：{ mode: 'remote-connection', publicIp, instances: { render, qr, pairing, loopback } }。
async function startRcInstance(dshBin, registry, { key, label, publicHost }) {
  const port = await findFreePort();
  const home = fs.mkdtempSync(path.join(os.tmpdir(), `dsh-e2e-rc-${label}-`));
  registry.homes.push(home);
  const args = ['web', '--port', String(port), '--js-dir', JS_REPO];
  let publicUrl = null;
  if (publicHost) {
    publicUrl = `http://${publicHost}:${port}/`;
    args.push('--host', '0.0.0.0', '--public-url', publicUrl);
  }
  const env = {
    ...process.env,
    DSH_HOME: home,
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
  };
  const child = spawn(dshBin, args, { env, stdio: ['ignore', 'pipe', 'pipe'], detached: false });
  registry.children.push(child);
  try {
    await waitReady(port, home, child, 60000);
  } catch (error) {
    throw new Error(`实例 ${key}（${label}）启动失败: ${error.message}`);
  }
  return { key, port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid, publicUrl };
}

async function runRemoteConnectionProfile(dshBin, cypressArgs) {
  const publicIp = pickNonLoopbackIpv4();
  if (!publicIp) throw new Error('未找到非 internal 的 IPv4 地址，无法构造 available 态实例');

  const registry = { children: [], homes: [] };
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    for (const child of registry.children) {
      try { child.kill('SIGKILL'); } catch (_) { /* 已退出则忽略 */ }
    }
    for (const dir of registry.homes) {
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) { /* 忽略 */ }
    }
  };
  process.on('exit', cleanup);

  let code;
  try {
    const specs = [
      { key: 'render', label: 'render', publicHost: publicIp },
      { key: 'qr', label: 'qr', publicHost: publicIp },
      { key: 'pairing', label: 'pairing', publicHost: publicIp },
      { key: 'device', label: 'device', publicHost: publicIp },
      { key: 'loopback', label: 'loopback', publicHost: null },
    ];
    const started = await Promise.all(specs.map((spec) => startRcInstance(dshBin, registry, spec)));
    const instances = {};
    started.forEach((info) => { instances[info.key] = info; });

    const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-rc-state-'));
    registry.homes.push(stateDir);
    const stateFile = path.join(stateDir, 'state.json');
    const state = { mode: 'remote-connection', publicIp, instances };
    fs.writeFileSync(stateFile, JSON.stringify(state));

    code = await spawnCypress(cypressArgs, {
      DSH_E2E_STATE: stateFile,
      DSH_E2E_HOME: stateDir,
    });
  } finally {
    cleanup();
  }
  process.exit(code);
}

// alpha2-ui-alignment：fake OpenAI-compatible SSE 服务，把每条请求体追加到捕获 JSONL。
// 仅绑定 127.0.0.1，不访问外网；结束时由启动器兜底关闭连接与服务。
function startAlpha2FakeLlm(captureFile) {
  const sockets = new Set()
  const server = http.createServer((req, res) => {
    const bufs = []
    req.on('data', (c) => bufs.push(c))
    req.on('end', () => {
      const raw = Buffer.concat(bufs).toString('utf-8')
      let body = {}
      try { body = JSON.parse(raw) } catch (_) { body = { raw } }
      const record = { at: Date.now(), path: req.url || '', body }
      try { fs.appendFileSync(captureFile, JSON.stringify(record) + '\n') } catch (_) { /* 捕获文件缺失不阻断回复 */ }
      sockets.add(res)
      res.on('close', () => sockets.delete(res))
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' })
      const model = (body && typeof body.model === 'string' && body.model) || 'vision-flash'
      const write = (delta, finishReason) => {
        res.write(`data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 1, model, choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }] })}\n\n`)
      }
      write({ role: 'assistant', content: '' })
      write({ content: '图片已收到，测试回复完成。\n' })
      write({}, 'stop')
      res.write('data: [DONE]\n\n')
      res.end()
      sockets.delete(res)
    })
  })
  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => resolve({ server, sockets, port: server.address().port }))
  })
}

// alpha2-ui-alignment：本地 HTTP JSON-RPC MCP fixture。
// /old → initialize/tools/list/tools/call 正常响应（1 个工具）；/broken → 503。
// 协议对齐 crates/host/apiproxy/src/capabilities_mcp_tests.rs 的 Rust 测试 fixture。
function startAlpha2McpFixture() {
  const server = http.createServer((req, res) => {
    const bufs = []
    req.on('data', (c) => bufs.push(c))
    req.on('end', () => {
      const raw = Buffer.concat(bufs).toString('utf-8')
      let body = {}
      try { body = JSON.parse(raw) } catch (_) { body = {} }
      const path = (req.url || '').split('?')[0]
      if (path === '/broken') {
        res.writeHead(503, { 'content-type': 'application/json' })
        res.end('{"error":"503 Service Unavailable"}')
        return
      }
      const method = body.method
      let result = {}
      if (method === 'initialize') {
        result = {
          protocolVersion: (body.params && body.params.protocolVersion) || '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'alpha2-fixture', version: '1' },
        }
      } else if (method === 'tools/list') {
        result = { tools: [{ name: 'old', description: 'Fixture', inputSchema: { type: 'object', properties: {} } }] }
      } else if (method === 'tools/call') {
        result = { content: [{ type: 'text', text: String((body.params && body.params.name) || 'old') }] }
      }
      const out = JSON.stringify({ jsonrpc: '2.0', id: body.id == null ? null : body.id, result })
      res.writeHead(200, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(out) })
      res.end(out)
    })
  })
  return new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }))
  })
}

// 用 Python PIL 生成 S2 所需的 4 张 fixture PNG（纯色 ×3 + 噪点 ×1）到临时目录。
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
  ].join('\n')
  execFileSync('python3', ['-c', script, fixtureDir], { stdio: ['ignore', 'pipe', 'pipe'] })
}

// alpha2-ui-alignment 单实例模式：fake LLM SSE（捕获请求体）+ 本地 HTTP MCP fixture
// + 临时 DSH_HOME/工作区目录 + settings.json 注入两个 vision 模型（正常预算 / 小字节预算）。
async function runAlpha2Profile(dshBin, cypressArgs) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-alpha2-home-'))
  const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-alpha2-homebase-'))
  const workspaceName = `ws-${Date.now()}`
  const workspaceDir = path.join(homeBase, workspaceName)
  fs.mkdirSync(workspaceDir, { recursive: true })
  const fixtureDir = path.join(home, 'fixtures')
  fs.mkdirSync(fixtureDir, { recursive: true })
  generateAlpha2Fixtures(fixtureDir)
  const captureFile = path.join(home, 'captured-requests.jsonl')

  const fake = await startAlpha2FakeLlm(captureFile)
  const mcp = await startAlpha2McpFixture()
  const registry = { children: [], homes: [home, homeBase] }

  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    for (const child of registry.children) {
      try { child.kill('SIGKILL') } catch (_) { /* 已退出则忽略 */ }
    }
    for (const socket of fake.sockets) { try { socket.destroy() } catch (_) { /* 忽略 */ } }
    try { fake.server.close() } catch (_) { /* 忽略 */ }
    try { mcp.server.close() } catch (_) { /* 忽略 */ }
    if (!process.env.KEEP_ALPHA_HOME) {
      for (const dir of registry.homes) {
        try { fs.rmSync(dir, { recursive: true, force: true }) } catch (_) { /* 忽略 */ }
      }
    }
  }
  process.on('exit', cleanup)

  let code
  try {
    const port = await findFreePort()
    const settings = {
      'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
      locale: { preference: 'zh' },
      'llm-deepseek': {
        api: 'openai-completions',
        baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
        apiKeyEnv: 'FAKE_KEY',
        // 匿名路由：跳过 Files API 多段上传，图片以 inline base64 data URL 进入请求体，便于 fake 服务捕获解码校验。
        keyless: true,
        models: [
          { id: 'vision-flash', name: 'Vision Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text', 'image'] },
          { id: 'vision-small-bytes', name: 'Vision Small Bytes', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text', 'image'], imageTargetBytes: 40000 },
        ],
      },
      'agent-default-model': { provider: 'deepseek-official', model: 'vision-flash' },
    }
    fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2))

    const env = {
      ...process.env,
      DSH_HOME: home,
      HOME: homeBase,
      FAKE_KEY: 'fake',
      NO_PROXY: '127.0.0.1,localhost',
      no_proxy: '127.0.0.1,localhost',
    }
    const child = spawn(dshBin, ['web', '--port', String(port), '--js-dir', JS_REPO, '--no-open'], {
      env, stdio: ['ignore', 'pipe', 'pipe'], detached: false,
    })
    registry.children.push(child)
    await waitReady(port, home, child, 60000)

    const state = {
      mode: 'alpha2-ui-alignment',
      port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid,
      fakeLlmPort: fake.port, mcpPort: mcp.port,
      workspaceDir, workspaceName, fixtureDir, captureFile,
    }
    const stateFile = path.join(home, 'state.json')
    fs.writeFileSync(stateFile, JSON.stringify(state))

    code = await spawnCypress(cypressArgs, { DSH_E2E_STATE: stateFile, DSH_E2E_HOME: home })
  } finally {
    cleanup()
  }
  process.exit(code)
}


// plugin-sources-alignment 模式：单 Cypress 进程 + 控制面（new-instance / restart / run-cli），
// 每个场景独立临时 DSH_HOME、独立工作区与动态端口；支持 Web 安装后重启再进入对话验证 dsh-context。
async function runPluginSourcesAlignmentProfile(dshBin, cypressArgs) {
  const fake = await startFakeStreamServerEcho({ chunks: 4, chunkMs: 5 })
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-plugin-sources-state-'))
  const stateFile = path.join(stateDir, 'state.json')
  const registry = { children: [], homes: [stateDir] }
  let current = null
  let seq = 0
  let controlUrl = ''

  const baseEnv = (home, homeBase) => ({
    ...process.env,
    DSH_HOME: home,
    HOME: homeBase,
    FAKE_KEY: 'fake',
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
    DSH_NODE_HOST_DIR: process.env.DSH_NODE_HOST_DIR || '/home/user/.dsh/node-host',
  })

  const writeSettings = (home) => {
    const settings = {
      'llm-deepseek': {
        api: 'openai-completions',
        baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
        apiKeyEnv: 'FAKE_KEY',
        models: [{ id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] }],
      },
      'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
    }
    fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2))
  }

  const stopChild = async (child) => {
    if (!child || child.exitCode !== null) return
    await new Promise((resolve) => {
      let done = false
      const finish = () => { if (done) return; done = true; resolve() }
      child.once('exit', finish)
      try { child.kill('SIGTERM') } catch (_) { finish() }
      const t = setTimeout(() => { try { child.kill('SIGKILL') } catch (_) {} finish() }, 5000)
      if (typeof t.unref === 'function') t.unref()
    })
  }

  const spawnInstance = async (home, homeBase, workspaceName, fixedPort) => {
    writeSettings(home)
    const port = fixedPort || await findFreePort()
    const child = spawn(dshBin, ['web', '--no-open', '--port', String(port), '--js-dir', JS_REPO], {
      env: baseEnv(home, homeBase), stdio: ['ignore', 'pipe', 'pipe'], detached: false,
    })
    registry.children.push(child)
    await waitReady(port, home, child, 90000)
    const state = {
      mode: 'plugin-sources-alignment',
      port, home, homeBase, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid,
      fakePort: fake.port, workspaceDir: path.join(homeBase, workspaceName), workspaceName,
      controlUrl,
    }
    current = { child, home, homeBase, workspaceName, state }
    fs.writeFileSync(stateFile, JSON.stringify(state))
    return state
  }

  const createFreshInstance = async () => {
    if (current) await stopChild(current.child)
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-plugin-sources-home-'))
    const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-plugin-sources-homebase-'))
    seq += 1
    const workspaceName = `ws-${Date.now()}-${seq}`
    fs.mkdirSync(path.join(homeBase, workspaceName), { recursive: true })
    registry.homes.push(home, homeBase)
    return spawnInstance(home, homeBase, workspaceName)
  }

  const restartInstance = async () => {
    if (!current) throw new Error('没有可重启的实例')
    const { home, homeBase, workspaceName, state } = current
    await stopChild(current.child)
    // 重启沿用原端口，避免同一条 Cypress 测试内跨 origin（Cypress 要求同源命令需用 cy.origin 包裹）。
    return spawnInstance(home, homeBase, workspaceName, state.port)
  }

  const respond = (res, status, value) => {
    const body = JSON.stringify(value)
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body) })
    res.end(body)
  }

  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    for (const child of registry.children) { try { child.kill('SIGKILL') } catch (_) {} }
    for (const socket of fake.sockets) { try { socket.destroy() } catch (_) {} }
    try { fake.server.close() } catch (_) {}
    try { controlServer.close() } catch (_) {}
    for (const dir of registry.homes) { try { fs.rmSync(dir, { recursive: true, force: true }) } catch (_) {} }
  }
  process.on('exit', cleanup)

  let controlServer
  let code
  try {
    await new Promise((resolve, reject) => {
      controlServer = http.createServer(async (req, res) => {
        try {
          const chunks = []
          for await (const c of req) chunks.push(c)
          const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf-8')) : {}
          if (req.method === 'POST' && req.url === '/trace') {
            console.error(`[trace] ${body.message}`)
            return respond(res, 200, { ok: true })
          }
          if (req.method === 'POST' && req.url === '/new-instance') {
            const started = Date.now()
            const st = await createFreshInstance()
            console.error(`[control] new-instance -> ${st.baseUrl} (${Date.now() - started}ms)`)
            return respond(res, 200, st)
          }
          if (req.method === 'POST' && req.url === '/restart') {
            const started = Date.now()
            const st = await restartInstance()
            console.error(`[control] restart -> ${st.baseUrl} (${Date.now() - started}ms)`)
            return respond(res, 200, st)
          }
          if (req.method === 'POST' && req.url === '/run-cli') {
            console.error(`[control] run-cli ${JSON.stringify(body.args)}`)
            if (!current) return respond(res, 500, { error: '没有活动实例' })
            const args = Array.isArray(body.args) ? body.args.map(String) : []
            const env = baseEnv(current.home, current.homeBase)
            const result = spawnSync(dshBin, ['plugin', '--profile', 'web', ...args], {
              env, encoding: 'utf8', timeout: 240000, maxBuffer: 16 * 1024 * 1024,
            })
            return respond(res, 200, {
              status: result.status,
              signal: result.signal || null,
              stdout: result.stdout || '',
              stderr: result.stderr || '',
              error: result.error ? String(result.error.message || result.error) : null,
            })
          }
          respond(res, 404, { error: 'not found' })
        } catch (error) {
          try { respond(res, 500, { error: error && error.stack ? error.stack : String(error) }) } catch (_) {}
        }
      })
      controlServer.on('error', reject)
      controlServer.listen(0, '127.0.0.1', () => {
        controlUrl = `http://127.0.0.1:${controlServer.address().port}`
        resolve()
      })
    })

    await createFreshInstance()
    code = await spawnCypress(cypressArgs, { DSH_E2E_STATE: stateFile })
  } finally {
    cleanup()
  }
  process.exit(code)
}

// plugin-market-hmr 模式：单 Cypress 进程 + 控制面（new-instance / restart / run-cli / current），
// 全新临时 DSH_HOME、动态端口；本地回环静态市场索引 + 本地纯 Web 插件 fixture；不访问外网。
async function runPluginMarketHmrProfile(dshBin, cypressArgs) {
  const fake = await startFakeStreamServerEcho({ chunks: 4, chunkMs: 5 })
  const market = await startMarketIndexServer()
  const marketIndexUrl = `http://127.0.0.1:${market.port}/index.json`
  const marketFixtureDir = path.join(JS_REPO, 'tests/e2e/fixtures/plugin-local-install/demo-plugin')
  const dshVersion = readAppBootVersion()

  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-market-hmr-state-'))
  const stateFile = path.join(stateDir, 'state.json')
  const registry = { children: [], homes: [stateDir] }
  let current = null
  let seq = 0
  let controlUrl = ''

  const baseEnv = (home, homeBase) => ({
    ...process.env,
    DSH_HOME: home,
    HOME: homeBase,
    FAKE_KEY: 'fake',
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
    DSH_NODE_HOST_DIR: process.env.DSH_NODE_HOST_DIR || '/home/user/.dsh/node-host',
  })

  const writeSettings = (home) => {
    const settings = {
      'llm-deepseek': {
        api: 'openai-completions',
        baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
        apiKeyEnv: 'FAKE_KEY',
        models: [{ id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] }],
      },
      'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
    }
    fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify(settings, null, 2))
  }

  const stopChild = async (child) => {
    if (!child || child.exitCode !== null) return
    await new Promise((resolve) => {
      let done = false
      const finish = () => { if (done) return; done = true; resolve() }
      child.once('exit', finish)
      try { child.kill('SIGTERM') } catch (_) { finish() }
      const t = setTimeout(() => { try { child.kill('SIGKILL') } catch (_) {} finish() }, 5000)
      if (typeof t.unref === 'function') t.unref()
    })
  }

  const spawnInstance = async (home, homeBase, workspaceName, fixedPort) => {
    writeSettings(home)
    const port = fixedPort || await findFreePort()
    const child = spawn(dshBin, ['web', '--no-open', '--port', String(port), '--js-dir', JS_REPO], {
      env: baseEnv(home, homeBase), stdio: ['ignore', 'pipe', 'pipe'], detached: false,
    })
    registry.children.push(child)
    await waitReady(port, home, child, 90000)
    const state = {
      mode: 'plugin-market-hmr',
      port, home, homeBase, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid,
      fakePort: fake.port, workspaceDir: path.join(homeBase, workspaceName), workspaceName,
      controlUrl, marketIndexUrl, marketFixtureDir, dshVersion,
    }
    current = { child, home, homeBase, workspaceName, state }
    fs.writeFileSync(stateFile, JSON.stringify(state))
    return state
  }

  const createFreshInstance = async () => {
    if (current) await stopChild(current.child)
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-market-hmr-home-'))
    const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-market-hmr-homebase-'))
    seq += 1
    const workspaceName = `ws-${Date.now()}-${seq}`
    fs.mkdirSync(path.join(homeBase, workspaceName), { recursive: true })
    registry.homes.push(home, homeBase)
    return spawnInstance(home, homeBase, workspaceName)
  }

  const restartInstance = async () => {
    if (!current) throw new Error('没有可重启的实例')
    const { home, homeBase, workspaceName, state } = current
    await stopChild(current.child)
    return spawnInstance(home, homeBase, workspaceName, state.port)
  }

  const respond = (res, status, value) => {
    const body = JSON.stringify(value)
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body) })
    res.end(body)
  }

  let cleaned = false
  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    for (const child of registry.children) { try { child.kill('SIGKILL') } catch (_) {} }
    for (const socket of fake.sockets) { try { socket.destroy() } catch (_) {} }
    try { fake.server.close() } catch (_) {}
    try { market.server.close() } catch (_) {}
    try { controlServer.close() } catch (_) {}
    for (const dir of registry.homes) { try { fs.rmSync(dir, { recursive: true, force: true }) } catch (_) {} }
  }
  process.on('exit', cleanup)

  let controlServer
  let code
  try {
    await new Promise((resolve, reject) => {
      controlServer = http.createServer(async (req, res) => {
        try {
          const chunks = []
          for await (const c of req) chunks.push(c)
          const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf-8')) : {}
          if (req.method === 'POST' && req.url === '/trace') {
            console.error(`[trace] ${body.message}`)
            return respond(res, 200, { ok: true })
          }
          if (req.method === 'POST' && req.url === '/current') {
            return respond(res, 200, current ? current.state : null)
          }
          if (req.method === 'POST' && req.url === '/new-instance') {
            const started = Date.now()
            const st = await createFreshInstance()
            console.error(`[control] new-instance -> ${st.baseUrl} (${Date.now() - started}ms)`)
            return respond(res, 200, st)
          }
          if (req.method === 'POST' && req.url === '/restart') {
            const started = Date.now()
            const st = await restartInstance()
            console.error(`[control] restart -> ${st.baseUrl} (${Date.now() - started}ms)`)
            return respond(res, 200, st)
          }
          if (req.method === 'POST' && req.url === '/run-cli') {
            console.error(`[control] run-cli ${JSON.stringify(body.args)}`)
            if (!current) return respond(res, 500, { error: '没有活动实例' })
            const args = Array.isArray(body.args) ? body.args.map(String) : []
            const env = baseEnv(current.home, current.homeBase)
            const result = spawnSync(dshBin, ['plugin', '--profile', 'web', ...args], {
              env, encoding: 'utf8', timeout: 240000, maxBuffer: 16 * 1024 * 1024,
            })
            return respond(res, 200, {
              status: result.status,
              signal: result.signal || null,
              stdout: result.stdout || '',
              stderr: result.stderr || '',
              error: result.error ? String(result.error.message || result.error) : null,
            })
          }
          respond(res, 404, { error: 'not found' })
        } catch (error) {
          try { respond(res, 500, { error: error && error.stack ? error.stack : String(error) }) } catch (_) {}
        }
      })
      controlServer.on('error', reject)
      controlServer.listen(0, '127.0.0.1', () => {
        controlUrl = `http://127.0.0.1:${controlServer.address().port}`
        resolve()
      })
    })

    await createFreshInstance()
    code = await spawnCypress(cypressArgs, { DSH_E2E_STATE: stateFile })
  } finally {
    cleanup()
  }
  process.exit(code)
}

async function main() {
  const dshBin = resolveDshBin();
  const cypressArgs = process.argv.slice(2);
  const specArg = readSpecArg(cypressArgs);

  // plugin-market-hmr spec 走控制面模式（市场索引/搜索/详情、HMR 安装移除、CLI 版本豁免）
  if (/plugin-market-hmr\.cy\.js$/.test(specArg)) {
    await runPluginMarketHmrProfile(dshBin, cypressArgs);
    return;
  }

  // plugin-sources-alignment spec 走控制面多实例/重启/CLI 模式（四条安装来源）
  if (/plugin-sources-alignment\.cy\.js$/.test(specArg)) {
    await runPluginSourcesAlignmentProfile(dshBin, cypressArgs);
    return;
  }

  // dist-web-layout spec 需要 3 个独立实例，走多实例模式
  if (/dist-web-layout\.cy\.js$/.test(specArg)) {
    await runDistWebLayoutProfile(dshBin, cypressArgs);
    return;
  }

  // dsh-rs-settings-theme spec 走预置本地模型 + 欢迎声明确认的单实例模式
  if (/dsh-rs-settings-theme\.cy\.js$/.test(specArg)) {
    await runDshRsSettingsThemeProfile(dshBin, cypressArgs);
    return;
  }

  // auxiliary-models-workspace spec 走带模型目录 fixture 的单实例模式
  if (/auxiliary-models-workspace\.cy\.js$/.test(specArg)) {
    await runAuxiliaryModelsWorkspaceProfile(dshBin, cypressArgs);
    return;
  }

  // model-selection-session spec 走 fake SSE（按请求体 model 回显）+ 两个测试模型 fixture 的单实例模式
  if (/model-selection-session\.cy\.js$/.test(specArg)) {
    await runModelSelectionSessionProfile(dshBin, cypressArgs)
    return
  }

  // session-command-question spec 走 fake SSE（工具调用：execute_native / ask_user_question）+ 临时 DSH_HOME/工作区的单实例模式
  if (/session-command-question\.cy\.js$/.test(specArg)) {
    await runSessionCommandQuestionProfile(dshBin, cypressArgs)
    return
  }

  // stop-archive-alignment spec 走 fake 慢流式 SSE + 临时 DSH_HOME/工作区的单实例模式（停止/归档对齐）
  if (/stop-archive-alignment\.cy\.js$/.test(specArg)) {
    await runStopArchiveAlignmentProfile(dshBin, cypressArgs)
    return
  }

  // official-rc-stop-flow spec 走官方 @deepseek-ai/dsh@0.4.0-rc.1 + fake 慢流式 SSE（正常停止/停止并归档流程）
  if (/official-rc-stop-flow\.cy\.js$/.test(specArg)) {
    await runOfficialRcStopFlowProfile(dshBin, cypressArgs)
    return
  }

  // model-selection-unconfigured spec 走主实例（zhipu 第三方 provider、未写默认模型）+ 空目录实例双实例模式
  if (/model-selection-unconfigured\.cy\.js$/.test(specArg)) {
    await runModelSelectionUnconfiguredProfile(dshBin, cypressArgs)
    return
  }

  // chat-scroll-streaming spec 走 fake SSE + 临时 DSH_HOME/工作区的单实例模式
  if (/chat-scroll-streaming\.cy\.js$/.test(specArg)) {
    await runScrollStreamingProfile(dshBin, cypressArgs);
    return;
  }

  // sidebar-composer-alignment spec 走带临时工作区 fixture 的单实例模式
  if (/sidebar-composer-alignment\.cy\.js$/.test(specArg)) {
    await runSidebarComposerAlignmentProfile(dshBin, cypressArgs)
    return
  }

  // remote-connection spec 走多实例模式：available 实例（render/qr/pairing）+ unreachable-host 实例（loopback）
  if (/remote-connection\.cy\.js$/.test(specArg)) {
    await runRemoteConnectionProfile(dshBin, cypressArgs);
    return;
  }

  // alpha2-ui-alignment spec 走 fake LLM SSE（捕获请求体）+ 本地 HTTP MCP fixture + 两个 vision 模型 fixture 的单实例模式
  if (/alpha2-ui-alignment\.cy\.js$/.test(specArg)) {
    await runAlpha2Profile(dshBin, cypressArgs);
    return;
  }

  const port = await findFreePort();
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-e2e-settings-panel-'));

  const env = {
    ...process.env,
    DSH_HOME: home,
    NO_PROXY: '127.0.0.1,localhost',
    no_proxy: '127.0.0.1,localhost',
  };

  const child = spawn(
    dshBin,
    ['web', '--port', String(port), '--js-dir', JS_REPO],
    { env, stdio: ['ignore', 'pipe', 'pipe'], detached: false }
  );

  await waitReady(port, home, child, 60000);

  const state = { port, home, baseUrl: `http://127.0.0.1:${port}`, pid: child.pid };
  const stateFile = path.join(home, 'state.json');
  fs.writeFileSync(stateFile, JSON.stringify(state));

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    try { child.kill('SIGKILL'); } catch (_) { /* 已退出则忽略 */ }
    try { fs.rmSync(home, { recursive: true, force: true }); } catch (_) { /* 忽略 */ }
  };
  process.on('exit', cleanup);

  const code = await spawnCypress(cypressArgs, {
    DSH_E2E_STATE: stateFile,
    DSH_E2E_HOME: home,
    DSH_E2E_BASE_URL: state.baseUrl,
  });
  cleanup();
  process.exit(code);
}

main().catch((error) => {
  console.error('[launch-dsh] 启动失败:', error && error.stack ? error.stack : error);
  process.exit(1);
});