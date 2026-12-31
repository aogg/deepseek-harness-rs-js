/**
 * dsh-rs--e2e Playwright Trace：官方 rc.2 插件包默认自带 + 官方壳启动（feature=official-plugins-default）
 *
 * 录制：harness openFeature 内调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })；
 * 结束：harness finalize 在 finally 中调用 context.tracing.stop({ path: '.claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/official-plugins-default/trace.zip' }) 写出 trace.zip。
 * 本脚本显式调用 s.tracing.start(...)，trace.zip 输出路径为 .claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/official-plugins-default/trace.zip
 *
 * BDD 场景：
 *   S1 启动图：host 图包含官方默认启用插件（ui-sidebar 等），禁用插件（dsh-acp-app 等）不进入 entries，bootstrap batch 可访问
 *   S2 界面启动：官方 rc.2 壳（dist/web）加载全部官方默认插件，展示 Workspaces 主页，不出现 "Failed to load plugins"
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'official-plugins-default';

function parseBoot(html) {
  const m = html.match(/window\.__DSH_BOOT__=(\{[\s\S]*?\});<\/script>/);
  assert.ok(m, '首页应注入 window.__DSH_BOOT__');
  return JSON.parse(m[1]);
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dsh;
    let boot;

    await s.step('S1 启动 dsh web，校验官方 rc.2 默认自带插件进入启动图且禁用插件被排除', async () => {
      // Given(前提条件)：全新临时 DSH_HOME + 动态端口启动真实 dsh web
      dsh = await s.dsh({ label: FEATURE });
      const deadline = Date.now() + 60000;
      // When：等待插件宿主图就绪（entries 中出现官方 ui-sidebar）
      await H.waitUntil(async () => {
        const res = await fetch(`${dsh.baseUrl}/`);
        const html = await res.text();
        const parsed = parseBoot(html);
        if ((parsed.entries || []).some((e) => e.id === '@deepseek-ai/dsh-client-ui-sidebar')) {
          boot = parsed;
          return true;
        }
        return false;
      }, 60000, '官方插件进入启动图');
      // Then(预期结果)：官方默认插件纳入 entries；batch 引用完整；禁用插件不在 entries
      const ids = boot.entries.map((e) => e.id);
      for (const expected of [
        '@deepseek-ai/dsh-client-ui-sidebar',
        '@deepseek-ai/dsh-client-ui-layout',
        '@deepseek-ai/dsh-client-ui-workspace',
        '@deepseek-ai/dsh-client-ui-renderer',
      ]) {
        assert.ok(ids.includes(expected), `entries 应包含官方默认插件 ${expected}`);
      }
      assert.ok(ids.length >= 60, `entries 应包含大量官方默认插件，实际 ${ids.length}`);
      assert.ok(!ids.includes('@deepseek-ai/dsh-acp-app'), '默认禁用的 dsh-acp-app 不应出现在 entries');
      assert.ok(boot.release && typeof boot.release.version === 'string', 'boot 应带 release.version');
      const bootstrap = boot.batches.find((b) => b.phase === 'bootstrap');
      assert.ok(bootstrap, '应存在 bootstrap batch');
      assert.ok(bootstrap.entries.includes('@deepseek-ai/dsh-client-modules'), 'bootstrap batch 应包含 client-modules');
      const bootstrapRes = await fetch(`${dsh.baseUrl}/${bootstrap.url}`);
      assert.equal(bootstrapRes.status, 200, 'bootstrap batch 应可访问');
      assert.ok((await bootstrapRes.text()).length > 1000, 'bootstrap batch 应有脚本内容');
      const appBatch = boot.batches.find((b) => b.phase === 'application');
      const appRes = await fetch(`${dsh.baseUrl}/${appBatch.url}`);
      assert.equal(appRes.status, 200, 'application batch 应可访问');
      // 越界校验：batch 中每个 id 都必须在 entries 中（官方壳 parseBootManifest 硬要求）
      const entrySet = new Set(ids);
      for (const b of boot.batches) {
        for (const id of b.entries) assert.ok(entrySet.has(id), `batch 引用的 ${id} 应在 entries 中`);
      }
      const indexRes = await fetch(`${dsh.baseUrl}/`);
      const indexHtml = await indexRes.text();
      assert.ok(/\/assets\/index-[A-Za-z0-9_-]+\.js/.test(indexHtml), '首页应引用官方壳入口脚本');
      assert.ok(indexHtml.includes('__ModuleLoader__'), '首页应注入 __ModuleLoader__ 队列引导');
    });

    await s.step('S2 浏览器打开官方壳界面，官方默认插件加载成功并渲染 Workspaces 主页', async () => {
      // Given(前提条件)：S1 的实例已就绪
      const page = s.page;
      // When(触发动作)：打开首页
      await page.goto(dsh.baseUrl, { waitUntil: 'domcontentloaded' });
      // Then(预期结果)：官方壳渲染出 Workspaces 主页（默认启用插件已激活）
      const workspaces = page.getByText(/Workspaces|工作区/).first();
      await workspaces.waitFor({ state: 'visible', timeout: 90000 });
      await page.getByText(/No sessions yet|还没有会话|暂无会话/).first().waitFor({ state: 'visible', timeout: 30000 });
      assert.equal(await page.title(), 'DSH Local Build', '官方壳页面标题');
      const bodyText = await page.evaluate(() => document.body.innerText || '');
      assert.ok(!/Failed to load plugins|加载插件失败/.test(bodyText), '不应出现插件加载失败提示');
      assert.ok(!/Loading plugins/.test(bodyText), '不应停留在 Loading plugins');
      assert.equal(s.pageErrors.length, 0, `页面不应有未捕获异常: ${JSON.stringify(s.pageErrors.slice(0, 3))}`);
    });
    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();
