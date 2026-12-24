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
// 退出：透传 cypress 退出码；无论 Cypress 成功/失败，都按 pid 结束本启动器拉起的 dsh 并清理临时目录。
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');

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

async function main() {
  const dshBin = resolveDshBin();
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

  const cypressArgs = process.argv.slice(2);
  const cy = spawn('npx', ['cypress', 'run', ...cypressArgs], {
    env: { ...process.env, DSH_E2E_STATE: stateFile, DSH_E2E_HOME: home, DSH_E2E_BASE_URL: state.baseUrl },
    stdio: 'inherit',
  });

  cy.on('exit', (code) => {
    cleanup();
    process.exit(code == null ? 0 : code);
  });
  cy.on('error', (err) => {
    console.error(`启动 Cypress 失败: ${err && err.message}`);
    cleanup();
    process.exit(2);
  });
}

main().catch((error) => {
  console.error('[launch-dsh] 启动失败:', error && error.stack ? error.stack : error);
  process.exit(1);
});
