/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：dsh-rs 设置分区「界面主题」切换（feature=dsh-rs-settings-theme）
 * 运行方式：node tests/e2e/playwright/dsh-rs/web/dsh-rs-settings-theme.trace.cjs
 * 产物：run/tests/e2e/playwright/dsh-rs/web/dsh-rs-settings-theme/trace.zip
 *
 * BDD 场景：
 *   S1 默认官方主题：载入真实 dsh web → 关闭引导 → 打开设置 → 进入 dsh-rs 分区；
 *      两个主题单选存在，官方默认选中，html[data-dsh-rs-theme]=official，卡片/选项圆角非 0。
 *   S2 切换到「现在的」并刷新保持：点击「现在的」→ html 属性 current、localStorage=dsh.dsh-rs.theme=current，
 *      旧主题圆角仍非 0；刷新页面后重开设置，主题仍保持 current。
 *   S3 切回官方并刷新保持：点击「官方」→ html 属性/localStorage=official；刷新后仍保持 official。
 *
 * 环境：脚本内启动真实 dsh web（全新临时 DSH_HOME、动态端口、--js-dir JS_REPO），
 * 预置本地测试模型 fixture（baseURL 指向不可达回环地址，不访问外网）。
 */
'use strict';

const assert = require('node:assert/strict');
const H = require('../lib/harness.cjs');

const FEATURE = 'dsh-rs-settings-theme';
const TRACE_ZIP = 'trace.zip'; // 实际输出路径：s.traceFile = .../dsh-rs-settings-theme/trace.zip
const THEME_STORAGE_KEY = 'dsh.dsh-rs.theme';
const SETTINGS_DIALOG = '[data-shortcut-modal="settings"][role="dialog"]';
const DSH_RS_SECTION = '[data-dsh-rs-settings="1"]';
const THEME_CARD = '[data-dsh-rs-theme-card="1"]';
const THEME_GROUP = '[role="radiogroup"][aria-label="界面主题"]';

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

async function openSettingsPanel(page) {
  await page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first().click();
  await page.locator(SETTINGS_DIALOG).waitFor({ state: 'visible', timeout: 15000 });
}

async function openDshRsSection(page) {
  const nav = page.locator(`${SETTINGS_DIALOG} nav`);
  await nav.getByRole('button', { name: 'dsh-rs' }).first().click();
  await page.locator(DSH_RS_SECTION).waitFor({ state: 'visible', timeout: 15000 });
}

function themeOption(page, id) {
  return page.locator(`${THEME_GROUP} [role="radio"][data-dsh-rs-theme-option="${id}"]`);
}

async function assertRadiusNonZero(locator, label) {
  await locator.waitFor({ state: 'visible', timeout: 10000 });
  const radius = await locator.evaluate((el) => getComputedStyle(el).borderRadius);
  const corners = String(radius).trim().split(/\s+/).map((c) => parseFloat(c));
  assert.ok(corners.length > 0, `${label} 圆角角数应为正: ${radius}`);
  corners.forEach((v, i) => assert.ok(v > 0, `${label} 第 ${i + 1} 角圆角应 > 0，实际 ${radius}`));
}

async function themeState(page) {
  return page.evaluate((key) => ({
    attr: document.documentElement.getAttribute('data-dsh-rs-theme'),
    stored: window.localStorage.getItem(key),
  }), THEME_STORAGE_KEY);
}

