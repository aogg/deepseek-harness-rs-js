# dsh-rs-origin/ — 非官方增强插件归属

- 角色：官方 deepseek-harness 0.4.0-rc.2 **没有**的 rs 自带增强插件的唯一归属。
- 现有来源（P0-B 迁移）：
  - `plugins/` 下 8 个内置增强插件：dsh-artifacts、dsh-auto-review、dsh-better-sidebar、dsh-context-jump、dsh-schedule、dsh-sidebar-workbench-suite、dsh-time-context、dsh-voice-input；
  - `web/src/runtime-plugins/` 中处置为 `dsh-rs-origin` 的 rs 私有插件（见 `docs/p0/runtime-plugins-mapping.md`）。
- 约束：
  - 插件 id 不占官方 id（不与官方 `@deepseek-ai/*` 冲突）；
  - 保持官方 cordis / `dsh` 字段格式，`build.mjs` 增加 origin 扫描与资源自检；
  - 改官方包内部 → 在 `dsh-rs/` 改并登记 `docs/p0/dsh-rs-diff.json`；独立插件且官方没有 → 放本目录。
- P0-A 阶段：本目录仅建立规则（空目录）。

> AI生成
