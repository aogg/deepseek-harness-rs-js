/**
 * dsh-rs--e2e Playwright Trace 录制说明：
 * - 录制开启：harness 调用 context.tracing.start({ snapshots: true, screenshots: true, sources: true })
 * - 录制结束：harness 无论成功失败都调用 context.tracing.stop({ path: .../trace.zip }) 写出 trace.zip
 * - BDD 标记约定：Given(前提条件) / When(触发动作) / Then(预期结果) 见各步骤注释与断言
 */
/**
 * E2E 测试：dsh-rs Web 设置 → 远程连接分区（feature=remote-connection）
 * trace.zip 输出：run/tests/e2e/playwright/dsh-rs/web/remote-connection/trace.zip
 *
 * BDD 场景：
 *   S1 available 态：「远程连接」分节与访问地址/二维码登录/配对申请/设备管理四张卡真实数据渲染
 *   S2 available 态：生成真实 SVG 二维码与倒计时 → 取消 → 重新生成
 *   S3 公开匿名接口发起配对申请 → UI 批准 → 提示「已批准申请」、请求消失、设备列表新增非当前设备
 *   S4 非当前设备「退出登录」→ 确认弹层 → 确认后退出成功提示与设备行移除
 *   S5 unreachable-host 态：访问地址提示文案，二维码卡不出现生成按钮
 */
'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../lib/harness.cjs');

const FEATURE = 'remote-connection';

async function pairingRequest(baseUrl) {
  const id = crypto.randomUUID();
  const secret = crypto.randomBytes(32).toString('base64url');
  const response = await fetch(`${baseUrl}/__dsh-pairing/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, secret }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`配对请求失败 HTTP ${response.status}: ${JSON.stringify(body)}`);
  return { id, secret, code: body.code, expiresInMs: body.expiresInMs, pollIntervalMs: body.pollIntervalMs };
}

async function pairingStatus({ baseUrl, id, secret, timeoutMs = 30000, intervalMs = 2000 }) {
  const deadline = Date.now() + timeoutMs;
  let lastStatus = 'pending';
  while (Date.now() < deadline) {
    await H.sleep(intervalMs);
    const response = await fetch(`${baseUrl}/__dsh-pairing/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, secret }),
    });
    const body = await response.json().catch(() => ({}));
    lastStatus = body.status || lastStatus;
    if (response.ok && ['completed', 'denied', 'cancelled', 'expired'].includes(lastStatus)) {
      return { status: lastStatus, cookie: response.headers.get('set-cookie') };
    }
  }
  return { status: lastStatus, cookie: null };
}

// 打开设置面板并进入「远程连接」分节：首页 → 关闭首次引导 → 设置触发按钮 → nav 点击「远程连接」
async function openRcSection(s, server) {
  await s.page.goto(server.baseUrl, { waitUntil: 'domcontentloaded' });
  await H.dismissOnboarding(s.page);
  await s.page.locator('button[aria-label="Settings"], button[aria-label="设置"]').first().evaluate((el) => el.click());
  await s.page.locator('[data-shortcut-modal="settings"][role="dialog"]').first().waitFor({ state: 'visible', timeout: 15000 });
  await s.page.locator('[data-shortcut-modal="settings"] nav').getByRole('button', { name: /^远程连接$/ }).first().evaluate((el) => el.click());
  await s.page.locator('[data-dsh-remote-connection]:not(style)').first().waitFor({ state: 'visible', timeout: 20000 });
}

