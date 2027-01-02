/**
 * E2E 测试：官方 rc.2 宿主页注入与侧栏入口恢复（feature=rc2-host-index-entries）
 *
 * BDD 场景：
 *   S1 首页注入对齐官方 rc.2：owner 权限基线、目录选择后端、主题首屏脚本，boot 含官方侧栏/设置/插件管理器，退役旧 runtime 不再注入。
 *   S2 侧栏入口恢复：--skip-onboarding 直接进入主界面，顶部插件按钮与左下角菜单可见，无插件加载失败页。
 *   S3 点击顶部「插件」打开插件管理面板（已安装/添加插件，列表含插件管理器）。
 *   S4 点击左下角菜单→「设置」打开设置对话框（含通用分区）。
 *
 * trace.zip 输出：.claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/rc2-host-index-entries/trace.zip
 * （由 harness.cjs 的 s.finalize 统一调用 context.tracing.stop({ path: trace.zip }) 写出）
 */
'use strict';

const assert = require('node:assert/strict');
const H = require('../lib/harness.cjs');

const FEATURE = 'rc2-host-index-entries';

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let inst;
    await s.step('准备：启动全新 dsh web（--skip-onboarding）', async () => {
      inst = await s.dsh({ label: 'rc2-host-index-entries' });
    });

    await s.step('S1 首页按官方 rc.2 注入 owner 权限基线、目录选择后端与主题启动脚本', async () => {
      // Given(前提条件)：全新 DSH_HOME 的 dsh web 已就绪；Node 插件宿主图异步就绪，轮询到官方插件进入 boot
      let html = '';
      let boot = null;
      await H.waitUntil(async () => {
        const res = await fetch(`${inst.baseUrl}/`);
        if (!res.ok) return false;
        const text = await res.text();
        const bootMatch = text.match(/window\.__DSH_BOOT__=(\{.*?\});<\/script>/s);
        if (!bootMatch) return false;
        const payload = JSON.parse(bootMatch[1]);
        const ids = payload.entries.map((entry) => entry.id);
        html = text;
        boot = payload;
        return ids.includes('@deepseek-ai/dsh-client-ui-sidebar')
          && ids.includes('@deepseek-ai/dsh-client-ui-settings-general')
          && ids.includes('@deepseek-ai/dsh-client-ui-plugin-manager');
      }, 40000, '首页 boot 载荷注入官方 rc.2 插件图');
      // Then(预期结果)：remoteAccess 快照为 owner baseline，目录后端为合法枚举
      const remoteAccess = html.match(/__DSH_REMOTE_ACCESS__"\] = (\{[^<]*?\})<\/script>/);
      assert.ok(remoteAccess, '首页 HTML 应注入 __DSH_REMOTE_ACCESS__');
      assert.deepEqual(JSON.parse(remoteAccess[1]), { type: 'baseline', owner: true }, 'owner 页面应注入 baseline owner=true');
      const picker = html.match(/__DSH_DIRECTORY_PICKER_BACKEND__"\] = (\{[^<]*?\})<\/script>/);
      assert.ok(picker, '首页 HTML 应注入 __DSH_DIRECTORY_PICKER_BACKEND__');
      assert.ok(['browse', 'native'].includes(JSON.parse(picker[1]).kind), '目录选择后端应为 browse/native');
      assert.ok(html.includes('const preference = "system"'), '首页应注入官方主题首屏脚本');
      assert.ok(html.includes('globalThis["__DSH_CONTACT_CONFIG__"]'), '首页应注入账号公开配置');
      // Then(预期结果)：boot 载荷包含官方 rc.2 侧栏/设置/插件管理器/账号插件，且不含退役旧 runtime
      const ids = boot.entries.map((entry) => entry.id);
      assert.ok(ids.includes('@deepseek-ai/dsh-client-ui-settings-account'), 'boot entries 应包含 @deepseek-ai/dsh-client-ui-settings-account');
      assert.ok(!ids.includes('@deepseek-ai/dsh-client-runtime'), '已退役的旧 runtime 不应再注入');
      assert.ok(!ids.includes('@deepseek-ai/dsh-client-ui-remote-connection'), '已退役的远程连接覆盖插件不应再注入');
    });

    const page = s.page;
    await s.step('S2 首页直接进入主界面：顶部插件入口与左下角菜单恢复，无首次引导弹窗', async () => {
      // Given：全新 DSH_HOME 且带 --skip-onboarding
      await page.goto(`${inst.baseUrl}/`, { waitUntil: 'domcontentloaded' });
      await page.locator('#root').waitFor({ state: 'visible', timeout: 20000 });
      // Then：顶部「插件」按钮可见、无引导弹窗、无启动失败页
      const pluginButton = page.getByRole('button', { name: /^(插件|Plugins)$/ }).first();
      await pluginButton.waitFor({ state: 'visible', timeout: 30000 });
      assert.equal(await page.getByRole('button', { name: /^(继续|Continue)$/ }).count(), 0, '不应出现预览版声明按钮');
      assert.equal(await page.getByText('Failed to load plugins').count(), 0, '不应出现插件加载失败页');
      assert.equal(await page.getByRole('button', { name: /自动化任务|Automation tasks/ }).first().isVisible(), true, '自动化任务入口应可见');
      // 左下角账号/设置菜单按钮可见（settings.launcher 插槽）
      const footerMenu = page.getByRole('button', { name: /^(账号菜单|Account menu)$/ });
      await footerMenu.waitFor({ state: 'visible', timeout: 15000 });
    });

    await s.step('S3 点击顶部「插件」打开插件管理面板', async () => {
      // When：点击顶部插件入口
      await page.getByRole('button', { name: /^(插件|Plugins)$/ }).first().click();
      // Then：插件管理面板出现，包含已安装/添加插件与插件管理器自身
      await H.waitUntil(async () => {
        const text = await page.locator('body').innerText();
        return /已安装|Installed/.test(text) && /添加插件|Add plugin/i.test(text);
      }, 20000, '插件管理面板打开');
      const text = await page.locator('body').innerText();
      assert.ok(text.includes('@deepseek-ai/dsh-api-gateway'), '插件列表应列出官方已安装插件（如 dsh-api-gateway）');
      assert.ok(/展开其余|Show.*more/.test(text), '插件列表应显示剩余插件汇总项');
    });

    await s.step('S4 点击左下角菜单→「设置」打开设置对话框', async () => {
      // When：打开左下角菜单并点击「设置」
      await page.getByRole('button', { name: /^(账号菜单|Account menu)$/ }).click();
      const settingsEntry = page.getByRole('menuitem', { name: /^(设置|Settings)$/ });
      await settingsEntry.waitFor({ state: 'visible', timeout: 10000 });
      await settingsEntry.click();
      // Then：设置对话框可见并显示通用分区
      const dialog = page.locator('[role="dialog"]').filter({ hasText: /设置|Settings/ }).first();
      await dialog.waitFor({ state: 'visible', timeout: 15000 });
      await H.waitUntil(async () => /通用|General/.test(await dialog.innerText()), 10000, '设置对话框出现通用分区');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();
