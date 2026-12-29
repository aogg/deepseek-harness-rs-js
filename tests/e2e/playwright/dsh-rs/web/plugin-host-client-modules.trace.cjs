/**
 * E2E 测试：插件宿主客户端模块注册表与 /plugins 全类型资源路由（feature=plugin-host-client-modules）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/plugin-host-client-modules/trace.zip
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 *
 * BDD 场景：
 *   S1 纯 Web 插件安装：宿主图注入 boot payload，combo/source map 可访问，浏览器真实加载执行
 *   S2 包资源与懒加载分块：官方缓存/安全头、304 协商、分块 JS 200、缺失与 client.node 分块 404
 *   S3 安全边界与旧路由：POST 405、HEAD 空体、路径穿越 404、旧 /plugins/external 404、未知包 404
 *   S4 停用/重新启用热重载：资源 404→200，boot entries/availableEntries 变化，宿主不重启
 *   S5 混合插件（bundle + Web client）：/api 路由 200，combo 加载，插件列表可见
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const H = require('../lib/harness.cjs');

// 原始 HTTP 请求：不经过 WHATWG URL 规范化，确保路径穿越按原样发给服务端
function rawGet(port, rawPath) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path: rawPath, method: 'GET' }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
    req.end();
  });
}

const FEATURE = 'plugin-host-client-modules';
process.env.DSH_NODE_BIN = process.env.DSH_NODE_BIN || '/opt/nodejs/22/bin/node';
process.env.PATH = `/opt/nodejs/22/bin:/opt/vm/preinstall/npm-global/bin:${process.env.PATH || ''}`;

const PNG_PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

function writeFixture(root, files) {
  for (const [relative, content] of Object.entries(files)) {
    const target = path.join(root, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}

function webPluginFixture(root) {
  writeFixture(root, {
    'package.json': JSON.stringify({
      name: 'demo-web-plugin',
      version: '1.0.0',
      type: 'module',
      exports: { './client': './lib/client.js', './assets/*': './assets/*' },
      dsh: { client: { platform: 'web', inject: [], immediately: true } },
    }),
    'lib/client.js': `window.__DSH_WEB_PLUGIN_LOADED__ = (window.__DSH_WEB_PLUGIN_LOADED__ || 0) + 1;
window.__ModuleLoader__ && window.__ModuleLoader__.load({
  id: "demo-web-plugin",
  factory: () => ({ apply() {} }),
});
`,
    'lib/client.lazy.js': 'window.__DSH_WEB_PLUGIN_LAZY_MARKER__ = "lazy-chunk-ok";\n',
    'lib/client.node.js': '// must never be served to the browser\n',
    'assets/logo.svg': '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"></svg>\n',
    'assets/pixel.png': PNG_PIXEL,
  });
}

function hybridPluginFixture(root) {
  writeFixture(root, {
    'package.json': JSON.stringify({
      name: 'demo-hybrid-plugin',
      version: '1.0.0',
      type: 'module',
      main: 'index.js',
      exports: { '.': './index.js', './client': './lib/client.js' },
      dsh: {
        bundle: { patch: './cordis.patch.yml' },
        client: { platform: 'web', inject: [] },
      },
    }),
    'cordis.patch.yml': '- insert:\n    - id: demo-hybrid-plugin\n      name: demo-hybrid-plugin\n',
    'index.js': `export const name = 'demo-hybrid-plugin'
export const inject = ['dsh', 'connection']
export function apply(ctx) {
  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/demo-hybrid-plugin/ping',
    methods: ['GET'],
    async fetch() { return Response.json({ ok: true, from: 'hybrid' }) },
  }), 'route')
}
`,
    'lib/client.js': `window.__DSH_HYBRID_CLIENT_LOADED__ = (window.__DSH_HYBRID_CLIENT_LOADED__ || 0) + 1;
window.__ModuleLoader__ && window.__ModuleLoader__.load({
  id: "demo-hybrid-plugin",
  factory: () => ({ apply() {} }),
});
`,
  });
}

(async () => {
  const s = await H.openFeature(__filename);
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-client-modules-fixture-'));
  s.trackDir(tempRoot);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dshInfo;
    let env;

    function cli(args) {
      return H.runCli(['plugin', '--profile', 'web', ...args], env);
    }

    async function hostLog() {
      try {
        return fs.readFileSync(path.join(dshInfo.home, 'cache/node-plugin-host.log'), 'utf8');
      } catch {
        return '';
      }
    }

    async function readyCount() {
      return ((await hostLog()).match(/ready port=/g) || []).length;
    }

    async function waitHostLog(predicate, label, timeoutMs = 30000) {
      await H.waitUntil(async () => predicate(await hostLog()), timeoutMs, label);
    }

    async function loadBoot() {
      await s.page.goto(dshInfo.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      return s.page.evaluate(() => window.__DSH_BOOT__);
    }

    async function fetchBootJson() {
      const html = await (await fetch(dshInfo.baseUrl + '/')).text();
      const match = html.match(/window\.__DSH_BOOT__=(\{.*?\});<\/script>/s);
      assert.ok(match, 'index HTML 应含内联 boot payload');
      return JSON.parse(match[1]);
    }

    // 条件等待：首页 boot payload 的 entries 出现/移除某宿主图条目（HMR 为异步热重载）
    async function waitBootEntry(present, id, label, timeoutMs = 30000) {
      await H.waitUntil(async () => {
        const boot = await fetchBootJson();
        return (boot.entries || []).some((e) => e.id === id) === present;
      }, timeoutMs, label);
    }

    async function openPluginInventory() {
      await s.page.goto(dshInfo.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const settings = s.page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first();
      await settings.waitFor({ state: 'visible', timeout: 20000 });
      await settings.evaluate((el) => el.click());
      const modal = s.page.locator('[data-shortcut-modal="settings"][role="dialog"]').first();
      await modal.waitFor({ state: 'visible', timeout: 15000 });
      const pluginsNav = modal.locator('nav').getByRole('button', { name: /^(插件|Plugins)$/ }).first();
      await pluginsNav.waitFor({ state: 'visible', timeout: 15000 });
      await pluginsNav.evaluate((el) => el.click());
      const listTab = modal.getByRole('tab', { name: /^(插件列表|Plugin list)$/ }).first();
      await listTab.waitFor({ state: 'visible', timeout: 15000 });
      await listTab.evaluate((el) => el.click());
      const section = modal.locator('section[data-plugin-scope="global"]').first();
      await section.waitFor({ state: 'visible', timeout: 20000 });
      const toggle = section.locator('button[aria-expanded]').first();
      if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.evaluate((el) => el.click());
      await H.waitUntil(async () => (await toggle.getAttribute('aria-expanded')) === 'true', 10000, '全局插件分组展开');
      return modal;
    }

    const webDir = path.join(tempRoot, 'demo-web-plugin');
    const hybridDir = path.join(tempRoot, 'demo-hybrid-plugin');
    webPluginFixture(webDir);
    hybridPluginFixture(hybridDir);

    await s.step('准备：启动真实 dsh web（隔离临时 DSH_HOME）', async () => {
      dshInfo = await s.dsh({ label: FEATURE });
      env = {
        ...process.env,
        DSH_HOME: dshInfo.home,
        HOME: dshInfo.homeBase,
        NO_PROXY: '127.0.0.1,localhost',
        no_proxy: '127.0.0.1,localhost',
      };
      const html = await (await fetch(dshInfo.baseUrl + '/')).text();
      assert.ok(html.includes('window.__DSH_BOOT__'), '首页应包含 __DSH_BOOT__');
      // 全类型门控：内置物化的纯 Web 插件也会拉起 Node 插件宿主并由 ready 帧带图
      await waitHostLog((log) => log.includes('ready port='), '全新 profile 因内置纯 Web 插件拉起宿主');
      assert.ok((await readyCount()) >= 1, '宿主应已 ready');
    });

    let comboUrl;
    let pluginRev;

    await s.step('S1 纯 Web 插件安装：宿主图注入 boot payload，combo/source map 可访问，浏览器真实加载执行', async () => {
      // Given(前提条件)：纯 Web 插件夹具已写入临时目录
      const manifest = JSON.parse(fs.readFileSync(path.join(webDir, 'package.json'), 'utf8'));
      assert.equal(manifest.dsh.client.platform, 'web');
      // When(触发动作)：CLI 安装本地纯 Web 插件
      const add = cli(['add', webDir]);
      assert.equal(add.status, 0, `CLI add 退出码: ${add.stdout}${add.stderr}`);
      assert.match(add.stdout, /installed demo-web-plugin/, '安装输出应包含插件名');
      // Then(预期结果)：Node 宿主被拉起并 ready
      await waitHostLog((log) => log.includes('ready port='), '纯 Web 插件安装后 Node 宿主 ready');
      // Then：boot payload 注入宿主客户端图（等待 HMR 热重载写入宿主图）
      await waitBootEntry(true, 'demo-web-plugin', 'boot payload 注入 demo-web-plugin');
      const boot = await loadBoot();
      const entry = (boot.entries || []).find((row) => row.id === 'demo-web-plugin');
      assert.ok(entry, `boot.entries 应含 demo-web-plugin，实际=${JSON.stringify((boot.entries || []).map((e) => e.id))}`);
      assert.equal(entry.manageable, true, '宿主注入的条目应为 manageable');
      assert.match(entry.url, /^plugins\/\?\?demo-web-plugin\/client\.js&rev=[0-9a-f]{12}$/, 'entry.url 为官方 combo 形式');
      assert.ok(typeof entry.rev === 'string' && entry.rev.length === 12, 'entry.rev 为 12 位修订号');
      assert.ok(Array.isArray(boot.batches) && boot.batches.some((b) => (b.entries || []).includes('demo-web-plugin')), 'batches 应包含 demo-web-plugin');
      assert.ok(typeof boot.webGraphRev === 'string' && boot.webGraphRev.length > 0, 'payload 应带 webGraphRev');
      pluginRev = entry.rev;
      comboUrl = `${dshInfo.baseUrl}/${entry.url}`;
      // Then：combo 脚本 200 + 官方缓存/安全头，正文含插件标记
      const combo = await fetch(comboUrl);
      assert.equal(combo.status, 200, 'combo 状态码');
      assert.match(combo.headers.get('content-type') || '', /^text\/javascript/, 'combo content-type 为 JavaScript');
      assert.equal(combo.headers.get('cache-control'), 'public, max-age=31536000, immutable', 'combo 缓存头');
      assert.equal(combo.headers.get('x-content-type-options'), 'nosniff', 'combo nosniff 头');
      const comboBody = await combo.text();
      assert.match(comboBody, /__DSH_WEB_PLUGIN_LOADED__/, 'combo 正文应含插件代码');
      // Then：sourceMappingURL 指向的 Indexed Source Map 可访问
      const mapMatch = comboBody.match(/sourceMappingURL=(\S+)/);
      assert.ok(mapMatch, 'combo 末尾应有 sourceMappingURL');
      const mapUrl = new URL(mapMatch[1], dshInfo.baseUrl + '/plugins/').toString();
      const mapRes = await fetch(mapUrl);
      assert.equal(mapRes.status, 200, `source map 状态码 (${mapUrl})`);
      const mapBody = await mapRes.json();
      assert.equal(mapBody.version, 3, 'source map 版本');
      assert.ok(Array.isArray(mapBody.sections) && mapBody.sections.length >= 1, 'Indexed Source Map 应含 sections');
      // Then：浏览器加载页面后真实执行插件脚本
      await H.waitUntil(async () => (await s.page.evaluate(() => window.__DSH_WEB_PLUGIN_LOADED__)) === 1, 20000, '浏览器加载并执行纯 Web 插件');
    });

    await s.step('S2 包资源与懒加载分块：官方缓存/安全头、304 协商、分块 JS 200、缺失与 client.node 分块 404', async () => {
      // Given(前提条件)：插件 rev 已从 boot payload 获取
      assert.ok(pluginRev, 'S1 应已取得插件 rev');
      // When(触发动作)：GET 包资源 SVG
      const svg = await fetch(`${dshInfo.baseUrl}/plugins/demo-web-plugin/assets/logo.svg`);
      // Then(预期结果)：SVG 200 + immutable + ETag + nosniff + CSP
      assert.equal(svg.status, 200, 'SVG 资源状态码');
      assert.equal(svg.headers.get('content-type'), 'image/svg+xml', 'SVG content-type');
      assert.equal(svg.headers.get('cache-control'), 'public, max-age=31536000, immutable', 'SVG 缓存头');
      assert.equal(svg.headers.get('etag'), '"logo.svg"', 'SVG ETag');
      assert.equal(svg.headers.get('x-content-type-options'), 'nosniff', 'SVG nosniff');
      assert.equal(svg.headers.get('content-security-policy'), "script-src 'none'", 'SVG 应附 CSP 禁止脚本');
      assert.match(await svg.text(), /<svg/, 'SVG 正文');
      // When：带 If-None-Match 条件请求
      const negotiated = await fetch(`${dshInfo.baseUrl}/plugins/demo-web-plugin/assets/logo.svg`, { headers: { 'if-none-match': '"logo.svg"' } });
      // Then：304 且无正文
      assert.equal(negotiated.status, 304, 'ETag 命中应返回 304');
      assert.equal((await negotiated.arrayBuffer()).byteLength, 0, '304 响应无正文');
      // When：PNG 资源
      const png = await fetch(`${dshInfo.baseUrl}/plugins/demo-web-plugin/assets/pixel.png`);
      assert.equal(png.status, 200, 'PNG 资源状态码');
      assert.equal(png.headers.get('content-type'), 'image/png', 'PNG content-type');
      assert.equal(png.headers.get('content-security-policy'), null, 'PNG 不应附 SVG CSP');
      assert.deepEqual(Buffer.from(await png.arrayBuffer()), PNG_PIXEL, 'PNG 字节一致');
      // When：懒加载分块 client.lazy.js?rev=<rev>
      const chunk = await fetch(`${dshInfo.baseUrl}/plugins/demo-web-plugin/client.lazy.js?rev=${pluginRev}`);
      // Then：200 JS 且正文含分块内容（被 combo 外壳包裹）
      assert.equal(chunk.status, 200, '懒加载分块状态码');
      assert.match(chunk.headers.get('content-type') || '', /^text\/javascript/, '分块 content-type');
      assert.match(await chunk.text(), /__DSH_WEB_PLUGIN_LAZY_MARKER__/, '分块正文应含分块代码');
      // When：缺失资源与 Node 专用分块
      const missing = await fetch(`${dshInfo.baseUrl}/plugins/demo-web-plugin/assets/missing.svg`);
      assert.equal(missing.status, 404, '未声明/缺失资源应 404');
      const nodeChunk = await fetch(`${dshInfo.baseUrl}/plugins/demo-web-plugin/client.node.js?rev=${pluginRev}`);
      assert.equal(nodeChunk.status, 404, 'client.node.js 不应对外提供');
    });

    await s.step('S3 安全边界与旧路由：POST 405、HEAD 空体、路径穿越 404、旧 /plugins/external 404、未知包 404', async () => {
      // When(触发动作)：对 combo URL 发 POST / HEAD
      const post = await fetch(comboUrl, { method: 'POST', body: 'x' });
      // Then(预期结果)：POST 405 + Allow + nosniff
      assert.equal(post.status, 405, 'POST /plugins 应 405');
      assert.equal(post.headers.get('allow'), 'GET, HEAD', '405 应带 Allow: GET, HEAD');
      assert.equal(post.headers.get('x-content-type-options'), 'nosniff', '405 应带 nosniff');
      const head = await fetch(comboUrl, { method: 'HEAD' });
      assert.equal(head.status, 200, 'HEAD combo 应 200');
      assert.equal((await head.arrayBuffer()).byteLength, 0, 'HEAD 无正文');
      // When：路径穿越与编码穿越
      const traversalPaths = [
        '/plugins/../profiles/web/package.json',
        '/plugins/%2e%2e/profiles/web/package.json',
        '/plugins/..%2fprofiles/web/package.json',
        '/plugins/demo-web-plugin/..%5cpackage.json',
      ];
      for (const p of traversalPaths) {
        const res = await rawGet(dshInfo.port, p);
        assert.equal(res.status, 404, `穿越路径应 404: ${p} -> ${res.status}`);
      }
      // When：旧 /plugins/external 路由与未知包
      const legacy = await fetch(`${dshInfo.baseUrl}/plugins/external/demo-web-plugin.js`);
      assert.equal(legacy.status, 404, '旧 /plugins/external 路由应 404');
      const unknown = await fetch(`${dshInfo.baseUrl}/plugins/unknown-pkg/client.js?rev=${pluginRev}`);
      assert.equal(unknown.status, 404, '未知包资源应 404');
    });

    await s.step('S4 停用/重新启用热重载：资源 404→200，boot entries/availableEntries 变化，宿主不重启', async () => {
      // Given(前提条件)：记录宿主 ready 次数与 plugins.json 路径
      const beforeReady = await readyCount();
      assert.ok(beforeReady >= 1, '宿主应已 ready');
      const pluginsPath = path.join(dshInfo.home, 'profiles/web/plugins.json');
      const rows = JSON.parse(fs.readFileSync(pluginsPath, 'utf8'));
      const target = rows.find((row) => row && (row.id === 'demo-web-plugin' || row.package === 'demo-web-plugin'));
      assert.ok(target, 'plugins.json 应包含 demo-web-plugin 行');
      // When(触发动作)：把该行 disabled 改为 true
      target.disabled = true;
      fs.writeFileSync(pluginsPath, JSON.stringify(rows, null, 2));
      // Then：禁用图的 /plugins 资源直接 404
      await H.waitUntil(async () => (await fetch(comboUrl)).status === 404, 30000, '停用后 combo 资源 404');
      // Then：boot entries 移除该插件，availableEntries 保留
      await waitBootEntry(false, 'demo-web-plugin', '停用后 boot payload 移除 demo-web-plugin');
      const disabledBoot = await loadBoot();
      assert.equal((disabledBoot.entries || []).some((e) => e.id === 'demo-web-plugin'), false, '停用后 entries 不应含 demo-web-plugin');
      assert.ok((disabledBoot.availableEntries || []).some((e) => e.id === 'demo-web-plugin'), '停用后 availableEntries 仍应保留 demo-web-plugin');
      // Then：宿主未重启（本地热重载）
      assert.equal(await readyCount(), beforeReady, '停用热重载不应重启宿主进程');
      // When(触发动作)：恢复 disabled:false
      target.disabled = false;
      fs.writeFileSync(pluginsPath, JSON.stringify(rows, null, 2));
      // Then：资源恢复 200 且 boot entries 恢复包含
      await H.waitUntil(async () => (await fetch(comboUrl)).status === 200, 30000, '恢复启用后 combo 资源 200');
      await waitBootEntry(true, 'demo-web-plugin', '恢复后 boot payload 重新包含 demo-web-plugin');
      const enabledBoot = await loadBoot();
      assert.ok((enabledBoot.entries || []).some((e) => e.id === 'demo-web-plugin'), '恢复后 entries 应重新包含 demo-web-plugin');
      assert.equal(await readyCount(), beforeReady, '恢复热重载不应重启宿主进程');
    });

    await s.step('S5 混合插件（bundle + Web client）：/api 路由 200，combo 加载，插件列表可见', async () => {
      // When(触发动作)：CLI 安装混合插件夹具
      const add = cli(['add', hybridDir]);
      assert.equal(add.status, 0, `CLI add 退出码: ${add.stdout}${add.stderr}`);
      assert.match(add.stdout, /installed demo-hybrid-plugin/, '安装输出应包含插件名');
      // Then：宿主日志加载该行并 ready
      await waitHostLog((log) => log.includes('loaded plugin row demo-hybrid-plugin') && log.includes('ready port='), '宿主加载 demo-hybrid-plugin');
      // Then：Node 半部 /api 路由经代理返回 200
      const ping = await fetch(`${dshInfo.baseUrl}/api/demo-hybrid-plugin/ping`);
      assert.equal(ping.status, 200, '/api/demo-hybrid-plugin/ping 状态码');
      const body = await ping.json();
      assert.equal(body.ok, true, '/api 响应 ok');
      assert.equal(body.from, 'hybrid', '/api 响应来自混合插件');
      // Then：boot payload 同时包含其 Web 半部 entry，combo 200
      await waitBootEntry(true, 'demo-hybrid-plugin', 'boot payload 注入 demo-hybrid-plugin');
      const boot = await loadBoot();
      const entry = (boot.entries || []).find((row) => row.id === 'demo-hybrid-plugin');
      assert.ok(entry, 'boot.entries 应含 demo-hybrid-plugin');
      const combo = await fetch(`${dshInfo.baseUrl}/${entry.url}`);
      assert.equal(combo.status, 200, '混合插件 combo 状态码');
      assert.match(await combo.text(), /__DSH_HYBRID_CLIENT_LOADED__/, 'combo 含混合插件客户端代码');
      // Then：浏览器加载后客户端执行
      await H.waitUntil(async () => (await s.page.evaluate(() => window.__DSH_HYBRID_CLIENT_LOADED__)) === 1, 20000, '浏览器执行混合插件客户端');
      // Then：插件列表页可见 demo-hybrid-plugin
      const modal = await openPluginInventory();
      await modal.locator('section[data-plugin-scope="global"]').getByText('demo-hybrid-plugin').first().waitFor({ state: 'visible', timeout: 20000 });
    });

    await s.finalize(null);
  } catch (error) {
    await s.finalize(error);
  }
})();