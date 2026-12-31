/**
 * E2E 测试：侧边栏对齐官方 dsh 0.4.0-rc.1（feature=sidebar-official-rc-alignment）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/sidebar-official-rc-alignment/trace.zip
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 *
 * BDD 场景：
 *   S1 官方 RC 侧边栏结构渲染：新建会话按钮、全局面板（默认仅「插件」；提醒/协作默认关闭故 Tasks 不显示）、Workspaces 区域控件、Settings、折叠按钮
 *   S2 面板导航：点击「插件」进入插件面板（aria-current=page + 官方插件页内容），点击「New Session」返回会话
 *   S3 折叠/展开：折叠后宽度收窄、按钮变为「Open sidebar」、文字标签隐藏；展开后恢复
 *   S4 设置入口：底部 Settings 按钮打开设置弹窗，导航可用并关闭
 *   S5 运行期无侧边栏崩溃/页面错误（回归：Proxy get 不变式导致 slot entry crashed）
 */
'use strict';

const assert = require('node:assert/strict');
const H = require('../lib/harness.cjs');

const FEATURE = 'sidebar-official-rc-alignment';
const SETTINGS = {
  'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
  'llm-deepseek': {
    api: 'openai-completions',
    baseURL: 'http://127.0.0.1:9/v1',
    apiKeyEnv: 'FAKE_KEY',
    models: [{ id: 'deepseek-flash', name: 'DeepSeek Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] }],
  },
  'agent-default-model': { provider: 'deepseek-official', model: 'deepseek-flash' },
};

const PANEL_NAV = 'nav[aria-label="全局面板"], nav[aria-label="Global panels"]';

async function sidebarWidth(page) {
  return page.evaluate(() => {
    const nav = document.querySelector('nav[aria-label="全局面板"], nav[aria-label="Global panels"]');
    if (!nav) return null;
    let el = nav;
    while (el && !(el.querySelector && el.querySelector('[data-sidebar-toggle]'))) el = el.parentElement;
    return el ? el.getBoundingClientRect().width : null;
  });
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dshInfo;

    await s.step('准备：启动真实 dsh web 并关闭首次引导', async () => {
      dshInfo = await s.dsh({ label: FEATURE, settings: SETTINGS });
      await s.page.goto(dshInfo.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      assert.equal(await s.page.title(), 'DeepSeek Harness', '页面标题');
    });

    await s.step('S1 官方 RC 侧边栏结构渲染', async () => {
      // Given(前提条件)：已进入主界面
      // Then(预期结果)：侧边栏有官方 RC 结构（角色/名称定位，不依赖 CSS 类名）
      const mainNewSession = s.page.getByRole('button', { name: /New session|新建会话/i }).filter({ hasText: /New Session|新会话/i }).first();
      await mainNewSession.waitFor({ state: 'visible', timeout: 15000 });
      assert.match((await mainNewSession.innerText()).trim(), /New Session|新会话/, '新建会话按钮文字');
      const nav = s.page.locator(PANEL_NAV).first();
      await nav.waitFor({ state: 'visible', timeout: 15000 });
      const pluginsPanel = nav.getByRole('button', { name: /^\s*(插件|Plugins)\s*$/ }).first();
      await pluginsPanel.waitFor({ state: 'visible', timeout: 10000 });
      assert.ok((await pluginsPanel.innerText()).trim().length > 0, '面板按钮 插件 应有可见标签');
      // 提醒与协作插件默认关闭：旧「提醒」桥接入口与「任务/Tasks」入口都不应出现在全局面板
      const navLabels = (await nav.getByRole('button').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim());
      assert.ok(!navLabels.some((x) => /^(提醒|Reminders|Tasks|任务)$/.test(x)), `默认关闭时不应出现提醒/任务面板按钮，实际: ${navLabels.join(' | ')}`);
      for (const label of [/^(Search sessions|搜索会话)$/, /^(View options|查看选项)$/, /^(Add workspace|添加工作区)$/]) {
        await s.page.getByRole('button', { name: label }).first().waitFor({ state: 'visible', timeout: 10000 });
      }
      await s.page.getByText(/^(Workspaces|工作区)$/).first().waitFor({ state: 'visible', timeout: 10000 });
      await s.page.getByText(/^(No sessions yet|暂无会话)$/).first().waitFor({ state: 'visible', timeout: 10000 });
      await s.page.getByRole('button', { name: /^(Settings|设置)$/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      await s.page.getByRole('button', { name: /^(Collapse sidebar|收起侧边栏)$/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      const width = await sidebarWidth(s.page);
      assert.ok(width !== null && width > 200 && width < 400, `展开态侧边栏宽度应约 280px，实际=${width}`);
    });

    await s.step('S2 面板导航：进入插件面板并返回会话', async () => {
      // When(触发动作)：点击侧栏「插件」面板按钮
      const pluginsBtn = s.page.locator(PANEL_NAV).getByRole('button', { name: /^\s*(插件|Plugins)\s*$/ }).first();
      await pluginsBtn.click();
      // Then(预期结果)：按钮 aria-current=page，出现官方插件页内容（刷新/添加插件）
      await H.waitUntil(async () => (await pluginsBtn.getAttribute('aria-current')) === 'page', 10000, '插件面板按钮 aria-current=page');
      await s.page.getByRole('button', { name: /^(刷新|Refresh)$/ }).first().waitFor({ state: 'visible', timeout: 15000 });
      await s.page.getByRole('button', { name: /^(添加插件|Add plugin)$/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      await s.page.getByText(/内置|Built-in/).first().waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：点击主新建会话按钮返回会话视图
      const mainNewSession = s.page.getByRole('button', { name: /New session|新建会话/i }).filter({ hasText: /New Session|新会话/i }).first();
      await mainNewSession.click();
      // Then(预期结果)：回到会话输入区（工作区选择器可见），插件面板不再为当前页
      await s.page.getByRole('button', { name: /^(Choose workspace|选择工作区)$/ }).first().waitFor({ state: 'visible', timeout: 15000 });
      await s.page.locator('[data-composer-input]').first().waitFor({ state: 'visible', timeout: 15000 });
    });

    await s.step('S3 折叠/展开侧边栏', async () => {
      // Given(前提条件)：记录展开态宽度
      const expandedWidth = await sidebarWidth(s.page);
      assert.ok(expandedWidth > 200, `展开态宽度=${expandedWidth}`);
      // When(触发动作)：点击「Collapse sidebar」
      await s.page.getByRole('button', { name: /^(Collapse sidebar|收起侧边栏)$/ }).first().click();
      // Then(预期结果)：折叠为窄栏，按钮变为「Open sidebar」，面板按钮仅图标无可见文字
      const openBtn = s.page.getByRole('button', { name: /^(Open sidebar|打开侧边栏)$/ }).first();
      await openBtn.waitFor({ state: 'visible', timeout: 10000 });
      await H.waitUntil(async () => {
        const w = await sidebarWidth(s.page);
        return w !== null && w < 100;
      }, 10000, '折叠态侧边栏宽度收窄');
      const collapsedWidth = await sidebarWidth(s.page);
      assert.ok(collapsedWidth >= 32 && collapsedWidth <= 80, `折叠态宽度应约 55px，实际=${collapsedWidth}`);
      const collapsedLabels = await s.page.locator(PANEL_NAV).getByRole('button').allInnerTexts();
      assert.ok(collapsedLabels.every((t) => t.trim().length === 0), `折叠态面板按钮不应显示文字标签: ${JSON.stringify(collapsedLabels)}`);
      // When(触发动作)：点击「Open sidebar」
      await openBtn.click();
      // Then(预期结果)：恢复展开宽度与可见标签
      await H.waitUntil(async () => {
        const w = await sidebarWidth(s.page);
        return w !== null && w > 200;
      }, 10000, '展开后侧边栏宽度恢复');
      await s.page.getByRole('button', { name: /^(Collapse sidebar|收起侧边栏)$/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      const restored = await s.page.locator(PANEL_NAV).getByRole('button', { name: /^\s*(插件|Plugins)\s*$/ }).first().innerText();
      assert.match(restored.trim(), /插件|Plugins/, '展开后插件按钮文字标签恢复');
    });

    await s.step('S4 设置入口：打开设置弹窗并关闭', async () => {
      // When(触发动作)：点击侧栏底部 Settings
      await s.page.getByRole('button', { name: /^(Settings|设置)$/ }).first().click();
      // Then(预期结果)：设置弹窗可见且带导航
      const modal = s.page.locator('[data-shortcut-modal="settings"][role="dialog"]').first();
      await modal.waitFor({ state: 'visible', timeout: 15000 });
      await modal.locator('nav').waitFor({ state: 'visible', timeout: 10000 });
      // When：按 Escape 关闭弹窗
      await s.page.keyboard.press('Escape');
      await H.waitUntil(async () => (await modal.isVisible().catch(() => false)) === false, 10000, '设置弹窗关闭');
    });

    await s.step('S5 运行期无侧边栏崩溃/页面错误', async () => {
      // Then(预期结果)：整个流程无 slot entry crashed / Proxy 不变式 TypeError / pageerror
      const crashes = s.consoleLogs.filter((log) => /slot entry crashed|TypeError: 'get' on proxy|ui-sidebar/i.test(log.text));
      assert.deepEqual(crashes, [], `不应出现侧边栏崩溃日志: ${JSON.stringify(crashes)}`);
      assert.deepEqual(s.pageErrors, [], `不应出现 pageerror: ${JSON.stringify(s.pageErrors)}`);
    });

    await s.finalize(null);
  } catch (error) {
    await s.finalize(error);
  }
})();