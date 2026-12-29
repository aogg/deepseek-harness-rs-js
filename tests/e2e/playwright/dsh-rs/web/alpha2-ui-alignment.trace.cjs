/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：alpha.2 界面对齐（feature=alpha2-ui-alignment）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/alpha2-ui-alignment/trace.zip
 *
 * BDD 场景：
 *   S1 团队默认协作方式热更新与新会话继承：先在插件页「协作」配置卡片开启协作并保存，设置面板出现「协作」分区；
 *      在分区选择默认方式自动协作并保存；
 *      刷新后配置保留；新建会话继承自动协作；默认改为单人后旧会话仍保留自动协作、再新建会话为单人。
 *   S2 图片请求尺寸/token 对齐：vision 模型下选择 256×256 / 5000×5000 / 8192×100 纯色 PNG
 *      与小字节预算模型下的 512×512 噪点 PNG，发送后从 fake LLM 捕获请求解码校验宽/高/字节数。
 *   S3 MCP 保存结果：本地 HTTP MCP fixture，添加 /old 成功（已连接、1 个工具）；
 *      编辑为 /broken 保存后旧连接工具保留、错误文案可见、配置落盘；刷新后条目仍在且地址为 /broken。
 */
'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'alpha2-ui-alignment';
const SETTINGS_DIALOG = '[data-shortcut-modal="settings"][role="dialog"]';
const SEND_RE = /发送消息|Send message/;
const MODEL_TRIGGER_RE = /选择模型，当前|Select model, current|^选择模型$|^Select model$/;
const MODEL_MENU_RE = /模型与推理等级|Model and reasoning effort/;

function decodeCaptureImagesOnce(captureFile) {
  if (!fs.existsSync(captureFile)) return [];
  const script = [
    'import json, sys, base64, re, io',
    'from PIL import Image',
    'records = []',
    'with open(sys.argv[1], "r", encoding="utf-8") as f:',
    '    for line in f:',
    '        line = line.strip()',
    '        if line: records.append(json.loads(line))',
    'url_re = re.compile(r"data:image/([a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)")',
    'def walk(node, out):',
    '    if isinstance(node, dict):',
    '        for v in node.values(): walk(v, out)',
    '    elif isinstance(node, list):',
    '        for v in node: walk(v, out)',
    '    elif isinstance(node, str):',
    '        for m in url_re.finditer(node): out.append((m.group(1), m.group(2)))',
    'images = []',
    'for rec in records:',
    '    urls = []',
    '    walk(rec.get("body"), urls)',
    '    for mime, b64 in urls:',
    '        raw = base64.b64decode(b64)',
    '        im = Image.open(io.BytesIO(raw)); im.load()',
    '        images.append({"mime": mime, "width": im.width, "height": im.height, "bytes": len(raw)})',
    'print(json.dumps(images))',
  ].join('\n');
  const out = execFileSync('python3', ['-c', script, captureFile], { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] });
  return JSON.parse(out || '[]');
}

