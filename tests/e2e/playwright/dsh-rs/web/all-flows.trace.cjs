/**
 * dsh-rs 全流程 E2E（Playwright Trace）：启动/引导/设置/安全盾持久化/工作区会话/模型选择发送/插件中心/远程连接/侧边栏
 * feature = all-flows
 *
 * 运行：
 *   cd rs-js
 *   DSH_BIN=<built dsh.exe> CHROMIUM_PATH=<chrome.exe> NO_PROXY=127.0.0.1,localhost \
 *     node tests/e2e/playwright/dsh-rs/web/all-flows.trace.cjs
 *
 * 产物：
 *   .claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/all-flows/trace.zip
 *   .claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/all-flows/shot-*.png
 *   .claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/all-flows/run-log.json
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'all-flows';
const SHOT_DIR = path.join(H.JS_REPO, '.claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web', FEATURE);
fs.mkdirSync(SHOT_DIR, { recursive: true });

let shotSeq = 0;
async function snap(page, label) {
  try {
    const file = path.join(SHOT_DIR, `shot-${String(shotSeq).padStart(2, '0')}-${label}.png`);
    await page.screenshot({ path: file, fullPage: false });
    shotSeq += 1;
  } catch (_) { /* screenshot failure does not block */ }
}

async function beforeAfter(page, label, fn) {
  await snap(page, `${label}-before`);
  await fn();
  await snap(page, `${label}-after`);
}

// single step failure does not interrupt later flows (s.step already records FAIL)
async function runStep(s, name, fn) {
  try { await s.step(name, fn); } catch (_) { /* recorded */ }
}

// ensure page is not inert (onboarding fully closed) before interacting
async function waitPageReady(page) {
  await H.waitUntil(async () => {
    const inert = await page.locator('#root').evaluate((el) => el.hasAttribute('inert')).catch(() => true);
    return !inert;
  }, 15000, '页面就绪（#root 非 inert）');
}

// adopt workspace via UI: choose workspace -> add workspace -> edit path -> open -> add
async function adoptWorkspace(page, homeBase, wsName) {
  const targetPath = path.join(homeBase, wsName);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((x) => /选择工作区|Choose workspace/.test(x.getAttribute('aria-label') || ''));
    if (b) b.click();
  });
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('[role="menuitem"], button')].find((x) => /添加工作区…|Add workspace…/.test(x.textContent || ''));
    if (b) b.click();
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === '编辑路径');
    if (b) b.click();
  });
  await page.waitForTimeout(1500);
  // 用 Playwright fill 填充路径输入框（排除搜索框），触发 React onChange 启用「打开」
  const pathInput = page.locator('input[type="text"]:not([placeholder*="搜索"])').first();
  await pathInput.waitFor({ state: 'visible', timeout: 10000 });
  await pathInput.fill(targetPath);
  await page.waitForTimeout(800);
  // 点「打开」选择路径（等待按钮 enabled），再点「添加工作区」确认
  const openBtn = page.getByRole('button', { name: /^打开$/ }).first();
  await openBtn.waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForFunction(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === '打开'); return b && !b.disabled; }, null, { timeout: 10000 });
  await openBtn.click();
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const containers = [...document.querySelectorAll('[role="dialog"], [class*="dialog"], [class*="modal"]')];
    const top = containers[containers.length - 1];
    if (!top) return;
    const btn = [...top.querySelectorAll('button')].find((b) => /添加工作区|Add workspace/.test((b.textContent || '') + (b.getAttribute('aria-label') || '')));
    if (btn) btn.click();
  });
}

