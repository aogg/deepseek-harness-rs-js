# packages_rs/ — rs 差异覆盖层

- 角色：rs-js 对官方包 `dsh-rs/` 的**差异覆盖层**，镜像官方路径（相对 `dsh/packages/` 或 `dsh/`）只放被改动的文件。
- 解析优先级：`packages_rs/` → `dsh-rs/`（构建时先查 `packages_rs/`，命中即覆盖）。
- 约束：
  - 默认整文件覆盖，不在 `packages_rs/` 放整棵官方副本；
  - 每个差异文件在 `docs/p0/packages-rs-ledger.json` 登记上游基线版本 + 上游文件 sha256 + 本文件 sha256（升级时上游 hash 变化强制复核）；
  - 不改 `@deepseek-ai/*` 包名 / 插件 id / `dsh` 字段 / cordis 格式；不新造 module id。
- P0-A 阶段：本目录仅建立规则（空目录）。P0-B 起按 `docs/p0/runtime-plugins-mapping.json` 中处置为 `packages_rs` 的文件逐步迁入。

> AI生成
