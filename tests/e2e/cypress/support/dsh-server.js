// Cypress task 支撑（由 cypress.config.js 的 setupNodeEvents 通过 cy.task 调用）：
//   cy.task('readState') -> { port, home, baseUrl, pid } | null
//   cy.task('killDsh')   -> null（由外部启动器 launch-dsh.cjs 统一结束 dsh 并清理临时 DSH_HOME）
//   cy.task('readHomeFile', { home, rel }) -> string | null
//   cy.task('waitForSettings', { home, expect, timeoutMs }) -> object | null
//
// 说明：本环境的 Cypress 16.7.0（Electron/Chromium 无头）里，由 config-manager 进程 spawn 的 dsh
// 在 cy.visit 时会导致 spec 反复重入；因此实例由外部启动器 tests/e2e/cypress/launch-dsh.cjs
// 在独立进程拉起（先启动 dsh web，再以 DSH_E2E_STATE 状态文件路径启动 cypress run）。
// 本模块只做只读状态/文件访问，不负责 spawn/kill 服务进程。
'use strict';

const fs = require('node:fs');
const path = require('node:path');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 读取外部启动器写入的实例状态文件（DSH_E2E_STATE 环境变量指向）
async function readState() {
  const file = process.env.DSH_E2E_STATE;
  if (!file || !fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf-8'));
}

// dsh 进程与临时 DSH_HOME 由外部启动器在 cypress 退出后兜底清理；此处保留 task 供用例显式调用
async function killDsh() {
  return null;
}

// 读取本场景临时 DSH_HOME 下的文件（如 settings.json），用于落盘断言；文件不存在返回 null。
async function readHomeFile(options = {}) {
  const { home, rel } = options;
  if (!home || !rel) return null;
  const p = path.join(home, rel);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, 'utf-8');
}

// 轮询等待 settings.json 中 expect（点路径期望值，如 { "security.approvalTimeoutSeconds": 180 }）全部匹配；
// 超时返回 null，由用例断言非空。用于等 RPC 落盘，避免固定 sleep。
async function waitForSettings(options = {}) {
  const { home, rel = 'settings.json', expect = {}, timeoutMs = 10000, intervalMs = 200 } = options;
  if (!home) return null;
  const p = path.join(home, rel);
  const deadline = Date.now() + timeoutMs;
  const getPath = (doc, dotted) => dotted.split('.').reduce((o, k) => (o == null ? o : o[k]), doc);
  while (Date.now() < deadline) {
    if (fs.existsSync(p)) {
      try {
        const doc = JSON.parse(fs.readFileSync(p, 'utf-8'));
        const matched = Object.entries(expect).every(([dotted, val]) => getPath(doc, dotted) === val);
        if (matched) return doc;
      } catch (_) { /* 配置文件可能正在写入，忽略后继续轮询 */ }
    }
    await delay(intervalMs);
  }
  return null;
}

module.exports = {
  readState,
  killDsh,
  readHomeFile,
  waitForSettings,
};