async function decodeCaptureImages(captureFile, minImages = 0, timeoutMs = 10000) {
  let images = [];
  const deadline = Date.now() + timeoutMs;
  do {
    images = decodeCaptureImagesOnce(captureFile);
    if (images.length >= minImages) break;
    await H.sleep(300);
  } while (Date.now() < deadline);
  return images;
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let state;

    async function adoptWorkspace(workspaceName) {
      await s.page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
      await s.page.getByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).first().click();
      await s.page.locator('[role="dialog"] [role="listitem"]').getByRole('button', { name: new RegExp(workspaceName) }).first().click();
      await s.page.getByRole('button', { name: /^(Open|打开)$/ }).click();
      await s.page.getByRole('button', { name: /^\s*(添加|Add)\s*$/ }).last().click();
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
    }

    async function visitHome() {
      await s.page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      const choose = s.page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first();
      const composer = s.page.locator('[data-composer-input]:not([readonly])').first();
      await H.waitUntil(async () => (await choose.isVisible().catch(() => false)) || (await composer.isVisible().catch(() => false)), 15000, '首页工作区或输入框出现');
      if (await choose.isVisible().catch(() => false)) await adoptWorkspace(state.workspaceName);
    }

    async function openSettings() {
      await s.page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first().evaluate((el) => el.click());
      await s.page.locator(SETTINGS_DIALOG).first().waitFor({ state: 'visible', timeout: 15000 });
    }

    async function closeSettings() {
      await s.page.keyboard.press('Escape');
      await H.waitUntil(async () => (await s.page.locator(SETTINGS_DIALOG).count()) === 0, 10000, '设置面板关闭');
    }

    async function openSettingsSection(labelRe) {
      const modal = s.page.locator(SETTINGS_DIALOG).first();
      const btn = modal.locator('nav').getByRole('button', { name: labelRe }).first();
      await btn.waitFor({ state: 'visible', timeout: 10000 });
      await btn.evaluate((el) => el.click());
    }

    async function clickNewSession() {
      const byAria = s.page.locator('button[aria-label="新建会话"], button[aria-label="New session"]').first();
      if ((await byAria.count()) > 0 && await byAria.isVisible().catch(() => false)) {
        await byAria.click();
      } else {
        const byText = s.page.locator('button').filter({ hasText: /新会话|New Session/ }).first();
        await byText.waitFor({ state: 'visible', timeout: 10000 });
        await byText.click();
      }
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
      await H.sleep(800);
    }

    async function sendPrompt(prompt) {
      const input = s.page.locator('[data-composer-input]:not([readonly])');
      await input.waitFor({ state: 'visible', timeout: 15000 });
      await input.fill(prompt);
      const sendBtn = s.page.getByRole('button', { name: SEND_RE }).first();
      await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
      await sendBtn.click();
    }

    async function enableCollaborationViaPluginCard() {
      // Given(前提条件)：协作插件默认关闭，设置面板不显示「协作」分区
      // When(触发动作)：打开侧栏「插件」面板 → 内置「协作」→ 打开启用协作开关并保存
      const nav = s.page.locator('nav[aria-label="全局面板"], nav[aria-label="Global panels"]').first();
      await nav.getByRole('button', { name: /^\s*(插件|Plugins)\s*$/ }).first().evaluate((el) => el.click());
      await s.page.getByRole('button', { name: /^\s*(协作|Collaboration)\s*$/ }).first().waitFor({ state: 'visible', timeout: 15000 });
      await s.page.getByRole('button', { name: /^\s*(协作|Collaboration)\s*$/ }).first().click();
      const teamSwitch = s.page.locator('#plugin-config-team-enabled');
      await teamSwitch.waitFor({ state: 'visible', timeout: 15000 });
      if ((await teamSwitch.getAttribute('aria-checked')) !== 'true') await teamSwitch.click();
      await H.waitUntil(async () => (await teamSwitch.getAttribute('aria-checked')) === 'true', 10000, '协作开关置为开启');
      await s.page.getByRole('button', { name: /^(保存|Save)$/ }).first().click();
      // Then(预期结果)：agent-teams.enabled=true 落盘，侧栏/设置入口按开关出现
      await H.waitForSettings(state.home, { 'agent-teams.enabled': true }, 15000);
    }

    async function openTeamDialog() {
      const trigger = s.page.locator('button[aria-label="协作"][aria-haspopup="dialog"]').first();
      for (let i = 0; i < 3; i++) {
        await trigger.waitFor({ state: 'visible', timeout: 10000 });
        await trigger.evaluate((el) => el.click());
        await s.page.locator('[data-agent-team-board]').first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        await H.sleep(500);
        if ((await s.page.locator('[data-agent-team-board]').count()) > 0) return;
      }
      throw new Error('协作弹窗未能保持打开');
    }

    async function teamDialogSelectValue() {
      const select = s.page.locator('[aria-label="当前方式"]:visible').last();
      await select.waitFor({ state: 'visible', timeout: 10000 });
      return select.inputValue();
    }

    async function closeTeamDialog() {
      await s.page.keyboard.press('Escape');
      await H.waitUntil(async () => (await s.page.locator('[data-agent-team-board]').count()) === 0, 10000, '协作弹窗关闭');
    }

    async function selectAndSaveTeamMode(modeLabel, expectValue) {
      const team = s.page.locator('[data-team-settings]');
      await team.waitFor({ state: 'visible', timeout: 10000 });
      const select = team.locator('label').filter({ hasText: /新会话默认方式/ }).locator('select');
      await select.selectOption({ label: modeLabel });
      await team.locator('button').filter({ hasText: /保存/ }).first().click();
      await team.locator('[role="status"]').filter({ hasText: '设置已保存并生效。' }).waitFor({ state: 'visible', timeout: 10000 });
      await H.waitForSettings(state.home, expectValue, 15000);
    }

    await s.step('准备：启动 fake 捕获型 LLM + 本地 HTTP MCP fixture + 真实 dsh web，生成 4 张图片 fixture', async () => {
      const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-pw-alpha2-home-'));
      const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-pw-alpha2-base-'));
      const workspaceName = `ws-${Date.now()}`;
      fs.mkdirSync(path.join(homeBase, workspaceName), { recursive: true });
      const fixtureDir = path.join(home, 'fixtures');
      fs.mkdirSync(fixtureDir, { recursive: true });
      H.generateAlpha2Fixtures(fixtureDir);
      const captureFile = path.join(home, 'captured-requests.jsonl');
      const fakeLlm = await H.startAlpha2FakeLlm(captureFile);
      s.track(() => fakeLlm.close());
      const mcp = await H.startAlpha2McpFixture();
      s.track(() => mcp.close());
      const settings = {
        'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
        locale: { preference: 'zh' },
        'llm-deepseek': {
          api: 'openai-completions',
          baseURL: `http://127.0.0.1:${fakeLlm.port}/api/paas/v4`,
          apiKeyEnv: 'FAKE_KEY',
          keyless: true,
          models: [
            { id: 'vision-flash', name: 'Vision Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text', 'image'] },
            { id: 'vision-small-bytes', name: 'Vision Small Bytes', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text', 'image'], imageTargetBytes: 40000 },
          ],
        },
        'agent-default-model': { provider: 'deepseek-official', model: 'vision-flash' },
      };
      const info = await s.dsh({ label: 'alpha2', home, homeBase, settings });
      state = {
        baseUrl: info.baseUrl, home, homeBase, workspaceName, fixtureDir, captureFile,
        mcpPort: mcp.port, fakeLlmPort: fakeLlm.port,
      };
    });

    // ===== S1 =====
    await s.step('S1 团队默认协作方式热更新：新会话继承默认，旧会话保留已持久化配置', async () => {
      // Given(前提条件)：全新临时 DSH_HOME，工作区已接入，协作插件默认关闭
      await visitHome();
      // When(触发动作)：通过插件页「协作」配置卡片开启协作，再打开设置进入「协作」分节
      await enableCollaborationViaPluginCard();
      await openSettings();
      await openSettingsSection(/^(协作|Collaboration)$/);
      // Then(预期结果)：协作设置渲染
      const team = s.page.locator('[data-team-settings]');
      await team.waitFor({ state: 'visible', timeout: 10000 });
      await team.getByText('启用协作功能').first().waitFor({ state: 'visible', timeout: 10000 });
      await team.getByText('新会话默认方式').first().waitFor({ state: 'visible', timeout: 10000 });
      await team.getByRole('button', { name: /保存/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：勾选启用协作功能，下拉选择「自动协作」，点击保存
      const checkbox = team.locator('label').filter({ hasText: /启用协作功能/ }).locator('input[type="checkbox"]');
      if (!(await checkbox.isChecked())) await checkbox.check();
      await selectAndSaveTeamMode('自动协作', { 'agent-teams.enabled': true, 'agent-teams.defaultMode': 'auto' });
      // When(触发动作)：刷新页面后重开设置，核对协作配置是否保留
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await openSettings();
      await openSettingsSection(/^(协作|Collaboration)$/);
      const team2 = s.page.locator('[data-team-settings]');
      await team2.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await team2.locator('label').filter({ hasText: /启用协作功能/ }).locator('input[type="checkbox"]').isChecked(), true, '刷新后启用协作开关应保持勾选');
      assert.equal(await team2.locator('label').filter({ hasText: /新会话默认方式/ }).locator('select').inputValue(), 'auto', '刷新后默认方式应保留 auto');
      await closeSettings();
      // 先在当前（默认）会话发送一条消息，使其脱离 blank 状态
      await sendPrompt('会话 A：占用默认会话');
      await s.page.locator("[data-chat-flow-kind='assistant-step']").first().waitFor({ state: 'visible', timeout: 30000 });
      // When(触发动作)：新建会话，打开协作弹窗
      await clickNewSession();
      const teamViewP = s.page.waitForRequest((r) => r.url().includes('/__dsh-agent-team') && r.method() !== 'GET', { timeout: 15000 }).catch(() => null);
      await openTeamDialog();
      await teamViewP;
      // Then(预期结果)：新会话「当前方式」=自动协作（继承当时最新默认）
      assert.equal(await teamDialogSelectValue(), 'auto', '新会话当前方式应继承自动协作');
      await closeTeamDialog();
      const prompt = '会话 B：协作方式校验（旧会话保留）';
      await sendPrompt(prompt);
      await s.page.locator("[data-chat-flow-kind='assistant-step']").first().waitFor({ state: 'visible', timeout: 30000 });
      // When(触发动作)：回设置把默认方式改为「单人」并保存
      await openSettings();
      await openSettingsSection(/^(协作|Collaboration)$/);
      const team3 = s.page.locator('[data-team-settings]');
      await team3.waitFor({ state: 'visible', timeout: 10000 });
      await selectAndSaveTeamMode('单人', { 'agent-teams.defaultMode': 'off' });
      await closeSettings();
      // When(触发动作)：当前会话即旧会话 B，直接再次打开协作弹窗
      await openTeamDialog();
      // Then(预期结果)：旧会话「当前方式」仍=自动协作
      assert.equal(await teamDialogSelectValue(), 'auto', '旧会话当前方式应保留 auto');
      await closeTeamDialog();
      // When(触发动作)：再新建会话，打开协作弹窗
      await clickNewSession();
      await openTeamDialog();
      // Then(预期结果)：新会话「当前方式」=单人（新默认生效）
      assert.equal(await teamDialogSelectValue(), 'off', '新会话当前方式应为单人');
    });

    // ===== S2 =====
    await s.step('S2 图片请求尺寸与字节预算对齐：小图不放大、网格投影、单边上限、字节预算多轮压缩', async () => {
      // Given(前提条件)：vision 模型条目 inputModalities 含 image；fake LLM 捕获全部请求体；4 张 fixture PNG 已生成
      await visitHome();

      const pickImage = async (fileName) => {
        await s.page.locator('input[data-file-picker]').first().setInputFiles(path.join(state.fixtureDir, fileName));
        await s.page.locator('[data-draft-image-rail] img').first().waitFor({ state: 'visible', timeout: 15000 });
      };

      const sendImageMessage = async (prompt) => {
        const replyCount = await s.page.locator("[data-chat-flow-kind='assistant-step']").count();
        const input = s.page.locator('[data-composer-input]:not([readonly])');
        await input.waitFor({ state: 'visible', timeout: 15000 });
        await input.fill(prompt);
        const sendBtn = s.page.getByRole('button', { name: SEND_RE }).first();
        await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
        await sendBtn.click();
        await s.page.locator("[data-chat-flow-kind='user']").first().waitFor({ state: 'visible', timeout: 15000 });
        await H.waitUntil(async () => (await s.page.locator("[data-chat-flow-kind='assistant-step']").count()) >= replyCount + 1, 30000, '助手回复条数 +1');
        await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
      };

      // Case ① 256×256 纯色 PNG：小图不放大
      await pickImage('img-256.png');
      await sendImageMessage('图 1：256×256 纯色图，请描述。');
      await s.page.locator("[data-chat-flow-kind='user'] img").first().waitFor({ state: 'visible', timeout: 15000 });
      // Case ② 5000×5000 纯色 PNG：alpha.2 token 网格投影到 1302×1302
      await clickNewSession();
      await pickImage('img-5000.png');
      await sendImageMessage('图 2：5000×5000 纯色图，请描述。');
      await s.page.locator("[data-chat-flow-kind='user'] img").first().waitFor({ state: 'visible', timeout: 15000 });
      // Case ③ 8192×100 纯色 PNG：单边 4096 上限 → 4096×50
      await clickNewSession();
      await pickImage('img-8192.png');
      await sendImageMessage('图 3：8192×100 纯色图，请描述。');
      await s.page.locator("[data-chat-flow-kind='user'] img").first().waitFor({ state: 'visible', timeout: 15000 });
      // Case ④ 小字节预算模型（imageTargetBytes=40000）下 512×512 噪点 PNG
      await s.page.getByRole('button', { name: MODEL_TRIGGER_RE }).first().click();
      await s.page.getByRole('menu', { name: MODEL_MENU_RE }).first().waitFor({ state: 'visible', timeout: 10000 });
      await s.page.getByRole('menuitem', { name: /模型|Model/ }).first().click();
      await s.page.getByRole('menuitemradio', { name: /Vision Small Bytes/ }).first().click();
      await H.waitUntil(async () => ((await s.page.getByRole('button', { name: MODEL_TRIGGER_RE }).first().textContent()) || '').includes('Vision Small Bytes'), 10000, '模型触发按钮更新为 Vision Small Bytes');
      await pickImage('img-noise.png');
      await sendImageMessage('图 4：512×512 噪点图，请描述。');
      await s.page.locator("[data-chat-flow-kind='user'] img").first().waitFor({ state: 'visible', timeout: 15000 });
      // Then(预期结果)：解码 fake LLM 捕获请求中的图片，按发送顺序校验尺寸与字节数
      const images = await decodeCaptureImages(state.captureFile, 5, 10000);
      assert.equal(images.length, 5, '捕获请求中的图片数量应为 5');
      const [img256, img5000, imgWide, , imgNoise] = images;
      assert.equal(img256.width, 256, '256×256 小图请求宽');
      assert.equal(img256.height, 256, '256×256 小图请求高');
      assert.equal(img5000.width, 1302, '5000×5000 请求宽');
      assert.equal(img5000.height, 1302, '5000×5000 请求高');
      assert.equal(imgWide.width, 4096, '8192×100 请求宽');
      assert.equal(imgWide.height, 50, '8192×100 请求高');
      assert.ok(imgNoise.width < 512, '噪点图请求宽应小于 512');
      assert.ok(imgNoise.height < 512, '噪点图请求高应小于 512');
      assert.ok(imgNoise.bytes <= 40000, `噪点图编码字节数应 ≤40000，实际 ${imgNoise.bytes}`);
      const chain = [512, 384, 288, 216, 162, 121, 90, 67, 50, 37, 28, 21];
      assert.ok(chain.includes(imgNoise.width), `噪点图请求宽应在 ×3/4 尺寸链上: ${imgNoise.width}`);
      assert.ok(chain.includes(imgNoise.height), `噪点图请求高应在 ×3/4 尺寸链上: ${imgNoise.height}`);
    });

    // ===== S3 =====
    await s.step('S3 MCP 保存失败保留旧连接与工具，配置已落盘', async () => {
      // Given(前提条件)：本地 HTTP MCP fixture 起于回环端口，/old 正常回 1 个工具，/broken 回 503
      await visitHome();
      // When(触发动作)：打开设置面板，进入「技能与 MCP」分节，切到 MCP 选项卡
      await openSettings();
      await openSettingsSection(/技能与 MCP|Skills.*MCP/);
      const mcpTab = s.page.getByRole('tab', { name: 'MCP' }).first();
      await mcpTab.waitFor({ state: 'visible', timeout: 15000 });
      await mcpTab.click();
      // Then(预期结果)：tablist 下 MCP 选项卡选中，空态提示可见
      await s.page.getByRole('tablist', { name: '能力类型' }).first().waitFor({ state: 'visible', timeout: 10000 });
      await H.waitUntil(async () => (await mcpTab.getAttribute('aria-selected')) === 'true', 10000, 'MCP 选项卡选中');
      // When(触发动作)：点击「添加 MCP」打开编辑器表单
      await s.page.getByRole('button', { name: '添加 MCP' }).first().click();
      // Then(预期结果)：表单默认 stdio 字段可见
      const dlg = s.page.locator(SETTINGS_DIALOG).first();
      await dlg.locator('label').filter({ hasText: /名称/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      await dlg.locator('label').filter({ hasText: /连接方式/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      await dlg.locator('label').filter({ hasText: /启用服务器/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      await dlg.getByRole('button', { name: /^保存$/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      await dlg.getByRole('button', { name: /^取消$/ }).first().waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：填写 name=fixture、HTTP、endpoint=/old、勾选启用，保存；拦截 serverSave 响应校验契约字段
      await dlg.locator('label').filter({ hasText: /名称/ }).locator('input').fill('fixture');
      await dlg.locator('label').filter({ hasText: /连接方式/ }).locator('select').selectOption({ label: 'HTTP / HTTPS' });
      const addrLabel = dlg.locator('label').filter({ hasText: /服务器地址/ }).first();
      await addrLabel.waitFor({ state: 'visible', timeout: 10000 });
      await addrLabel.locator('input').fill(`http://127.0.0.1:${state.mcpPort}/old`);
      const enableCb = dlg.locator('label').filter({ hasText: /启用服务器/ }).locator('input[type="checkbox"]');
      if (!(await enableCb.isChecked())) await enableCb.check();
      const saveP = s.page.waitForResponse((r) => r.url().includes('/api/capabilities.serverSave') && r.request().method() === 'POST', { timeout: 30000 });
      await dlg.getByRole('button', { name: /^保存$/ }).first().click();
      // Then(预期结果)：卡片显示「已连接」与「1 个工具」；响应 saved=true、applied=true、preservedPrevious=false
      const saveResp = await saveP;
      const saveBody = await saveResp.json();
      const value = saveBody.result.value || saveBody.value;
      assert.equal(value.saved, true, '首次保存 saved=true');
      assert.equal(value.applied, true, '首次保存 applied=true');
      assert.equal(value.preservedPrevious, false, '首次保存 preservedPrevious=false');
      assert.equal(value.toolCount, 1, '首次保存工具数=1');
      const card = () => dlg.locator('article').filter({ has: s.page.locator('strong', { hasText: /^fixture$/ }) }).first();
      await card().waitFor({ state: 'visible', timeout: 15000 });
      await card().locator('[data-state="connected"]').filter({ hasText: '已连接' }).first().waitFor({ state: 'visible', timeout: 10000 });
      await card().getByText('1 个工具').first().waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：编辑该条目，把服务器地址改为 /broken，保存；再次拦截响应
      await card().getByRole('button', { name: /编辑/ }).first().click();
      const addr2 = dlg.locator('label').filter({ hasText: /服务器地址/ }).first().locator('input');
      await addr2.fill(`http://127.0.0.1:${state.mcpPort}/broken`);
      const save2P = s.page.waitForResponse((r) => r.url().includes('/api/capabilities.serverSave') && r.request().method() === 'POST', { timeout: 30000 });
      await dlg.getByRole('button', { name: /^保存$/ }).first().click();
      // Then(预期结果)：响应 applied=false、preservedPrevious=true、toolCount 仍=1
      const save2Resp = await save2P;
      const save2Body = await save2Resp.json();
      const value2 = save2Body.result.value || save2Body.value;
      assert.equal(value2.saved, true, '改坏地址保存 saved=true');
      assert.equal(value2.applied, false, '新配置连接失败 applied=false');
      assert.equal(value2.preservedPrevious, true, '旧连接保留 preservedPrevious=true');
      assert.equal(value2.toolCount, 1, '旧连接工具数仍=1');
      await card().waitFor({ state: 'visible', timeout: 15000 });
      await card().getByText('1 个工具').first().waitFor({ state: 'visible', timeout: 10000 });
      await card().getByText(/保留原有/).first().waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：刷新页面后重开 MCP 列表，核对配置已落盘且条目仍在
      await s.page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await openSettings();
      await openSettingsSection(/技能与 MCP|Skills.*MCP/);
      await s.page.getByRole('tab', { name: 'MCP' }).first().click();
      // Then(预期结果)：fixture 条目仍在，详情地址为 /broken；落盘文件同样包含 /broken
      await card().waitFor({ state: 'visible', timeout: 15000 });
      await card().getByText('/broken').first().waitFor({ state: 'visible', timeout: 10000 });
      const raw = H.readHomeFile(state.home, 'capabilities/settings.json');
      assert.ok(raw !== null, 'capabilities/settings.json 已落盘');
      assert.ok(raw.includes('/broken'), '落盘配置包含 /broken 地址');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();