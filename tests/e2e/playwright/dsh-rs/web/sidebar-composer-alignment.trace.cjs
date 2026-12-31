/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：dsh-rs 侧栏全局面板按钮与输入框图标按钮对齐（feature=sidebar-composer-alignment）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/sidebar-composer-alignment/trace.zip
 *
 * BDD 场景：
 *   S1 侧栏「全局面板」按钮组：纵向同列、左缘 x 对齐（≤1px）、行高一致（约 32px）、16×16 图标 + 可见标签、
 *      圆角一致；点击面板后 aria-current="page" + 高亮态（官方 RC 侧栏无旧版“返回对话”行），点「New Session」返回会话取消激活态；折叠态 36×36 仅图标。
 *   S2 输入框按钮组：commands(+)/reference(引用)/attachment(附件) 32×32 圆形、图标居中；发送主按钮 32×32 圆形；
 *      相邻按钮间隙 ≈12px。
 *   S3 权限选择器：触发器 28px 高、8px 圆角、标签非空、箭头非 0×0；点击后下拉菜单列出 ≥2 个带图标与文字的权限项。
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'sidebar-composer-alignment';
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

const PANELS_NAV = 'nav[aria-label="全局面板"], nav[aria-label="Global panels"]';
const CONVERSATION_BACK_RE = /返回对话|Back to conversation/;
const SEND_RE = /Send message|发送消息/;
const COMPOSER_CONTROLS = '[data-composer-control="commands"], [data-composer-control="reference"], [data-composer-control="attachment"]';

async function adoptWorkspace(page, workspaceName) {
  // When(触发动作)：打开工作区选择菜单并选择“添加工作区”
  await page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
  await page.getByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).first().click();
  // When：在目录浏览器中点选临时工作区目录并 Open
  await page.getByRole('button', { name: new RegExp(`^\\s*${workspaceName}\\s*$`) }).first().click();
  await page.getByRole('button', { name: /^(Open|打开)$/ }).click();
  // Then(预期结果)：确认面板出现，点“添加”完成工作区接入，会话输入框可见
  await page.getByRole('button', { name: /^\s*(添加|Add)\s*$/ }).last().click();
  await page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
}

async function measurePanelRows(navLocator) {
  return navLocator.evaluate((nav) => {
    const measure = (button) => {
      const rect = button.getBoundingClientRect();
      const style = getComputedStyle(button);
      const glyph = button.querySelector('span[aria-hidden="true"] svg, svg[aria-hidden="true"]');
      const glyphRect = glyph ? glyph.getBoundingClientRect() : null;
      // 折叠态官方侧栏不渲染标题 span（只剩无文字的面板尾饰 span），排除 trailing 才能判定标签是否可见
      const titleSpan = [...button.querySelectorAll('span')].find((sp) => sp.getAttribute('aria-hidden') !== 'true' && !/panelTrailing/.test(sp.className || ''));
      const labelText = titleSpan ? titleSpan.textContent.trim() : button.getAttribute('aria-label') || '';
      return {
        ariaLabel: button.getAttribute('aria-label') || '',
        left: rect.left, top: rect.top, width: rect.width, height: rect.height,
        radius: parseFloat(style.borderRadius) || 0,
        glyphW: glyphRect ? glyphRect.width : 0, glyphH: glyphRect ? glyphRect.height : 0,
        labelText,
        labelVisible: titleSpan ? (titleSpan.offsetParent !== null || titleSpan.getBoundingClientRect().height > 0) : false,
        labelScrollWidth: titleSpan ? titleSpan.scrollWidth : 0,
        labelClientWidth: titleSpan ? titleSpan.clientWidth : 0,
        current: button.getAttribute('aria-current') || '',
      };
    };
    return [...nav.querySelectorAll('button[type="button"]')].map(measure);
  });
}

const MEASURE_FN_UNUSED = `(nav) => {
  const measure = (button) => {
    const rect = button.getBoundingClientRect();
    const style = getComputedStyle(button);
    const glyph = button.querySelector('span[aria-hidden="true"] svg, svg[aria-hidden="true"]');
    const glyphRect = glyph ? glyph.getBoundingClientRect() : null;
    const titleSpan = [...button.querySelectorAll('span')].find((s) => s.getAttribute('aria-hidden') !== 'true' && !/panelTrailing/.test(s.className || ''));
    const labelText = titleSpan ? titleSpan.textContent.trim() : button.getAttribute('aria-label') || '';
    return {
      ariaLabel: button.getAttribute('aria-label') || '',
      left: rect.left, top: rect.top, width: rect.width, height: rect.height,
      radius: parseFloat(style.borderRadius) || 0,
      glyphW: glyphRect ? glyphRect.width : 0, glyphH: glyphRect ? glyphRect.height : 0,
      labelText,
      labelVisible: titleSpan ? (titleSpan.offsetParent !== null || titleSpan.getBoundingClientRect().height > 0) : false,
      labelScrollWidth: titleSpan ? titleSpan.scrollWidth : 0,
      labelClientWidth: titleSpan ? titleSpan.clientWidth : 0,
      current: button.getAttribute('aria-current') || '',
    };
  };
  return [...nav.querySelectorAll('button[type="button"]')].map(measure);
}`;

