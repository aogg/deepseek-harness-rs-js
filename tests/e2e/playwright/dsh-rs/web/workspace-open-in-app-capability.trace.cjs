/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：工作区「在应用中打开」按 Host 是否有桌面界面决定显示（feature=workspace-open-in-app-capability）
 * 运行方式：node tests/e2e/playwright/dsh-rs/web/workspace-open-in-app-capability.trace.cjs
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/workspace-open-in-app-capability/trace.zip
 *
 * BDD 场景：
 *   S1 无界面 Linux：/capability 返回 supported=false；工作区菜单无「在应用中打开」且不请求 /meta
 *   S2 无界面 Linux：/meta 返回 supported=false、apps=[]；/open 返回 400 headless-host
 *   S3 有界面 Linux（DISPLAY=:0 模拟）：/capability 返回 supported=true；菜单显示「在应用中打开」及子菜单
 *
 * 环境：脚本内启动真实 dsh web（全新临时 DSH_HOME，动态端口），不访问外网。
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'workspace-open-in-app-capability';
const WORKSPACE_ACTIONS = /工作区“.*”的操作|Workspace actions for/;

async function rpc(baseUrl, method, payload, rpcId) {
  const res = await fetch(`${baseUrl}/api/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'client-request', rpcId, method, payload }),
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

async function createWorkspace(server, tag) {
  const dir = path.join(server.home, `e2e-open-app-${tag}-${Date.now()}`);
  fs.mkdirSync(dir, { recursive: true });
  const created = await rpc(server.baseUrl, 'workspace.create', { path: dir }, '7f1c0000-0000-4000-8000-000000000001');
  assert.equal(created.status, 200, `workspace.create HTTP 200: ${JSON.stringify(created.body)}`);
  assert.equal(created.body.result.ok, true, `workspace.create 应成功: ${JSON.stringify(created.body)}`);
  return created.body.result.value.workspace;
}

async function openWorkspaceMenu(page, title) {
  const row = page.locator('[role="treeitem"]').filter({ hasText: title }).first();
  await row.waitFor({ state: 'visible', timeout: 15000 });
  await row.hover();
  const actions = page.locator('button[aria-label^="工作区“"], button[aria-label^="Workspace actions for"]').first();
  await actions.waitFor({ state: 'visible', timeout: 15000 });
  await actions.click();
  await page.getByRole('menuitem', { name: /编辑工作区|Edit workspace/ }).first().waitFor({ state: 'visible', timeout: 10000 });
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let server;
    let workspace;

    await s.step('准备：启动无界面 dsh web 并打开首页关闭首次引导', async () => {
      const dsh = await s.dsh({ label: 'headless', env: { DISPLAY: '', WAYLAND_DISPLAY: '' } });
      server = { baseUrl: dsh.baseUrl, home: dsh.home };
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      assert.equal(await s.page.title(), 'DeepSeek Harness');
    });

    await s.step('S1 无界面 Linux：/capability=false，工作区菜单不显示「在应用中打开」', async () => {
      // Then(预期结果)：capability 接口声明 Host 无界面
      const capability = await s.page.evaluate(() => fetch('/__dsh-open-in-app/capability').then((r) => r.json()));
      assert.equal(capability.supported, false, `无界面 Linux 应 supported=false: ${JSON.stringify(capability)}`);
      // Given(前提条件)：通过公开 RPC 创建真实工作区并刷新列表
      workspace = await createWorkspace(server, 'headless');
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const requests = [];
      s.page.on('request', (req) => { if (req.url().includes('/__dsh-open-in-app/')) requests.push(req.url()); });
      // When(触发动作)：打开该工作区的操作菜单
      await openWorkspaceMenu(s.page, workspace.title);
      // Then(预期结果)：菜单含编辑/删除，不含「在应用中打开」
      assert.equal(await s.page.getByRole('menuitem', { name: /删除工作区|Delete workspace/ }).count(), 1, '应显示删除工作区菜单项');
      assert.equal(await s.page.getByRole('menuitem', { name: /在应用中打开|Open in application/ }).count(), 0, '无界面 Linux 不应显示「在应用中打开」');
      assert.equal(requests.some((u) => u.endsWith('/meta')), false, `无界面时不应请求 /meta，实际: ${JSON.stringify(requests)}`);
      // 关闭菜单，避免遮挡后续步骤截图
      await s.page.keyboard.press('Escape');
    });

    await s.step('S2 无界面 Linux：/meta 返回 supported=false、apps=[]，/open 返回 400 headless-host', async () => {
      // When(触发动作)：同源调用 /meta 与 /open
      const meta = await s.page.evaluate((workspaceId) => fetch('/__dsh-open-in-app/meta', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workspaceId }),
      }).then(async (r) => ({ status: r.status, body: await r.json() })), workspace.workspaceId);
      // Then(预期结果)：/meta 明确 supported=false 且不返回应用
      assert.equal(meta.status, 200, `meta HTTP 200: ${JSON.stringify(meta)}`);
      assert.equal(meta.body.supported, false, `meta.supported 应为 false: ${JSON.stringify(meta.body)}`);
      assert.deepEqual(meta.body.apps, [], `meta.apps 应为空: ${JSON.stringify(meta.body)}`);
      const opened = await s.page.evaluate((workspaceId) => fetch('/__dsh-open-in-app/open', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workspaceId, appId: 'files' }),
      }).then(async (r) => ({ status: r.status, body: await r.json() })), workspace.workspaceId);
      // Then：/open 被兜底拒绝
      assert.equal(opened.status, 400, `无界面 /open 应 400: ${JSON.stringify(opened)}`);
      assert.equal(opened.body.error, 'headless-host', `错误码应为 headless-host: ${JSON.stringify(opened.body)}`);
    });

    await s.step('S3 有界面 Linux（DISPLAY=:0）：菜单显示「在应用中打开」并可展开子菜单', async () => {
      // Given(前提条件)：以 DISPLAY=:0 启动第二个真实 dsh web 实例
      const gui = await s.dsh({ label: 'gui', env: { DISPLAY: ':0', WAYLAND_DISPLAY: '' } });
      await s.page.goto(gui.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      assert.equal(await s.page.title(), 'DeepSeek Harness');
      // Then：capability 声明有界面
      const capability = await s.page.evaluate(() => fetch('/__dsh-open-in-app/capability').then((r) => r.json()));
      assert.equal(capability.supported, true, `DISPLAY=:0 应 supported=true: ${JSON.stringify(capability)}`);
      // Given：创建真实工作区并刷新
      const guiWorkspace = await createWorkspace({ baseUrl: gui.baseUrl, home: gui.home }, 'gui');
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      // When(触发动作)：打开工作区操作菜单并展开「在应用中打开」
      // /meta 在菜单打开瞬间就请求，监听需先于打开菜单注册，否则响应先到导致等待超时
      const metaResponse = s.page.waitForResponse((r) => r.url().endsWith('/__dsh-open-in-app/meta'), { timeout: 15000 });
      await openWorkspaceMenu(s.page, guiWorkspace.title);
      const openItem = s.page.getByRole('menuitem', { name: /在应用中打开|Open in application/ }).first();
      await openItem.waitFor({ state: 'visible', timeout: 10000 });
      await openItem.hover();
      // Then：子菜单加载真实应用列表（本机 PATH 有 xdg-open，应出现 File Manager/文件管理器）
      const appItem = s.page.getByRole('menuitem').filter({ hasText: /在 .+ 中打开|在 Host 电脑用 .+ 打开|Open in .+ on Host|Open in (?!application)|文件管理器|File Manager/ }).first();
      await appItem.waitFor({ state: 'visible', timeout: 10000 });
      const meta = await (await metaResponse).json();
      assert.equal(meta.supported, true, `有界面 /meta 应 supported=true: ${JSON.stringify(meta)}`);
      const label = await appItem.innerText();
      assert.match(label, /文件管理器|未找到可用应用|File Manager|No applications available/, `子菜单应显示应用或空态: ${label}`);
      await s.page.keyboard.press('Escape');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();