/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：插件中心从本地目录安装纯 Web 插件（feature=plugin-local-install）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/plugin-local-install/trace.zip
 *
 * BDD 场景：
 *   S1 打开插件中心：可见新文案「本地目录绝对路径」、label「插件来源」与 placeholder
 *   S2 相对路径被拒绝：界面 role=alert 提示绝对路径校验错误，且不写入 profile 依赖
 *   S3 本地目录绝对路径安装：检查操作 → 确认 → 状态「已完成」/「更新已提交」；物化 client.js 与依赖落盘
 *   S4 file: 前缀更新同名插件：v2 快照覆盖旧物化文件，dependencies 记录更新为 file: 形式
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'plugin-local-install';

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let server;
    let fixture;
    const dialog = () => s.page.getByRole('dialog', { name: /添加插件/ }).last();
    const sourceInput = () => dialog().locator('label').filter({ hasText: /插件来源/ }).locator('input');

    async function openPluginCenter() {
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      // When(触发动作)：点击侧边栏「插件」按钮打开插件中心
      const pluginsBtn = s.page.getByRole('button', { name: /^\s*插件\s*$/ }).first();
      await pluginsBtn.waitFor({ state: 'visible', timeout: 15000 });
      await pluginsBtn.evaluate((el) => el.click());
      // Then(预期结果)：插件中心可见（官方 RC 侧栏以面板按钮 aria-current=page 表示激活 + 添加插件入口）
      await H.waitUntil(async () => (await s.page.locator('nav[aria-label="全局面板"] button[aria-current="page"], nav[aria-label="Global panels"] button[aria-current="page"]').count()) > 0, 10000, '插件面板激活态');
      // When：打开「添加插件」对话框（安装与移除控件所在的位置）
      const addBtn = s.page.locator('button[aria-label="添加插件"]').first();
      await addBtn.waitFor({ state: 'visible', timeout: 15000 });
      await addBtn.evaluate((el) => el.click());
      await dialog().waitFor({ state: 'visible', timeout: 15000 });
      await dialog().getByRole('heading', { name: /^\s*安装与移除\s*$/ }).waitFor({ state: 'visible', timeout: 10000 });
    }

    async function checkOperation() {
      // When(触发动作)：点击「检查操作」并断言出现执行前确认提示
      const checkBtn = dialog().getByRole('button', { name: /^\s*检查操作\s*$/ });
      await checkBtn.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await checkBtn.isEnabled(), true, '检查操作按钮应可用');
      await checkBtn.click();
      await dialog().getByText('插件将在浏览器中运行；确认信任此来源并安装？').waitFor({ state: 'visible', timeout: 10000 });
      const confirmBtn = dialog().getByRole('button', { name: /^\s*确认\s*$/ });
      await confirmBtn.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await confirmBtn.isEnabled(), true, '确认按钮应可用');
    }

    async function confirmAndCaptureAdd() {
      // When(触发动作)：点击「确认」提交安装
      const confirmBtn = dialog().getByRole('button', { name: /^\s*确认\s*$/ });
      const addP = s.page.waitForResponse((r) => /\/__dsh-plugin-manager/.test(r.url()) && r.request().method() === 'POST' && (() => { try { return r.request().postDataJSON().action === 'add'; } catch (_) { return false; } })(), { timeout: 15000 });
      await confirmBtn.click();
      // Then(预期结果)：POST /__dsh-plugin-manager 的 add 请求成功受理并返回本次操作
      const resp = await addP;
      assert.equal(resp.status(), 200, 'add 请求状态码');
      const body = await resp.json();
      const op = body && body.operation;
      assert.ok(op && typeof op.operationId === 'string' && op.operationId.length > 0, '应返回本次操作 id');
      assert.equal(op.action, 'add', '操作类型');
      return { id: op.operationId };
    }

    async function waitForOperationSucceeded(opIdBox) {
      for (let attempts = 0; attempts <= 40; attempts++) {
        const resp = await s.page.waitForResponse((r) => /\/__dsh-plugin-manager/.test(r.url()) && r.request().method() === 'POST' && (() => { try { return r.request().postDataJSON().action === 'status'; } catch (_) { return false; } })(), { timeout: 30000 });
        const body = await resp.json().catch(() => ({}));
        const op = body && body.operation;
        if (op && op.operationId === opIdBox.id) {
          // Then(预期结果)：本次操作最终阶段为 succeeded
          assert.equal(op.phase, 'succeeded', `操作 ${opIdBox.id} 最终阶段`);
          return op;
        }
      }
      throw new Error(`等待操作 ${opIdBox.id} 成功状态超时`);
    }

    function readDependencies() {
      const text = H.readHomeFile(server.home, 'profiles/web/package.json');
      if (text === null) return {};
      const doc = JSON.parse(text);
      return doc.dependencies || {};
    }

    async function assertUiCompleted(doneOp) {
      // Then(预期结果)：界面状态显示“已完成”，并提示更新已提交、刷新后生效，无错误告警
      const status = dialog().locator('[role="status"]').filter({ hasText: /^\s*已完成\s*$/ }).first();
      await status.waitFor({ state: 'visible', timeout: 30000 });
      if (!doneOp || doneOp.restartRequired) {
        await dialog().getByText(/更新已提交，(?:重启应用后|刷新页面后)生效。/).first().waitFor({ state: 'visible', timeout: 15000 });
      }
      assert.equal(await dialog().locator('[role="alert"]').count(), 0, '不应出现错误告警');
    }

    await s.step('准备：启动真实 dsh web 单实例并定位本地插件 fixture', async () => {
      server = await s.dsh({ label: 'plugin-local' });
      const fixtureRoot = path.join(H.JS_REPO, 'tests/e2e/fixtures/plugin-local-install');
      const v1Dir = path.join(fixtureRoot, 'demo-plugin');
      const v2Dir = path.join(fixtureRoot, 'demo-plugin-v2');
      fixture = {
        v1Dir, v2Dir,
        v1Client: fs.readFileSync(path.join(v1Dir, 'lib/client.js'), 'utf-8'),
        v2Client: fs.readFileSync(path.join(v2Dir, 'lib/client.js'), 'utf-8'),
      };
      assert.ok(fs.existsSync(fixture.v1Dir), 'v1 fixture 目录存在');
      assert.ok(fs.existsSync(fixture.v2Dir), 'v2 fixture 目录存在');
    });

    // ===== S1 =====
    await s.step('S1 打开插件中心：新文案、label「插件来源」与 placeholder 可见', async () => {
      // Given：打开插件中心（首页已关闭首次引导）
      await openPluginCenter();
      // Then(预期结果)：说明文案包含本地目录绝对路径与 tarball/GitHub/npm 说明
      const dlg = dialog();
      const dlgText = (await dlg.innerText()) || '';
      assert.ok(dlgText.includes('本地目录绝对路径'), '说明文案应包含本地目录绝对路径');
      assert.ok(dlgText.includes('file:/abs/path'), '说明文案应包含 file:/abs/path 示例');
      // Then：操作下拉默认“安装 / 更新”且值为 add
      const select = dlg.locator('label').filter({ hasText: /操作/ }).locator('select');
      await select.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await select.inputValue(), 'add', '操作下拉默认值为 add');
      const selectedText = await select.locator('option:checked').textContent();
      assert.equal((selectedText || '').trim(), '安装 / 更新', '默认选项文案');
      // Then：label 为“插件来源”，placeholder 为本地绝对路径 / github 提示，初始为空时“检查操作”禁用
      await dlg.locator('label').filter({ hasText: /插件来源/ }).waitFor({ state: 'visible', timeout: 10000 });
      const input = sourceInput();
      await input.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await input.isEnabled(), true, '插件来源输入框可用');
      const ph = await input.getAttribute('placeholder');
      assert.match(ph || '', /^\/abs\/path\/to\/plugin(\.tgz)?、github:owner\/repo 或 dsh-context$/, 'placeholder 提示');
      const checkBtn = dlg.getByRole('button', { name: /^\s*检查操作\s*$/ });
      assert.equal(await checkBtn.isDisabled(), true, '初始为空时检查操作应禁用');
    });

    // ===== S2 =====
    await s.step('S2 相对路径被拒绝：界面显示绝对路径校验错误且不写入依赖', async () => {
      await openPluginCenter();
      // When(触发动作)：输入相对路径并提交检查与确认
      const input = sourceInput();
      await input.fill('./relative/plugin');
      assert.equal(await input.inputValue(), './relative/plugin', '输入框值');
      await checkOperation();
      // When：点击确认，拦截 add 请求的 400 校验失败
      const confirmBtn = dialog().getByRole('button', { name: /^\s*确认\s*$/ });
      const addP = s.page.waitForResponse((r) => /\/__dsh-plugin-manager/.test(r.url()) && r.request().method() === 'POST' && (() => { try { return r.request().postDataJSON().action === 'add'; } catch (_) { return false; } })(), { timeout: 15000 });
      await confirmBtn.click();
      const resp = await addP;
      // Then(预期结果)：Host 校验拒绝，返回 400 且错误信息提示绝对路径
      assert.equal(resp.status(), 400, '相对路径应被拒绝');
      const body = await resp.json().catch(() => ({}));
      assert.ok(String(body.error || '').includes('绝对路径'), '错误信息应提示绝对路径');
      // Then：界面出现 role=alert 错误，文案含“绝对路径”
      const alert = dialog().locator('[role="alert"]').filter({ hasText: /绝对路径/ }).first();
      await alert.waitFor({ state: 'visible', timeout: 15000 });
      // Then：未产生部分提交，profiles/web/package.json 未记录 demo-plugin
      const deps = readDependencies();
      assert.equal(deps['demo-plugin'], undefined, '被拒绝的相对路径不应写入依赖');
    });

    // ===== S3 =====
    await s.step('S3 本地目录绝对路径安装：检查→确认→已完成，client.js 物化且依赖落盘', async () => {
      await openPluginCenter();
      // When(触发动作)：输入 fixture 绝对路径，点击“检查操作”
      const input = sourceInput();
      await input.fill(fixture.v1Dir);
      assert.equal(await input.inputValue(), fixture.v1Dir, '输入框值应为 v1 绝对路径');
      await checkOperation();
      // When：点击“确认”，等待本次 add 受理与最终 succeeded 状态
      const opIdBox = await confirmAndCaptureAdd();
      const doneOp = await waitForOperationSucceeded(opIdBox);
      // Then：界面显示“已完成”（需要重启时提示更新已提交），无错误告警
      await assertUiCompleted(doneOp);
      // Then：物化文件 profiles/web/node_modules/demo-plugin/lib/client.js 与 fixture 内容一致
      const materialized = H.readHomeFile(server.home, 'profiles/web/node_modules/demo-plugin/lib/client.js');
      assert.ok(materialized !== null, 'client.js 应已物化');
      assert.equal(materialized, fixture.v1Client, 'client.js 应与 v1 fixture 一致');
      // Then：profiles/web/package.json 的 dependencies 记录该本地绝对路径来源
      const deps = readDependencies();
      assert.equal(deps['demo-plugin'], fixture.v1Dir, 'dependencies 应记录本地绝对路径来源');
    });

    // ===== S4 =====
    await s.step('S4 file: 前缀更新同名插件：v2 快照覆盖旧文件且依赖更新为 file: 来源', async () => {
      await openPluginCenter();
      // Given(前提条件)：先安装 v1（绝对路径）作为更新基线
      let input = sourceInput();
      await input.fill(fixture.v1Dir);
      await checkOperation();
      const firstOp = await confirmAndCaptureAdd();
      const firstDone = await waitForOperationSucceeded(firstOp);
      await assertUiCompleted(firstDone);
      assert.equal(H.readHomeFile(server.home, 'profiles/web/node_modules/demo-plugin/lib/client.js'), fixture.v1Client, 'v1 基线 client.js 一致');
      // When(触发动作)：输入 file:<v2 绝对路径> 更新同名插件 demo-plugin
      const fileSpec = `file:${fixture.v2Dir}`;
      input = sourceInput();
      await input.fill(fileSpec);
      assert.equal(await input.inputValue(), fileSpec, '输入框值应为 file: v2 路径');
      await checkOperation();
      // When：点击“确认”，等待本次更新操作最终 succeeded
      const secondOp = await confirmAndCaptureAdd();
      const secondDone = await waitForOperationSucceeded(secondOp);
      // Then：界面再次显示“已完成”（需要重启时提示更新已提交）
      await assertUiCompleted(secondDone);
      // Then：物化文件已从 v1 覆盖为 v2 内容
      assert.equal(H.readHomeFile(server.home, 'profiles/web/node_modules/demo-plugin/lib/client.js'), fixture.v2Client, 'client.js 应覆盖为 v2 内容');
      // Then：dependencies 记录更新为 file:<v2 绝对路径>
      const deps = readDependencies();
      assert.equal(deps['demo-plugin'], fileSpec, 'dependencies 应记录 file: 来源');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();