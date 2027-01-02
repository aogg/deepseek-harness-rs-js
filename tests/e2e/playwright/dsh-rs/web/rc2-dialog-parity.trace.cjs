/**
 * E2E 测试：官方 rc.2 弹窗与设置对话框对齐（feature=rc2-dialog-parity）
 *
 * BDD 场景：
 *   S1 全新 home 首次引导：预览版说明弹窗出现。
 *   S2 点击继续：「开始使用」弹窗出现（account/watch 流修复验证）。
 *   S3 点击添加 API Key：进入 API Key 表单弹窗。
 *   S4 稍后配置关闭引导，账号菜单→设置打开设置对话框，仅官方 4 个分区。
 *   S5-S8 通用设置/模型/Agent 预设/远程连接四标签内容与官方一致，远程连接设备行完整。
 *
 * trace.zip 输出：.claude/ai-auto/tests/run/tests/e2e/playwright/dsh-rs/web/rc2-dialog-parity/trace.zip
 * （由 harness.cjs 的 s.finalize 统一调用 context.tracing.stop({ path: trace.zip }) 写出）
 */
'use strict';

const assert = require('node:assert/strict');
const H = require('../lib/harness.cjs');

const FEATURE = 'rc2-dialog-parity';

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    let inst;
    await s.step('准备：启动全新 dsh web（不跳过首次引导）', async () => {
      inst = await s.dsh({ label: 'rc2-dialog-parity', skipOnboarding: false, timeoutMs: 90000 });
    });
    const page = s.page;
    await s.step('打开首页并等待客户端启动完成', async () => {
      // Given(前提条件)：全新 DSH_HOME、真实 dsh web 已就绪
      await page.goto(`${inst.baseUrl}/`, { waitUntil: 'domcontentloaded' });
      await page.locator('#root').waitFor({ state: 'visible', timeout: 30000 });
      // Then(预期结果)：首页 title 为 DeepSeek Harness
      await H.waitUntil(async () => (await page.title()) === 'DeepSeek Harness', 30000, '页面标题为 DeepSeek Harness');
    });

    await s.step('S1 首次引导：显示预览版说明弹窗', async () => {
      // When：全新 home 首次打开首页
      // Then：出现预览版说明弹窗，带「继续」按钮
      const intro = page.locator('[role="dialog"]').filter({ hasText: '预览版说明' }).first();
      await intro.waitFor({ state: 'visible', timeout: 30000 });
      const text = await intro.innerText();
      assert.ok(text.includes('DeepSeek Harness 目前的版本仍处于预览阶段'), '预览版说明正文应与官方一致');
      assert.equal(await intro.getByRole('button', { name: '继续' }).isVisible(), true, '应有「继续」按钮');
    });

    await s.step('S2 点击继续：显示「开始使用」弹窗', async () => {
      // When：点击继续
      await page.locator('[role="dialog"]').filter({ hasText: '预览版说明' }).first().getByRole('button', { name: '继续' }).click();
      // Then：出现开始使用弹窗（此前因 account/watch 缺失被遮挡不显示）
      const start = page.locator('[role="dialog"]').filter({ hasText: '开始使用' }).first();
      await start.waitFor({ state: 'visible', timeout: 20000 });
      const text = await start.innerText();
      assert.ok(text.includes('登录 DeepSeek 账号，或添加 API Key，即可开始使用'), '开始使用说明文案应与官方一致');
      assert.equal(await start.getByRole('button', { name: '添加 API Key' }).isVisible(), true, '应有「添加 API Key」按钮');
      assert.equal(await start.getByRole('button', { name: '登录' }).isVisible(), true, '应有「登录」按钮');
    });

    await s.step('S3 点击添加 API Key：显示 API Key 表单弹窗', async () => {
      // When：点击添加 API Key
      await page.locator('[role="dialog"]').filter({ hasText: '开始使用' }).first().getByRole('button', { name: '添加 API Key' }).click();
      // Then：出现 API Key 表单弹窗
      const form = page.locator('[role="dialog"]').filter({ hasText: '添加一个 API Key 开始使用' }).first();
      await form.waitFor({ state: 'visible', timeout: 20000 });
      const text = await form.innerText();
      assert.ok(text.includes('配置 DeepSeek 官方模型，即可开始使用'), 'API Key 弹窗说明应与官方一致');
      assert.ok(text.includes('API 密钥'), '应有 API 密钥字段');
      assert.equal(await form.getByRole('button', { name: '稍后配置' }).isVisible(), true, '应有「稍后配置」按钮');
      assert.equal(await form.getByRole('button', { name: '保存并继续' }).isVisible(), true, '应有「保存并继续」按钮');
    });

    let dialog;
    await s.step('S4 稍后配置并打开设置：仅官方 4 个分区', async () => {
      // When：点击稍后配置关闭引导，再通过账号菜单打开设置
      await page.locator('[role="dialog"]').filter({ hasText: '添加一个 API Key 开始使用' }).first().getByRole('button', { name: '稍后配置' }).click();
      await H.waitUntil(async () => (await page.locator('[role="dialog"]').count()) === 0, 15000, '引导弹窗全部关闭');
      const menu = page.locator('button[aria-label="账号菜单"]').first();
      await menu.waitFor({ state: 'visible', timeout: 15000 });
      await menu.click();
      const entry = page.getByRole('menuitem', { name: /^(设置|Settings)$/ });
      await entry.waitFor({ state: 'visible', timeout: 10000 });
      await entry.click();
      // Then：设置对话框出现且 4 个官方分区按钮均可见
      dialog = page.locator('[role="dialog"]').filter({ hasText: '通用设置' }).first();
      await dialog.waitFor({ state: 'visible', timeout: 20000 });
      for (const tab of ['通用设置', '模型', 'Agent 预设', '远程连接']) {
        assert.equal(await dialog.getByRole('button', { name: tab, exact: true }).first().isVisible(), true, `设置分区「${tab}」应可见`);
      }
      const all = await dialog.innerText();
      for (const old of ['技能版本', '工具发现', '运行环境']) {
        assert.ok(!all.includes(old), `设置对话框不应再出现旧私有分区「${old}」`);
      }
    });

    await s.step('S5 通用设置：显示常规/语言/外观/字号大小等官方内容', async () => {
      await dialog.getByRole('button', { name: '通用设置', exact: true }).first().click();
      await H.waitUntil(async () => {
        const t = await dialog.innerText();
        return t.includes('常规') && t.includes('语言') && t.includes('外观') && t.includes('字号大小') && t.includes('会话偏好');
      }, 10000, '通用设置内容出现');
      const t = await dialog.innerText();
      assert.ok(t.includes('会话默认权限') && t.includes('工作区内修改'), '应显示会话默认权限');
      assert.ok(t.includes('工作步骤展示') && t.includes('个性化推荐'), '应显示工作步骤展示与个性化推荐');
    });

    await s.step('S6 模型：显示 DeepSeek API、API 密钥与模型列表', async () => {
      await dialog.getByRole('button', { name: '模型', exact: true }).first().click();
      await H.waitUntil(async () => {
        const t = await dialog.innerText();
        return t.includes('DeepSeek API') && t.includes('API 密钥');
      }, 15000, '模型设置内容出现');
      const t = await dialog.innerText();
      assert.ok(t.includes('填入各提供商的 API 密钥即可使用其模型'), '应显示模型页说明');
      assert.ok(t.includes('deepseek-flash') && t.includes('deepseek-v4-pro'), '应列出官方模型 deepseek-flash/deepseek-v4-pro');
    });

    await s.step('S7 Agent 预设：显示标准模式/聊天模式与内置标记', async () => {
      await dialog.getByRole('button', { name: 'Agent 预设', exact: true }).first().click();
      await H.waitUntil(async () => {
        const t = await dialog.innerText();
        return t.includes('标准模式') && t.includes('聊天模式');
      }, 15000, 'Agent 预设内容出现');
      const t = await dialog.innerText();
      assert.ok(t.includes('新任务默认') && t.includes('内置'), '应显示内置预设与新任务默认标记');
      assert.ok(t.includes('选择 Agent 的工具和工作方式'), '应显示 Agent 预设说明');
    });

    await s.step('S8 远程连接：显示访问地址/配对申请/设备管理且当前设备行完整', async () => {
      await dialog.getByRole('button', { name: '远程连接', exact: true }).first().click();
      await H.waitUntil(async () => {
        const t = await dialog.innerText();
        return t.includes('设备管理') && t.includes('当前设备');
      }, 20000, '远程连接设备管理出现');
      const t = await dialog.innerText();
      assert.ok(t.includes('当前地址无法用于跨设备登录'), '应显示不可用于跨设备登录提示');
      assert.ok(t.includes('配对申请'), '应显示配对申请区域');
      assert.ok(t.includes('访问地址') && t.includes(inst.baseUrl.replace('http://', 'http://')), '访问地址应为本实例地址');
      assert.ok(t.includes('Linux 上的 Chrome'), '当前设备行应显示 Linux 上的 Chrome');
      assert.ok(t.includes('在线') && t.includes('当前设备'), '当前设备应标记在线/当前设备');
      assert.ok(/最近登录\s*\d{4}\/\d{1,2}\/\d{1,2}/.test(t), `最近登录时间应为正常日期格式，实际=${t.slice(-200)}`);
      assert.ok(!t.includes('1970'), '设备行不应出现 1970 时间戳');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();