async function checkTheme(page, expected, { isDefault = false } = {}) {
  await H.waitUntil(async () => (await page.locator('html').getAttribute('data-dsh-rs-theme')) === expected, 10000, `html[data-dsh-rs-theme]=${expected}`);
  const st = await themeState(page);
  assert.equal(st.attr, expected, `html 主题属性应为 ${expected}`);
  if (isDefault) assert.ok([null, 'official'].includes(st.stored), `默认主题 localStorage 应为 null/official，实际 ${st.stored}`);
  else assert.equal(st.stored, expected, `localStorage ${THEME_STORAGE_KEY} 应为 ${expected}`);
  const other = expected === 'official' ? 'current' : 'official';
  assert.equal(await themeOption(page, expected).getAttribute('aria-checked'), 'true', `${expected} 应选中`);
  assert.equal(await themeOption(page, other).getAttribute('aria-checked'), 'false', `${other} 应未选中`);
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    // Given(前提条件)：启动真实 dsh web（全新临时 DSH_HOME、动态端口），录制 trace
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dsh;
    await s.step('准备：启动真实 dsh web 实例并打开首页', async () => {
      dsh = await s.dsh({ label: 'theme', settings: SETTINGS });
      await s.page.goto(dsh.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const title = await s.page.title();
      assert.equal(title, 'DeepSeek Harness', '页面标题应为 DeepSeek Harness');
      assert.equal(await s.page.evaluate(() => localStorage.getItem('dsh.dsh-rs.theme')), null, '全新上下文 localStorage 应为空');
    });

    // ===== 场景 S1：默认官方主题 =====
    await s.step('S1 全新环境默认官方主题：单选选中、html 属性与圆角正确', async () => {
      // When(触发动作)：打开设置面板，进入 dsh-rs 分区
      await openSettingsPanel(s.page);
      const navCount = await s.page.locator(`${SETTINGS_DIALOG} nav button`).count();
      assert.ok(navCount > 5, `左侧导航按钮数应 > 5，实际 ${navCount}`);
      await openDshRsSection(s.page);
      // Then(预期结果)：分区内容与「界面主题」单选组可见，共 2 个单选项
      await s.page.locator(DSH_RS_SECTION).getByText('界面主题').first().waitFor({ state: 'visible' });
      await s.page.locator(THEME_GROUP).waitFor({ state: 'visible' });
      assert.equal(await s.page.locator(`${THEME_GROUP} [role="radio"]`).count(), 2, '主题单选项应为 2 个');
      // Then(预期结果)：默认官方主题，属性 official，本地未写入回退 official
      await checkTheme(s.page, 'official', { isDefault: true });
      // Then(预期结果)：官方主题下卡片与官方选项四角圆角均 > 0px
      await assertRadiusNonZero(s.page.locator(THEME_CARD), '主题卡片');
      await assertRadiusNonZero(s.page.locator(`${THEME_GROUP} [data-dsh-rs-theme-option="official"]`), '官方主题选项');
    });

    // ===== 场景 S2：切换到「现在的」并刷新保持 =====
    await s.step('S2 切换到「现在的」并刷新保持：属性/本地存储/单选态同步，圆角不丢失', async () => {
      // Given(前提条件)：已在 dsh-rs 分区，当前为官方主题
      await checkTheme(s.page, 'official', { isDefault: true });
      // When(触发动作)：点击「现在的」单选
      assert.equal(await themeOption(s.page, 'current').getAttribute('aria-checked'), 'false');
      await themeOption(s.page, 'current').click();
      // Then(预期结果)：主题属性 current，localStorage 写入 current，选中态翻转
      await checkTheme(s.page, 'current');
      // Then(预期结果)：旧主题下卡片与「现在的」选项四角圆角仍 > 0px
      await assertRadiusNonZero(s.page.locator(THEME_CARD), '主题卡片');
      await assertRadiusNonZero(s.page.locator(`${THEME_GROUP} [data-dsh-rs-theme-option="current"]`), '现在的主题选项');
      // When(触发动作)：刷新页面，关闭引导后重开设置并进入 dsh-rs 分区
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await openSettingsPanel(s.page);
      await openDshRsSection(s.page);
      // Then(预期结果)：刷新后主题仍为 current，localStorage 仍为 current，单选保持选中
      await checkTheme(s.page, 'current');
    });

    // ===== 场景 S3：切回官方并刷新保持 =====
    await s.step('S3 切回官方并刷新保持：官方主题属性/本地存储/单选态在刷新后保留', async () => {
      // Given(前提条件)：先切到「现在的」建立 current 前置状态
      await s.page.evaluate(() => localStorage.setItem('dsh.dsh-rs.theme', 'official'));
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await openSettingsPanel(s.page);
      await openDshRsSection(s.page);
      await themeOption(s.page, 'current').click();
      await checkTheme(s.page, 'current');
      // When(触发动作)：点击「官方」单选
      await themeOption(s.page, 'official').click();
      // Then(预期结果)：切回后属性/localStorage 均为 official，官方单选选中
      await checkTheme(s.page, 'official');
      // When(触发动作)：刷新页面，关闭引导后重开设置并进入 dsh-rs 分区
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await openSettingsPanel(s.page);
      await openDshRsSection(s.page);
      // Then(预期结果)：刷新后仍为 official，官方单选保持选中
      await checkTheme(s.page, 'official');
    });

    // Then(预期结果)：两种主题切换全程无 console.error / pageerror 脚本报错
    await s.step('校验：全程无 console.error / pageerror 脚本报错', async () => {
      assert.deepEqual(s.pageErrors, [], `pageerror 应为空: ${JSON.stringify(s.pageErrors)}`);
      assert.deepEqual(s.consoleLogs.filter((x) => x.type === 'error'), [], `console.error 应为空: ${JSON.stringify(s.consoleLogs)}`);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();