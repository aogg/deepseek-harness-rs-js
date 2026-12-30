/**
 * E2E 测试：反馈投递插件开关与插件中心对齐（feature=feedback-delivery-switch）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/feedback-delivery-switch/trace.zip
 * 录制：context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * 录制结束：harness.finalize 在 finally 中调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 *
 * BDD 场景：
 *   S1 默认停用：插件中心开关 aria-checked=false；/__dsh-feedback/prepare 返回「反馈投递插件已停用」；
 *      回答反馈区没有「提交反馈」入口，但有正面/负面评价按钮。
 *   S2 开启开关：配置写入 settings.json；Host 不再返回停用错误；回答反馈区出现「提交反馈」。
 *   S3 提交包对话框：标题、状态行、可展开的提交内容预览与关闭。
 *   S4 关闭开关：入口消失、Host 重新拒绝、本地评价确认框仍可用。
 *   S5 插件中心对齐：无「侧边栏增强/侧栏工作台」，有「网页搜索与获取」，「已安装 / 发现」标签可切换。
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'feedback-delivery-switch';
const SEND_RE = /发送消息|Send message/;
const NEW_SESSION_RE = /New Session|新会话/;
const PANEL_NAV = 'nav[aria-label="全局面板"], nav[aria-label="Global panels"]';
const PROMPT = '反馈投递开关测试：请回答一句确认文本';

async function createWorkspaceViaRpc(baseUrl, dir) {
  fs.mkdirSync(dir, { recursive: true });
  const response = await fetch(`${baseUrl}/api/workspace.create`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ type: 'client-request', rpcId: '11111111-2222-4333-8444-555555555551', method: 'workspace.create', payload: { path: dir } }),
  });
  const body = await response.json().catch(() => ({}));
  assert.equal(response.status, 200, `workspace.create HTTP 200: ${JSON.stringify(body)}`);
  assert.equal(body?.result?.ok, true, `workspace.create 应成功: ${JSON.stringify(body)}`);
  return body.result.value.workspace;
}

async function selectWorkspace(page, workspaceName) {
  await page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
  const item = page.getByRole('menuitem').filter({ hasText: workspaceName }).first();
  await item.waitFor({ state: 'visible', timeout: 15000 });
  await item.click();
  await page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
}

function feedbackPrepare(page) {
  return page.evaluate(async () => {
    const body = { sessionId: 'fixture-session', requestId: crypto.randomUUID() };
    const response = await fetch('/__dsh-feedback/prepare', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const value = await response.json().catch(() => ({}));
    return { status: response.status, error: value.error || '' };
  });
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let fake;
    let dshInfo;
    let state;

    const panel = () => s.page.locator('[data-plugin-panel]').first();
    const switchLocator = () => panel().getByRole('switch', { name: /启用反馈投递插件|Enable feedback delivery plugin/ }).first();
    const submitButton = () => s.page.getByRole('button', { name: /^提交反馈$|^Submit feedback$/ }).first();
    const likeButton = () => s.page.getByRole('button', { name: /^好的回答$|^Good response$/ }).first();

    async function openPluginPanel() {
      const btn = s.page.locator(PANEL_NAV).getByRole('button', { name: /^\s*(插件|Plugins)\s*$/ }).first();
      await btn.waitFor({ state: 'visible', timeout: 15000 });
      await btn.click();
      await panel().waitFor({ state: 'visible', timeout: 15000 });
      await panel().getByRole('button', { name: /^刷新$|^Refresh$/ }).first().waitFor({ state: 'visible', timeout: 15000 });
    }

    async function openFeedbackSetting() {
      await panel().getByRole('button', { name: /^反馈投递$/ }).first().click();
      await switchLocator().waitFor({ state: 'visible', timeout: 15000 });
    }

    async function returnToAnswer() {
      // 插件中心与对话是两个主视图；重新加载首页后从侧栏进入原会话，避免主视图切换期间的短暂重挂载
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const row = s.page.getByText('反馈投递开关测试', { exact: false }).first();
      await row.waitFor({ state: 'visible', timeout: 15000 });
      await row.click();
      await H.waitUntil(async () => (await s.page.getByRole('button', { name: /^有问题的回答$|^Bad response$/ }).count()) > 0, 20000, '回到含助手回答的会话');
    }

    await s.step('准备：启动 fake SSE + 真实 dsh web，接入临时工作区，进入插件中心', async () => {
      fake = await H.startFakeStreamServerEcho({ chunks: 4, chunkMs: 25 });
      s.track(() => fake.close());
      const wsName = `ws-${Date.now()}`;
      dshInfo = await s.dsh({
        label: FEATURE,
        timeoutMs: 150000,
        settings: {
          locale: { preference: 'zh' },
          'ui-settings-general': { welcomeNoticeVersion: '2026-09-28.1' },
          'llm-deepseek': {
            api: 'openai-completions',
            baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
            apiKeyEnv: 'FAKE_KEY',
            models: [{ id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] }],
          },
          'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
        },
      });
      fs.mkdirSync(path.join(dshInfo.homeBase, wsName), { recursive: true });
      state = { baseUrl: dshInfo.baseUrl, home: dshInfo.home, workspaceName: wsName };
      const wsDir = path.join(dshInfo.homeBase, wsName);
      const ws = await createWorkspaceViaRpc(dshInfo.baseUrl, wsDir);
      const normalizeWinPath = (value) => String(value || '').replace(/^\\\\\?\\/, '').toLowerCase();
      assert.equal(normalizeWinPath(ws.path), normalizeWinPath(fs.realpathSync.native(wsDir)), 'workspace.create 返回的 path 应指向创建的目录');
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await selectWorkspace(s.page, state.workspaceName);
      await s.page.getByText(state.workspaceName).first().waitFor({ state: 'visible', timeout: 15000 });
      await openPluginPanel();
      await s.page.screenshot({ path: path.join(s.runDir, 'shot-01-plugin-center.png') });
    });

    await s.step('S5 插件中心对齐：移出侧边栏增强/侧栏工作台，网页搜索与获取，已安装/发现标签', async () => {
      // Given(前提条件)：已进入插件中心「已安装」视图
      for (const hidden of ['侧边栏增强', '侧栏工作台']) {
        assert.equal(await panel().getByRole('button', { name: hidden }).count(), 0, `插件列表不应出现 ${hidden}`);
      }
      // Then(预期结果)：内置分组含「网页搜索与获取」
      await panel().getByRole('button', { name: '网页搜索与获取' }).first().waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：点击「发现」标签
      const discoverTab = s.page.getByRole('tab', { name: /^发现$/ }).first();
      await discoverTab.waitFor({ state: 'visible', timeout: 10000 });
      await discoverTab.click();
      // Then(预期结果)：显示插件市场标题与索引设置按钮，发现标签选中
      await s.page.getByRole('heading', { name: '插件市场' }).first().waitFor({ state: 'visible', timeout: 10000 });
      await s.page.getByRole('button', { name: '索引设置' }).first().waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await discoverTab.getAttribute('aria-selected'), 'true', '发现标签应处于选中态');
      await s.page.screenshot({ path: path.join(s.runDir, 'shot-02-discover-tab.png') });
      // When(触发动作)：切回「已安装」
      const installedTab = s.page.getByRole('tab', { name: /^已安装$/ }).first();
      await installedTab.click();
      await panel().getByRole('button', { name: '反馈投递' }).first().waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await installedTab.getAttribute('aria-selected'), 'true', '已安装标签应处于选中态');
    });

    await s.step('S1 默认停用：开关关闭、Host 门禁生效、反馈区无「提交反馈」入口', async () => {
      // Given(前提条件)：尚未配置 feedback-delivery
      await openFeedbackSetting();
      // Then(预期结果)：开关默认关闭
      const sw = switchLocator();
      assert.equal(await sw.getAttribute('aria-checked'), 'false', '反馈投递插件默认应关闭');
      // When(触发动作)：向 Host 发送合法形状的 prepare 请求
      const denied = await feedbackPrepare(s.page);
      // Then(预期结果)：Host 直接以插件停用拒绝
      assert.equal(denied.status, 400, `prepare HTTP 状态应为 400，实际 ${denied.status}`);
      assert.match(denied.error, /反馈投递插件已停用/, `停用文案，实际: ${denied.error}`);
      await s.page.screenshot({ path: path.join(s.runDir, 'shot-03-feedback-disabled.png') });
      // When(触发动作)：新会话发送提示词，获得真实完成的助手回答
      await s.page.locator('button').filter({ hasText: NEW_SESSION_RE }).first().click();
      const input = s.page.locator('[data-composer-input]:not([readonly])').first();
      await input.waitFor({ state: 'visible', timeout: 15000 });
      await input.fill(PROMPT);
      const sendBtn = s.page.getByRole('button', { name: SEND_RE }).first();
      await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
      await sendBtn.click();
      await s.page.getByText(PROMPT).first().waitFor({ state: 'visible', timeout: 20000 });
      await likeButton().waitFor({ state: 'visible', timeout: 30000 });
      // Then(预期结果)：应先记录一条本地评价，插件停用时只保留本地反馈能力
      await likeButton().click();
      const ratingDialog = s.page.getByRole('dialog').filter({ hasText: /确认正面评价|Confirm positive feedback/ }).last();
      await ratingDialog.waitFor({ state: 'visible', timeout: 15000 });
      await ratingDialog.getByRole('button', { name: /^确认评价$|^Confirm feedback$/ }).first().click();
      await H.waitUntil(async () => (await ratingDialog.isVisible().catch(() => false)) === false, 15000, '本地评价确认框保存并关闭');
      await s.page.getByRole('button', { name: /^补充说明$|^Add a note$/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await submitButton().count(), 0, '插件停用时，已有反馈也不应显示提交反馈入口');
      await s.page.screenshot({ path: path.join(s.runDir, 'shot-04-answer-no-submit.png') });
    });

    await s.step('S2 开启开关：配置落盘、Host 放行、回答反馈区出现「提交反馈」', async () => {
      // Given(前提条件)：回到插件中心「反馈投递」详情
      await openPluginPanel();
      await openFeedbackSetting();
      const sw = switchLocator();
      assert.equal(await sw.getAttribute('aria-checked'), 'false', '操作前开关关闭');
      // When(触发动作)：点击启用开关
      await sw.click();
      // Then(预期结果)：开关启用且写入 settings.json
      await H.waitUntil(async () => (await sw.getAttribute('aria-checked')) === 'true', 10000, '开关变为启用');
      const doc = await H.waitForSettings(state.home, { 'feedback-delivery.enabled': true }, 15000);
      assert.equal(H.getPath(doc, 'feedback-delivery.enabled'), true, 'settings.json 应记录反馈投递启用');
      // Then(预期结果)：Host 不再返回停用错误（进入后续会话校验）
      const allowed = await feedbackPrepare(s.page);
      assert.equal(allowed.error.includes('反馈投递插件已停用'), false, `启用后不应再返回停用错误，实际: ${allowed.error}`);
      await s.page.screenshot({ path: path.join(s.runDir, 'shot-05-feedback-enabled.png') });
      // When(触发动作)：返回刚才的回答
      await returnToAnswer();
      // Then(预期结果)：反馈区出现「提交反馈」入口
      await submitButton().waitFor({ state: 'visible', timeout: 15000 });
      assert.equal(await submitButton().count(), 1, '启用后应显示提交反馈入口');
      await s.page.screenshot({ path: path.join(s.runDir, 'shot-06-answer-with-submit.png') });
    });

    await s.step('S3 提交包对话框：查看本地提交内容并关闭', async () => {
      // Given(前提条件)：插件已启用、回答存在
      // Given(前提条件)：等待会话切换后的回答操作条稳定挂载（同一按钮实例连续存在，避免切换瞬间重挂载重置弹窗状态）
      await H.waitUntil(async () => s.page.evaluate(() => new Promise((resolve) => {
        const find = () => Array.from(document.querySelectorAll('button')).find((item) => item.textContent.trim() === '提交反馈' && item.getClientRects().length > 0);
        const first = find();
        if (!first) { resolve(false); return; }
        setTimeout(() => resolve(first.isConnected && find() === first), 800);
      })).catch(() => false), 15000, '回答操作条稳定');
      // When(触发动作)：点击回答下方「提交反馈」（回答操作条会随状态同步重挂载，短超时重试直到对话框保持可见）
      let opened = false;
      for (let attempt = 0; attempt < 8 && !opened; attempt += 1) {
        if ((await submitButton().count()) === 0) { await H.sleep(300); continue; }
        await submitButton().click({ timeout: 2500, noWaitAfter: true }).catch(() => {});
        opened = await s.page.getByRole('dialog').filter({ hasText: /提交反馈|Submit feedback/ }).first()
          .waitFor({ state: 'visible', timeout: 1200 }).then(() => true, () => false);
      }
      assert.equal(opened, true, '提交反馈对话框应保持打开');
      // Then(预期结果)：对话框标题、状态行、预览与关闭按钮可见
      const dialog = s.page.getByRole('dialog').filter({ hasText: /提交反馈|Submit feedback/ }).last();
      await dialog.waitFor({ state: 'visible', timeout: 15000 });
      await dialog.getByRole('heading', { name: /^提交反馈$|^Submit feedback$/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      await dialog.getByText(/已保存到本地|Saved locally/).first().waitFor({ state: 'visible', timeout: 15000 });
      await dialog.getByText(/2 条对话|2 messages/).first().waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：展开「查看提交内容」
      const preview = dialog.getByText(/查看提交内容|Review package/).first();
      await preview.click();
      // Then(预期结果)：预览出现提交内容 JSON，含会话标识与截取内容
      const pre = dialog.locator('pre').first();
      await pre.waitFor({ state: 'visible', timeout: 10000 });
      const payloadText = await pre.innerText();
      assert.match(payloadText, /"formatVersion"\s*:\s*1/, '预览应包含 formatVersion');
      assert.match(payloadText, /"sessionId"/, '预览应包含 sessionId');
      assert.match(payloadText, /feedback/, '预览应包含 feedback 字段');
      await s.page.screenshot({ path: path.join(s.runDir, 'shot-07-submission-dialog.png') });
      // When(触发动作)：点击取消关闭
      await dialog.getByRole('button', { name: /^取消$|^Cancel$/ }).first().click();
      await H.waitUntil(async () => (await s.page.getByRole('heading', { name: /^提交反馈$|^Submit feedback$/ }).count()) === 0, 10000, '提交对话框关闭');
    });

    await s.step('S4 关闭开关：入口消失、Host 拒绝、本地评价仍可用', async () => {
      // Given(前提条件)：回到插件中心「反馈投递」详情，开关为开启
      await openPluginPanel();
      await openFeedbackSetting();
      const sw = switchLocator();
      assert.equal(await sw.getAttribute('aria-checked'), 'true', '操作前开关开启');
      // When(触发动作)：关闭开关
      await sw.click();
      // Then(预期结果)：开关关闭并写入配置
      await H.waitUntil(async () => (await sw.getAttribute('aria-checked')) === 'false', 10000, '开关变为关闭');
      await H.waitForSettings(state.home, { 'feedback-delivery.enabled': false }, 15000);
      // Then(预期结果)：Host 重新以停用拒绝 prepare
      const deniedAgain = await feedbackPrepare(s.page);
      assert.equal(deniedAgain.status, 400, `关闭后 prepare HTTP 状态，实际 ${deniedAgain.status}`);
      assert.match(deniedAgain.error, /反馈投递插件已停用/, `关闭后停用文案，实际: ${deniedAgain.error}`);
      // When(触发动作)：返回回答并查看反馈区
      await returnToAnswer();
      // Then(预期结果)：提交入口消失，本地评价按钮仍在
      assert.equal(await submitButton().count(), 0, '关闭后提交反馈入口应消失');
      await s.page.getByRole('button', { name: /^补充说明$|^Add a note$/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：点击负面评价，验证本地反馈确认框仍可用（不依赖反馈投递插件）
      const dislike = s.page.getByRole('button', { name: /^有问题的回答$|^Bad response$/ }).first();
      await dislike.waitFor({ state: 'visible', timeout: 10000 });
      await dislike.click();
      const confirmDialog = s.page.getByRole('dialog').filter({ hasText: /确认负面评价|Confirm negative feedback/ }).last();
      await confirmDialog.waitFor({ state: 'visible', timeout: 15000 });
      await s.page.screenshot({ path: path.join(s.runDir, 'shot-08-local-feedback-still-works.png') });
      await confirmDialog.getByRole('button', { name: /^取消$|^Cancel$/ }).first().click();
      // Then(预期结果)：无页面脚本错误
      const crashes = [...s.pageErrors.map((e) => e.message), ...s.consoleLogs.filter((c) => c.type === 'error').map((c) => c.text)]
        .filter((msg) => /TypeError|ReferenceError|is not defined|crashed/i.test(msg));
      assert.deepEqual(crashes, [], `页面不应出现脚本报错: ${JSON.stringify(crashes)}`);
    });

    await s.finalize(null);
  } catch (error) {
    await s.finalize(error);
  }
})();