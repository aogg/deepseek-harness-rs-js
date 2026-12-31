/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：dsh-rs 宿主兼容 rs-js 的 dist/web 新布局（feature=dist-web-layout）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/dist-web-layout/trace.zip
 *
 * BDD 场景：
 *   S1 --js-dir 启动：首页 HTML/静态资源/插件 manifest 全部来自 dist/web 新布局，页面正常渲染
 *   S2 真实用户操作：关闭引导 → 打开插件中心 → 返回会话 → 打开设置面板 → Esc 关闭
 *   S3 --js-url + --js-sha256 启动：宿主下载 dist/bundle 的 tar.gz 并解压到缓存（dist/web 新布局），首页正常渲染
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'dist-web-layout';
const INDEX_SCRIPT_RE = /\/assets\/index-[A-Za-z0-9_-]+\.js/;
const INDEX_STYLE_RE = /\/assets\/index-[A-Za-z0-9_-]+\.css/;

async function assertDistWebServed(baseUrl, label, distWeb) {
  // When：请求首页
  const res = await fetch(`${baseUrl}/`);
  const body = await res.text();
  // Then(预期结果)：首页 200，已注入 boot，标题与入口脚本都与 dist/web/index.html 一致
  assert.equal(res.status, 200, `${label} 首页状态码`);
  assert.ok(body.includes('window.__DSH_BOOT__'), `${label} 首页应注入 window.__DSH_BOOT__`);
  assert.ok(body.includes('DeepSeek Harness'), `${label} 首页应包含标题 DeepSeek Harness`);
  assert.ok(body.includes(distWeb.indexScript), `${label} 首页应引用 dist/web/index.html 声明的入口脚本`);
  const scriptMatch = body.match(INDEX_SCRIPT_RE);
  assert.ok(scriptMatch, `${label} 首页应引用 /assets/index-*.js`);
  // When(触发动作)：请求入口 JS（新布局 dist/web/assets 下的构建产物）
  const assetRes = await fetch(`${baseUrl}${scriptMatch[0]}`);
  const assetText = await assetRes.text();
  // Then(预期结果)：入口 JS 200、非 HTML 回退、有实际脚本内容
  assert.equal(assetRes.status, 200, `${label} 入口 JS 状态码`);
  assert.ok(assetText.length > 1000, `${label} 入口 JS 应有内容`);
  assert.ok(!assetText.toLowerCase().includes('<!doctype html'), `${label} 入口 JS 不应回退为 index.html`);
  // When：请求入口 CSS
  const styleMatch = body.match(INDEX_STYLE_RE);
  assert.ok(styleMatch, `${label} 首页应引用 /assets/index-*.css`);
  const cssRes = await fetch(`${baseUrl}${styleMatch[0]}`);
  const cssText = await cssRes.text();
  assert.equal(cssRes.status, 200, `${label} 入口 CSS 状态码`);
  assert.ok(cssText.length > 500, `${label} 入口 CSS 应有内容`);
  // When(触发动作)：请求插件清单与其中首个插件脚本
  const manifestRes = await fetch(`${baseUrl}/plugins/manifest.json`);
  const manifest = await manifestRes.json();
  // Then(预期结果)：manifest 200，条目数与 dist/web/plugins/manifest.json 一致，插件脚本可访问
  assert.equal(manifestRes.status, 200, `${label} manifest 状态码`);
  assert.ok(Array.isArray(manifest.entries), `${label} manifest entries 应为数组`);
  assert.equal(manifest.entries.length, distWeb.manifestEntries, `${label} manifest 条目数应与 dist/web 一致`);
  const first = manifest.entries[0];
  assert.match((first && first.url) || '', /^\/plugins\/.+\.js$/, `${label} manifest 首条应有 url`);
  const pluginRes = await fetch(`${baseUrl}${first.url}`);
  const pluginText = await pluginRes.text();
  assert.equal(pluginRes.status, 200, `${label} 插件脚本 ${first.url} 状态码`);
  assert.ok(pluginText.length > 200, `${label} 插件脚本应有内容`);
}

