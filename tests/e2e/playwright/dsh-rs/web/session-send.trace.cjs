/**
 * dsh-rs--e2e Playwright Trace：官方 rc.2 前端会话发送（feature=session-send）
 *
 * BDD 场景：
 *   S1 首页：官方 rc.2 壳渲染 Workspaces 与自动创建的默认工作区
 *   S2 新建会话：点击工作区行，session/create 成功，/api/remote.mux 流通道就绪，composer 可编辑
 *   S3 发送消息：输入文本发送，用户消息可见、fake LLM 收到请求、助手流式回复可见
 */
'use strict';
 * 录制：harness openFeature 内调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })；
 * 结束：harness finalize 在 finally 中调用 context.tracing.stop({ path: '.claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/session-send/trace.zip' }) 写出 trace.zip。
 * 本脚本显式调用 s.tracing.start(...)，trace.zip 输出路径为 .claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/session-send/trace.zip

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'session-send';

(async () => {
  const s = await H.openFeature(__filename);
  let dsh;
  const fake = { requests: [], sockets: new Set(), close: () => {} };
  const wsFrames = { sent: [], recv: [] };
  const httpCalls = [];
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });

    await s.step('S1 启动 fake LLM 与真实 dsh web，首页渲染 Workspaces 与 Default workspace', async () => {
      // Given(前提条件)：回环 fake 流式 LLM + 全新临时 DSH_HOME 的真实 dsh web
      const fakePort = await startRecordingFake(fake);
      s.track(() => fake.close());
      dsh = await s.dsh({
        label: FEATURE,
        settings: {
          'llm-deepseek': {
            api: 'openai-completions',
            baseURL: `http://127.0.0.1:${fakePort}/api/paas/v4`,
            apiKeyEnv: 'FAKE_KEY',
            models: [{ id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] }],
          },
          'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
          locale: { preference: 'zh' },
        },
      });
      s.page.on('websocket', (ws) => {
        if (!ws.url().includes('/api/remote.mux')) return;
        ws.on('framesent', (f) => wsFrames.sent.push(String(f.payload)));
        ws.on('framereceived', (f) => wsFrames.recv.push(String(f.payload)));
      });
      s.page.on('request', (req) => {
        if (req.method() !== 'POST' || !req.url().startsWith(dsh.baseUrl)) return;
        const method = req.url().slice(dsh.baseUrl.length + '/api/'.length);
        let body;
        try { body = req.postDataJSON(); } catch (_) { body = null; }
        httpCalls.push({ method, body });
      });
      // When(触发动作)：等待首页 HTML 完成插件预加载注入后打开首页
      await H.waitUntil(async () => {
        const html = await (await fetch(`${dsh.baseUrl}/`)).text();
        const m = html.match(/window\.__DSH_BOOT__=(\{[\s\S]*?\});<\/script>/);
        if (!m) return false;
        let boot;
        try { boot = JSON.parse(m[1]); } catch (_) { return false; }
        return Array.isArray(boot.entries)
          && boot.entries.some((e) => e.id === '@deepseek-ai/dsh-client-modules')
          && boot.entries.some((e) => e.id === '@deepseek-ai/dsh-client-ui-sidebar');
      }, 60000, '首页启动图就绪（含 client-modules 与 ui-sidebar）');
      await s.page.goto(dsh.baseUrl, { waitUntil: 'domcontentloaded' });
      // Then(预期结果)：官方壳渲染 Workspaces 与自动创建的 Default workspace，无插件加载失败
      const workspaces = s.page.getByText(/工作区|Workspaces/).first();
      await workspaces.waitFor({ state: 'visible', timeout: 90000 });
      const defaultWs = s.page.getByText(/默认工作区|Default workspace/).first();
      await defaultWs.waitFor({ state: 'visible', timeout: 30000 });
      await H.waitUntil(async () => httpCalls.some((c) => c.method === 'workspace/initializeDefault'), 15000, 'workspace/initializeDefault 已调用');
      const text = await s.page.evaluate(() => document.body.innerText || '');
      assert.ok(!/Failed to load plugins|加载插件失败/.test(text), '不应出现插件加载失败提示');
      assert.equal(s.pageErrors.length, 0, `页面不应有未捕获异常: ${JSON.stringify(s.pageErrors.slice(0, 3))}`);
      assert.equal(await s.page.title(), 'DSH 本地构建', '官方壳页面标题');
    });

    await s.step('S2 点击 Default workspace 新建会话，remote.mux 流通道就绪且 composer 可编辑', async () => {
      // Given(前提条件)：首页已渲染默认工作区
      // When(触发动作)：点击 Default workspace 行触发新建会话
      await s.page.getByText(/默认工作区|Default workspace/).first().click();
      // Then(预期结果)：session/create 成功；remote.mux 收到 ready/baseline/snapshot 帧；composer 可输入
      const createCall = await H.waitUntil(
        async () => httpCalls.find((c) => c.method === 'session/create'),
        15000, '发生 session/create 请求');
      assert.deepEqual(createCall.body.payload.args.request.workspaceId !== undefined, true, 'session/create 应携带 workspaceId');
      await H.waitUntil(async () => wsFrames.recv.some((d) => d.includes('"type":"ready"')), 20000, 'remote.mux $events ready 帧');
      await H.waitUntil(async () => wsFrames.recv.some((d) => d.includes('"type":"baseline"')), 20000, 'remote.mux baseline 帧');
      await H.waitUntil(async () => wsFrames.recv.some((d) => d.includes('"type":"snapshot"')), 20000, 'session/follow snapshot 帧');
      assert.ok(wsFrames.sent.some((d) => d.includes('"endpoint":"session/follow"')), '客户端应订阅 session/follow');
      const editor = s.page.locator('[contenteditable="true"], textarea').first();
      await editor.waitFor({ state: 'visible', timeout: 20000 });
      const sessionRow = s.page.getByText(/^(New Session|新会话)$/).first();
      await sessionRow.waitFor({ state: 'visible', timeout: 20000 });
      assert.equal(s.pageErrors.length, 0, `新建会话不应有未捕获异常: ${JSON.stringify(s.pageErrors.slice(0, 3))}`);
    });

    await s.step('S3 输入消息发送，用户消息可见、fake LLM 收到请求、助手回复可见', async () => {
      // Given(前提条件)：会话已打开且 composer 可编辑
      const editor = s.page.locator('[contenteditable="true"], textarea').first();
      const prompt = 'hello session send e2e';
      // When(触发动作)：输入消息并回车发送
      await editor.click();
      await s.page.keyboard.type(prompt);
      await s.page.keyboard.press('Enter');
      // Then(预期结果)：用户消息出现在会话中；fake LLM 收到该消息；助手流式回复可见
      await s.page.getByText(prompt, { exact: false }).first().waitFor({ state: 'visible', timeout: 20000 });
      await H.waitUntil(async () => fake.requests.some((r) => JSON.stringify(r).includes(prompt)), 20000, 'fake LLM 收到用户消息');
      const reply = s.page.getByText(/第1段：模型 glm-4-flash 回复的流式测试内容/).first();
      await reply.waitFor({ state: 'visible', timeout: 60000 });
      const text = await s.page.evaluate(() => document.body.innerText || '');
      assert.ok(text.includes(prompt), '页面应显示用户消息');
      assert.ok(text.includes('第1段：模型 glm-4-flash 回复的流式测试内容'), '页面应显示助手回复');
      assert.equal(s.pageErrors.length, 0, `发送消息不应有未捕获异常: ${JSON.stringify(s.pageErrors.slice(0, 3))}`);
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();

// 本地回环 fake LLM：记录请求体，按 OpenAI chat.completions 流式 SSE 返回三段文本
function startRecordingFake(fake) {
  const server = http.createServer((req, res) => {
    const bufs = [];
    req.on('data', (c) => bufs.push(c));
    req.on('end', () => {
      try { fake.requests.push(JSON.parse(Buffer.concat(bufs).toString('utf-8'))); } catch (_) { fake.requests.push({ raw: Buffer.concat(bufs).toString('utf-8') }); }
      fake.sockets.add(res);
      res.on('close', () => fake.sockets.delete(res));
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' });
      const write = (delta, finishReason) => {
        res.write(`data: ${JSON.stringify({ id: 'x', object: 'chat.completion.chunk', created: 1, model: 'glm-4-flash', choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }] })}\n\n`);
      };
      let i = 0;
      write({ role: 'assistant', content: '' });
      const tick = () => {
        if (res.closed) return;
        i += 1;
        write({ content: `第${i}段：模型 glm-4-flash 回复的流式测试内容，用于会话发送回归。\n` });
        if (i >= 3) { write({}, 'stop'); res.write('data: [DONE]\n\n'); res.end(); fake.sockets.delete(res); return; }
        setTimeout(tick, 30);
      };
      setTimeout(tick, 30);
    });
  });
  fake.close = () => { for (const s of fake.sockets) { try { s.destroy(); } catch (_) {} } try { server.close(); } catch (_) {} };
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server.address().port));
  });
}
