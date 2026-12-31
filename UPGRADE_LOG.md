# 升级台账（UPGRADE_LOG）

记录每次对齐官方 deepseek-harness 版本时：旧基线 → 新基线、改名/删除包清单、已登记差异重套要点、校验结果。

## 2026-12-30 · 初始建立（基线 = 官方 deepseek-harness 0.4.0-rc.2）

- 基线来源：`C:\code\dsh-官方`（官方 deepseek-harness 0.4.0-rc.2 源码快照）与同版本 npm 副本 `@deepseek-ai/*`（390 包，其中 114 个含 `lib/client.js`）。
- 建立目录模型（原 `packages/`+`packages_ds/` 改为 `dsh/` + `dsh-rs/`）：
  - `dsh/` = 官方 0.4.0-rc.2 基线（`packages/`、`vendor/`、`scripts/`、`patches/`、`apps/`、根构建配置；17,612 文件 / 134.8 MB）；树哈希记入 `docs/p0/dsh-baseline.json`，只读。
  - `dsh-rs/` = `dsh/` 的完整副本（rs 兼容工作副本，当前与 `dsh/` 逐字节一致，差异清单为空）。
  - `dsh-rs-origin/` = 非官方增强插件归属（本轮仅建目录与规则说明）。
- 2026-12-31 目录模型修订：取消 `packages_rs/` 差异覆盖层（rs 对官方包的改动统一落在 `dsh-rs/`，差异登记 `docs/p0/dsh-rs-diff.json`）；`packages_origin/` 改名 `dsh-rs-origin/`，runtime-plugins 映射处置同步改为 `dsh-rs` / `dsh-rs-origin`。
- 改名/删除包清单：暂无（首次建立基线）。
- 已登记差异重套：无（`docs/p0/dsh-rs-diff.json` 的 `allowedDiffs` 为空）。
- 校验：`npm run check:p0` 通过；`docs/p0/` 生成 npm 114 包权威清单、38 个 runtime-plugins 映射表、壳层 8 包来源表。
- 本轮未做：P0-B（构建流水线切换到 npm rc.2 lib）与 P1–P6，待下一批推进。

> AI生成
