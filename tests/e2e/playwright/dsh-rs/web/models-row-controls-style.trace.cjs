/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：模型行展开后的输入类型复选框与推理等级开关样式（feature=models-row-controls-style）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/models-row-controls-style/trace.zip
 *
 * BDD 场景：
 *   S1 输入类型复选框：Text / Image 使用自定义 16×16 方框样式，标签间距 8px、选项间距 16px、选中显示白勾
 *   S2 推理等级开关：36×20 胶囊轨道 + 16×16 圆形滑块，关闭在左、开启右移 16px，档位行随开关出现/消失
 */
'use strict';

const assert = require('node:assert/strict');
const H = require('../lib/harness.cjs');

const FEATURE = 'models-row-controls-style';
const SETTINGS_DIALOG = '[data-shortcut-modal="settings"][role="dialog"]';
const CUSTOM_MODE_RE = /Custom model API|自定义模型 API/;
const ADD_PROVIDER_RE = /Add model provider|添加模型提供商/;
const CREATE_PROVIDER_RE = /Create provider|创建提供商/;
const ADD_MODEL_RE = /^(Add model|添加模型)$/;
const MODELS_NAV_RE = /^\s*(Models|模型)\s*$/;
const ADVANCED_RE = /Advanced settings|高级设置/;

async function dismissAllOnboarding(page) {
  await H.dismissOnboarding(page);
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    let acted = false;
    for (const re of [/^(Continue|继续)$/, /^(Configure later|稍后配置)$/, /^(Close|关闭)$/]) {
      const b = page.getByRole('button', { name: re });
      if (await b.count().catch(() => 0) && await b.first().isVisible().catch(() => false)) {
        await b.first().click().catch(() => {});
        acted = true;
        await H.sleep(150);
      }
    }
    const masks = await page.locator('[aria-hidden="true"][class*="_mask_"]:visible').count().catch(() => 0);
    if (!acted && masks === 0) return;
    await H.sleep(150);
  }
}

async function openSettingsPanel(page) {
  if (await page.locator(SETTINGS_DIALOG).isVisible().catch(() => false)) return;
  await page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first().click();
  await page.locator(SETTINGS_DIALOG).waitFor({ state: 'visible', timeout: 15000 });
}

