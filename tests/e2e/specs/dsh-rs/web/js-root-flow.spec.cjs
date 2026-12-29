/**
 * E2E 测试：dsh-rs 从独立 JS 仓库（deepseek-harness-rs-js）加载 Web 前端与内置插件
 *
 * BDD 场景：
 *   Scenario 1: --js-dir 本地目录启动并完成首页与插件中心交互
 *   Scenario 2: DSH_JS_DIR 环境变量启动
 *   Scenario 3: settings.json jsBundle.dir 配置启动
 *   Scenario 4: --js-url + --js-sha256 加载格式 B（顶层套一层目录）tar.gz
 *
 * 运行：
 *   NODE_PATH=/opt/vm/preinstall/npm-global/lib/node_modules \
 *   PLAYWRIGHT_BROWSERS_PATH=/opt/vm/preinstall/ms-playwright \
 *   node tests/e2e/specs/dsh-rs/web/js-root-flow.spec.cjs
 */
'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const tls = require('node:tls');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

function loadPlaywright() {
  const candidates = [
    'playwright',
    '/opt/vm/preinstall/npm-global/lib/node_modules/playwright',
  ];
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch (_) {
      // try next
    }
  }
  throw new Error('未找到 playwright 模块');
}

const { chromium } = loadPlaywright();

const JS_REPO = path.resolve(__dirname, '../../../../..');
const DSH_BIN = process.env.DSH_BIN;
if (!DSH_BIN) {
  console.error('缺少环境变量 DSH_BIN：请指向 dsh 可执行文件（例如 <deepseek-harness-rs>/target/debug/dsh）');
  process.exit(1);
}
const RUN_DIR = path.resolve(JS_REPO, '.claude/ai-auto/tests/run/tests/e2e/specs/dsh-rs/web');
const SHOT_DIR = path.join(RUN_DIR, '关键截图');
const RESULT_FILE = path.join(RUN_DIR, '结果-js-root-flow.md');
const CHROMIUM_CANDIDATES = [
  process.env.CHROMIUM_PATH,
  '/opt/vm/preinstall/ms-playwright/chromium-1169/chrome-linux/chrome',
  '/usr/local/bin/chromium',
  '/usr/bin/chromium',
].filter(Boolean);

fs.mkdirSync(SHOT_DIR, { recursive: true });

function findChromium() {
  for (const candidate of CHROMIUM_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('未找到可用的 Chromium 可执行文件');
}

function makeHome(label) {
  return fs.mkdtempSync(path.join(os.tmpdir(), `dsh-e2e-${label}-`));
}

async function waitForHttp(url, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`等待服务超时 ${url}: ${lastError && lastError.message}`);
}

async function waitForBootReady(port, timeoutMs = 60000) {
  // Given：等待 Web 服务既返回 200，又完成 index tap 注入（__DSH_BOOT__ 出现）
  const url = `http://127.0.0.1:${port}/`;
  const deadline = Date.now() + timeoutMs;
  let last = 'no response';
  while (Date.now() < deadline) {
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
      last = error.message;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`等待 Web 服务就绪超时 ${url}: ${last}`);
}

async function waitUntil(check, timeoutMs, label) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      if (await check()) return;
    } catch (_) {
      // retry
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`等待超时: ${label}`);
}

function startDsh(port, home, extraArgs = [], extraEnv = {}) {
  const child = spawn(DSH_BIN, ['web', '--port', String(port), '--skip-onboarding', ...extraArgs], {
    env: { ...process.env, DSH_HOME: home, ...extraEnv },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk.toString(); });
  child.stderr.on('data', (chunk) => { output += chunk.toString(); });
  child.getOutput = () => output;
  return child;
}

async function stopDsh(child) {
  if (!child || child.exitCode !== null) return;
  child.kill('SIGTERM');
  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch (_) { /* ignore */ }
      resolve();
    }, 5000);
    child.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

