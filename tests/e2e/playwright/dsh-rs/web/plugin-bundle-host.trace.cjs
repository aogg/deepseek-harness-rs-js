/**
 * E2E 测试：bundle 插件与内嵌 Node 插件宿主（feature=plugin-bundle-host）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/plugin-bundle-host/trace.zip
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 *
 * BDD 场景：
 *   S1 安装预检失败回滚（坏 bundle patch 不落清单、不残留 node_modules）
 *   S2 安装纯 Node Host bundle 插件并验证 /api/<plugin>/* 路由代理与插件清单可见
 *   S3 停用插件行后宿主跳过与路由拒绝，恢复启用后重新拉起
 *   S4 安装 dsh-context 双端插件并验证 /api/dsh-context/version 真实响应
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'plugin-bundle-host';
process.env.DSH_NODE_BIN = process.env.DSH_NODE_BIN || '/opt/nodejs/22/bin/node';
process.env.PATH = `/opt/nodejs/22/bin:/opt/vm/preinstall/npm-global/bin:${process.env.PATH || ''}`;

function writeFixture(dir, files) {
  for (const [relative, content] of Object.entries(files)) {
    const target = path.join(dir, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}

function nodeBundleFixture(root) {
  writeFixture(root, {
    'package.json': JSON.stringify({
      name: 'demo-node-bundle',
      version: '1.0.0',
      type: 'module',
      main: 'index.js',
      exports: { '.': './index.js' },
      dsh: { bundle: { patch: './cordis.patch.yml' } },
    }),
    'cordis.patch.yml': '- insert:\n    - id: demo-node-bundle\n      name: demo-node-bundle\n',
    'index.js': `export const name = 'demo-node-bundle'
export const inject = ['dsh', 'connection']
export function apply(ctx) {
  ctx.effect(() => ctx.dsh.tools.register({ name: 'demo_echo', description: 'Echo', parameters: { type: 'object', properties: { text: { type: 'string' } } } }, async (args) => ({ echoed: args.text })), 'tool')
  ctx.effect(() => ctx.connection.fetch.register({
    path: '/api/demo-node-bundle/ping',
    methods: ['GET', 'POST'],
    async fetch(request) {
      const before = await ctx.dsh.storage.get('ping-count')
      const count = (before || 0) + 1
      await ctx.dsh.storage.set('ping-count', count)
      return Response.json({ ok: true, method: request.method, count, hostPid: process.pid })
    },
  }), 'route')
}
`,
  });
}

function badBundleFixture(root) {
  writeFixture(root, {
    'package.json': JSON.stringify({
      name: 'broken-bundle',
      version: '1.0.0',
      type: 'module',
      main: 'index.js',
      exports: { '.': './index.js' },
      dsh: { bundle: { patch: './missing.cordis.patch.yml' } },
    }),
    'index.js': 'export function apply() {}\n',
  });
}

(async () => {
  const s = await H.openFeature(__filename);
  const tempRoot = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'dsh-plugin-host-fixture-'));
  s.trackDir(tempRoot);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dshInfo;
    let env;

    function cli(args) {
      return H.runCli(['plugin', '--profile', 'web', ...args], env);
    }

    async function inventoryEntries() {
      const res = await fetch(`${dshInfo.baseUrl}/api/pluginInventory.list`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'client-request', rpcId: `inv-${Date.now()}`, method: 'pluginInventory.list', payload: {} }),
      });
      assert.equal(res.status, 200, 'pluginInventory.list 状态码');
      const body = await res.json();
      return ((body.result && body.result.value && body.result.value.entries) || []);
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

    async function hostLog() {
      try {
        return fs.readFileSync(path.join(dshInfo.home, 'cache/node-plugin-host.log'), 'utf8');
      } catch {
        return '';
      }
    }

    async function waitHostLog(predicate, label, timeoutMs = 30000) {
      await H.waitUntil(async () => predicate(await hostLog()), timeoutMs, label);
    }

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
    });

    const brokenDir = path.join(tempRoot, 'broken-bundle');
    const nodeBundleDir = path.join(tempRoot, 'demo-node-bundle');
    badBundleFixture(brokenDir);
    nodeBundleFixture(nodeBundleDir);

    await s.step('S1 安装预检失败回滚：坏 bundle patch 不写入依赖与 node_modules，插件列表不变', async () => {
      // Given(前提条件)：全新 profile，安装前记录依赖与插件清单
      await openPluginInventory();
      const beforeEntries = await inventoryEntries();
      // When(触发动作)：CLI 安装 patch 文件缺失的 bundle 插件
      const add = cli(['add', brokenDir]);
      // Then(预期结果)：非零退出并给出 bundle patch 缺失错误
      assert.notEqual(add.status, 0, `坏 bundle 安装应失败: ${add.stdout}${add.stderr}`);
      assert.match(`${add.stdout}${add.stderr}`, /bundle patch/i, '错误信息应提及 bundle patch');
      // Then：profile 清单未新增依赖，node_modules 未残留安装包
      const manifest = JSON.parse(H.readHomeFile(dshInfo.home, 'profiles/web/package.json'));
      assert.equal((manifest.dependencies || {})['broken-bundle'], undefined, '坏插件不应写入 dependencies');
      assert.equal(fs.existsSync(path.join(dshInfo.home, 'profiles/web/node_modules/broken-bundle')), false, '坏插件不应残留在 node_modules');
      const afterEntries = await inventoryEntries();
      assert.equal(afterEntries.some((entry) => entry.entryId === 'broken-bundle'), false, '插件清单不应包含坏插件');
      assert.equal(afterEntries.length, beforeEntries.length, '插件清单数量不变');
    });

    await s.step('S2 安装纯 Node Host bundle：宿主就绪、路由代理 200、插件清单页面可见', async () => {
      // Given(前提条件)：安装前依赖不含 demo-node-bundle
      const manifestBefore = JSON.parse(H.readHomeFile(dshInfo.home, 'profiles/web/package.json'));
      assert.equal((manifestBefore.dependencies || {})['demo-node-bundle'], undefined);
      // When(触发动作)：CLI 安装纯 Node Host bundle（无 Web client 入口）
      const add = cli(['add', nodeBundleDir]);
      assert.equal(add.status, 0, `CLI add 退出码: ${add.stdout}${add.stderr}`);
      assert.match(add.stdout, /installed demo-node-bundle/, '安装输出应包含插件名');
      // Then：plugins.json 出现包级/行级条目，依赖写入 file:
      const pluginsJson = JSON.parse(H.readHomeFile(dshInfo.home, 'profiles/web/plugins.json'));
      const row = pluginsJson.find((entry) => entry && entry.id === 'demo-node-bundle');
      assert.ok(row, 'plugins.json 应包含 demo-node-bundle 行');
      assert.equal(row.package, 'demo-node-bundle', '行条目应带 package 字段');
      assert.equal(row.disabled, false, '安装后默认启用');
      // Then：Node 插件宿主加载该行并 ready
      await waitHostLog((log) => log.includes('loaded plugin row demo-node-bundle') && log.includes('ready port='), '宿主加载 demo-node-bundle 并 ready');
      // Then：代理路由返回插件 JSON，第二次请求验证宿主存储桥自增
      const first = await fetch(`${dshInfo.baseUrl}/api/demo-node-bundle/ping`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
      assert.equal(first.status, 200, '代理路由首次状态码');
      const firstBody = await first.json();
      assert.equal(firstBody.ok, true, '插件路由 ok');
      assert.equal(firstBody.count, 1, '首次 ping 计数为 1');
      const second = await fetch(`${dshInfo.baseUrl}/api/demo-node-bundle/ping`, { method: 'GET' });
      assert.equal(second.status, 200, '代理路由二次状态码');
      const secondBody = await second.json();
      assert.equal(secondBody.count, 2, '存储桥持久化计数并自增为 2');
      // Then：界面插件列表「全局插件」显示 demo-node-bundle
      const modal = await openPluginInventory();
      const section = modal.locator('section[data-plugin-scope="global"]');
      await section.getByText('demo-node-bundle').first().waitFor({ state: 'visible', timeout: 20000 });
      const entries = await inventoryEntries();
      const inventory = entries.find((entry) => entry.entryId === 'demo-node-bundle');
      assert.ok(inventory, 'pluginInventory.list 应包含 demo-node-bundle');
      assert.equal(inventory.enabled, true, '清单中该插件为启用状态');
    });

    await s.step('S3 停用插件行：HMR 后宿主跳过且路由拒绝；恢复启用后路由重新可用', async () => {
      const pluginsPath = path.join(dshInfo.home, 'profiles/web/plugins.json');
      // Given(前提条件)：记录当前宿主 ready 次数
      const readyCount = async () => ((await hostLog()).match(/ready port=/g) || []).length;
      const beforeReady = await readyCount();
      // When(触发动作)：夹具把 demo-node-bundle 行改为 disabled:true，触发 HMR
      const rows = JSON.parse(fs.readFileSync(pluginsPath, 'utf8'));
      for (const row of rows) {
        if (row && row.id === 'demo-node-bundle') row.disabled = true;
      }
      fs.writeFileSync(pluginsPath, JSON.stringify(rows, null, 2));
      // Then：路由不再返回插件 200 响应（插件被停用，Rust 不转发到宿主）
      await H.waitUntil(async () => {
        const res = await fetch(`${dshInfo.baseUrl}/api/demo-node-bundle/ping`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).catch(() => null);
        return res && res.status !== 200;
      }, 30000, '停用后路由不再返回 200');
      const disabledRes = await fetch(`${dshInfo.baseUrl}/api/demo-node-bundle/ping`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
      assert.notEqual(disabledRes.status, 200, '停用后代理路由状态码不应为 200');
      // When(触发动作)：恢复 disabled:false 并重建插件列表页
      for (const row of rows) {
        if (row && row.id === 'demo-node-bundle') row.disabled = false;
      }
      fs.writeFileSync(pluginsPath, JSON.stringify(rows, null, 2));
      // Then：路由恢复 200，且宿主重新拉起 ready，计数从落盘存储延续为 3
      await H.waitUntil(async () => {
        const res = await fetch(`${dshInfo.baseUrl}/api/demo-node-bundle/ping`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).catch(() => null);
        return res && res.status === 200;
      }, 30000, '恢复启用后路由返回 200');
      const restored = await (await fetch(`${dshInfo.baseUrl}/api/demo-node-bundle/ping`, { method: 'GET' })).json();
      assert.equal(restored.ok, true, '恢复后插件响应 ok');
      assert.equal(restored.count, 4, '存储桥跨宿主重启延续计数');
      assert.ok((await readyCount()) >= beforeReady, '宿主 ready 日志计数不回退');
      const modal = await openPluginInventory();
      await modal.locator('section[data-plugin-scope="global"]').getByText('demo-node-bundle').first().waitFor({ state: 'visible', timeout: 20000 });
    });

    await s.step('S4 安装 dsh-context 双端插件：宿主加载并注册 /api/dsh-context/*，真实路由返回 200', async () => {
      // Given(前提条件)：dsh-context 本地源码包存在
      const source = process.env.DSH_CONTEXT_SOURCE || '/home/user/dsh-context-local';
      assert.ok(fs.existsSync(path.join(source, 'package.json')), `dsh-context 源码目录不存在: ${source}`);
      // When(触发动作)：CLI 安装本地 dsh-context（bundle patch + Web client）
      const add = cli(['add', source]);
      assert.equal(add.status, 0, `dsh-context 安装退出码: ${add.stdout}${add.stderr}`);
      assert.match(add.stdout, /installed dsh-context/, '安装输出包含 dsh-context');
      // Then：plugins.json 包含 dsh-context 行，bundle 注册写入 profile manifest
      const pluginsJson = JSON.parse(H.readHomeFile(dshInfo.home, 'profiles/web/plugins.json'));
      assert.ok(pluginsJson.some((entry) => entry && entry.id === 'dsh-context' && entry.package === 'dsh-context'), 'plugins.json 应包含 dsh-context');
      const manifest = JSON.parse(H.readHomeFile(dshInfo.home, 'profiles/web/package.json'));
      assert.ok((manifest.dsh?.profile?.bundles || []).includes('dsh-context'), 'dsh.profile.bundles 应包含 dsh-context');
      // Then：宿主日志显示加载 dsh-context、注册路由并 ready
      await waitHostLog((log) => log.includes('loaded plugin row dsh-context') && log.includes('/api/dsh-context/version') && log.includes('ready port='), '宿主加载 dsh-context 并注册路由', 45000);
      // Then：真实路由经代理返回 200 与版本数据
      const res = await fetch(`${dshInfo.baseUrl}/api/dsh-context/version`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
      assert.equal(res.status, 200, 'dsh-context version 路由状态码');
      const body = await res.json();
      assert.equal(body.ok, true, 'dsh-context version 响应 ok');
      assert.equal(body.value && body.value.ready, true, 'dsh-context version 响应应含 ready:true');
      assert.equal(typeof body.value.current, 'string', 'dsh-context version 响应应含 current 版本');
      // Then：界面插件列表出现 dsh-context
      const modal = await openPluginInventory();
      await modal.locator('section[data-plugin-scope="global"]').getByText('dsh-context').first().waitFor({ state: 'visible', timeout: 20000 });
    });

    await s.finalize(null);
  } catch (error) {
    await s.finalize(error);
  }
})();