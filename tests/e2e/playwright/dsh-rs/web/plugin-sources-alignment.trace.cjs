/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：插件安装来源对齐官方 RC（feature=plugin-sources-alignment）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/plugin-sources-alignment/trace.zip
 *
 * 场景：
 *   S1 本地目录 /home/user/dsh-context-local：卸载干净 → 插件中心安装 → 重启 → Web 对话与上下文插件视图正常
 *   S2 GitHub github:bowenliang123/dsh-context：同上
 *   S3 npm dsh-context：同上
 *   S4 CLI `dsh plugin --profile web add dsh-context`：卸载干净 → CLI 安装 → 重启 → Web 对话与上下文插件视图正常
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'plugin-sources-alignment';
const CONTEXT_TAB_RE = /^(上下文|Context)$/;
const CONTEXT_VIEW_TEXT_RE = /上下文统计|当前上下文|时间线|上下文已用|Context Stats|Current Context|Context Timeline|Context Events/;
const PROFILE_PACKAGE = 'profiles/web/package.json';
const PROFILE_PLUGINS = 'profiles/web/plugins.json';
const PLUGIN_NODE_DIR = 'profiles/web/node_modules/dsh-context';

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let server;
    let settings;
    let env;
    let fake;

    function statHome(rel) {
      const p = path.join(server.home, rel);
      try {
        const st = fs.lstatSync(p);
        return { exists: true, isSymlink: st.isSymbolicLink(), isDirectory: st.isDirectory(), size: st.size };
      } catch (_) {
        return { exists: false, isSymlink: false, isDirectory: false, size: 0 };
      }
    }

    function cli(args) {
      return H.runCli(['plugin', '--profile', 'web', ...args], env);
    }

    function assertCleanProfile() {
      const pkg = H.readHomeFile(server.home, PROFILE_PACKAGE);
      if (pkg !== null) {
        const doc = JSON.parse(pkg);
        assert.equal(doc.dependencies && doc.dependencies['dsh-context'], undefined, '卸载后 dependencies 不应含 dsh-context');
        const bundles = doc.dsh && doc.dsh.profile && doc.dsh.profile.bundles;
        if (Array.isArray(bundles)) assert.ok(!bundles.includes('dsh-context'), '卸载后 bundles 不应含 dsh-context');
      }
      const plugins = H.readHomeFile(server.home, PROFILE_PLUGINS);
      if (plugins !== null) {
        const entries = JSON.parse(plugins);
        const hit = (Array.isArray(entries) ? entries : []).filter((e) => e && (e.id === 'dsh-context' || e.id === 'web:dsh-context'));
        assert.equal(hit.length, 0, '卸载后 plugins.json 不应含 dsh-context 记录');
      }
      const st = statHome(PLUGIN_NODE_DIR);
      assert.equal(st.exists, false, '卸载后 node_modules/dsh-context 应不存在');
    }

    function removeMissingViaCliAndAssertClean() {
      // 对齐官方 pnpm：全新 profile 无 dependencies 时 remove 退出 1 并报缺失依赖错误
      const result = cli(['remove', 'dsh-context']);
      assert.equal(result.error, null, 'remove CLI 执行错误');
      assert.equal(result.status, 1, `全新 profile remove CLI 退出码应为 1（stdout=${result.stdout} stderr=${result.stderr}）`);
      assert.match(
        `${result.stdout}\n${result.stderr}`,
        // 全新 profile 已带内置插件依赖（dsh-artifacts 等），pnpm 对缺失依赖的官方文案会带 Available dependencies 列表
        /\[ERR_PNPM_CANNOT_REMOVE_MISSING_DEPS\] Cannot remove 'dsh-context': (?:project has no dependencies of any kind|no such dependency found)/,
        `remove CLI 应输出与官方一致的缺失依赖错误（stdout=${result.stdout} stderr=${result.stderr}）`,
      );
      assertCleanProfile();
    }

    function assertInstalledProfile(sourceKind) {
      const dir = statHome(PLUGIN_NODE_DIR);
      assert.equal(dir.exists, true, 'node_modules/dsh-context 应存在');
      assert.equal(dir.isSymlink, false, 'node_modules/dsh-context 应为真实目录而非符号链接');
      assert.equal(dir.isDirectory, true, 'node_modules/dsh-context 应为目录');
      const client = statHome(`${PLUGIN_NODE_DIR}/lib/client.js`);
      assert.equal(client.exists, true, 'dsh-context lib/client.js 应存在');
      assert.ok(client.size > 1000000, `dsh-context client.js 大小应 >1MB，实际 ${client.size}`);
      const host = statHome(`${PLUGIN_NODE_DIR}/lib/index.js`);
      assert.equal(host.exists, true, 'dsh-context lib/index.js 应存在');
      assert.ok(host.size > 100000, `dsh-context host index.js 大小应 >100KB，实际 ${host.size}`);
      const pkgText = H.readHomeFile(server.home, PROFILE_PACKAGE);
      assert.ok(typeof pkgText === 'string', 'profile package.json 应存在');
      const doc = JSON.parse(pkgText);
      const dep = doc.dependencies && doc.dependencies['dsh-context'];
      assert.ok(typeof dep === 'string' && dep.length > 0, 'dependencies 应记录 dsh-context');
      if (sourceKind === 'local') assert.match(dep, /^file:\/home\/user\/dsh-context-local$/, '本地目录来源应记录为 file: 路径');
      if (sourceKind === 'github') assert.match(dep, /bowenliang123\/dsh-context|github:/, 'GitHub 来源应记录 github/bowenliang123 仓库');
      if (sourceKind === 'npm' || sourceKind === 'cli') assert.match(dep, /dsh-context|^\^?\d+\.\d+\.\d+/, 'npm 来源应记录 dsh-context 版本范围');
      const bundles = doc.dsh && doc.dsh.profile && doc.dsh.profile.bundles;
      assert.ok(Array.isArray(bundles) && bundles.includes('dsh-context'), 'dsh.profile.bundles 应包含 dsh-context');
      const pluginsText = H.readHomeFile(server.home, PROFILE_PLUGINS);
      assert.ok(typeof pluginsText === 'string', 'plugins.json 应存在');
      const entries = JSON.parse(pluginsText);
      const entry = (Array.isArray(entries) ? entries : []).find((e) => e && e.id === 'dsh-context');
      assert.ok(entry && typeof entry === 'object', 'plugins.json 应记录 dsh-context');
      assert.equal(entry.disabled, false, 'dsh-context 不应被禁用');
    }

    async function openPluginCenter() {
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      // When(触发动作)：点击侧边栏「插件」按钮打开插件中心，再打开「添加插件」对话框
      const pluginsBtn = s.page.getByRole('button', { name: /^\s*插件\s*$/ }).first();
      await pluginsBtn.waitFor({ state: 'visible', timeout: 15000 });
      await pluginsBtn.evaluate((el) => el.click());
      const addBtn = s.page.locator('button[aria-label="添加插件"]').first();
      await addBtn.waitFor({ state: 'visible', timeout: 15000 });
      await addBtn.evaluate((el) => el.click());
      const dialog = s.page.getByRole('dialog', { name: /添加插件/ }).last();
      await dialog.waitFor({ state: 'visible', timeout: 15000 });
      await dialog.getByRole('heading', { name: /^\s*安装与移除\s*$/ }).waitFor({ state: 'visible', timeout: 10000 });
      return dialog;
    }

    async function confirmWebInstall(source) {
      const dialog = s.page.getByRole('dialog', { name: /添加插件/ }).last();
      const input = dialog.locator('label').filter({ hasText: /插件来源/ }).locator('input');
      await input.waitFor({ state: 'visible', timeout: 10000 });
      await input.fill(source);
      const checkBtn = dialog.getByRole('button', { name: /^\s*检查操作\s*$/ });
      await checkBtn.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await checkBtn.isEnabled(), true, '检查操作按钮应可用');
      await checkBtn.click();
      await dialog.getByText('插件将在浏览器中运行；确认信任此来源并安装？').waitFor({ state: 'visible', timeout: 10000 });
      const confirmBtn = dialog.getByRole('button', { name: /^\s*确认\s*$/ });
      await confirmBtn.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await confirmBtn.isEnabled(), true, '确认按钮应可用');
      await confirmBtn.click();
      // Then(预期结果)：安装完成；若来源含 git prepare 构建脚本，先出现待批准告警，点击「允许这些脚本并重试」后完成
      const status = dialog.locator('[role="status"]').filter({ hasText: /^\s*已完成\s*$/ }).first();
      const approveBtn = dialog.getByRole('button', { name: /允许这些脚本并重试/ });
      await H.waitUntil(async () => (await status.isVisible().catch(() => false)) || (await approveBtn.isVisible().catch(() => false)), 120000, '安装完成或出现构建脚本待批准');
      if (await approveBtn.isVisible().catch(() => false)) {
        const pendingAlert = dialog.locator('[role="alert"]').filter({ hasText: /待批准/ }).first();
        await pendingAlert.waitFor({ state: 'visible', timeout: 10000 });
        const alertText = await pendingAlert.innerText();
        assert.match(alertText, /构建脚本待批准/, '待批准告警文案可见');
        assert.match(alertText, /dsh-context/, '待批准告警列出 dsh-context');
        await approveBtn.click();
      }
      try {
        await status.waitFor({ state: 'visible', timeout: 360000 });
      } catch (e) {
        const txt = await dialog.innerText().catch(() => '');
        console.log('INSTALL_DIALOG_TEXT', txt.slice(0, 1200));
        throw e;
      }
      await H.waitUntil(async () => (await dialog.locator('[role="alert"]').count()) === 0, 10000, '安装完成后错误告警消失');
    }

    async function adoptWorkspace(workspaceName) {
      await s.page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
      await s.page.getByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).first().click();
      await s.page.getByRole('button', { name: new RegExp(`^\\s*${workspaceName}\\s*$`) }).first().click();
      await s.page.getByRole('button', { name: /^(Open|打开)$/ }).click();
      await s.page.getByRole('button', { name: /^\s*(添加|Add)\s*$/ }).last().click();
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
    }

    async function assertNoContextFailures() {
      const raw = await s.page.evaluate(() => window.__DSH_PLUGIN_FAILURES__);
      const list = Array.isArray(raw) ? raw : [];
      const hit = list.filter((f) => /dsh-context/i.test(`${f && f.id ? f.id : ''} ${f && f.message ? f.message : ''} ${String(f)}`));
      assert.equal(hit.length, 0, `dsh-context 不应出现在插件启动失败列表: ${JSON.stringify(hit)}`);
    }

    async function assertContextTabVisible() {
      const tab = s.page.locator('button').filter({ hasText: CONTEXT_TAB_RE }).first();
      await tab.waitFor({ state: 'visible', timeout: 15000 });
      const box = await tab.boundingBox();
      assert.ok(box && box.width > 0 && box.height > 0, '上下文标签应可见');
      return tab;
    }

    async function restartInstance() {
      const oldHome = server.home;
      const oldBaseUrl = server.baseUrl;
      const oldPid = server.pid;
      const oldPort = server.port;
      await server.info.stop();
      const next = await s.dsh({ label: 'plugin-sources-restart', home: oldHome, homeBase: server.homeBase, port: oldPort, settings, env });
      assert.equal(next.home, oldHome, '重启后沿用同一临时 DSH_HOME');
      assert.equal(next.baseUrl, oldBaseUrl, '重启后沿用同一端口保持同源');
      assert.notEqual(next.pid, oldPid, '重启后是新的 dsh 进程');
      server = { ...server, info: next, pid: next.pid, baseUrl: next.baseUrl, port: next.port };
    }

    async function verifyConversationReady() {
      // 等 Node 插件宿主就绪、把 dsh-context 写入首页 boot 清单后再打开页面（否则首屏拿不到插件客户端，缺少 Context 标签）
      await H.waitUntil(async () => {
        try {
          const html = await (await fetch(`${server.baseUrl}/`)).text();
          const match = html.match(/window\.__DSH_BOOT__=(\{.*?\});<\/script>/s);
          if (!match) return false;
          const boot = JSON.parse(match[1]);
          return (boot.entries || []).some((entry) => entry && entry.id === 'dsh-context');
        } catch (_) { return false; }
      }, 30000, '首页 boot 清单包含 dsh-context');
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await assertNoContextFailures();
      await adoptWorkspace(server.workspaceName);
      // Then：dsh-context 宿主半部 version 接口就绪
      let res;
      let body;
      let lastErr;
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          res = await fetch(`${server.baseUrl}/api/dsh-context/version`, {
            method: 'POST', headers: { 'content-type': 'application/json', connection: 'close' }, body: '{}',
          });
          body = await res.json();
          break;
        } catch (e) {
          lastErr = e;
          await H.sleep(400);
        }
      }
      if (!body) throw lastErr || new Error('dsh-context version 请求失败');
      assert.equal(res.status, 200, 'dsh-context version 状态码');
      assert.equal(body && body.ok, true, 'dsh-context 宿主半部 version 应返回 ok:true');
      assert.equal(body.value && body.value.ready, true, 'dsh-context 应 ready');
      assert.equal(body.value && body.value.failed, false, 'dsh-context 不应 failed');
      assert.match(String((body.value && body.value.current) || ''), /\d+\.\d+\.\d+/, 'dsh-context 应返回版本');
      // When：新会话发送消息，等待本地 fake SSE 的 4 段回复全部完成
      const newBtn = s.page.locator('button').filter({ hasText: /New Session|新会话/ }).first();
      await newBtn.waitFor({ state: 'visible', timeout: 15000 });
      await newBtn.click();
      const input = s.page.locator('[data-composer-input]:not([readonly])');
      await input.waitFor({ state: 'visible', timeout: 15000 });
      await input.fill('请回复一条用于 dsh-context 上下文验证的消息');
      const sendBtn = s.page.getByRole('button', { name: /Send message|发送消息/ }).first();
      await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
      await sendBtn.click();
      await s.page.getByText(/第4段：模型 glm-4-flash 回复的流式测试内容/).first().waitFor({ state: 'visible', timeout: 30000 });
      await sendBtn.waitFor({ state: 'visible', timeout: 10000 });
      await assertNoContextFailures();
      await assertContextTabVisible();
    }

    async function openContextView() {
      const tab = await assertContextTabVisible();
      await tab.click();
      // Then：dsh-context 的上下文视图（ContextView）可见
      await H.waitUntil(async () => {
        const text = await s.page.locator('body').innerText().catch(() => '');
        return CONTEXT_VIEW_TEXT_RE.test(text);
      }, 30000, '渲染 dsh-context 上下文视图内容');
      await s.page.getByText(CONTEXT_VIEW_TEXT_RE).first().waitFor({ state: 'visible', timeout: 15000 });
      await assertNoContextFailures();
    }

    function makeEnv(home, homeBase) {
      return {
        DSH_HOME: home,
        HOME: homeBase,
        FAKE_KEY: 'fake',
        NO_PROXY: '127.0.0.1,127.0.0.1,localhost',
        no_proxy: '127.0.0.1,localhost',
        DSH_NODE_HOST_DIR: process.env.DSH_NODE_HOST_DIR || '/home/user/.dsh/node-host',
      };
    }

    async function startFreshInstance(label) {
      const home = fs.mkdtempSync(path.join(os.tmpdir(), `dsh-pw-sources-${label}-home-`));
      const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), `dsh-pw-sources-${label}-base-`));
      const workspaceName = `ws-${Date.now()}`;
      fs.mkdirSync(path.join(homeBase, workspaceName), { recursive: true });
      const port = await H.findFreePort();
      const envForInstance = makeEnv(home, homeBase);
      env = envForInstance;
      const info = await s.dsh({ label: `sources-${label}`, home, homeBase, port, settings, env: envForInstance });
      server = {
        info, home, homeBase, port, pid: info.pid, baseUrl: info.baseUrl, workspaceName,
      };
      fs.mkdirSync(path.join(homeBase, workspaceName), { recursive: true });
    }

    await s.step('准备：启动 fake 回显 SSE + 生成各场景共享的 dsh 设置', async () => {
      fake = await H.startFakeStreamServerEcho({ chunks: 4, chunkMs: 5 });
      s.track(() => fake.close());
      settings = {
        'llm-deepseek': {
          api: 'openai-completions',
          baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
          apiKeyEnv: 'FAKE_KEY',
          models: [{ id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] }],
        },
        'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
      };
    });

    const scenarios = [
      { key: 'S1', label: 'local', kind: 'local', source: '/home/user/dsh-context-local', cli: false },
      { key: 'S2', label: 'github', kind: 'github', source: 'github:bowenliang123/dsh-context', cli: false },
      { key: 'S3', label: 'npm', kind: 'npm', source: 'dsh-context', cli: false },
      { key: 'S4', label: 'cli', kind: 'cli', source: null, cli: true },
    ];
    const onlyScenarios = process.env.PLUGIN_SOURCES_ONLY ? process.env.PLUGIN_SOURCES_ONLY.split(',') : null;
    for (const sc of scenarios) {
      if (onlyScenarios && !onlyScenarios.includes(sc.key)) continue;
      await s.step(`${sc.key} ${sc.cli ? 'CLI 安装 dsh-context' : `安装来源 ${sc.source}`}：卸载干净 → 安装 → 重启验证 Web 对话与上下文插件`, async () => {
        // Given(前提条件)：全新实例打开插件中心，先断言全新 profile 卸载对齐官方缺失依赖错误且无残留
        await startFreshInstance(sc.label);
        await openPluginCenter();
        removeMissingViaCliAndAssertClean();
        // When(触发动作)：通过 Web 插件中心安装（或 CLI 安装）
        if (sc.cli) {
          const result = cli(['add', 'dsh-context']);
          assert.equal(result.error, null, 'add CLI 执行错误');
          assert.equal(result.status, 0, `add CLI 退出码（stdout=${result.stdout} stderr=${result.stderr}）`);
          assert.match(`${result.stdout}\n${result.stderr}`, /installed dsh-context|已安装|dsh-context/, 'add CLI 输出');
        } else {
          await confirmWebInstall(sc.source);
        }
        assertInstalledProfile(sc.kind);
        // Then(预期结果)：重启后 Web 对话与 dsh-context 上下文视图正常
        await restartInstance();
        await verifyConversationReady();
        await openContextView();
      }, 480000);
    }

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();