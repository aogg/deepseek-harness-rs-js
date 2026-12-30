# P0-A ① runtime-plugins 38 文件逐文件映射表

- 官方基准：deepseek-harness **0.4.0-rc.2**（`npm @deepseek-ai/*` 390 包，其中含 `lib/client.js` 的 114 包）

- 生成方式：`python3 tools/p0/build_p0_model.py`（可重复运行，结果幂等）

- 处置口径（最终方案 v2）：官方存在且未改 → **回官方**；官方存在但 rs 改过 → **packages_rs**（差异层）；官方没有 → **packages_origin**；rc.2 已改名/移除 → **退役**

- 统计：共 38 个文件 ｜ 回官方 0 ｜ packages_rs 25 ｜ packages_origin 11 ｜ 退役 2


| # | 文件 | 模块 id | 处置 | 依据 | inject 依赖核验 | 对应官方包 |
|---|---|---|---|---|---|---|
| 1 | `api-gateway-client.js` | `@deepseek-ai/dsh-api-gateway` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.browser.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-api-gateway` |
| 2 | `client-runtime.js` | `@deepseek-ai/dsh-client-runtime` | 退役 | rc.2 无同名包（旧 runtime 客户端壳，rc.2 由 ui-session/ui-renderer 等取代） | 无声明 inject | - |
| 3 | `connection.js` | `@deepseek-ai/dsh-client-connection` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.browser.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-connection` |
| 4 | `shortcuts.js` | `@deepseek-ai/dsh-client-shortcuts` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-shortcuts` |
| 5 | `ui-agent-preset.js` | `@deepseek-ai/dsh-client-ui-agent-preset` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-agent-preset` |
| 6 | `ui-code-graph.js` | `@deepseek-ai/dsh-client-ui-code-graph` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 无声明 inject | - |
| 7 | `ui-conversation.js` | `@deepseek-ai/dsh-client-ui-conversation` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 全部可解析（1 项：@deepseek-ai/dsh-client-shortcuts） | `@deepseek-ai/dsh-client-ui-conversation` |
| 8 | `ui-cordis.js` | `@deepseek-ai/dsh-client-ui-cordis` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-cordis` |
| 9 | `ui-deliverables.js` | `@deepseek-ai/dsh-client-ui-deliverables` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-deliverables` |
| 10 | `ui-dsh-rs-account.js` | `@deepseek-ai/dsh-client-ui-dsh-rs-account` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 全部可解析（3 项：@deepseek-ai/dsh-client-ui-dsh-rs, @deepseek-ai/dsh-client-ui-settings-general, @deepseek-ai/dsh-client-ui-settings） | - |
| 11 | `ui-dsh-rs.js` | `@deepseek-ai/dsh-client-ui-dsh-rs` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 全部可解析（2 项：@deepseek-ai/dsh-client-ui-settings-general, @deepseek-ai/dsh-client-ui-settings） | - |
| 12 | `ui-file-actions.js` | `@deepseek-ai/dsh-client-ui-file-actions` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-file-actions` |
| 13 | `ui-goal.js` | `@deepseek-ai/dsh-client-ui-goal` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-goal` |
| 14 | `ui-input-trigger.js` | `@deepseek-ai/dsh-client-ui-input-trigger` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-input-trigger` |
| 15 | `ui-knowledge.js` | `@deepseek-ai/dsh-client-ui-knowledge` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 无声明 inject | - |
| 16 | `ui-layout.js` | `@deepseek-ai/dsh-client-ui-layout` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 全部可解析（1 项：@deepseek-ai/dsh-client-shortcuts） | `@deepseek-ai/dsh-client-ui-layout` |
| 17 | `ui-message-feedback.js` | `@deepseek-ai/dsh-client-ui-message-feedback` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-message-feedback` |
| 18 | `ui-model-selection.js` | `@deepseek-ai/dsh-client-ui-model-selection` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-model-selection` |
| 19 | `ui-permission.js` | `@deepseek-ai/dsh-client-ui-permission-presets` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-permission-presets` |
| 20 | `ui-productivity.js` | `@deepseek-ai/dsh-client-ui-productivity` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 无声明 inject | - |
| 21 | `ui-remote-connection.js` | `@deepseek-ai/dsh-client-ui-remote-connection` | 退役 | rc.2 改为 @deepseek-ai/dsh-client-remote-connection（lib/client.js） | 全部可解析（2 项：@deepseek-ai/dsh-client-ui-settings-general, @deepseek-ai/dsh-client-ui-settings） | - |
| 22 | `ui-schedule.js` | `@deepseek-ai/dsh-client-ui-schedule` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 全部可解析（1 项：@deepseek-ai/dsh-client-connection） | `@deepseek-ai/dsh-client-ui-schedule` |
| 23 | `ui-settings-general.js` | `@deepseek-ai/dsh-client-ui-settings-general` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 全部可解析（1 项：@deepseek-ai/dsh-client-shortcuts） | `@deepseek-ai/dsh-client-ui-settings-general` |
| 24 | `ui-settings-models.js` | `@deepseek-ai/dsh-client-ui-settings-models` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-settings-models` |
| 25 | `ui-settings-plugin-inventory.js` | `@deepseek-ai/dsh-client-ui-settings-plugin-inventory` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 无声明 inject | - |
| 26 | `ui-settings-plugins.js` | `@deepseek-ai/dsh-client-ui-settings-plugins` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 无声明 inject | - |
| 27 | `ui-settings-skill-revisions.js` | `@deepseek-ai/dsh-client-ui-settings-skill-revisions` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 无声明 inject | - |
| 28 | `ui-settings-tool-discovery.js` | `@deepseek-ai/dsh-client-ui-settings-tool-discovery` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 无声明 inject | - |
| 29 | `ui-settings-windows-sandbox.js` | `@deepseek-ai/dsh-client-ui-settings-windows-sandbox` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 无声明 inject | - |
| 30 | `ui-settings.js` | `@deepseek-ai/dsh-client-ui-settings` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-settings` |
| 31 | `ui-shortcuts.js` | `@deepseek-ai/dsh-client-ui-shortcuts` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 全部可解析（3 项：@deepseek-ai/dsh-client-shortcuts, @deepseek-ai/dsh-client-ui-layout, @deepseek-ai/dsh-client-ui-settings-general） | `@deepseek-ai/dsh-client-ui-shortcuts` |
| 32 | `ui-sidebar.js` | `@deepseek-ai/dsh-client-ui-sidebar` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-sidebar` |
| 33 | `ui-subagent.js` | `@deepseek-ai/dsh-client-ui-subagent` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-subagent` |
| 34 | `ui-tool.js` | `@deepseek-ai/dsh-client-ui-tool` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-tool` |
| 35 | `ui-trajectory.js` | `@deepseek-ai/dsh-client-ui-trajectory` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-trajectory` |
| 36 | `ui-user-questions.js` | `@deepseek-ai/dsh-client-ui-user-questions` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 无声明 inject | `@deepseek-ai/dsh-client-ui-user-questions` |
| 37 | `ui-workbench-previews.js` | `@deepseek-ai/dsh-client-ui-workbench-previews` | packages_origin | npm 0.4.0-rc.2 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 packages_origin | 无声明 inject | - |
| 38 | `ui-workspace.js` | `@deepseek-ai/dsh-client-ui-workspace` | packages_rs | npm 0.4.0-rc.2 有同名 ./client 出口（lib/client.js，sha256 不同 → rs 覆盖版差异入 packages_rs，官方原文留 dsh/） | 全部可解析（2 项：@deepseek-ai/dsh-client-shortcuts, connection） | `@deepseek-ai/dsh-client-ui-workspace` |