async function dismissOnboarding(page) {
  // When：启动默认带 --skip-onboarding，首次引导弹窗不出现；这里仅兜底等待主界面就绪
  await page.locator('#root').waitFor({ state: 'visible' });
  if (await page.evaluate(() => window.__DSH_BOOT__?.skipOnboarding === true).catch(() => false)) {
    await waitUntil(async () => (await page.locator('#root').innerText()).includes('New Session'), 20000, '首页 New Session 入口');
    return;
  }
  const continueButton = page.getByRole('button', { name: 'Continue', exact: true });
  try {
    await continueButton.first().waitFor({ state: 'visible', timeout: 8000 });
    await continueButton.first().click();
    await page.waitForTimeout(600);
  } catch (e) {
  }
  const laterButton = page.getByRole('button', { name: 'Configure later', exact: true });
  try {
    await laterButton.first().waitFor({ state: 'visible', timeout: 8000 });
    await laterButton.first().click();
    await page.waitForTimeout(600);
  } catch (e) {
  }
  await waitUntil(async () => (await page.locator('#root').innerText()).includes('New Session'), 20000, '首页 New Session 入口');
}

async function assertHomeRendered(page) {
  // Then：页面标题与已渲染的主界面（侧边栏 New Session 入口）可见
  assert.equal(await page.title(), 'DeepSeek Harness');
  const rootText = await page.locator('#root').innerText();
  assert.ok(rootText.includes('New Session'), `首页应包含 New Session 入口，实际: ${rootText.slice(0, 200)}`);
}

async function assertPluginsMaterialized(home) {
  const materializedRoot = path.join(home, 'profiles', 'web', 'node_modules');
  const expected = ['dsh-better-sidebar', 'dsh-sidebar-workbench-suite', 'dsh-artifacts'];
  for (const name of expected) {
    const clientFile = path.join(materializedRoot, name, 'lib', 'client.js');
    assert.ok(fs.existsSync(clientFile), `内置插件应物化到 ${clientFile}`);
  }
}

async function openBrowserPage(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await dismissOnboarding(page);
  await assertHomeRendered(page);
  return page;
}

// 会话发送场景的模型中继：把 dsh 对 loopback HTTP 的请求转发到 bigmodel.cn。
// dsh 的 reqwest 使用 webpki 内置根证书，沙箱网络出口的 TLS 代理证书不在其中；
// loopback HTTP 是 dsh 明确允许的测试入口（openai_profiles 校验）。
async function startModelRelay(apiKey) {
  const caFile = process.env.DSH_E2E_CA_FILE;
  const ca = caFile && fs.existsSync(caFile)
    ? [...tls.rootCertificates, fs.readFileSync(caFile)]
    : undefined;
  const server = http.createServer((req, res) => {
    const headers = { ...req.headers, host: 'open.bigmodel.cn' };
    delete headers['content-length'];
    if (apiKey && !headers.authorization) headers.authorization = `Bearer ${apiKey}`;
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      headers['content-length'] = String(body.length);
      const upstream = https.request(
        { host: 'open.bigmodel.cn', path: req.url, method: req.method, headers, ca },
        (up) => {
          res.writeHead(up.statusCode || 502, up.headers);
          up.pipe(res);
        },
      );
      upstream.on('error', (error) => {
        res.writeHead(502, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: { message: `relay: ${error.message}` } }));
      });
      upstream.end(body);
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, port: server.address().port };
}

async function addWorkspaceFromHome(page, workspaceName) {
  // Given：工作目录位于用户主目录下，目录选择器默认停在 Home
  await page.getByRole('button', { name: 'Choose workspace', exact: true }).click();
  await page.waitForTimeout(500);
  await page.getByRole('menuitem', { name: 'Add workspace…' }).click();
  await page.waitForTimeout(900);
  // When：点选目标目录并确认打开
  await page.getByRole('button', { name: workspaceName, exact: true }).first().click();
  await page.waitForTimeout(600);
  const open = page.getByRole('button', { name: 'Open', exact: true });
  assert.ok(await open.first().isEnabled(), '选中目录后 Open 应可点击');
  await open.first().click();
  await page.waitForTimeout(1200);
  // Then：确认面板出现，点“添加”完成工作区接入
  const add = page.locator('button').filter({ hasText: /^\s*添加\s*$/ });
  await add.first().waitFor({ state: 'visible', timeout: 8000 });
  await add.first().click();
  await page
    .locator('textarea:not([readonly])')
    .first()
    .waitFor({ state: 'visible', timeout: 15000 });
}

async function runScenario(results, id, name, fn) {
  const started = Date.now();
  try {
    const detail = await fn();
    results.push({ id, name, status: 'PASS', ms: Date.now() - started, detail: detail || '' });
    console.log(`[PASS] ${id} ${name}`);
  } catch (error) {
    results.push({ id, name, status: 'FAIL', ms: Date.now() - started, detail: error && error.stack ? error.stack : String(error) });
    console.error(`[FAIL] ${id} ${name}\n${error && error.stack ? error.stack : error}`);
  }
}

