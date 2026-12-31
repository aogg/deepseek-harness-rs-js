/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：插件市场（plugin-market）与插件热重载（HMR）对齐（feature=plugin-market-hmr）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/plugin-market-hmr/trace.zip
 *
 * BDD 场景：
 *   S1 市场索引配置、关键词搜索与空/非法索引负向
 *   S2 条目详情：详情面板展示标题与版本
 *   S3 HMR：安装/移除本地纯 Web 插件不重启进程即反映，并断言 S4 CLI 版本豁免
 *   S4 CLI：version-exemptions / allow-version / revoke-version 与 compatibility.json 落盘
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'plugin-market-hmr';
const FIXTURE_DIR = path.join(H.JS_REPO, 'tests/e2e/fixtures/plugin-local-install/demo-plugin');

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let server;
    let dshInfo;
    let env;
    let marketIndexUrl;

    async function marketRequest(body) {
      const res = await fetch(`${server.baseUrl}/__dsh-plugin-market`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      return { status: res.status, body: json };
    }

    async function inventoryEntries() {
      const res = await fetch(`${server.baseUrl}/api/pluginInventory.list`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type: 'client-request', rpcId: `inventory-${Date.now()}`, method: 'pluginInventory.list', payload: null }),
      });
      assert.equal(res.status, 200, 'pluginInventory.list 状态码');
      const body = await res.json();
      const value = body && body.result && body.result.value;
      return (value && value.entries) || [];
    }

    async function waitInventory(predicate) {
      return H.waitUntil(async () => {
        const entries = await inventoryEntries().catch(() => []);
        return predicate(entries) ? entries : false;
      }, 30000, '等待 Host 插件清单反映变更');
    }

    function cli(args) {
      return H.runCli(['plugin', '--profile', 'web', ...args], env);
    }

    async function openSettings(navRe) {
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      // When(触发动作)：点击侧边栏 Settings 触发按钮，等待设置模态面板出现
      await s.page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first().evaluate((el) => el.click());
      const modal = s.page.locator('[data-shortcut-modal="settings"][role="dialog"]').first();
      await modal.waitFor({ state: 'visible', timeout: 15000 });
      // When：左侧导航点击「插件」分节
      await modal.locator('nav').getByRole('button', { name: navRe }).first().evaluate((el) => el.click());
      return modal;
    }

    async function openMarketTab() {
      const modal = await openSettings(/^(插件|Plugins)$/);
      // Then(预期结果)：「插件市场」标签可见并切换到市场面板
      const tab = modal.getByRole('tab', { name: /^插件市场$/ }).first();
      await tab.waitFor({ state: 'visible', timeout: 15000 });
      await tab.evaluate((el) => el.click());
      await modal.getByRole('heading', { name: /^插件市场$/ }).waitFor({ state: 'visible', timeout: 15000 });
      await H.sleep(300);
      return modal;
    }

    async function openPluginInventory() {
      const modal = await openSettings(/^(插件|Plugins)$/);
      const tab = modal.getByRole('tab', { name: /^(插件列表|Plugin list)$/ }).first();
      await tab.waitFor({ state: 'visible', timeout: 15000 });
      await tab.click();
      const section = modal.locator('section[data-plugin-scope="global"]').first();
      await section.waitFor({ state: 'visible', timeout: 20000 });
      // 「全局插件」分组默认折叠：若未展开则点击分组标题展开
      const toggle = section.locator('button[aria-expanded]').first();
      if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
      await H.waitUntil(async () => (await toggle.getAttribute('aria-expanded')) === 'true', 10000, '全局插件分组展开');
      return modal;
    }

    await s.step('准备：启动市场索引静态服务 + fake 回显 SSE + 真实 dsh web 单实例', async () => {
      const market = await H.startMarketIndexServer();
      s.track(() => market.close());
      marketIndexUrl = `http://127.0.0.1:${market.port}/index.json`;
      const fake = await H.startFakeStreamServerEcho({ chunks: 4, chunkMs: 5 });
      s.track(() => fake.close());
      dshInfo = await s.dsh({
        label: 'plugin-market-hmr',
        env: { DSH_NODE_HOST_DIR: process.env.DSH_NODE_HOST_DIR || '/home/user/.dsh/node-host' },
        settings: {
          'llm-deepseek': {
            api: 'openai-completions',
            baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
            apiKeyEnv: 'FAKE_KEY',
            models: [{ id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] }],
          },
          'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
        },
      });
      env = {
        DSH_HOME: dshInfo.home,
        HOME: dshInfo.homeBase,
        FAKE_KEY: 'fake',
        NO_PROXY: '127.0.0.1,localhost',
        no_proxy: '127.0.0.1,localhost',
        DSH_NODE_HOST_DIR: process.env.DSH_NODE_HOST_DIR || '/home/user/.dsh/node-host',
      };
      server = { baseUrl: dshInfo.baseUrl, home: dshInfo.home, homeBase: dshInfo.homeBase, pid: dshInfo.pid };
    });

    // ===== S1 =====
    await s.step('S1 市场索引配置、关键词搜索与空/非法索引负向', async () => {
      // Given(前提条件)：全新 profile，市场尚未配置索引
      const modal = await openMarketTab();
      // Then(预期结果)：初始空态文案可见
      await modal.getByText('尚未配置插件市场索引。点击“索引设置”添加索引地址。').waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：打开索引配置面板并填入回环 fixture 索引地址保存
      await modal.locator('button').filter({ hasText: /^索引设置$/ }).first().click();
      const textarea = modal.locator('label').filter({ hasText: /索引地址/ }).locator('textarea');
      await textarea.waitFor({ state: 'visible', timeout: 10000 });
      await textarea.fill(marketIndexUrl);
      const saveBtn = modal.locator('button').filter({ hasText: /^保存索引$/ }).first();
      await saveBtn.waitFor({ state: 'visible', timeout: 10000 });
      await saveBtn.click();
      // Then(预期结果)：市场条目列表出现两个离线条目；HTTP 状态源 ok、搜索 total=2
      await H.waitUntil(async () => {
        const res = await marketRequest({ action: 'state' });
        return res.status === 200 && Array.isArray(res.body.sources) && res.body.sources.length === 1 && res.body.sources[0].ok === true;
      }, 15000, '市场索引源读取成功');
      const sr = await marketRequest({ action: 'search', query: '', limit: 100 });
      assert.equal(sr.status, 200, 'search 请求状态码');
      assert.equal(sr.body.total, 2, '索引条目总数');
      const names = (sr.body.entries || []).map((e) => e.name);
      assert.ok(names.includes('fixture-market-demo'), '条目应包含 fixture-market-demo');
      assert.ok(names.includes('fixture-market-two'), '条目应包含 fixture-market-two');
      await modal.getByText('fixture-market-demo').first().waitFor({ state: 'visible', timeout: 15000 });
      await modal.getByText('fixture-market-two').first().waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：输入宽关键词 fixture-market 并点击搜索（命中两个条目）
      const searchBox = modal.locator('input[placeholder="搜索插件名称、描述或关键词"]').first();
      await searchBox.waitFor({ state: 'visible', timeout: 10000 });
      await searchBox.fill('fixture-market');
      await modal.locator('button').filter({ hasText: /^搜索$/ }).first().click();
      // Then：搜索框已带关键词，列表仍命中两个条目
      const sr2 = await marketRequest({ action: 'search', query: 'fixture-market', limit: 100 });
      assert.equal(sr2.body.total, 2, '宽关键词命中数');
      assert.equal(await searchBox.inputValue(), 'fixture-market', '搜索框值');
      await modal.getByText('fixture-market-demo').first().waitFor({ state: 'visible', timeout: 10000 });
      await modal.getByText('fixture-market-two').first().waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：收窄关键词为 fixture-market-two 并点击搜索
      await searchBox.fill('fixture-market-two');
      await modal.locator('button').filter({ hasText: /^搜索$/ }).first().click();
      // Then(预期结果)：列表仅收窄到匹配条目
      await H.waitUntil(async () => {
        const r = await marketRequest({ action: 'search', query: 'fixture-market-two', limit: 100 });
        return r.body.total === 1 && r.body.entries[0].name === 'fixture-market-two';
      }, 15000, '关键词命中 fixture-market-two');
      await modal.getByText('fixture-market-two').first().waitFor({ state: 'visible', timeout: 10000 });
      await H.waitUntil(async () => (await modal.getByText('fixture-market-demo').count()) === 0, 10000, 'fixture-market-demo 被过滤');
      // 负向 1：清空索引并保存 → 回到空态
      await modal.locator('button').filter({ hasText: /^索引设置$/ }).first().click();
      await modal.locator('label').filter({ hasText: /索引地址/ }).locator('textarea').fill('');
      await modal.locator('button').filter({ hasText: /^保存索引$/ }).first().click();
      await modal.getByText('尚未配置插件市场索引。点击“索引设置”添加索引地址。').waitFor({ state: 'visible', timeout: 15000 });
      // 负向 2：填入非法 ftp 协议地址保存 → 后端拒绝并出现错误告警
      await modal.locator('button').filter({ hasText: /^索引设置$/ }).first().click();
      await modal.locator('label').filter({ hasText: /索引地址/ }).locator('textarea').fill('ftp://example.com/index.json');
      await modal.locator('button').filter({ hasText: /^保存索引$/ }).first().click();
      const bad = await marketRequest({ action: 'set-indexes', indexes: ['ftp://example.com/index.json'], refresh: false });
      assert.equal(bad.status, 400, '非法协议索引应被拒绝');
      assert.ok(String(bad.body.error || '').includes('索引地址'), '错误信息应说明索引地址非法');
      await modal.locator('[role="alert"]').first().waitFor({ state: 'visible', timeout: 15000 });
    });

    // ===== S2 =====
    await s.step('S2 条目详情：详情面板展示标题与版本', async () => {
      // Given(前提条件)：先写入合法回环索引，再打开市场面板加载条目
      const setIdx = await marketRequest({ action: 'set-indexes', indexes: [marketIndexUrl], refresh: true });
      assert.equal(setIdx.status, 200, 'set-indexes 状态码');
      const modal = await openMarketTab();
      const sr = await marketRequest({ action: 'search', query: '', limit: 100 });
      assert.equal(sr.body.total, 2, '索引条目总数');
      const item = modal.locator('li').filter({ hasText: 'fixture-market-demo' }).first();
      await item.waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：点击第一条目的「详情」
      await item.locator('button').filter({ hasText: /^详情$/ }).first().click();
      // Then(预期结果)：详情面板出现条目标题与版本行；README 区块可见
      await modal.locator('h4').filter({ hasText: /Fixture Market Demo|测试市场示例插件/ }).first().waitFor({ state: 'visible', timeout: 15000 });
      await modal.getByText('版本 1.0.0').first().waitFor({ state: 'visible', timeout: 10000 });
      const closeBtn = modal.locator('button').filter({ hasText: /^关闭$/ }).first();
      await closeBtn.waitFor({ state: 'visible', timeout: 10000 });
      // When：关闭详情面板
      await closeBtn.click();
      await H.waitUntil(async () => (await modal.locator('h4').filter({ hasText: /Fixture Market Demo/ }).count()) === 0, 10000, '详情面板关闭');
    });

    // ===== S3 =====
    await s.step('S3 HMR：安装/移除本地纯 Web 插件不重启进程即反映（并执行 S4 CLI 版本豁免）', async () => {
      let preRevision;
      let beforeCount;
      // Given(前提条件)：记录安装前 revision；插件列表「全局插件」清单不含 demo-plugin
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const st = await marketRequest({ action: 'state' });
      preRevision = st.body.revision;
      let modal = await openPluginInventory();
      const globalSection = () => modal.locator('section[data-plugin-scope="global"]');
      beforeCount = Number(await globalSection().locator('[data-plugin-count]').first().getAttribute('data-plugin-count'));
      assert.ok(beforeCount > 0, '安装前全局插件数量应大于 0');
      assert.equal(await globalSection().getByText('demo-plugin').count(), 0, '安装前全局插件不应包含 demo-plugin');
      // When(触发动作)：CLI 安装本地纯 Web 插件（不重启进程）
      const add = cli(['add', FIXTURE_DIR]);
      assert.equal(add.status, 0, `CLI add 退出码: ${add.stdout}${add.stderr}`);
      assert.equal(add.error, null, 'CLI add 无系统错误');
      // Then：Host 侧 HMR reconcile 挂载该插件（进程未重启，同一 pid）
      await waitInventory((entries) => entries.some((e) => e.entryId === 'demo-plugin'));
      assert.equal(dshInfo.child.pid, server.pid, '进程 pid 保持不变');
      const st2 = await marketRequest({ action: 'state' });
      assert.ok(st2.body.revision > preRevision, 'HMR revision 应较安装前递增');
      // When：刷新页面（进程不重启），读取启动清单
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const boot = await s.page.evaluate(() => window.__DSH_BOOT__);
      const bootEntry = (boot.entries || []).find((e) => e.id === 'demo-plugin');
      assert.ok(bootEntry && typeof bootEntry === 'object', '启动清单应包含 demo-plugin');
      // 插件宿主客户端模块统一走官方 combo 形式 plugins/??<pkg>/client.js&rev=<12位修订>（旧 /plugins/external 已 404，见 plugin-host-client-modules S3）
      assert.match(bootEntry.url || '', /^plugins\/\?\?demo-plugin\/client\.js&rev=[0-9a-f]{12}$/, '客户端资源路由应为官方 combo 形式');
      const assetRes = await fetch(`${server.baseUrl}/${bootEntry.url}`);
      assert.equal(assetRes.status, 200, '外部客户端资源路由状态码');
      // Then(预期结果)：插件列表「全局插件」清单出现 demo-plugin 且数量 +1
      modal = await openPluginInventory();
      await modal.locator('section[data-plugin-scope="global"]').getByText('demo-plugin').first().waitFor({ state: 'visible', timeout: 15000 });
      const afterCount = Number(await modal.locator('section[data-plugin-scope="global"] [data-plugin-count]').first().getAttribute('data-plugin-count'));
      assert.equal(afterCount, beforeCount + 1, '安装后全局插件数量 +1');
      // 移除前：搜索 demo，命中 demo-plugin 卡片
      const search = modal.getByRole('searchbox', { name: /搜索插件|Search plugins/ }).first();
      await search.fill('demo');
      await modal.locator('section[data-plugin-scope="global"]').getByText('demo-plugin').first().waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：CLI 移除插件，等待 Host 清单反映后刷新（进程仍不重启）
      const rm = cli(['remove', 'demo-plugin']);
      assert.equal(rm.status, 0, `CLI remove 退出码: ${rm.stdout}${rm.stderr}`);
      await waitInventory((entries) => !entries.some((e) => e.entryId === 'demo-plugin'));
      assert.equal(dshInfo.child.pid, server.pid, '进程 pid 保持不变');
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const boot2 = await s.page.evaluate(() => window.__DSH_BOOT__);
      assert.equal((boot2.entries || []).find((e) => e.id === 'demo-plugin'), undefined, '启动清单不再包含 demo-plugin');
      // Then(预期结果)：插件列表「全局插件」清单不再包含 demo-plugin，数量回到安装前
      modal = await openPluginInventory();
      assert.equal(await modal.locator('section[data-plugin-scope="global"]').getByText('demo-plugin').count(), 0, '移除后全局插件不含 demo-plugin');
      const finalCount = Number(await modal.locator('section[data-plugin-scope="global"] [data-plugin-count]').first().getAttribute('data-plugin-count'));
      assert.equal(finalCount, beforeCount, '移除后全局插件数量回到安装前');
      // 搜索 demo：无匹配项，界面明确反映移除已生效
      const search2 = modal.getByRole('searchbox', { name: /搜索插件|Search plugins/ }).first();
      await search2.fill('demo');
      await modal.getByText(/No matching plugins\.|没有匹配的插件。/).first().waitFor({ state: 'visible', timeout: 10000 });

      // ===== S4：CLI 版本豁免（纯子进程 + compatibility.json 落盘，无界面变化） =====
      const dshVersion = H.readAppBootVersion();
      const pkgVersion = 'fixture-market-demo@1.0.0';
      // Given(前提条件)：初始无豁免记录（CLI 输出豁免映射 JSON 对象，空为 `{}`）
      const v0 = cli(['version-exemptions']);
      assert.equal(v0.status, 0, 'version-exemptions 退出码');
      assert.equal(Object.keys(JSON.parse(v0.stdout.trim() || '{}')).length, 0, '初始豁免应为空');
      // When(触发动作)：allow-version 精确包名@版本 + 运行版本 + --accept-risk
      const allow = cli(['allow-version', pkgVersion, '--dsh-version', dshVersion, '--accept-risk']);
      assert.equal(allow.status, 0, `allow-version 退出码: ${allow.stdout}${allow.stderr}`);
      assert.ok(allow.stdout.includes('allowed'), 'allow-version 输出应包含 allowed');
      // Then(预期结果)：compatibility.json 落盘记录该精确豁免
      const compatText = H.readHomeFile(server.home, 'profiles/web/compatibility.json');
      assert.ok(compatText !== null, 'compatibility.json 应落盘');
      const doc = JSON.parse(compatText);
      assert.ok(Object.prototype.hasOwnProperty.call(doc.exemptions || doc, pkgVersion), '豁免映射应包含该包@版本');
      // When：再次列出豁免
      const v1 = cli(['version-exemptions']);
      assert.equal(v1.status, 0, 'version-exemptions 退出码');
      assert.ok(Object.prototype.hasOwnProperty.call(JSON.parse(v1.stdout.trim() || '{}'), pkgVersion), '豁免列表应包含该包@版本');
      // When(触发动作)：revoke-version 撤销
      const revoke = cli(['revoke-version', pkgVersion, '--dsh-version', dshVersion]);
      assert.equal(revoke.status, 0, `revoke-version 退出码: ${revoke.stdout}${revoke.stderr}`);
      assert.ok(revoke.stdout.includes('revoked'), 'revoke-version 输出应包含 revoked');
      const v2 = cli(['version-exemptions']);
      assert.equal(v2.status, 0, '撤销后 version-exemptions 退出码');
      assert.equal(Object.keys(JSON.parse(v2.stdout.trim() || '{}')).length, 0, '撤销后豁免应为空');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();