(async () => {
  const s = await H.openFeature(__filename);
  try {
    await s.tracing.start({ snapshots: true, screenshots: true, sources: true, title: FEATURE });
    const instances = {};
    let state;

    await s.step('准备：拉起 render/qr/pairing/device（0.0.0.0 + 非回环 public-url）与 loopback 共 5 个独立 dsh web 实例', async () => {
      const publicIp = H.pickNonLoopbackIpv4();
      assert.ok(publicIp, '未找到非 internal 的 IPv4 地址，无法构造 available 态实例');
      const mk = async (key, publicHost) => {
        const port = await H.findFreePort();
        const args = ['web', '--port', String(port), '--js-dir', H.JS_REPO, '--no-open', '--skip-onboarding'];
        let publicUrl = null;
        if (publicHost) {
          publicUrl = `http://${publicHost}:${port}/`;
          args.push('--host', '0.0.0.0', '--public-url', publicUrl);
        }
        const info = await s.dsh({ label: `rc-${key}`, port, args });
        instances[key] = { key, port, home: info.home, baseUrl: info.baseUrl, publicUrl };
      };
      await mk('render', publicIp);
      await mk('qr', publicIp);
      await mk('pairing', publicIp);
      await mk('device', publicIp);
      await mk('loopback', null);
      state = { publicIp, instances };
    });

    // ===== S1 =====
    await s.step('S1 available 态：分节与四张卡真实数据渲染', async () => {
      const inst = state.instances.render;
      await openRcSection(s, inst);
      // Then(预期结果)：访问地址卡展示 advertised public URL，复制按钮可用，available 态无 availability 提示
      await s.page.locator('[data-dsh-rc-address-card]').waitFor({ state: 'visible', timeout: 15000 });
      assert.equal((await s.page.locator('[data-dsh-rc-url]').textContent()) || '', inst.publicUrl, '访问地址应为 advertised public URL');
      const copyBtn = s.page.locator('[data-dsh-rc-copy]');
      await copyBtn.waitFor({ state: 'visible', timeout: 10000 });
      assert.equal(await copyBtn.isEnabled(), true, '复制链接按钮可用');
      assert.equal(await s.page.locator('[data-dsh-rc-availability]').count(), 0, 'available 态不应有 availability 提示');
      // Then(预期结果)：二维码卡处于未生成态，出现「生成二维码」按钮
      await s.page.locator('[data-dsh-rc-qr-card]').waitFor({ state: 'visible', timeout: 10000 });
      await s.page.locator('[data-dsh-rc-generate]').waitFor({ state: 'visible', timeout: 10000 });
      // Then(预期结果)：配对申请卡渲染
      await s.page.locator('[data-dsh-rc-pairing-card]').waitFor({ state: 'visible', timeout: 10000 });
      // Then(预期结果)：设备管理卡至少列出当前设备，当前设备带「当前设备」徽章且无退出登录按钮
      await s.page.locator('[data-dsh-rc-devices-card]').waitFor({ state: 'visible', timeout: 10000 });
      await H.waitUntil(async () => (await s.page.locator('[data-dsh-rc-device]').count()) >= 1, 20000, '设备卡至少列出一台设备');
      const deviceRows = s.page.locator('[data-dsh-rc-device]');
      let currentCount = 0;
      for (let i = 0; i < await deviceRows.count(); i++) {
        const row = deviceRows.nth(i);
        if (((await row.innerText()) || '').includes('当前设备')) {
          currentCount += 1;
          assert.equal(await row.locator('[aria-label^="退出登录"]').count(), 0, '当前设备不应有退出登录按钮');
        }
      }
      assert.ok(currentCount > 0, '应列出当前设备并带「当前设备」徽章');
    });

    // ===== S2 =====
    await s.step('S2 available 态：生成二维码 → 取消 → 重新生成', async () => {
      const inst = state.instances.qr;
      await openRcSection(s, inst);
      const genBtn = s.page.locator('[data-dsh-rc-generate]');
      await H.waitUntil(async () => ((await genBtn.textContent()) || '').includes('生成二维码'), 10000, '初始按钮文案为生成二维码');
      // When(触发动作)：点击「生成二维码」
      await genBtn.click();
      // Then(预期结果)：出现真实 SVG 二维码与倒计时文案「N 秒后过期」
      await s.page.locator('[data-dsh-rc-qr] svg').first().waitFor({ state: 'visible', timeout: 20000 });
      assert.match(((await s.page.locator('[data-dsh-rc-countdown]').textContent()) || '').trim(), /^\d+\s*秒后过期/, '倒计时文案');
      // When(触发动作)：点击「取消」
      await s.page.locator('[data-dsh-rc-cancel]').click();
      // Then(预期结果)：二维码 SVG 消失，回到按钮态：按钮文案为「重新生成」，无残留二维码/倒计时
      await H.waitUntil(async () => (await s.page.locator('[data-dsh-rc-qr]').count()) === 0, 15000, '二维码 SVG 消失');
      assert.equal(await s.page.locator('[data-dsh-rc-countdown]').count(), 0, '倒计时应消失');
      await genBtn.waitFor({ state: 'visible', timeout: 10000 });
      assert.ok(((await genBtn.textContent()) || '').includes('重新生成'), '取消后按钮文案应为重新生成');
      // When(触发动作)：再次点击「生成二维码」（重新生成）
      await genBtn.click();
      // Then(预期结果)：SVG 二维码与倒计时重新出现
      await s.page.locator('[data-dsh-rc-qr] svg').first().waitFor({ state: 'visible', timeout: 20000 });
      assert.match(((await s.page.locator('[data-dsh-rc-countdown]').textContent()) || '').trim(), /^\d+\s*秒后过期/, '重新生成后的倒计时文案');
    });

    // ===== S3 =====
    await s.step('S3 配对申请：公开接口发起请求 → 批准 → 请求消失并新增非当前设备', async () => {
      const inst = state.instances.pairing;
      const pair = await pairingRequest(inst.baseUrl);
      assert.match(pair.code || '', /^[A-Z0-9]{8}$/, '配对码应为 8 位');
      const rowSel = `[data-dsh-rc-request="${pair.id}"]`;
      await openRcSection(s, inst);
      // Then(预期结果)：配对卡轮询出该请求行，展示格式化配对码与来源 IP
      const row = s.page.locator(rowSel);
      await row.waitFor({ state: 'visible', timeout: 20000 });
      const rowText = (await row.innerText()) || '';
      assert.ok(rowText.includes(pair.code.slice(0, 4)), '请求行应展示配对码前四位');
      assert.ok(rowText.includes('127.0.0.1'), '请求行应展示来源 IP 127.0.0.1');
      await row.scrollIntoViewIfNeeded();
      // When(触发动作)：在该行点击「批准」
      await row.getByRole('button', { name: '批准' }).click();
      // Then(预期结果)：出现审批提示「已批准申请」，该请求从待审批列表消失
      const status = s.page.locator('[data-dsh-rc-pairing-card] [role="status"]').first();
      await status.waitFor({ state: 'visible', timeout: 15000 });
      assert.ok(((await status.textContent()) || '').includes('已批准申请'), '审批提示应包含已批准申请');
      await H.waitUntil(async () => (await s.page.locator(rowSel).count()) === 0, 15000, '待审批请求消失');
      // When(触发动作)：模拟另一台设备轮询配对状态，直到会话建立（completed）
      const result = await pairingStatus({ baseUrl: inst.baseUrl, id: pair.id, secret: pair.secret, timeoutMs: 20000, intervalMs: 2000 });
      assert.equal(result.status, 'completed', '配对会话应已建立');
      // When(触发动作)：刷新页面并重开远程连接分区，强制重新拉取设备列表
      await openRcSection(s, inst);
      // Then(预期结果)：设备列表出现第二台非当前设备（带退出登录按钮）
      await H.waitUntil(async () => (await s.page.locator('[data-dsh-rc-device]').count()) >= 2, 20000, '设备列表至少 2 台');
      const nonCurrent = s.page.locator('[data-dsh-rc-device]').filter({ hasNotText: '当前设备' });
      assert.ok((await nonCurrent.count()) > 0, '应存在非当前设备');
      await nonCurrent.first().locator('[aria-label^="退出登录"]').waitFor({ state: 'visible', timeout: 10000 });
      await nonCurrent.first().scrollIntoViewIfNeeded();
    });

    // ===== S4 =====
    await s.step('S4 设备管理：退出登录确认弹层 → 确认后提示与设备行移除', async () => {
      const inst = state.instances.device;
      const pair = await pairingRequest(inst.baseUrl);
      const rowSel = `[data-dsh-rc-request="${pair.id}"]`;
      await openRcSection(s, inst);
      const row = s.page.locator(rowSel);
      await row.waitFor({ state: 'visible', timeout: 20000 });
      await row.getByRole('button', { name: '批准' }).click();
      const status = s.page.locator('[data-dsh-rc-pairing-card] [role="status"]').first();
      await status.waitFor({ state: 'visible', timeout: 15000 });
      assert.ok(((await status.textContent()) || '').includes('已批准申请'), '审批提示应包含已批准申请');
      await H.waitUntil(async () => (await s.page.locator(rowSel).count()) === 0, 15000, '待审批请求消失');
      const result = await pairingStatus({ baseUrl: inst.baseUrl, id: pair.id, secret: pair.secret, timeoutMs: 20000, intervalMs: 2000 });
      assert.equal(result.status, 'completed', '配对会话应已建立');
      // When(触发动作)：刷新页面重开分区，等待非当前设备出现
      await openRcSection(s, inst);
      await H.waitUntil(async () => (await s.page.locator('[data-dsh-rc-device]').count()) >= 2, 20000, '设备列表至少 2 台');
      const nonCurrent = s.page.locator('[data-dsh-rc-device]').filter({ hasNotText: '当前设备' });
      assert.ok((await nonCurrent.count()) > 0, '应至少有一台非当前设备');
      await nonCurrent.first().locator('[aria-label^="退出登录"]').click();
      // Then(预期结果)：出现退出登录确认弹层，含「关闭」与确认按钮
      const dialog = s.page.locator('[role="dialog"][aria-modal="true"]').last();
      await dialog.waitFor({ state: 'visible', timeout: 15000 });
      await dialog.getByRole('button', { name: '关闭' }).waitFor({ state: 'visible', timeout: 10000 });
      const confirmBtn = s.page.locator('[data-dsh-rc-logout-confirm]');
      await confirmBtn.waitFor({ state: 'visible', timeout: 10000 });
      // When(触发动作)：点击确认退出登录
      await confirmBtn.click();
      // Then(预期结果)：出现退出成功提示，非当前设备行全部移除，当前设备仍在
      const notice = s.page.locator('[data-dsh-rc-action-notice]').first();
      await notice.waitFor({ state: 'visible', timeout: 15000 });
      assert.match(((await notice.textContent()) || '').trim(), /已退出 .* 的相关登录/, '退出成功提示文案');
      await H.waitUntil(async () => (await s.page.locator('[data-dsh-rc-device]').filter({ hasNotText: '当前设备' }).count()) === 0, 15000, '非当前设备行全部移除');
      assert.ok((await s.page.locator('[data-dsh-rc-device]').count()) >= 1, '当前设备仍在');
      await notice.scrollIntoViewIfNeeded();
    });

    // ===== S5 =====
    await s.step('S5 unreachable-host 态：无法跨设备登录提示，且无生成二维码按钮', async () => {
      const inst = state.instances.loopback;
      await openRcSection(s, inst);
      // Then(预期结果)：访问地址为回环地址，并展示 unreachable-host 提示文案
      assert.ok(((await s.page.locator('[data-dsh-rc-url]').textContent()) || '').includes('http://127.0.0.1:'), '访问地址应为回环地址');
      await s.page.locator('[data-dsh-rc-availability="unreachable-host"]').waitFor({ state: 'visible', timeout: 10000 });
      // Then(预期结果)：unreachable-host 态不渲染二维码卡，也不出现「生成二维码」按钮
      assert.equal(await s.page.locator('[data-dsh-rc-generate]').count(), 0, 'unreachable-host 不应有生成二维码按钮');
      assert.equal(await s.page.locator('[data-dsh-rc-qr-card]').count(), 0, 'unreachable-host 不应渲染二维码卡');
    });

    await s.finalize(null);
  } catch (e) {
    await s.finalize(e);
  }
})();