const MEASURE_CONTROL_FN = `(control) => {
  const rect = control.getBoundingClientRect();
  const style = getComputedStyle(control);
  const icon = control.querySelector('svg');
  const iconRect = icon ? icon.getBoundingClientRect() : null;
  return {
    control: control.getAttribute('data-composer-control') || control.getAttribute('aria-label') || '',
    left: rect.left, right: rect.right, width: rect.width, height: rect.height,
    radius: parseFloat(style.borderRadius) || 0,
    iconW: iconRect ? iconRect.width : 0, iconH: iconRect ? iconRect.height : 0,
  };
}`;

function spread(values) { return Math.ceil(Math.max(...values) - Math.min(...values)); }

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dsh;
    let workspaceName;
    await s.step('准备：启动真实 dsh web（预置临时工作区目录）并打开首页', async () => {
      const wsName = `ws-${Date.now()}`;
      dsh = await s.dsh({ label: 'sidebar', settings: SETTINGS });
      workspaceName = wsName;
      fs.mkdirSync(path.join(dsh.homeBase, wsName), { recursive: true });
      await s.page.goto(dsh.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      assert.equal(await s.page.title(), 'DeepSeek Harness');
    });

    // ===== S1 =====
    await s.step('S1 侧栏全局面板按钮组：对齐、图标标签、激活态与折叠态', async () => {
      // When(触发动作)：接入预置临时工作区
      await adoptWorkspace(s.page, workspaceName);
      // Then(预期结果)：全局面板导航可见，且至少注册了一个全局面板按钮
      const nav = s.page.locator(PANELS_NAV);
      await nav.waitFor({ state: 'visible', timeout: 15000 });
      await H.waitUntil(async () => (await nav.locator('button[type="button"]').count()) > 0, 10000, '全局面板按钮出现');
      // Then：逐行读取测量值，断言左缘对齐、行高一致、图标 16×16、标签可见不溢出、圆角一致
      const rows = await measurePanelRows(nav);
      assert.ok(rows.length > 0, '面板导航按钮数量应 > 0');
      assert.ok(spread(rows.map((r) => r.left)) <= 1, `按钮左缘 x 极差应 ≤1px: ${JSON.stringify(rows.map((r) => r.left))}`);
      assert.ok(spread(rows.map((r) => r.height)) <= 1, '按钮行高极差应 ≤1px');
      for (const r of rows) assert.ok(r.height >= 28 && r.height <= 36, `按钮行高应 28–36px，实际 ${r.height}`);
      const radii = rows.map((r) => r.radius);
      assert.ok(spread(radii) <= 1, '按钮圆角极差应 ≤1px');
      assert.ok(radii[0] >= 10 && radii[0] <= 14, `按钮圆角应约 12px，实际 ${radii[0]}`);
      for (const row of rows) {
        assert.ok(row.glyphW >= 15 && row.glyphW <= 17, `面板「${row.ariaLabel}」图标宽应 16±1px，实际 ${row.glyphW}`);
        assert.ok(row.glyphH >= 15 && row.glyphH <= 17, `面板「${row.ariaLabel}」图标高应 16±1px，实际 ${row.glyphH}`);
        assert.ok(row.labelText.length > 0, `面板「${row.ariaLabel}」文字标签非空`);
        assert.equal(row.labelVisible, true, `面板「${row.ariaLabel}」标签应可见`);
        assert.ok(row.labelScrollWidth - row.labelClientWidth <= 1, `面板「${row.ariaLabel}」标签不应溢出`);
      }
      // When(触发动作)：点击第一个非激活的全局面板按钮
      await nav.locator('button[type="button"]:not([aria-current="page"])').first().click();
      // Then(预期结果)：被点击按钮带 aria-current="page"，导航内存在激活按钮
      await H.waitUntil(async () => (await nav.locator('button[aria-current="page"]').count()) > 0, 10000, '面板激活态');
      // Then：官方 RC 侧栏对齐后，全局面板导航只列面板按钮（无旧版“返回对话”行）：
      //   激活按钮仍保持既有对齐/行高规格且带高亮态；点「New Session」返回会话后取消激活态
      const afterRows = await measurePanelRows(nav);
      const active = afterRows.find((r) => r.current === 'page');
      assert.ok(active, '存在 aria-current=page 的激活按钮');
      assert.ok(active.height >= 28 && active.height <= 36, `激活按钮行高应 28–36px，实际 ${active.height}`);
      assert.ok(Math.abs(active.left - rows[0].left) <= 1, `激活按钮与非激活按钮左缘差应 ≤1px: ${active.left} vs ${rows[0].left}`);
      const activeClass = await nav.locator('button[aria-current="page"]').first().evaluate((el) => (el.parentElement ? el.parentElement.className : ''));
      assert.match(activeClass, /Active/, `激活按钮容器应带高亮态类名，实际 className=${activeClass}`);
      await s.page.locator('button[aria-label="新建会话"], button[aria-label="New session"]').first().click();
      await H.waitUntil(async () => (await nav.locator('button[aria-current="page"]').count()) === 0, 10000, '返回会话后取消面板激活态');
      // When(触发动作)：点击侧栏折叠开关（收起侧边栏 / Collapse sidebar）
      const toggle = s.page.locator('button[aria-label="收起侧边栏"], button[aria-label="Collapse sidebar"], button[aria-label="展开侧边栏"], button[aria-label="Expand sidebar"]');
      if (await toggle.count() > 0) {
        await toggle.first().click();
        // Then：折叠态面板行按钮 36×36、仅图标（文字标签不可见）
        await H.waitUntil(async () => {
          const r = await nav.locator('button[type="button"]').first().evaluate((el) => el.getBoundingClientRect().width);
          return r <= 37;
        }, 10000, '侧栏折叠态沉降');
        const folded = await measurePanelRows(nav);
        for (const row of folded) {
          assert.ok(row.width >= 35 && row.width <= 37, `折叠面板「${row.ariaLabel}」宽应 36±1px，实际 ${row.width}`);
          assert.ok(row.height >= 35 && row.height <= 37, `折叠面板「${row.ariaLabel}」高应 36±1px，实际 ${row.height}`);
          assert.equal(row.labelVisible, false, `折叠面板「${row.ariaLabel}」标签应隐藏`);
        }
        // 折叠态不保留在刷新后：刷新页面恢复展开，并返回会话页便于后续场景
        await s.page.reload({ waitUntil: 'domcontentloaded' });
        await H.dismissOnboarding(s.page);
        await H.waitUntil(async () => (await nav.locator('button[type="button"]').first().evaluate((el) => el.getBoundingClientRect().width)) > 50, 10000, '侧栏刷新恢复展开');
      }
    });

    // ===== S2 =====
    await s.step('S2 输入框工具按钮与发送主按钮：32×32 圆形、间隙 ≈12px', async () => {
      // Given(前提条件)：新会话输入框已渲染（若停留在全局面板页，先点“返回对话”）
      await H.dismissOnboarding(s.page);
      const backBtn = s.page.locator('nav[aria-label="全局面板"] button[aria-label], nav[aria-label="Global panels"] button[aria-label]').filter({ has: s.page.locator('span') });
      const backByRole = s.page.getByRole('button', { name: /返回对话|Back to conversation/ });
      if (await backByRole.count() > 0 && await backByRole.first().isVisible().catch(() => false)) await backByRole.first().click();
      // Then(预期结果)：至少 commands(+) 按钮渲染；reference/attachment 按运行时能力条件渲染
      const controls = s.page.locator(COMPOSER_CONTROLS);
      await controls.first().waitFor({ state: 'visible', timeout: 15000 });
      const rows = await controls.evaluateAll((els) => els.map((el) => ({
        control: el.getAttribute('data-composer-control') || el.getAttribute('aria-label') || '',
        left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right,
        width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height,
        radius: parseFloat(getComputedStyle(el).borderRadius) || 0,
        iconW: el.querySelector('svg') ? el.querySelector('svg').getBoundingClientRect().width : 0,
        iconH: el.querySelector('svg') ? el.querySelector('svg').getBoundingClientRect().height : 0,
      })));
      assert.ok(rows.length > 0, '应至少渲染一个输入框工具按钮');
      for (const row of rows) {
        assert.ok(row.width >= 31 && row.width <= 33, `工具按钮「${row.control}」宽应 32±1px，实际 ${row.width}`);
        assert.ok(row.height >= 31 && row.height <= 33, `工具按钮「${row.control}」高应 32±1px，实际 ${row.height}`);
        assert.ok(row.radius >= 16, `工具按钮「${row.control}」圆角应 ≥16px，实际 ${row.radius}`);
        assert.ok(row.iconW >= 8 && row.iconH >= 8, `工具按钮「${row.control}」图标应可见非 0×0，实际 ${row.iconW}x${row.iconH}`);
      }
      for (let i = 1; i < rows.length; i += 1) {
        const gap = rows[i].left - rows[i - 1].right;
        assert.ok(gap >= 9 && gap <= 15, `工具按钮「${rows[i - 1].control}」→「${rows[i].control}」间隙应 12±3px，实际 ${gap}`);
      }
      // Then(预期结果)：发送主按钮 32×32 圆形
      const send = s.page.getByRole('button', { name: SEND_RE }).first();
      await send.waitFor({ state: 'visible', timeout: 10000 });
      const sendM = await send.evaluate((el) => ({ width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height, radius: parseFloat(getComputedStyle(el).borderRadius) || 0 }));
      assert.ok(sendM.width >= 31 && sendM.width <= 33, `发送按钮宽应 32±1px，实际 ${sendM.width}`);
      assert.ok(sendM.height >= 31 && sendM.height <= 33, `发送按钮高应 32±1px，实际 ${sendM.height}`);
      assert.ok(sendM.radius >= 16, `发送按钮圆角应 ≥16px，实际 ${sendM.radius}`);
    });

    // ===== S3 =====
    await s.step('S3 权限选择器：28px 高、8px 圆角、标签与箭头可见，下拉菜单列选项', async () => {
      // Given(前提条件)：新会话输入框已渲染，权限选择器控件存在
      const perm = s.page.locator('[data-composer-control="permission"]');
      await perm.waitFor({ state: 'visible', timeout: 15000 });
      // Then(预期结果)：触发器高度 28px（±1px）、圆角 ≈8px（±1px）、标签非空、箭头非 0×0
      const m = await perm.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        const spans = [...el.querySelectorAll('span')];
        const labelSpan = spans.find((sp) => sp.getAttribute('aria-hidden') !== 'true');
        const chevronSpan = spans.find((sp) => sp !== labelSpan && sp.querySelector('svg') !== null);
        return {
          height: rect.height, radius: parseFloat(style.borderRadius) || 0,
          labelText: labelSpan ? labelSpan.textContent.trim() : '',
          labelVisible: labelSpan ? (labelSpan.offsetParent !== null || labelSpan.getBoundingClientRect().height > 0) : false,
          hasChevron: !!chevronSpan,
          chevronW: chevronSpan ? chevronSpan.getBoundingClientRect().width : 0,
          chevronH: chevronSpan ? chevronSpan.getBoundingClientRect().height : 0,
        };
      });
      assert.ok(m.height >= 27 && m.height <= 29, `权限触发器高度应 28±1px，实际 ${m.height}`);
      assert.ok(m.radius >= 7 && m.radius <= 9, `权限触发器圆角应 8±1px，实际 ${m.radius}`);
      assert.ok(m.labelText.length > 0, '权限文字标签应非空');
      assert.equal(m.labelVisible, true, '权限文字标签应可见');
      assert.equal(m.hasChevron, true, '下拉箭头 span 应存在');
      assert.ok(m.chevronW >= 4 && m.chevronH >= 4, `下拉箭头尺寸应 ≥4px，实际 ${m.chevronW}x${m.chevronH}`);
      // When(触发动作)：点击权限触发器打开下拉菜单
      await perm.click();
      // Then(预期结果)：菜单打开（aria-expanded=true），列出 ≥2 个权限项，每项含可见图标与可见文字
      await H.waitUntil(async () => (await perm.getAttribute('aria-expanded')) === 'true', 10000, '权限下拉 aria-expanded=true');
      const menu = s.page.locator('[role="menu"], [role="listbox"]').first();
      await menu.waitFor({ state: 'visible', timeout: 15000 });
      const items = menu.locator('[role="menuitem"], [role="option"]');
      assert.ok((await items.count()) > 1, `权限菜单项应 >1，实际 ${await items.count()}`);
      const itemInfo = await items.evaluateAll((els) => els.map((el) => {
        const icon = el.querySelector('svg');
        const r = icon ? icon.getBoundingClientRect() : null;
        return { iconVisible: !!(r && r.width > 0), text: (el.textContent || '').trim() };
      }));
      for (const it of itemInfo) {
        assert.equal(it.iconVisible, true, '权限菜单项图标应可见');
        assert.ok(it.text.length > 0, '权限菜单项文字应非空');
      }
      // When(触发动作)：按 Esc 关闭菜单
      await s.page.keyboard.press('Escape');
      // Then：菜单关闭，触发器恢复
      await H.waitUntil(async () => (await perm.getAttribute('aria-expanded')) === 'false', 10000, '权限下拉关闭');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();