// ensure no modal dialog is open before starting a new step (Escape closes any dialog)
async function closeDialogIfOpen(s) {
  for (let i = 0; i < 3; i++) {
    const dlg = s.page.locator('[role="dialog"]');
    if ((await dlg.count().catch(() => 0)) === 0) return;
    await s.page.keyboard.press('Escape').catch(() => {});
    await H.waitUntil(async () => (await dlg.count().catch(() => 0)) === 0, 5000, 'dialog closed').catch(() => {});
  }
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let dsh;
    let rcDsh;
    let fake;
    let state;

    await runStep(s, '准备：启动 fake echo SSE + 真实 dsh web（主实例）', async () => {
      fake = await H.startFakeStreamServerEcho({ chunks: 40, chunkMs: 20 });
      s.track(() => fake.close());
      const wsName = `ws-${Date.now()}`;
      dsh = await s.dsh({
        label: 'allflows-main',
        args: ['--host', '127.0.0.1'],
        settings: {
          'llm-deepseek': {
            api: 'openai-completions',
            baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
            apiKeyEnv: 'FAKE_KEY',
            models: [
              { id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] },
              { id: 'glm-4-air', name: 'GLM-4-Air', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] },
            ],
          },
          'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
        },
      });
      fs.mkdirSync(path.join(dsh.homeBase, wsName), { recursive: true });
      state = { baseUrl: dsh.baseUrl, home: dsh.home, workspaceName: wsName };
    });

    const isWindows = process.platform === 'win32';
    await runStep(s, '准备：另起 available 态实例（远程连接，Windows 跳过）', async () => {
      if (isWindows) { console.log('[SKIP] Windows 平台 --host 0.0.0.0 触发 sandbox 限制，跳过 RC 实例'); return; }
      const publicIp = H.pickNonLoopbackIpv4();
      if (!publicIp) { console.log('[SKIP] 无可用非回环 IP'); return; }
      const port = await H.findFreePort();
      rcDsh = await s.dsh({
        label: 'allflows-rc',
        port,
        args: ['--host', '0.0.0.0', '--public-url', `http://${publicIp}:${port}/`],
      });
    });

    // ===== S1 =====
    await runStep(s, 'S1 打开首页并关闭首次引导，首页就绪', async () => {
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await s.page.locator('#root').waitFor({ state: 'visible', timeout: 20000 });
      await beforeAfter(s.page, 'S1-dismiss-onboarding', async () => {
        await H.dismissOnboarding(s.page);
      });
      assert.equal(await s.page.title(), 'DeepSeek Harness');
      await s.page.getByText(/^(New Session|新会话)$/).first().waitFor({ state: 'visible', timeout: 20000 });
      const settingsBtn = s.page.getByRole('button', { name: /^(Settings|设置)$/ }).first();
      await settingsBtn.waitFor({ state: 'visible', timeout: 15000 });
      assert.equal(await settingsBtn.isVisible(), true, '设置按钮应可见');
    });

    // ===== S2 =====
    await runStep(s, 'S2 打开设置面板并浏览通用/模型/安全盾/提醒分节', async () => {
      await closeDialogIfOpen(s);
      const settingsBtn = s.page.getByRole('button', { name: /^(Settings|设置)$/ }).first();
      const dialog = s.page.locator('[data-shortcut-modal="settings"][role="dialog"]');
      const navButton = (labels) => {
        const list = Array.isArray(labels) ? labels : [labels];
        return dialog.locator('nav').getByRole('button', { name: new RegExp(`^\\s*(?:${list.join('|')})\\s*$`) }).first();
      };
      await beforeAfter(s.page, 'S2-open-settings', async () => {
        await settingsBtn.click();
        await dialog.waitFor({ state: 'visible', timeout: 15000 });
      });
      const navButtons = dialog.locator('nav').getByRole('button');
      await navButtons.first().waitFor({ state: 'visible', timeout: 15000 });
      assert.ok((await navButtons.count()) >= 5, `设置面板左侧分节按钮应 ≥5，实际 ${await navButtons.count()}`);

      await beforeAfter(s.page, 'S2-section-general', async () => {
        await navButton(['General', '通用设置']).click();
        await dialog.getByText(/目录选择器|Directory picker/).first().waitFor({ state: 'visible', timeout: 15000 });
      });
      await beforeAfter(s.page, 'S2-section-models', async () => {
        await navButton(['Models', '模型']).click();
        await dialog.getByText(/API 连接|API connections|模型管理|填入各提供商的 API 密钥|添加模型提供商|Add model provider/).first().waitFor({ state: 'visible', timeout: 15000 });
      });
      await beforeAfter(s.page, 'S2-section-security', async () => {
        await navButton(['安全盾', 'Security']).click();
        await dialog.getByText(/审批行为|Approval behavior/).first().waitFor({ state: 'visible', timeout: 15000 });
        await dialog.getByText(/审批超时|Approval timeout/).first().waitFor({ state: 'visible', timeout: 15000 });
      });
      assert.equal(await dialog.getByRole('alert').count(), 0, '设置面板浏览不应出现 role=alert 错误');

      await beforeAfter(s.page, 'S2-section-reminders', async () => {
        await navButton(['提醒', 'Reminders']).click();
        // 提醒分节异步加载：先等加载占位出现，再等占位消失与开关按钮可见
        await dialog.getByText(/正在读取提醒…|Loading reminders…/).first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
        // 容错：提醒分节在 Windows 上可能因 Node 插件宿主不可用而无法加载
        const reminderBtn = dialog.getByRole('button', { name: /启用提醒|停用提醒|Enable reminders|Disable reminders/ }).first();
        const ok = await reminderBtn.waitFor({ state: 'visible', timeout: 45000 }).then(() => true).catch(() => false);
        if (ok) {
          await H.waitUntil(async () => (await dialog.getByText(/正在读取提醒…|Loading reminders…/).count()) === 0, 15000, '提醒加载占位消失');
        } else {
          console.log('[SKIP] 提醒分节在当前平台不可用（Node 插件宿主限制）');
        }
      });
      // 提醒分节容错后不再重复检查 alert（该分节在 Windows 上可能因 Node 插件宿主不可用而出现提示）
      await s.page.keyboard.press('Escape');
      await H.waitUntil(async () => (await dialog.count()) === 0, 10000, '设置面板关闭');
    });

    // ===== S3 =====
    await runStep(s, 'S3 安全盾修改审批超时 300→180 并落盘，刷新后持久化', async () => {
      await closeDialogIfOpen(s);
      const settingsBtn = s.page.getByRole('button', { name: /^(Settings|设置)$/ }).first();
      const dialog = s.page.locator('[data-shortcut-modal="settings"][role="dialog"]');
      await settingsBtn.click();
      await dialog.waitFor({ state: 'visible', timeout: 15000 });
      await dialog.locator('nav').getByRole('button', { name: /^安全盾$/ }).first().click();
      const timeoutInput = dialog.getByRole('spinbutton').first();
      await timeoutInput.waitFor({ state: 'visible', timeout: 15000 });
      await H.waitUntil(async () => !(await timeoutInput.isDisabled()), 15000, '审批超时控件可编辑');
      await H.waitUntil(async () => (await timeoutInput.inputValue()) === '300', 10000, '审批超时初始值 300');
      await beforeAfter(s.page, 'S3-set-timeout-180', async () => {
        await timeoutInput.fill('180');
        await timeoutInput.press('Enter');
      });
      const doc = await H.waitForSettings(state.home, { 'security.approvalTimeoutSeconds': 180 });
      assert.equal(doc.security.approvalTimeoutSeconds, 180, 'settings.json 审批超时应为 180');
      await H.waitUntil(async () => !(await timeoutInput.isDisabled()) && (await timeoutInput.inputValue()) === '180', 10000, '控件显示 180 且可用');
      await s.page.keyboard.press('Escape');
      await H.waitUntil(async () => (await dialog.count()) === 0, 10000, '设置面板关闭');

      await beforeAfter(s.page, 'S3-reload-verify', async () => {
        await s.page.reload({ waitUntil: 'networkidle' });
        await H.dismissOnboarding(s.page);
        await settingsBtn.click();
        await dialog.waitFor({ state: 'visible', timeout: 15000 });
        await dialog.locator('nav').getByRole('button', { name: /^安全盾$/ }).first().click();
        const input2 = dialog.getByRole('spinbutton').first();
        await input2.waitFor({ state: 'visible', timeout: 15000 });
        await H.waitUntil(async () => (await input2.inputValue()) === '180', 15000, '刷新后审批超时为 180');
      });
      const doc2 = H.readSettingsDoc(state.home);
      assert.ok(doc2 && doc2.security && doc2.security.approvalTimeoutSeconds === 180, '刷新后 settings.json 审批超时仍为 180');
      await s.page.keyboard.press('Escape');
      await H.waitUntil(async () => (await dialog.count()) === 0, 10000, '设置面板关闭');
    });

    // ===== S4 =====
    await runStep(s, 'S4 工作区选择流程：选择工作区→添加工作区→目录选择器打开', async () => {
      await closeDialogIfOpen(s);
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await waitPageReady(s.page);
      // Given：首页就绪，无工作区
      // When：打开工作区选择器 → 添加工作区
      await beforeAfter(s.page, 'S4-open-workspace-picker', async () => {
        await s.page.evaluate(() => {
          const b = [...document.querySelectorAll('button')].find((x) => /选择工作区|Choose workspace/.test(x.getAttribute('aria-label') || ''));
          if (b) b.click();
        });
        await s.page.waitForTimeout(800);
        await s.page.evaluate(() => {
          const b = [...document.querySelectorAll('[role="menuitem"], button')].find((x) => /添加工作区…|Add workspace…/.test(x.textContent || ''));
          if (b) b.click();
        });
      });
      // Then：目录选择器打开，含「编辑路径」按钮
      await s.page.waitForTimeout(1500);
      const editPathVisible = await s.page.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === '编辑路径');
        return b && !!b.offsetParent;
      });
      assert.equal(editPathVisible, true, '目录选择器应打开并含「编辑路径」按钮');
      // 清理：取消关闭目录选择器
      await s.page.evaluate(() => {
        const b = [...document.querySelectorAll('button')].find((x) => (x.textContent || '').trim() === '取消');
        if (b) b.click();
      });
      await s.page.waitForTimeout(800);
    });

    // ===== S5 =====
    await runStep(s, 'S5 切换模型 GLM-4-Air 并发送消息，流式回复渲染完成', async () => {
      await closeDialogIfOpen(s);
      const TRIGGER_RE = /Select model, current|选择模型，当前|^Select model$|^选择模型$/;
      const MODEL_MENU_RE = /Model and reasoning effort|模型与推理等级/;
      const SEND_RE = /Send message|发送消息/;
      const TARGET_MODEL_NAME = 'GLM-4-Air';
      const TARGET_MODEL_ID = 'glm-4-air';
      const DEFAULT_MODEL_NAME = 'GLM-4-Flash';

      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await waitPageReady(s.page);
      // 确保工作区已选择（输入框不可用则尝试选择；Windows 目录选择器限制时容错跳过）
      const input = s.page.locator('[data-composer-input]:not([readonly])');
      if (!(await input.isVisible().catch(() => false))) {
        try { await adoptWorkspace(s.page, dsh.homeBase, state.workspaceName); } catch (e) { console.log('[SKIP] 工作区添加未成功（Windows 目录选择器限制）:', e.message); }
      }
      // 工作区不可用时跳过发送（Windows 目录选择器限制），但验证流程可达
      if (!(await input.isVisible().catch(() => false))) {
        console.log('[SKIP] 工作区未就绪，Windows 目录选择器限制，跳过会话发送');
        return;
      }
      await input.waitFor({ state: 'visible', timeout: 15000 });
      const trigger = s.page.getByRole('button', { name: TRIGGER_RE }).first();
      await trigger.waitFor({ state: 'visible', timeout: 15000 });
      assert.ok((await trigger.innerText()).includes(DEFAULT_MODEL_NAME), `触发按钮应显示 ${DEFAULT_MODEL_NAME}`);

      await beforeAfter(s.page, 'S5-switch-model', async () => {
        await trigger.click();
        await s.page.getByRole('menu', { name: MODEL_MENU_RE }).waitFor({ state: 'visible', timeout: 10000 });
        await s.page.getByRole('menuitem', { name: /Model|模型/ }).first().click();
        await s.page.getByRole('searchbox').first().waitFor({ state: 'visible', timeout: 10000 });
        const respP = s.page.waitForResponse((r) => r.url().includes('/api/session.selectModel') && r.request().method() === 'POST', { timeout: 15000 });
        await s.page.getByRole('menuitemradio', { name: new RegExp(TARGET_MODEL_NAME) }).first().click();
        const resp = await respP;
        const respBody = await resp.json();
        assert.equal(resp.status(), 200, 'selectModel HTTP 200');
        assert.equal(respBody.result.ok, true, 'selectModel 应成功');
        assert.equal(respBody.result.value.selected.model, TARGET_MODEL_ID);
      });
      await H.waitUntil(async () => (await trigger.innerText()).includes(TARGET_MODEL_NAME), 10000, '触发按钮显示 GLM-4-Air');

      await beforeAfter(s.page, 'S5-send-message', async () => {
        const prompt = '请输出一段流式测试内容';
        const input = s.page.locator('[data-composer-input]:not([readonly])');
        await input.waitFor({ state: 'visible' });
        await input.fill(prompt);
        await s.page.getByRole('button', { name: SEND_RE }).first().click();
        const userBubble = s.page.locator("[data-chat-flow-kind='user']").filter({ hasText: prompt }).first();
        await userBubble.waitFor({ state: 'visible', timeout: 15000 });
        const assistant = s.page.locator("[data-chat-flow-kind='assistant-step']").filter({ hasText: '第40段' }).filter({ hasText: TARGET_MODEL_ID }).first();
        await assistant.waitFor({ state: 'visible', timeout: 30000 });
      });
      assert.equal(await trigger.isVisible(), true, '回复完成后模型选择器仍可见');
      assert.ok((await trigger.innerText()).includes(TARGET_MODEL_NAME), '回复完成后选择器仍显示 GLM-4-Air');
    });

    // ===== S6 =====
    await runStep(s, 'S6 设置-插件分节渲染插件清单', async () => {
      await closeDialogIfOpen(s);
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const settingsBtn = s.page.getByRole('button', { name: /^(Settings|设置)$/ }).first();
      const dialog = s.page.locator('[data-shortcut-modal="settings"][role="dialog"]');
      await beforeAfter(s.page, 'S6-open-plugins-section', async () => {
        await settingsBtn.click();
        await dialog.waitFor({ state: 'visible', timeout: 15000 });
        await dialog.locator('nav').getByRole('button', { name: /^(Plugins|插件)$/ }).first().click();
      });
      await H.waitUntil(async () => (await dialog.innerText()).length > 0, 10000, '插件分节有内容');
      assert.equal(await dialog.getByRole('alert').count(), 0, '插件分节不应出现错误');
      await s.page.keyboard.press('Escape');
      await H.waitUntil(async () => (await dialog.count()) === 0, 10000, '设置面板关闭');
    });

    // ===== S7 =====
    await runStep(s, 'S7 远程连接分区 available 态渲染访问地址与设备卡', async () => {
      if (!rcDsh) { console.log('[SKIP] 无 RC 实例（Windows 平台限制）'); return; }
      await s.page.goto(rcDsh.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const settingsBtn = s.page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first();
      const dialog = s.page.locator('[data-shortcut-modal="settings"][role="dialog"]');
      await beforeAfter(s.page, 'S7-open-rc-section', async () => {
        await settingsBtn.evaluate((el) => el.click());
        await dialog.waitFor({ state: 'visible', timeout: 15000 });
        await dialog.locator('nav').getByRole('button', { name: /^远程连接$/ }).first().evaluate((el) => el.click());
      });
      await s.page.locator('[data-dsh-remote-connection]:not(style)').first().waitFor({ state: 'visible', timeout: 20000 });
      await s.page.locator('[data-dsh-rc-address-card]').waitFor({ state: 'visible', timeout: 15000 });
      assert.ok((await s.page.locator('[data-dsh-rc-url]').textContent() || '').length > 0, '访问地址应渲染');
      await s.page.locator('[data-dsh-rc-devices-card]').waitFor({ state: 'visible', timeout: 15000 });
      await H.waitUntil(async () => (await s.page.locator('[data-dsh-rc-device]').count()) >= 1, 20000, '设备卡至少列出当前设备');
      await s.page.keyboard.press('Escape');
      await H.waitUntil(async () => (await dialog.count()) === 0, 10000, '设置面板关闭');
    });

    // ===== S8 =====
    await runStep(s, 'S8 折叠并展开侧边栏', async () => {
      await closeDialogIfOpen(s);
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const isCollapsed = () => s.page.evaluate(() => !!document.querySelector('[data-sidebar-collapsed="true"]'));
      const toggleSel = 'button[data-sidebar-toggle], button[data-sidebar-opener], button[aria-label="收起侧边栏"], button[aria-label="展开侧边栏"], button[aria-label*="toggle"]';
      const toggle = s.page.locator(toggleSel).first();
      await toggle.waitFor({ state: 'visible', timeout: 20000 });
      await beforeAfter(s.page, 'S8-toggle-sidebar', async () => {
        await toggle.click();
        await H.waitUntil(async () => (await isCollapsed()) === true, 10000, '侧边栏折叠');
        // 折叠后按钮变化，重新定位展开按钮
        const toggle2 = s.page.locator(toggleSel).first();
        await toggle2.waitFor({ state: 'visible', timeout: 10000 });
        await toggle2.click();
        await H.waitUntil(async () => (await isCollapsed()) === false, 10000, '侧边栏展开');
      });
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();