async function main() {
  assert.ok(fs.existsSync(DSH_BIN), `dsh 二进制不存在: ${DSH_BIN}`);
  assert.ok(fs.existsSync(path.join(JS_REPO, 'dist/web/index.html')), 'JS 仓库缺少 dist/web/index.html');
  const browser = await chromium.launch({
    headless: true,
    executablePath: findChromium(),
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  const results = [];
  const children = [];

  try {
    // Scenario 1: --js-dir 本地目录启动并完成首页与插件中心交互
    await runScenario(results, 'S1', '--js-dir 本地目录启动 + 首页/插件中心交互', async () => {
      const port = 59101;
      const home = makeHome('jsdir');
      // Given：dsh web 使用 --js-dir 指向独立 JS 仓库本地文件夹
      const child = startDsh(port, home, ['--js-dir', JS_REPO]);
      children.push(child);
      const html = await waitForBootReady(port);

      // Then：JS 仓库中的 index.html 与前端资源、插件 manifest 均可访问
      assert.ok(html.includes('DeepSeek Harness'), 'index.html 应来自 JS 仓库');
      assert.ok(html.includes('window.__DSH_BOOT__'), '首页应完成 boot 注入');
      const assetMatch = html.match(/\/assets\/index-[A-Za-z0-9_-]+\.js/);
      assert.ok(assetMatch, 'index.html 应引用构建后的前端入口 JS');
      const assetResp = await fetch(`http://127.0.0.1:${port}${assetMatch[0]}`);
      assert.equal(assetResp.status, 200);
      const manifestResp = await fetch(`http://127.0.0.1:${port}/plugins/manifest.json`);
      assert.equal(manifestResp.status, 200);
      const manifest = await manifestResp.json();
      assert.ok(Array.isArray(manifest.entries) && manifest.entries.length > 0, '插件 manifest 应有条目');
      await assertPluginsMaterialized(home);

      // When：浏览器打开首页并关闭引导
      const page = await openBrowserPage(browser, `http://127.0.0.1:${port}/`);
      // Then：首页加载完成并截图
      await page.screenshot({ path: path.join(SHOT_DIR, '01-首页加载完成.png') });

      // When：点击侧边栏「插件」按钮
      await page.getByRole('button', { name: '插件', exact: true }).click();
      await page.getByText('插件中心', { exact: true }).waitFor({ state: 'visible', timeout: 15000 });
      const pluginText = await page.locator('body').innerText();
      assert.ok(pluginText.includes('Session plugins'), '插件中心应显示 Session plugins 区块');
      // Then：插件中心打开完成并截图
      await page.screenshot({ path: path.join(SHOT_DIR, '02-插件中心打开.png') });

      // When：点击返回会话
      await page.getByRole('button', { name: 'Back to conversation', exact: true }).click();
      await waitUntil(async () => (await page.locator('#root').innerText()).includes('New Session'), 15000, '返回会话后的 New Session 入口');
      // Then：返回会话完成并截图
      await page.screenshot({ path: path.join(SHOT_DIR, '03-返回会话.png') });
      await page.close();
      await stopDsh(child);
      return `port=${port}, home=${home}`;
    });

    // Scenario 2: DSH_JS_DIR 环境变量启动
    await runScenario(results, 'S2', 'DSH_JS_DIR 环境变量启动', async () => {
      const port = 59102;
      const home = makeHome('env');
      // Given：通过 DSH_JS_DIR 指定独立 JS 仓库，不传 CLI JS 参数
      const child = startDsh(port, home, [], { DSH_JS_DIR: JS_REPO });
      children.push(child);
      await waitForBootReady(port);
      await assertPluginsMaterialized(home);
      // When：浏览器访问首页
      const page = await openBrowserPage(browser, `http://127.0.0.1:${port}/`);
      // Then：首页正常渲染并截图
      await page.screenshot({ path: path.join(SHOT_DIR, '04-环境变量启动首页.png') });
      await page.close();
      await stopDsh(child);
      return `port=${port}, home=${home}`;
    });

    // Scenario 3: settings.json jsBundle.dir 配置启动
    await runScenario(results, 'S3', 'settings.json jsBundle.dir 配置启动', async () => {
      const port = 59103;
      const home = makeHome('settings');
      // Given：在 $DSH_HOME/settings.json 中配置 jsBundle.dir
      fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify({ jsBundle: { dir: JS_REPO } }, null, 2));
      const child = startDsh(port, home);
      children.push(child);
      await waitForBootReady(port);
      // When：浏览器访问首页
      const page = await openBrowserPage(browser, `http://127.0.0.1:${port}/`);
      // Then：首页正常渲染并截图
      await page.screenshot({ path: path.join(SHOT_DIR, '05-settings配置启动首页.png') });
      await page.close();
      await stopDsh(child);
      return `port=${port}, home=${home}`;
    });

    // Scenario 4: --js-url + --js-sha256 加载格式 B tar.gz
    await runScenario(results, 'S4', '--js-url 网络地址 + sha256 加载格式 B 压缩包', async () => {
      const distDir = path.join(JS_REPO, 'dist', 'bundle');
      const bundles = fs.readdirSync(distDir).filter((name) => /^dsh-js-bundle-.*\.tar\.gz$/.test(name));
      assert.ok(bundles.length > 0, `dist 目录应存在格式 B bundle: ${distDir}`);
      const bundleName = bundles.sort().at(-1);
      const bundlePath = path.join(distDir, bundleName);
      const sha256 = crypto.createHash('sha256').update(fs.readFileSync(bundlePath)).digest('hex');
      const bundleData = fs.readFileSync(bundlePath);

      const httpPort = 59104;
      const server = http.createServer((req, res) => {
        if (req.url === `/${bundleName}`) {
          res.writeHead(200, { 'Content-Type': 'application/gzip', 'Content-Length': bundleData.length });
          res.end(bundleData);
        } else {
          res.writeHead(404);
          res.end('not found');
        }
      });
      await new Promise((resolve) => server.listen(httpPort, '127.0.0.1', resolve));

      try {
        const port = 59105;
        const home = makeHome('url');
        // Given：--js-url 指向本地 HTTP 服务上的 tar.gz，并提供正确 sha256
        const child = startDsh(port, home, [
          '--js-url', `http://127.0.0.1:${httpPort}/${bundleName}`,
          '--js-sha256', sha256,
        ]);
        children.push(child);
        await waitForBootReady(port, 90000);
        // Then：bundle 已下载、校验并剥掉顶层目录解压到 $DSH_HOME/cache/js-bundles/
        const cacheRoot = path.join(home, 'cache', 'js-bundles');
        assert.ok(fs.existsSync(cacheRoot), '应创建 js-bundles 缓存目录');
        const cacheEntries = fs.readdirSync(cacheRoot);
        assert.ok(cacheEntries.length > 0, 'js-bundles 缓存目录不应为空');
        const extractedRoot = path.join(cacheRoot, cacheEntries[0]);
        assert.ok(fs.existsSync(path.join(extractedRoot, 'dist/web/index.html')), '解压后应包含 dist/web/index.html（顶层目录已剥离）');
        assert.ok(fs.existsSync(path.join(extractedRoot, 'plugins', 'dsh-better-sidebar', 'package.json')), '解压后应包含 plugins/');

        // When：浏览器访问由网络地址 bundle 启动的首页
        const page = await openBrowserPage(browser, `http://127.0.0.1:${port}/`);
        // Then：首页正常渲染并截图
        await page.screenshot({ path: path.join(SHOT_DIR, '06-网络地址启动首页.png') });
        await page.close();
        await stopDsh(child);
        return `bundle=${bundleName}, sha256=${sha256.slice(0, 12)}..., home=${home}`;
      } finally {
        await new Promise((resolve) => server.close(resolve));
      }
    });
    // Scenario 5: 配置 bigmodel 免费模型 glm-4-flash 并完成真实会话发送/回复
    await runScenario(results, 'S5', '配置 bigmodel glm-4-flash 并完成会话发送与模型回复', async () => {
      const apiKey = process.env.BIGMODEL_API_KEY;
      assert.ok(apiKey, '缺少环境变量 BIGMODEL_API_KEY（bigmodel.cn 免费模型 glm-4-flash 测试密钥）');
      const relay = await startModelRelay(apiKey);
      const workspaceName = `dsh-e2e-ws-${Date.now()}`;
      const workspace = path.join(os.homedir(), workspaceName);
      fs.mkdirSync(workspace, { recursive: true });
      try {
        const port = 59106;
        const home = makeHome('chat');
        // Given：settings.json 通过 llm-deepseek 兼容路由配置 GLM-4-Flash，并设为默认模型
        fs.writeFileSync(
          path.join(home, 'settings.json'),
          JSON.stringify(
            {
              'llm-deepseek': {
                api: 'openai-completions',
                baseURL: `http://127.0.0.1:${relay.port}/api/paas/v4`,
                apiKeyEnv: 'BIGMODEL_API_KEY',
                models: [
                  { id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096 },
                ],
              },
              'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
            },
            null,
            2,
          ),
        );
        const child = startDsh(port, home, ['--js-dir', JS_REPO], { BIGMODEL_API_KEY: apiKey });
        children.push(child);
        await waitForBootReady(port);

        // When：选择工作区后在新会话里发送消息
        const page = await openBrowserPage(browser, `http://127.0.0.1:${port}/`);
        await addWorkspaceFromHome(page, workspaceName);
        // 添加工作区后回首页并自动选中该工作区
        await waitUntil(
          async () => (await page.locator('body').innerText()).includes('GLM-4-Flash'),
          15000,
          '模型选择器显示 GLM-4-Flash',
        );
        const input = page.locator('textarea').first();
        await input.waitFor({ state: 'visible' });
        assert.equal(await input.getAttribute('readonly'), null, '选择工作区后输入框应可编辑');
        await input.fill('请只回复四个字：模型正常');
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(SHOT_DIR, '07-会话发送前.png') });
        await page.getByRole('button', { name: 'Send message' }).first().click();

        // Then：模型回复出现（标题、侧栏、用户消息各 1 次，回复正文第 4 次“模型正常”），
        // 且生成已结束（不再显示 Stop generating / Waiting for service response）
        let bodyText = '';
        await waitUntil(
          async () => {
            bodyText = await page.locator('body').innerText();
            return (
              (bodyText.match(/模型正常/g) || []).length >= 4 &&
              !bodyText.includes('Stop generating') &&
              !bodyText.includes('Waiting for service response')
            );
          },
          120000,
          '模型回复“模型正常”且生成结束',
        );
        assert.ok(!bodyText.includes('Run failed'), `会话发送不应失败: ${bodyText.slice(0, 400)}`);
        assert.ok(bodyText.includes('GLM-4-Flash'), '界面应显示当前模型 GLM-4-Flash');
        assert.ok(/Completed in \d+/.test(bodyText), `回复应已完成并显示完成标题与耗时: ${bodyText.slice(-300)}`);
        await page.keyboard.press('Escape');
        await page.mouse.move(640, 420);
        await page.waitForTimeout(800);
        await page.screenshot({ path: path.join(SHOT_DIR, '08-会话发送-模型回复.png'), fullPage: true });
        await page.close();
        await stopDsh(child);
        return `模型=GLM-4-Flash（bigmodel 免费模型，经 loopback 中继），会话已收到回复，workspace=${workspace}`;
      } finally {
        relay.server.closeAllConnections?.();
        await new Promise((resolve) => relay.server.close(resolve));
        fs.rmSync(workspace, { recursive: true, force: true });
      }
    });
  } finally {
    for (const child of children) {
      await stopDsh(child);
    }
    await browser.close();
  }

  for (const result of results) {
    const screenshotFiles = fs.existsSync(SHOT_DIR) ? fs.readdirSync(SHOT_DIR).sort() : [];
    const lines = [
      '# E2E 测试结果：dsh-rs 独立 JS 仓库加载流程',
      '',
      `- 执行时间：${new Date().toISOString()}`,
      `- 测试脚本：tests/e2e/specs/dsh-rs/web/js-root-flow.spec.cjs`,
      `- 浏览器：Playwright 无头 Chromium（${findChromium()}）`,
      `- dsh 二进制：${DSH_BIN}`,
      `- JS 仓库：${JS_REPO}`,
      '',
      '| 场景 | 结果 | 耗时 | 说明 |',
      '| --- | --- | --- | --- |',
      ...results.map((item) => `| ${item.id} ${item.name} | ${item.status} | ${item.ms}ms | ${String(item.detail).split('\n')[0].replace(/\|/g, '\\|')} |`),
      '',
      '## 关键截图',
      '',
      ...screenshotFiles.map((file) => `- \`关键截图/${file}\``),
      '',
      '## 详细输出',
      '',
      ...results.map((item) => `### ${item.id} ${item.name} — ${item.status}\n\n\`\`\`\n${item.detail}\n\`\`\`\n`),
    ];
    fs.writeFileSync(RESULT_FILE, lines.join('\n'));
  }

  const failed = results.filter((item) => item.status !== 'PASS');
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});