async function ensureModelsApi(page) {
  await openSettingsPanel(page);
  if (!(await page.getByRole('button', { name: ADD_PROVIDER_RE }).first().isVisible().catch(() => false))) {
    await page.locator(`${SETTINGS_DIALOG} nav`).getByRole('button', { name: MODELS_NAV_RE }).first().click();
  }
  await page.getByRole('button', { name: ADD_PROVIDER_RE }).first().waitFor({ state: 'visible', timeout: 15000 });
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let row;
    await s.step('S0 启动 dsh web 并经 UI 创建自定义提供商、打开编辑器、展开模型行', async () => {
      // Given(前提条件)：全新 DSH_HOME 启动真实 dsh web 并关闭首次引导
      const dsh = await s.dsh({ label: 'models-row-style' });
      await s.page.goto(dsh.baseUrl, { waitUntil: 'domcontentloaded' });
      await dismissAllOnboarding(s.page);
      assert.equal(await s.page.title(), 'DeepSeek Harness');
      await ensureModelsApi(s.page);
      // When：Add model provider → Custom model API → 填写 cli-proxy-api-goods 并添加模型
      await s.page.getByRole('button', { name: ADD_PROVIDER_RE }).first().click();
      const tab = s.page.getByRole('tab', { name: CUSTOM_MODE_RE });
      await tab.waitFor({ state: 'visible', timeout: 10000 });
      await tab.click();
      const panel = s.page.locator('[id$="-custom-panel"][role="tabpanel"]');
      await panel.waitFor({ state: 'visible', timeout: 15000 });
      const inputs = panel.locator('input:not([type="checkbox"])');
      await inputs.nth(0).fill('cli-proxy-api-goods');
      await inputs.nth(1).fill('cli-proxy-api-goods');
      await panel.locator('select').first().selectOption({ index: 0 });
      await inputs.nth(2).fill('https://example.invalid/v1');
      await inputs.nth(3).fill('sk-e2e-placeholder-key');
      await panel.getByRole('button', { name: ADD_MODEL_RE }).click();
      const modelId = panel.locator('input[aria-label^="Model ID"], input[aria-label^="模型 ID"]').first();
      await modelId.waitFor({ state: 'visible', timeout: 10000 });
      await modelId.fill('gs/deepseek-flash-deepseek.com');
      await panel.getByRole('button', { name: CREATE_PROVIDER_RE }).click();
      await s.page.getByText('cli-proxy-api-goods').first().waitFor({ state: 'visible', timeout: 15000 });
      await panel.waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});
      // When：打开该提供商编辑器，展开模型行（若高级设置折叠则先展开）
      await s.page.getByRole('button', { name: /^(Edit|编辑) cli-proxy-api-goods$/ }).first().click();
      await s.page.getByRole('button', { name: /^(Apply|应用)$/ }).first().waitFor({ state: 'visible', timeout: 15000 });
      row = s.page.locator('[data-row-key]:has(button[aria-expanded])').first();
      await row.waitFor({ state: 'visible', timeout: 15000 });
      const toggle = row.locator('button[aria-expanded]').first();
      if ((await toggle.getAttribute('aria-expanded')) !== 'true') {
        const adv = s.page.getByRole('button', { name: ADVANCED_RE });
        if (await adv.count() && await adv.first().isVisible().catch(() => false)) await adv.first().click();
        await toggle.click();
      }
      await row.locator('input[type="text"]').nth(2).waitFor({ state: 'visible', timeout: 10000 });
      // Then：模型行展开，输入类型与推理等级控件可见
      await row.locator('input[type="checkbox"]').first().waitFor({ state: 'visible', timeout: 10000 });
      await row.locator('button[role="switch"]').first().waitFor({ state: 'visible', timeout: 10000 });
    });

    await s.step('S1 输入类型复选框：自定义 16×16 方框、标签间距 8px、选项间距 16px、选中显示白勾', async () => {
      // Given(前提条件)：模型行已展开，存在 Text / Image 两个输入类型复选框
      const checkboxes = row.locator('input[type="checkbox"]');
      assert.equal(await checkboxes.count(), 2, '输入类型应有 Text / Image 两个复选框');
      // When：勾选 Text 与 Image
      for (let i = 0; i < 2; i++) {
        if (!(await checkboxes.nth(i).isChecked())) await checkboxes.nth(i).check();
      }
      // Then：两个复选框均为选中态，且自定义样式生效
      assert.equal(await checkboxes.nth(0).isChecked(), true, 'Text 输入类型应选中');
      assert.equal(await checkboxes.nth(1).isChecked(), true, 'Image 输入类型应选中');
      const cbStyle = await checkboxes.nth(0).evaluate((el) => {
        const cs = getComputedStyle(el);
        return { appearance: cs.appearance, width: cs.width, height: cs.height, borderRadius: cs.borderRadius };
      });
      assert.equal(cbStyle.appearance, 'none', `复选框应去掉原生外观，实际=${JSON.stringify(cbStyle)}`);
      assert.equal(cbStyle.width, '16px', `复选框宽度应为 16px，实际=${cbStyle.width}`);
      assert.equal(cbStyle.height, '16px', `复选框高度应为 16px，实际=${cbStyle.height}`);
      assert.equal(cbStyle.borderRadius, '4px', `复选框圆角应为 4px，实际=${cbStyle.borderRadius}`);
      const labelGap = await row.locator('.dshRcCheckbox').first().evaluate((el) => getComputedStyle(el).gap);
      assert.equal(labelGap, '8px', `方框与文字间距应为 8px，实际=${labelGap}`);
      const choicesGap = await row.locator('[class*="modelInputChoices"]').first().evaluate((el) => getComputedStyle(el).gap);
      assert.equal(choicesGap, '16px', `两个输入类型选项间距应为 16px，实际=${choicesGap}`);
      const markVisibility = await row.locator('.dshRcCheckboxMark').first().evaluate((el) => getComputedStyle(el).visibility);
      assert.equal(markVisibility, 'visible', `选中项对勾应可见，实际=${markVisibility}`);
    });

    await s.step('S2 推理等级开关：36×20 胶囊 + 16×16 滑块，开启右移 16px，档位行随开/关出现与消失', async () => {
      // Given(前提条件)：推理等级初始关闭
      const sw = row.locator('button[role="switch"]').first();
      const readSwitch = () => sw.evaluate((el) => {
        const cs = getComputedStyle(el);
        const thumb = el.querySelector('.dshRcSwitchThumb');
        const ts = thumb ? getComputedStyle(thumb) : null;
        return {
          checked: el.getAttribute('aria-checked'),
          width: cs.width, height: cs.height, borderRadius: cs.borderRadius, background: cs.backgroundColor,
          thumbWidth: ts?.width, thumbHeight: ts?.height, thumbRadius: ts?.borderRadius, thumbTransform: ts?.transform,
        };
      });
      const off = await readSwitch();
      assert.equal(off.checked, 'false', '推理等级初始应为关闭');
      assert.equal(off.width, '36px', `开关宽度应为 36px，实际=${off.width}`);
      assert.equal(off.height, '20px', `开关高度应为 20px，实际=${off.height}`);
      assert.equal(off.borderRadius, '999px', `开关圆角应为 999px，实际=${off.borderRadius}`);
      assert.equal(off.thumbWidth, '16px', `滑块宽度应为 16px，实际=${off.thumbWidth}`);
      assert.equal(off.thumbHeight, '16px', `滑块高度应为 16px，实际=${off.thumbHeight}`);
      assert.equal(off.thumbRadius, '50%', `滑块圆角应为 50%，实际=${off.thumbRadius}`);
      assert.equal(off.thumbTransform, 'none', `关闭态滑块不应位移，实际=${off.thumbTransform}`);
      assert.equal(await row.locator('select').count(), 0, '关闭态不应出现档位行');

      // When：点击开关开启推理等级
      await sw.click();
      await H.waitUntil(async () => (await sw.getAttribute('aria-checked')) === 'true', 5000, '开关变为开启');
      await H.waitUntil(async () => (await readSwitch()).thumbTransform === 'matrix(1, 0, 0, 1, 16, 0)', 5000, '滑块完成右移过渡');
      // Then：开启态轨道变黑、滑块右移 16px、出现 low/medium/high 三行档位
      const on = await readSwitch();
      assert.equal(on.checked, 'true', '点击后开关应为开启');
      assert.notEqual(on.background, off.background, `开启态轨道背景色应与关闭态不同（关闭=${off.background}）`);
      assert.equal(on.thumbTransform, 'matrix(1, 0, 0, 1, 16, 0)', `开启态滑块应右移 16px，实际=${on.thumbTransform}`);
      await H.waitUntil(async () => (await row.locator('select').count()) === 3, 5000, '开启后出现低/中/高三行档位');
      const levels = await row.locator('select').evaluateAll((els) => els.map((el) => el.value));
      assert.deepEqual(levels, ['low', 'medium', 'high'], `档位行应为 low/medium/high，实际=${JSON.stringify(levels)}`);

      // When：再次点击开关关闭推理等级
      await sw.click();
      await H.waitUntil(async () => (await sw.getAttribute('aria-checked')) === 'false', 5000, '开关回到关闭');
      // Then：档位行消失，滑块回到初始位置
      await H.waitUntil(async () => (await row.locator('select').count()) === 0, 5000, '关闭后档位行消失');
      await H.waitUntil(async () => (await readSwitch()).thumbTransform === 'none', 5000, '关闭后滑块回到初始位置');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();
