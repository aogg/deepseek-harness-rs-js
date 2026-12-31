/**
 * E2E 测试：插件开关与入口显隐对齐（feature=plugin-switch-visibility）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/plugin-switch-visibility/trace.zip
 *
 * BDD 场景：
 *   S1 插件页内置列表显示「提醒」「协作」（正确名称/描述/默认关闭开关），不再显示原始 id schedule/team
 *   S2 默认关闭状态下：侧栏全局面板仅有「插件」；设置导航无「提醒」「协作」分区；会话头部无协作按钮
 *   S3 开启「提醒」→ schedule.enabled=true 落盘、侧栏出现「任务/Tasks」且定时任务页可用、刷新后保留；关闭后入口消失
 *   S4 开启「协作」→ agent-teams.enabled=true 落盘、设置出现「协作」分区且团队设置可渲染、会话头部出现协作按钮；关闭后均消失
 *   S5 运行期无 pageErrors、无 slot entry crashed / TypeError
 *
 * trace 由 harness.cjs 的 s.finalize 统一调用 context.tracing.stop({ path: TRACE_FILE }) 写出 trace.zip。
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'plugin-switch-visibility';
const NAV = 'nav[aria-label="全局面板"], nav[aria-label="Global panels"]';
const SETTINGS_DIALOG = '[role="dialog"]';

(async () => {
  const s = await H.openFeature(__filename);
  const page = s.page;
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let state;

    async function visitHome() {
      await page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(page);
      const choose = page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first();
      const composer = page.locator('[data-composer-input]:not([readonly])').first();
      await H.waitUntil(async () => (await choose.isVisible().catch(() => false)) || (await composer.isVisible().catch(() => false)), 15000, '首页工作区或输入框出现');
      if (await choose.isVisible().catch(() => false)) await adoptWorkspace();
    }

    async function adoptWorkspace() {
      await page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
      await page.getByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).first().click();
      await page.locator('[role="dialog"] [role="listitem"]').getByRole('button', { name: new RegExp(state.workspaceName) }).first().click();
      await page.getByRole('button', { name: /^(Open|打开)$/ }).click();
      await page.getByRole('button', { name: /^\s*(添加|Add)\s*$/ }).last().click();
      await page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
    }

    async function clickMainNewSession() {
      const byAria = page.locator('button[aria-label="新建会话"], button[aria-label="New session"]').first();
      if ((await byAria.count()) > 0 && await byAria.isVisible().catch(() => false)) {
        await byAria.click();
      } else {
        const byText = page.locator('button').filter({ hasText: /新会话|New Session/ }).first();
        await byText.waitFor({ state: 'visible', timeout: 10000 });
        await byText.click();
      }
      await page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
    }

    async function sidebarLabels() {
      return (await page.locator(NAV).getByRole('button').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
    }

    async function openPluginsPage() {
      await page.locator(NAV).getByRole('button', { name: /^\s*(插件|Plugins)\s*$/ }).first().click();
      await page.getByRole('button', { name: /^(添加插件|Add plugin)$/ }).first().waitFor({ state: 'visible', timeout: 15000 });
    }

    async function openSettings() {
      await page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first().evaluate((el) => el.click());
      await page.locator(SETTINGS_DIALOG).first().waitFor({ state: 'visible', timeout: 15000 });
    }

    async function settingsNavLabels() {
      return (await page.locator(SETTINGS_DIALOG).first().locator('nav').getByRole('button').allInnerTexts())
        .map((x) => x.replace(/\s+/g, ' ').trim());
    }

    async function closeSettings() {
      await page.keyboard.press('Escape');
      await H.waitUntil(async () => (await page.locator(SETTINGS_DIALOG).count()) === 0, 10000, '设置面板关闭');
    }

    async function toggleAndSave(switchId, expected) {
      const sw = page.locator('#' + switchId);
      await sw.waitFor({ state: 'visible', timeout: 15000 });
      if ((await sw.getAttribute('aria-checked')) !== String(expected)) await sw.click();
      await H.waitUntil(async () => (await sw.getAttribute('aria-checked')) === String(expected), 10000, `${switchId} 开关置为 ${expected}`);
      const save = page.getByRole('button', { name: /^(保存|Save)$/ }).first();
      await save.waitFor({ state: 'visible', timeout: 10000 });
      await save.click();
    }

    async function selectPluginCard(labelRe) {
      const item = page.getByRole('button', { name: labelRe }).first();
      await item.waitFor({ state: 'visible', timeout: 15000 });
      await item.click();
    }

    await s.step('准备：启动真实 dsh web（全新 DSH_HOME + zh locale）并进入主界面', async () => {
      // Given(前提条件)：全新临时 DSH_HOME/HOME，已完成引导，设置语言 zh
      const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-pw-plugswitch-home-'));
      const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-pw-plugswitch-base-'));
      const workspaceName = `ws-${Date.now()}`;
      fs.mkdirSync(path.join(homeBase, workspaceName), { recursive: true });
      const settings = {
        'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
        locale: { preference: 'zh' },
      };
      const info = await s.dsh({ label: 'plugswitch', home, homeBase, settings });
      state = { baseUrl: info.baseUrl, home, homeBase, workspaceName };
      // When(触发动作)：打开首页并关闭可能的引导
      await visitHome();
      // Then(预期结果)：页面标题 DeepSeek Harness，主界面可用
      assert.equal(await page.title(), 'DeepSeek Harness', '页面标题');
    });

    await s.step('S1 插件页内置列表正确显示「自动化任务」「协作」', async () => {
      // Given(前提条件)：插件页已打开
      // When(触发动作)：进入插件页查看内置插件列表
      await openPluginsPage();
      await page.getByText(/^(内置|Built-in)$/).first().waitFor({ state: 'visible', timeout: 15000 });
      // Then(预期结果)：内置列表出现「自动化任务」「协作」，不再出现原始 id「schedule」「team」
      assert.equal(await page.getByRole('button', { name: /^schedule$/ }).count(), 0, '插件页不应再有原始 id schedule 按钮');
      assert.equal(await page.getByRole('button', { name: /^team$/ }).count(), 0, '插件页不应再有原始 id team 按钮');

      // When(触发动作)：点击「自动化任务」查看详情
      await selectPluginCard(/^自动化任务$/);
      // Then(预期结果)：详情标题/描述正确，配置开关默认关闭
      await page.getByText('按计划自动运行任务或发送提醒。').first().waitFor({ state: 'visible', timeout: 10000 });
      const schedSwitch = page.locator('#plugin-config-schedule-enabled');
      await schedSwitch.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await schedSwitch.getAttribute('aria-checked'), 'false', '提醒开关默认应关闭');

      // When(触发动作)：点击「协作」查看详情
      await selectPluginCard(/^协作$/);
      // Then(预期结果)：详情标题/描述正确，配置开关默认关闭
      await page.getByText('共享任务板与同伴信箱的命名队友。').first().waitFor({ state: 'visible', timeout: 10000 });
      const teamSwitch = page.locator('#plugin-config-team-enabled');
      await teamSwitch.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await teamSwitch.getAttribute('aria-checked'), 'false', '协作开关默认应关闭');
    });

    await s.step('S2 默认关闭：侧栏仅有插件、设置无提醒/协作分区、会话头部无协作按钮', async () => {
      // Given(前提条件)：提醒与协作插件默认关闭
      // When(触发动作)：新建会话并接入工作区，读取侧栏全局面板按钮
      await clickMainNewSession();
      if (await page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().isVisible().catch(() => false)) await adoptWorkspace();
      // Then(预期结果)：侧栏全局面板只有「插件」，没有提醒/任务入口
      await H.waitUntil(async () => (await sidebarLabels()).some((x) => /^(插件|Plugins)$/.test(x)), 15000, '侧栏出现插件面板按钮');
      const side = await sidebarLabels();
      assert.ok(!side.some((x) => /^(提醒|Reminders|Tasks|任务)$/.test(x)), `默认关闭时侧栏不应有提醒/任务入口，实际: ${side.join(' | ')}`);

      // When(触发动作)：打开设置面板查看左侧分节导航
      await openSettings();
      const navs = await settingsNavLabels();
      // Then(预期结果)：默认关闭的提醒/协作分区不显示
      assert.ok(!navs.some((x) => /^(提醒|Reminders)$/.test(x)), `默认关闭提醒时设置导航不应有提醒分区，实际: ${navs.join(' | ')}`);
      assert.ok(!navs.some((x) => /^(协作|Collaboration)$/.test(x)), `默认关闭协作时设置导航不应有协作分区，实际: ${navs.join(' | ')}`);
      await closeSettings();

      // When(触发动作)：新建会话进入会话视图
      await clickMainNewSession();
      // Then(预期结果)：会话头部不出现协作按钮
      assert.equal(await page.locator('button[aria-label="协作"][aria-haspopup="dialog"]').count(), 0, '协作关闭时会话头部不应有协作按钮');
    });

    await s.step('S3 开启提醒 → 侧栏出现任务入口且页面可用；刷新保留；关闭后消失', async () => {
      // Given(前提条件)：提醒插件默认关闭
      // When(触发动作)：插件页「自动化任务」打开开关并保存
      await openPluginsPage();
      await selectPluginCard(/^自动化任务$/);
      await toggleAndSave('plugin-config-schedule-enabled', true);
      // Then(预期结果)：schedule.enabled=true 落盘，侧栏实时出现「任务/Tasks」
      await H.waitForSettings(state.home, { 'schedule.enabled': true }, 15000);
      await H.waitUntil(async () => (await sidebarLabels()).some((x) => /^(任务|Tasks)$/.test(x)), 15000, '侧栏出现任务入口');

      // When(触发动作)：点击侧栏「任务」进入定时任务管理页
      await page.locator(NAV).getByRole('button', { name: /^\s*(任务|Tasks)\s*$/ }).first().click();
      // Then(预期结果)：页面标题与新建任务按钮可见，无错误提示
      await page.getByRole('heading', { name: /^(定时任务|Scheduled tasks)$/ }).first().waitFor({ state: 'visible', timeout: 15000 });
      const newTaskBtn = page.getByRole('button', { name: /新建任务|New task/ }).first();
      await newTaskBtn.waitFor({ state: 'visible', timeout: 15000 });
      await H.waitUntil(async () => !(await newTaskBtn.isDisabled()), 10000, '新建任务按钮可用');
      assert.equal(await page.getByRole('alert').count(), 0, '定时任务页不应出现错误提示');

      // When(触发动作)：打开设置查看导航
      await openSettings();
      const navs = await settingsNavLabels();
      // Then(预期结果)：旧版遗留的「提醒」设置分区不再出现（提醒管理统一在任务面板）
      assert.ok(!navs.some((x) => /^(提醒|Reminders)$/.test(x)), `开启提醒后设置导航也不应出现旧版提醒分区，实际: ${navs.join(' | ')}`);
      await closeSettings();

      // When(触发动作)：刷新页面
      await page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(page);
      // Then(预期结果)：刷新后侧栏「任务」入口仍保留（开关状态持久化）
      await H.waitUntil(async () => (await sidebarLabels()).some((x) => /^(任务|Tasks)$/.test(x)), 15000, '刷新后侧栏仍显示任务入口');

      // When(触发动作)：插件页关闭「自动化任务」开关并保存
      await openPluginsPage();
      await selectPluginCard(/^自动化任务$/);
      await toggleAndSave('plugin-config-schedule-enabled', false);
      // Then(预期结果)：schedule.enabled=false 落盘，侧栏「任务」实时消失
      await H.waitForSettings(state.home, { 'schedule.enabled': false }, 15000);
      await H.waitUntil(async () => !(await sidebarLabels()).some((x) => /^(任务|Tasks)$/.test(x)), 15000, '关闭后侧栏任务入口消失');
    });

    await s.step('S4 开启协作 → 设置出现协作分区、会话头部出现协作按钮；关闭后均消失', async () => {
      // Given(前提条件)：协作插件默认关闭
      // When(触发动作)：插件页「协作」打开开关并保存
      await selectPluginCard(/^协作$/);
      await toggleAndSave('plugin-config-team-enabled', true);
      // Then(预期结果)：agent-teams.enabled=true 落盘，设置导航出现「协作」分区且团队设置可渲染
      await H.waitForSettings(state.home, { 'agent-teams.enabled': true }, 15000);
      await openSettings();
      await H.waitUntil(async () => (await settingsNavLabels()).some((x) => /^(协作|Collaboration)$/.test(x)), 15000, '设置导航出现协作分区');
      await page.locator(SETTINGS_DIALOG).first().locator('nav').getByRole('button', { name: /^(协作|Collaboration)$/ }).first().click();
      const team = page.locator('[data-team-settings]');
      await team.waitFor({ state: 'visible', timeout: 10000 });
      await team.getByText('启用协作功能').first().waitFor({ state: 'visible', timeout: 10000 });
      await closeSettings();

      // When(触发动作)：新建会话进入会话视图
      await clickMainNewSession();
      // Then(预期结果)：会话头部出现协作按钮
      const trigger = page.locator('button[aria-label="协作"][aria-haspopup="dialog"]').first();
      await trigger.waitFor({ state: 'visible', timeout: 15000 });

      // When(触发动作)：回到插件页关闭协作开关并保存
      await openPluginsPage();
      await selectPluginCard(/^协作$/);
      await toggleAndSave('plugin-config-team-enabled', false);
      // Then(预期结果)：agent-teams.enabled=false 落盘，设置「协作」分区消失
      await H.waitForSettings(state.home, { 'agent-teams.enabled': false }, 15000);
      await openSettings();
      await H.waitUntil(async () => !(await settingsNavLabels()).some((x) => /^(协作|Collaboration)$/.test(x)), 15000, '关闭后设置导航协作分区消失');
      await closeSettings();

      // When(触发动作)：新建会话进入会话视图
      await clickMainNewSession();
      // Then(预期结果)：会话头部协作按钮消失
      await H.waitUntil(async () => (await page.locator('button[aria-label="协作"][aria-haspopup="dialog"]').count()) === 0, 15000, '关闭后会话头部协作按钮消失');
    });

    await s.step('S5 运行期无脚本错误与插槽崩溃', async () => {
      // Then(预期结果)：pageErrors 为空，console 无 slot entry crashed / TypeError
      assert.equal(s.pageErrors.length, 0, `不应有 pageErrors: ${JSON.stringify(s.pageErrors)}`);
      const crashed = s.consoleLogs.filter((l) => /slot entry crashed|TypeError|ReferenceError/i.test(l.text));
      assert.equal(crashed.length, 0, `console 不应有崩溃/类型错误: ${JSON.stringify(crashed.slice(0, 5))}`);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();
