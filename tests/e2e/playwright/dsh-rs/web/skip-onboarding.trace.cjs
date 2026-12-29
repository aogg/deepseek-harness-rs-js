/**
 * E2E 测试：--skip-onboarding 启动参数跳过首次引导弹窗（feature=skip-onboarding）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/skip-onboarding/trace.zip
 *
 * BDD 场景：
 *   S1 带 --skip-onboarding（harness 默认）：首页不出现内测/预览声明和 API Key 引导，主界面直接可用。
 *   S2 不带参数（skipOnboarding:false 负向回归）：首次引导弹窗仍正常出现，关闭后进入主界面。
 *
 * trace 由 harness.cjs 的 s.finalize 统一调用 context.tracing.stop({ path: TRACE_FILE }) 写出 trace.zip。
 */
'use strict';

const assert = require('node:assert/strict');
const H = require('../lib/harness.cjs');

const FEATURE = 'skip-onboarding';

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let skipped;
    let keep;
    await s.step('准备：启动带 --skip-onboarding 与不带参数的两个全新实例', async () => {
      skipped = await s.dsh({ label: 'skip-onboarding-yes' });
      keep = await s.dsh({ label: 'skip-onboarding-no', skipOnboarding: false });
    });

    await s.step('S1 带 --skip-onboarding：首页不出现首次引导弹窗，主界面直接可用', async () => {
      // Given(前提条件)：全新 DSH_HOME 的 dsh web 以 --skip-onboarding 启动
      const page = await s.newPage();
      await page.goto(skipped.baseUrl, { waitUntil: 'domcontentloaded' });
      await page.locator('#root').waitFor({ state: 'visible', timeout: 20000 });
      // Then(预期结果)：启动数据携带 skipOnboarding=true
      assert.equal(await page.evaluate(() => window.__DSH_BOOT__?.skipOnboarding), true, 'boot payload 应含 skipOnboarding=true');
      // When/Then：不点任何弹窗按钮，主界面直接可用且无任何 dialog
      await H.waitUntil(async () => {
        const inert = await page.locator('#root').evaluate((el) => el.hasAttribute('inert')).catch(() => true);
        const newSession = await page.getByText(/^(New Session|新会话)$/).first().isVisible().catch(() => false);
        const dialogs = await page.locator('[role="dialog"], [role="alertdialog"]').count().catch(() => -1);
        return !inert && newSession && dialogs === 0;
      }, 20000, '带 --skip-onboarding 时主界面直接就绪');
      assert.equal(await page.getByRole('button', { name: /^(Continue|继续)$/ }).count(), 0, '不应出现内测/预览声明按钮');
      assert.equal(await page.getByRole('button', { name: /^(Configure later|稍后配置)$/ }).count(), 0, '不应出现 API Key 引导按钮');
      assert.equal(await page.title(), 'DeepSeek Harness');
      await page.close();
    });

    await s.step('S2 不带参数：首次引导弹窗仍正常出现，关闭后进入主界面', async () => {
      // Given(前提条件)：全新 DSH_HOME 的 dsh web 不带 --skip-onboarding
      const page = await s.newPage();
      await page.goto(keep.baseUrl, { waitUntil: 'domcontentloaded' });
      const continueBtn = page.getByRole('button', { name: /^(Continue|继续)$/ }).first();
      // Then(预期结果)：欢迎声明弹窗仍正常出现，且 boot payload 不含 skipOnboarding
      await continueBtn.waitFor({ state: 'visible', timeout: 20000 });
      assert.notEqual(await page.evaluate(() => window.__DSH_BOOT__?.skipOnboarding), true, '未传参数时不应注入 skipOnboarding=true');
      // When(触发动作)：走原有兜底关闭流程
      await H.dismissOnboarding(page);
      // Then(预期结果)：主界面可用
      assert.equal(await page.title(), 'DeepSeek Harness');
      await page.getByText(/^(New Session|新会话)$/).first().waitFor({ state: 'visible', timeout: 15000 });
      await page.close();
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();
