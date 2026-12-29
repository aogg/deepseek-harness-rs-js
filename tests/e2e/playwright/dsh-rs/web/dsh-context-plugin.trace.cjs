/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：dsh-context 插件先卸载后安装、发送提示词并查看 Context / Context Insights（feature=dsh-context-plugin）
 * trace.zip 输出：.claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/dsh-context-plugin/trace.zip
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'dsh-context-plugin';
const LOCAL_PLUGIN_DIR = '/home/user/dsh-context-local';
const PROFILE_PACKAGE = 'profiles/web/package.json';
const PROFILE_PLUGINS = 'profiles/web/plugins.json';
const PLUGIN_NODE_DIR = 'profiles/web/node_modules/dsh-context';
const PROMPT = '请用一句话说明上下文窗口是什么，并记住我的测试口令：ORANGE-2026。';
const REPLY_TAIL = '这里用于验证 dsh-context 插件的上下文统计。';

function startFakeContextLlm() {
  const sockets = new Set();
  const server = http.createServer((req, res) => {
    const bufs = [];
    req.on('data', (chunk) => bufs.push(chunk));
    req.on('end', () => {
      let body = {};
      try { body = JSON.parse(Buffer.concat(bufs).toString('utf8')); } catch (_) { /* ignore */ }
      const model = body && typeof body.model === 'string' && body.model ? body.model : 'glm-4-flash';
      sockets.add(res);
      res.on('close', () => sockets.delete(res));
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', 'connection': 'keep-alive' });
      const write = (delta, finishReason, extra) => {
        res.write(`data: ${JSON.stringify({
          id: 'chatcmpl-dsh-context-e2e',
          object: 'chat.completion.chunk',
          created: 1,
          model,
          choices: [{ index: 0, delta, finish_reason: finishReason === undefined ? null : finishReason }],
          ...(extra || {}),
        })}\n\n`);
      };
      write({ role: 'assistant', content: '' });
      write({ content: '上下文窗口是模型一次能读取的最大 token 范围。' });
      write({ content: '已记住测试口令：ORANGE-2026。' });
      write({ content: REPLY_TAIL });
      write({}, 'stop', { usage: { prompt_tokens: 120, completion_tokens: 36, total_tokens: 156 } });
      res.write('data: [DONE]\n\n');
      res.end();
      sockets.delete(res);
    });
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({
      port: server.address().port,
      close: () => { for (const socket of sockets) { try { socket.destroy(); } catch (_) {} } try { server.close(); } catch (_) {} },
    }));
  });
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let fake;
    let server;
    let settings;
    let env;

    function statHome(rel) {
      const target = path.join(server ? server.home : env.DSH_HOME, rel);
      try {
        const st = fs.lstatSync(target);
        return { exists: true, isSymlink: st.isSymbolicLink(), isDirectory: st.isDirectory(), size: st.size };
      } catch (_) {
        return { exists: false, isSymlink: false, isDirectory: false, size: 0 };
      }
    }

    function readProfileJson(rel) {
      const text = H.readHomeFile(server ? server.home : env.DSH_HOME, rel);
      return text === null ? null : JSON.parse(text);
    }

    function assertProfileClean() {
      const pkg = readProfileJson(PROFILE_PACKAGE);
      if (pkg !== null) {
        const deps = pkg.dependencies || {};
        assert.equal(deps['dsh-context'], undefined, '卸载后 dependencies 不应含 dsh-context');
        const bundles = pkg.dsh && pkg.dsh.profile && pkg.dsh.profile.bundles;
        if (Array.isArray(bundles)) assert.ok(!bundles.includes('dsh-context'), '卸载后 bundles 不应含 dsh-context');
      }
      const plugins = readProfileJson(PROFILE_PLUGINS);
      if (plugins !== null) {
        const entries = Array.isArray(plugins) ? plugins : [];
        assert.equal(entries.filter((entry) => entry && (entry.id === 'dsh-context' || entry.name === 'dsh-context')).length, 0, '卸载后 plugins.json 不应含 dsh-context');
      }
      assert.equal(statHome(PLUGIN_NODE_DIR).exists, false, '卸载后 node_modules/dsh-context 应不存在');
    }

    function assertInstalledProfile() {
      const pkg = readProfileJson(PROFILE_PACKAGE);
      assert.ok(pkg && typeof pkg === 'object', '安装后 profile package.json 应存在');
      assert.match(String(pkg.dependencies && pkg.dependencies['dsh-context']), /^file:\/home\/user\/dsh-context-local$/, '本地目录依赖应记录为 file: 绝对路径');
      const bundles = pkg.dsh && pkg.dsh.profile && pkg.dsh.profile.bundles;
      assert.ok(Array.isArray(bundles) && bundles.includes('dsh-context'), 'dsh.profile.bundles 应包含 dsh-context');
      const plugins = readProfileJson(PROFILE_PLUGINS);
      const entry = (Array.isArray(plugins) ? plugins : []).find((item) => item && item.id === 'dsh-context');
      assert.ok(entry, 'plugins.json 应包含 dsh-context 行');
      assert.equal(entry.disabled, false, 'dsh-context 不应被禁用');
      const dir = statHome(PLUGIN_NODE_DIR);
      assert.equal(dir.exists, true, 'node_modules/dsh-context 应存在');
      assert.equal(dir.isSymlink, false, 'node_modules/dsh-context 应为真实目录快照而非符号链接');
      assert.equal(dir.isDirectory, true, 'node_modules/dsh-context 应为目录');
      const client = statHome(`${PLUGIN_NODE_DIR}/lib/client.js`);
      assert.equal(client.exists, true, 'dsh-context lib/client.js 应存在');
      assert.ok(client.size > 1000000, `dsh-context client.js 应 >1MB，实际 ${client.size}`);
      const host = statHome(`${PLUGIN_NODE_DIR}/lib/index.js`);
      assert.equal(host.exists, true, 'dsh-context lib/index.js 应存在');
      assert.ok(host.size > 100000, `dsh-context host index.js 应 >100KB，实际 ${host.size}`);
    }

    async function waitForPluginVersion() {
      let last;
      await H.waitUntil(async () => {
        try {
          const res = await fetch(`${server.baseUrl}/api/dsh-context/version`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', connection: 'close' },
            body: '{}',
          });
          const body = await res.json();
          last = { status: res.status, body };
          return res.status === 200 && body && body.ok === true && body.value && body.value.ready === true && body.value.failed === false;
        } catch (error) {
          last = { error: String(error && error.message ? error.message : error) };
          return false;
        }
      }, 30000, `dsh-context version 就绪（最后结果：${JSON.stringify(last)}）`);
      return last;
    }

    async function adoptWorkspace(name) {
      await s.page.getByRole('button', { name: /Choose workspace|选择工作区/ }).first().click();
      await s.page.getByRole('menuitem', { name: /Add workspace…|添加工作区…/ }).first().click();
      await s.page.getByRole('button', { name: new RegExp(`^\\s*${name}\\s*$`) }).first().click();
      await s.page.getByRole('button', { name: /^(Open|打开)$/ }).click();
      await s.page.getByRole('button', { name: /^\s*(添加|Add)\s*$/ }).last().click();
      await s.page.locator('[data-composer-input]:not([readonly])').waitFor({ state: 'visible', timeout: 15000 });
    }

    await s.step('准备：启动带 usage 的 fake OpenAI SSE 并生成 dsh 设置', async () => {
      fake = await startFakeContextLlm();
      s.track(() => fake.close());
      settings = {
        'llm-deepseek': {
          api: 'openai-completions',
          baseURL: `http://127.0.0.1:${fake.port}/v1`,
          apiKeyEnv: 'FAKE_KEY',
          models: [{ id: 'glm-4-flash', name: 'GLM-4-Flash', contextWindow: 128000, maxTokens: 4096, inputModalities: ['text'] }],
        },
        'agent-default-model': { provider: 'deepseek-official', model: 'glm-4-flash' },
      };
    });

    await s.step('S1 全新 profile 直接卸载 dsh-context：对齐官方 pnpm 退出 1 且 profile 无残留', async () => {
      // Given(前提条件)：全新临时 DSH_HOME / HOME（尚无任何 dsh-context 残留）
      const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-pw-context-home-'));
      const homeBase = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-pw-context-base-'));
      const workspaceName = 'ws-context';
      fs.mkdirSync(path.join(homeBase, workspaceName), { recursive: true });
      const port = await H.findFreePort();
      env = {
        DSH_HOME: home,
        HOME: homeBase,
        FAKE_KEY: 'fake',
        NO_PROXY: '127.0.0.1,localhost',
        no_proxy: '127.0.0.1,localhost',
        DSH_JS_DIR: H.JS_REPO,
      };
      server = { home, homeBase, workspaceName, port, baseUrl: `http://127.0.0.1:${port}`, pid: 0 };
      // When(触发动作)：在全新 profile 执行卸载命令
      const removed = H.runCli(['plugin', '--profile', 'web', 'remove', 'dsh-context'], env);
      console.log('REMOVE_MISSING_OUT', JSON.stringify({ status: removed.status, stdout: removed.stdout.trim(), stderr: removed.stderr.trim() }));
      assert.equal(removed.error, null, `remove CLI 执行错误: ${removed.error}`);
      // Then(预期结果)：与官方 pnpm 一致，缺少依赖时退出 1 并报 ERR_PNPM_CANNOT_REMOVE_MISSING_DEPS；profile 无残留
      assert.equal(removed.status, 1, `全新 profile remove CLI 退出码应为 1（stdout=${removed.stdout} stderr=${removed.stderr}）`);
      assert.match(
        `${removed.stdout}\n${removed.stderr}`,
        /\[ERR_PNPM_CANNOT_REMOVE_MISSING_DEPS\] Cannot remove 'dsh-context': project has no dependencies of any kind/,
        '全新 profile remove CLI 应输出与官方一致的缺失依赖错误',
      );
      assertProfileClean();
    });

    await s.step('S2 先预装后卸载再安装本地 dsh-context：remove 退出 0、profile 干净，随后 add 落盘正确', async () => {
      // Given(前提条件)：上一步全新 profile 无残留；先预装一次以建立可卸载状态
      const preinstalled = H.runCli(['plugin', '--profile', 'web', 'add', LOCAL_PLUGIN_DIR], env);
      console.log('PREINSTALL_OUT', JSON.stringify({ status: preinstalled.status, stdout: preinstalled.stdout.trim(), stderr: preinstalled.stderr.trim() }));
      assert.equal(preinstalled.error, null, `预装 CLI 执行错误: ${preinstalled.error}`);
      assert.equal(preinstalled.status, 0, `预装 CLI 退出码应为 0（stdout=${preinstalled.stdout} stderr=${preinstalled.stderr}）`);
      assertInstalledProfile();
      // When(触发动作)：卸载已安装的 dsh-context，验证成功后再次安装本地源码目录
      const removed = H.runCli(['plugin', '--profile', 'web', 'remove', 'dsh-context'], env);
      console.log('REMOVE_OUT', JSON.stringify({ status: removed.status, stdout: removed.stdout.trim(), stderr: removed.stderr.trim() }));
      assert.equal(removed.error, null, `remove CLI 执行错误: ${removed.error}`);
      assert.equal(removed.status, 0, `remove CLI 退出码应为 0（stdout=${removed.stdout} stderr=${removed.stderr}）`);
      assert.match(`${removed.stdout}\n${removed.stderr}`, /removed dsh-context/, 'remove CLI 应输出卸载 dsh-context 结果');
      assertProfileClean();
      const added = H.runCli(['plugin', '--profile', 'web', 'add', LOCAL_PLUGIN_DIR], env);
      console.log('ADD_OUT', JSON.stringify({ status: added.status, stdout: added.stdout.trim(), stderr: added.stderr.trim() }));
      assert.equal(added.error, null, `add CLI 执行错误: ${added.error}`);
      assert.equal(added.status, 0, `add CLI 退出码应为 0（stdout=${added.stdout} stderr=${added.stderr}）`);
      assert.match(`${added.stdout}\n${added.stderr}`, /installed dsh-context|已安装 dsh-context/, 'add CLI 应输出已安装 dsh-context');
      // Then(预期结果)：file: 依赖、bundle 注册、plugins.json 行与真实目录快照落盘
      assertInstalledProfile();
    });

    await s.step('S3 启动 dsh web，打开页面并添加临时工作区 ws-context', async () => {
      // Given(前提条件)：dsh-context 已安装到临时 profile
      const info = await s.dsh({ label: 'dsh-context', home: server.home, homeBase: server.homeBase, port: server.port, settings, env });
      server.pid = info.pid;
      server.baseUrl = info.baseUrl;
      server.logs = info.logs;
      // Given(前提条件)：等待 Node 插件宿主就绪并把 dsh-context 写入首页 boot 清单（否则首屏拿不到外部插件）
      await H.waitUntil(async () => {
        try {
          const html = await (await fetch(`${server.baseUrl}/`)).text();
          const match = html.match(/window\.__DSH_BOOT__=(\{.*?\});<\/script>/s);
          if (!match) return false;
          const boot = JSON.parse(match[1]);
          return (boot.entries || []).some((entry) => entry && entry.id === 'dsh-context');
        } catch (_) {
          return false;
        }
      }, 30000, '首页 boot 清单包含 dsh-context');
      // When(触发动作)：打开页面关闭引导并添加工作区
      await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
      await H.dismissOnboarding(s.page);
      await adoptWorkspace(server.workspaceName);
      // Then(预期结果)：主界面与 dsh-context 宿主半部 version 就绪
      assert.equal(await s.page.title(), 'DeepSeek Harness', '页面标题应为 DeepSeek Harness');
      const version = await waitForPluginVersion();
      assert.match(String(version.body.value.current), /\d+\.\d+\.\d+/, 'dsh-context version 应返回语义化版本号');
      const failures = await s.page.evaluate(() => window.__DSH_PLUGIN_FAILURES__);
      const contextFailures = (Array.isArray(failures) ? failures : []).filter((item) => /dsh-context/i.test(`${item && item.id ? item.id : ''} ${item && item.message ? item.message : ''} ${String(item)}`));
      assert.equal(contextFailures.length, 0, `dsh-context 不应出现在插件启动失败列表: ${JSON.stringify(contextFailures)}`);
    });

    await s.step('S4 发送提示词并等待本地 fake SSE 回复完成', async () => {
      // Given(前提条件)：空会话输入框可编辑
      const input = s.page.locator('[data-composer-input]:not([readonly])');
      await input.waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：输入提示词并发送
      await input.fill(PROMPT);
      const sendBtn = s.page.getByRole('button', { name: /Send message|发送消息/ }).first();
      await H.waitUntil(async () => sendBtn.isEnabled().catch(() => false), 10000, '发送按钮可用');
      await sendBtn.click();
      // Then(预期结果)：助手回复完整出现，生成结束且不再处于停止生成态
      await s.page.getByText(`已记住测试口令：ORANGE-2026。`).first().waitFor({ state: 'visible', timeout: 30000 });
      await s.page.getByText(REPLY_TAIL).first().waitFor({ state: 'visible', timeout: 30000 });
      await H.waitUntil(async () => {
        const text = await s.page.locator('body').innerText();
        const stopping = await s.page.getByRole('button', { name: /Stop generating|停止生成/ }).count();
        const sending = /Sending…|发送中…/.test(text);
        return text.includes(REPLY_TAIL) && !sending && stopping === 0;
      }, 30000, '助手回复完成且发送态结束');
    });

    await s.step('S5 打开 Context 标签：Context Stats、Turns 1、Usage 156 且无 History 失败', async () => {
      // Given(前提条件)：会话已有一条用户消息和一条助手回复
      const tab = s.page.locator('button').filter({ hasText: /^(上下文|Context)$/ }).first();
      await tab.waitFor({ state: 'visible', timeout: 15000 });
      // When(触发动作)：点击 Context 标签
      await tab.click();
      // Then(预期结果)：真实上下文视图可见，历史加载不报错且统计来自本会话
      await H.waitUntil(async () => {
        const text = await s.page.locator('body').innerText().catch(() => '');
        return /Context Stats|上下文统计/.test(text) && /Turns\s*\n\s*1\b/.test(text) && /156/.test(text);
      }, 30000, 'Context Stats 渲染且 Turns=1、Usage=156');
      const text = await s.page.locator('body').innerText();
      assert.match(text, /Input\s*\/\s*Output|输入\s*\/\s*输出/, 'Context 视图应显示 Input / Output 区块');
      assert.match(text, /Token Stats|令牌统计/, 'Context 视图应显示 Token Stats 区块');
      assert.match(text, /Current Context|当前上下文/, 'Context 视图应显示 Current Context 区块');
      assert.match(text, /Turns\s*\n\s*1\b/, 'Context Stats Turns 应为 1');
      assert.ok(!/History failed to load|历史加载失败/.test(text), 'Context 视图不应出现 History failed to load');
    });

    await s.step('S6 打开 Context Insights：Sessions 1、Tokens Used 156、Turns 1 且会话条目可见', async () => {
      // Given(前提条件)：Context 会话数据已产生且 Context 视图无历史加载错误
      // When(触发动作)：点击侧边栏 Context Insights
      await s.page.getByRole('button', { name: 'Context Insights' }).first().click();
      // Then(预期结果)：汇总数据来自真实会话且非空
      await H.waitUntil(async () => {
        const text = await s.page.locator('body').innerText().catch(() => '');
        return /Context Insights/.test(text) && /Sessions\s*\n\s*[1-9]\d*\b/.test(text) && /Tokens Used\s*\n\s*156\b/.test(text) && /Turns\s+1\b/.test(text);
      }, 30000, 'Context Insights 汇总 Sessions>=1、Tokens Used=156、Turns=1');
      const text = await s.page.locator('body').innerText();
      assert.match(text, /Sessions\s*\n\s*[1-9]\d*\b/, 'Insights Sessions 应至少为 1');
      assert.match(text, /Tokens Used\s*\n\s*156\b/, 'Insights Tokens Used 应为 156');
      assert.match(text, /Turns\s+1\b/, 'Insights Turns 应为 1');
      assert.ok(!/No sessions yet|暂无会话/.test(text), 'Insights 不应显示空会话提示');
      assert.ok(text.includes(PROMPT.slice(0, 18)), 'Insights 会话列表应展示本次提示词标题');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();