async function openHomeAndDismiss(s, baseUrl) {
  // When(触发动作)：打开首页并关闭首次引导
  await s.page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await H.dismissOnboarding(s.page);
  // Then(预期结果)：页面标题与主界面元素可见
  assert.equal(await s.page.title(), 'DeepSeek Harness', '页面标题');
  await s.page.getByText(/^(New Session|新会话)$/).first().waitFor({ state: 'visible', timeout: 15000 });
  await s.page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first().waitFor({ state: 'visible', timeout: 15000 });
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let s1;
    let s2;
    let s3;
    const distWeb = H.resolveDistWebInfo();
    const bundle = H.resolveBundleInfo();
    let state;

    await s.step('准备：启动 s1/s2（--js-dir）与 s3（--js-url + --js-sha256）三个独立 dsh web 实例', async () => {
      const staticInfo = await H.startBundleStaticServer(bundle);
      s.track(() => staticInfo.close());
      const bundleUrl = `http://127.0.0.1:${staticInfo.port}/${bundle.name}`;
      const mk = async (key, extra) => {
        const port = await H.findFreePort();
        const args = ['web', '--port', String(port), '--no-open', '--skip-onboarding', ...extra];
        return s.dsh({ label: `dist-web-${key}`, port, args, workspaceName: `ws-${key}` });
      };
      s1 = await mk('s1', ['--js-dir', H.JS_REPO]);
      s2 = await mk('s2', ['--js-dir', H.JS_REPO]);
      s3 = await mk('s3', ['--js-url', bundleUrl, '--js-sha256', bundle.sha256]);
      state = { distWeb, bundle, instances: { s1, s2, s3 } };
    });

    // ===== S1 =====
    await s.step('S1 --js-dir 启动后 dist/web 新布局首页与静态资源可访问', async () => {
      // Given(前提条件)：s1 以 --js-dir 指向 JS 仓库、全新临时 DSH_HOME 启动
      // When：请求首页/静态资源/插件清单
      await assertDistWebServed(s1.baseUrl, 'S1 --js-dir', state.distWeb);
      // When：浏览器打开首页并关闭首次引导
      await openHomeAndDismiss(s, s1.baseUrl);
    });

    // ===== S2 =====
    await s.step('S2 真实用户操作：插件中心 → 返回会话 → 设置面板开关', async () => {
      // Given(前提条件)：s2 是独立临时 DSH_HOME、--js-dir 启动的另一个实例
      assert.notEqual(s2.port, s1.port, 'S2 与 S1 应使用不同端口');
      await openHomeAndDismiss(s, s2.baseUrl);
      // When(触发动作)：点击侧边栏“插件”按钮打开插件中心
      const pluginsBtn = s.page.getByRole('button', { name: /^\s*(插件|Plugins)\s*$/ }).first();
      await pluginsBtn.waitFor({ state: 'visible', timeout: 15000 });
      await pluginsBtn.click();
      // Then(预期结果)：插件中心面板可见（官方 RC 侧栏按钮带 aria-current=page，面板内显示添加插件/内置插件区块）
      await H.waitUntil(async () => (await s.page.locator('nav[aria-label="全局面板"] button[aria-current="page"], nav[aria-label="Global panels"] button[aria-current="page"]').count()) > 0, 10000, '插件面板激活态');
      await s.page.getByRole('button', { name: /添加插件|Add plugin/ }).or(s.page.getByText(/添加插件|Add plugin/)).first().waitFor({ state: 'visible', timeout: 15000 });
      await s.page.getByText(/内置|Built-in/).first().waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：点击「New Session」返回会话（官方 RC 侧栏以 New Session 返回会话，无旧版 Back to conversation 按钮）
      await s.page.locator('button[aria-label="新建会话"], button[aria-label="New session"]').first().click();
      // Then(预期结果)：插件面板取消激活态，会话首页 New Session 可见
      await H.waitUntil(async () => (await s.page.locator('nav[aria-label="全局面板"] button[aria-current="page"], nav[aria-label="Global panels"] button[aria-current="page"]').count()) === 0, 10000, '插件中心关闭');
      await s.page.getByText(/^(New Session|新会话)$/).first().waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：点击设置按钮打开设置面板
      await s.page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first().click();
      // Then(预期结果)：设置面板模态可见，默认分节内容渲染完成
      const dialog = s.page.getByRole('dialog').first();
      await dialog.waitFor({ state: 'visible', timeout: 20000 });
      await dialog.getByText(/Agent preset|通用设置/).first().waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：按 Esc 关闭设置面板
      await s.page.keyboard.press('Escape');
      // Then(预期结果)：对话框关闭，主界面恢复可交互
      await H.waitUntil(async () => (await s.page.getByRole('dialog').count()) === 0, 15000, '设置面板关闭');
      await s.page.getByText(/^(New Session|新会话)$/).first().waitFor({ state: 'visible', timeout: 15000 });
    });

    // ===== S3 =====
    await s.step('S3 --js-url + --js-sha256 下载 dist/bundle 压缩包，缓存为 dist/web 新布局且首页正常', async () => {
      // Given(前提条件)：静态回环 HTTP 提供 dist/bundle/dsh-js-bundle-*.tar.gz；s3 以 --js-url/--js-sha256 启动
      const cacheRel = `cache/js-bundles/${state.bundle.sha256}`;
      // Then(预期结果)：缓存目录按 sha256 建 key，解压后是 dist/web 新布局（index.html + manifest.json 存在）
      const indexHtml = H.readHomeFile(s3.home, `${cacheRel}/dist/web/index.html`);
      assert.ok(indexHtml && indexHtml.includes('DeepSeek Harness'), '缓存内 dist/web/index.html 应存在且含标题');
      const manifestText = H.readHomeFile(s3.home, `${cacheRel}/dist/web/plugins/manifest.json`);
      assert.ok(manifestText, '缓存内 dist/web/plugins/manifest.json 应存在');
      const manifest = JSON.parse(manifestText);
      assert.ok(Array.isArray(manifest.entries), '缓存内 dist/web manifest 应有 entries');
      assert.equal(manifest.entries.length, state.distWeb.manifestEntries, '缓存内 manifest 条目数应与 dist/web 一致');
      // Then：缓存内不存在旧布局 web/dist/index.html
      assert.equal(H.readHomeFile(s3.home, `${cacheRel}/web/dist/index.html`), null, '缓存内不应存在旧布局 web/dist/index.html');
      // When(触发动作)：请求 s3 首页/入口资源/插件清单
      await assertDistWebServed(s3.baseUrl, 'S3 --js-url', state.distWeb);
      // When(触发动作)：浏览器打开由网络 bundle 启动的首页并关闭首次引导
      await openHomeAndDismiss(s, s3.baseUrl);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();