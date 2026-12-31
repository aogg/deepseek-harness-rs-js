/**
 * E2E 测试：编译 warning 清理回归（feature=warning-cleanup）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/warning-cleanup/trace.zip
 *
 * BDD 场景：
 *   S1 模型选择器显示配置模型并可打开模型列表（provider_auth_models deepseek-official 路由合并）
 *   S2 知识库新建 + 上传最小 OOXML xlsx + 检索命中提取文本（knowledge-base extract quick_xml 替换）
 *   S3 附件上传（attachment store）+ 发送消息（fake SSE）+ 刷新后会话/消息持久化
 *   S4 运行期无 pageErrors、无 slot entry crashed / TypeError
 *
 * trace 由 harness.cjs 的 s.finalize 统一调用 context.tracing.stop({ path: TRACE_FILE }) 写出 trace.zip。
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const H = require('../lib/harness.cjs');

const FEATURE = 'warning-cleanup';
const NAV = 'nav[aria-label="全局面板"], nav[aria-label="Global panels"]';
const SEND_RE = /Send message|发送消息/;
const MODEL_TRIGGER_RE = /选择模型，当前|Select model, current|^选择模型$|^Select model$/;

function makeXlsxFixture(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, 'warning-cleanup.xlsx');
  const script = [
    'import sys, zipfile',
    'out = sys.argv[1]',
    'files = {',
    '  "[Content_Types].xml": \'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/></Types>\',',
    '  "xl/workbook.xml": \'<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/></sheets></workbook>\',',
    '  "xl/sharedStrings.xml": \'<?xml version="1.0" encoding="UTF-8"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="2" uniqueCount="2"><si><t>警告清理验证索引</t></si><si><t>第二行标签内容</t></si></sst>\',',
    '  "xl/worksheets/sheet1.xml": \'<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="inlineStr"><is><t>清理验证令牌-ALPHA-2026</t></is></c></row><row r="2"><c r="A2" t="s"><v>1</v></c><c r="B2"><v>42</v></c></row></sheetData></worksheet>\',',
    '}',
    'with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:',
    '  for name, data in files.items(): z.writestr(name, data)',
  ].join('\n');
  execFileSync('python3', ['-c', script, target], { stdio: ['ignore', 'pipe', 'pipe'] });
  assert.ok(fs.statSync(target).size > 0, 'xlsx fixture 应非空');
  return target;
}

(async () => {
  const s = await H.openFeature(__filename);
  const page = s.page;
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let state;

    async function revisitHome() {
      await page.goto(state.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(page);
    }

    async function adoptWorkspace() {
      await page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
      await page.getByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).first().click();
      await page.locator('[role="dialog"] [role="listitem"]').getByRole('button', { name: new RegExp(state.workspaceName) }).first().click();
      await page.getByRole('button', { name: /^(Open|打开)$/ }).click();
      await page.getByRole('button', { name: /^\s*(添加|Add)\s*$/ }).last().click();
      await page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
    }

    await s.step('准备：启动 fake SSE + 真实 dsh web（全新 DSH_HOME + zh），进入主界面', async () => {
      // Given(前提条件)：本地 fake SSE 模型服务 + 全新 DSH_HOME/HOME
      const fake = await H.startFakeStreamServerEcho();
      s.track(() => fake.close());
      const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-pw-warnclean-home-'));
      const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-pw-warnclean-base-'));
      const workspaceName = `ws-${Date.now()}`;
      const fixtureDir = path.join(home, 'fixtures');
      fs.mkdirSync(path.join(homeBase, workspaceName), { recursive: true });
      fs.mkdirSync(fixtureDir, { recursive: true });
      const settings = {
        'ui-onboarding': { welcomeNoticeVersion: '2026-08-13.1' },
        locale: { preference: 'zh' },
        knowledge: { enabled: true },
        'llm-deepseek': {
          api: 'openai-completions',
          baseURL: `http://127.0.0.1:${fake.port}/api/paas/v4`,
          apiKeyEnv: 'FAKE_KEY',
          keyless: true,
          models: [
            { id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text', 'image'] },
          ],
        },
        'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
      };
      const info = await s.dsh({ label: 'warnclean', home, homeBase, settings, workspaceName });
      state = { baseUrl: info.baseUrl, home, homeBase, workspaceName, fixtureDir };
      // When(触发动作)：打开首页并关闭引导
      await revisitHome();
      // Then(预期结果)：标题 DeepSeek Harness，主界面输入框可见
      assert.equal(await page.title(), 'DeepSeek Harness', '页面标题');
      await page.locator('[data-composer-input]:not([readonly])').first().waitFor({ state: 'visible', timeout: 20000 }).catch(async () => {
        await adoptWorkspace();
      });
    });

    await s.step('S1 模型选择器显示 GLM-4-Flash 并可打开模型列表（provider_auth_models）', async () => {
      // Given(前提条件)：settings 配置 llm-deepseek 模型 GLM-4-Flash，默认模型 deepseek-official/glm-4-flash
      // When(触发动作)：查看 composer 模型选择器并点击打开菜单
      const trigger = page.getByRole('button', { name: MODEL_TRIGGER_RE }).first();
      await trigger.waitFor({ state: 'visible', timeout: 15000 });
      const triggerText = await trigger.innerText();
      // Then(预期结果)：触发按钮文本包含配置模型名
      assert.ok(triggerText.includes('GLM-4-Flash'), `模型选择器应显示 GLM-4-Flash，实际: ${triggerText}`);
      await trigger.click();
      const option = page.getByRole('menuitem', { name: /GLM-4-Flash/ }).first();
      await option.waitFor({ state: 'visible', timeout: 15000 });
      assert.ok((await option.innerText()).includes('GLM-4-Flash'), '模型菜单应包含 GLM-4-Flash 选项');
      await page.keyboard.press('Escape');
    });

    await s.step('S2 知识库新建 + 上传 xlsx + 检索命中提取文本（quick_xml 替换）', async () => {
      // Given(前提条件)：最小 OOXML xlsx fixture 已生成，页面主界面可用
      const xlsx = makeXlsxFixture(state.fixtureDir);
      // When(触发动作)：侧栏点击「知识」进入知识库页
      const nav = page.locator(NAV);
      const knowledgeNav = nav.getByRole('button', { name: /^\s*(知识|Knowledge)\s*$/ }).first();
      await knowledgeNav.waitFor({ state: 'visible', timeout: 15000 });
      await knowledgeNav.click();
      await page.getByRole('heading', { name: /^(知识库|Knowledge)$/ }).first().waitFor({ state: 'visible', timeout: 15000 });
      // Then(预期结果)：知识库页加载完成（无 alert 错误）
      assert.equal(await page.getByRole('alert').count(), 0, '知识库页初始不应出现错误提示');
      // When：点击「新建知识库」填写名称并保存
      await page.getByRole('button', { name: /新建知识库|New knowledge base/ }).first().click();
      const dialog = page.locator('[role="dialog"][aria-label="新建知识库"]');
      await dialog.waitFor({ state: 'visible', timeout: 10000 });
      await dialog.getByPlaceholder(/例如：产品手册|e\.g\. Product manual/).fill('警告清理回归库');
      await dialog.getByRole('button', { name: /^(新建知识库|New knowledge base)$/ }).click();
      await H.waitUntil(async () => (await dialog.count()) === 0, 10000, '新建知识库对话框关闭');
      const detail = page.locator('section[aria-label="警告清理回归库"]');
      await detail.waitFor({ state: 'visible', timeout: 15000 });
      // When：通过文件选择器上传 xlsx
      await detail.locator('input[type="file"]').setInputFiles(xlsx);
      // Then(预期结果)：文档列表出现文件名且解析出字数/段数元信息，无上传失败提示
      const docList = detail.locator('ul[aria-label="文档"], ul[aria-label="Documents"]');
      await H.waitUntil(async () => (await docList.innerText()).includes('warning-cleanup.xlsx'), 20000, '文档列表出现 xlsx 文件名');
      const docText = await docList.innerText();
      assert.match(docText, /字|chars/, `文档列表应显示解析字数，实际: ${docText}`);
      assert.ok(!docText.includes('没有提取到文字') && !docText.includes('无法读取'), `xlsx 应解析成功，实际: ${docText}`);
      // When：切到检索测试 tab，检索 ALPHA-2026
      await detail.getByRole('tab', { name: /检索测试|Try search/ }).click();
      const searchInput = detail.locator('input[type="search"]');
      await searchInput.waitFor({ state: 'visible', timeout: 10000 });
      await searchInput.fill('ALPHA-2026');
      await detail.getByRole('button', { name: /^(检索|Search)$/ }).click();
      // Then：检索结果包含 xlsx inlineStr 单元格文本
      await H.waitUntil(async () => (await detail.innerText()).includes('清理验证令牌-ALPHA-2026'), 15000, '检索结果包含提取的单元格文本');
      // And：catalog 中该知识库 documentCount=1（公开 HTTP 读回验证）
      const docCount = await page.evaluate(async () => {
        const res = await fetch('/__dsh-knowledge/catalog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
        const body = await res.json();
        const base = (body.bases || []).find((b) => b.name === '警告清理回归库');
        return base ? base.documentCount : -1;
      });
      assert.equal(docCount, 1, 'catalog 中知识库文档数应为 1');
    });

    await s.step('S3 附件上传 + 发送消息 + 刷新后会话持久化', async () => {
      // Given(前提条件)：fake SSE 模型可用，工作区已接入
      H.generateAlpha2Fixtures(state.fixtureDir);
      await revisitHome();
      const choose = page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first();
      if (await choose.isVisible().catch(() => false)) await adoptWorkspace();
      const composer = page.locator('[data-composer-input]:not([readonly])').first();
      await composer.waitFor({ state: 'visible', timeout: 15000 });
      // When：上传图片附件（走 attachment store）
      await page.locator('input[data-file-picker]').first().setInputFiles(path.join(state.fixtureDir, 'img-256.png'));
      await page.locator('[data-draft-image-rail] img').first().waitFor({ state: 'visible', timeout: 15000 });
      // And：输入消息并发送
      const prompt = '警告清理回归：附件与会话持久化';
      await composer.fill(prompt);
      const sendBtn = page.getByRole('button', { name: SEND_RE }).first();
      await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
      await sendBtn.click();
      // Then：用户消息出现，助手回复完成
      await page.locator("[data-chat-flow-kind='user']").filter({ hasText: prompt }).first().waitFor({ state: 'visible', timeout: 20000 });
      await page.locator("[data-chat-flow-kind='assistant-step']").first().waitFor({ state: 'visible', timeout: 30000 });
      await H.waitUntil(async () => {
        const t = await page.locator("[data-chat-flow-kind='assistant-step']").first().innerText().catch(() => '');
        return t.includes('回复的流式测试内容');
      }, 30000, '助手流式回复内容出现');
      // When：刷新页面
      await page.reload({ waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(page);
      await page.locator('[data-composer-input]:not([readonly])').first().waitFor({ state: 'visible', timeout: 20000 }).catch(async () => {
        await adoptWorkspace();
      });
      // Then：刷新后用户消息与助手回复仍在（会话/消息持久化）
      await page.locator("[data-chat-flow-kind='user']").filter({ hasText: prompt }).first().waitFor({ state: 'visible', timeout: 20000 });
      await page.locator("[data-chat-flow-kind='assistant-step']").first().waitFor({ state: 'visible', timeout: 20000 });
    });

    await s.step('S4 运行期无脚本错误（收尾门禁）', async () => {
      // Then(预期结果)：无 pageErrors，无 slot entry crashed / TypeError
      assert.deepEqual(s.pageErrors, [], `页面不应有 pageErrors: ${JSON.stringify(s.pageErrors)}`);
      const bad = s.consoleLogs.filter((l) => /slot entry crashed|TypeError/i.test(l.text));
      assert.deepEqual(bad, [], `console 不应出现 slot entry crashed / TypeError: ${JSON.stringify(bad)}`);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();
