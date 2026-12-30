# AGENTS.md

本仓库是 dsh-rs 的独立 JS 资产仓库（Web 前端、运行时插件与内置插件）。开始改动前先看 `README.md` 与 `docs/`。

## 设置分区约定（重要）

- **官方 dsh 已有的设置分区不要塞 rs-js 私有选项**（如「通用」「模型」「记忆」「远程连接」等），保持与官方一致，方便官方插件零改迁移。
- **所有非官方设置（官方 dsh 没有的 rs-js 专有设置）统一放到「dsh-rs」设置分区**：
  - 分区注册：`settings.section`，`id: "dsh-rs"`，导航标签 `"dsh-rs"`（`order: 30`）。
  - 插件文件：`web/src/runtime-plugins/ui-dsh-rs.js`，模块 id：`@deepseek-ai/dsh-client-ui-dsh-rs`。
  - 清单登记：`web/src/runtime-plugin-manifest.json` 的 `entries`（`url: "/plugins/ui-dsh-rs.js"`）。
  - 新增设置项直接加到 `DshRsSettingsSection` 组件与对应样式中；前端本地持久化统一用 `dsh.dsh-rs.<name>` 形式的 `localStorage` key。
  - 交互控件尽量加 `data-dsh-rs-*` 测试钩子（如 `data-dsh-rs-settings`、`data-dsh-rs-theme-option`），方便 E2E 用例定位。
- 不要为私有设置改动官方插件源码（`vendor/` 与 `web/src/runtime-plugins/` 里与官方对齐的插件）；确需改官方行为时按官方契约对齐，并在提交说明里写清原因。

## dsh-rs 设置里的主题切换

- 当前「dsh-rs」设置里有一项「界面主题」：`官方` / `现在的`。
  - `官方`（默认）：使用官方 dsh 0.4.0-alpha.1 主题变量，样式作用域 `html[data-dsh-rs-theme="official"]`。
  - `现在的`：保留 rs-js 旧版主题（`vendor/deepseek-harness/packages/client/ui-theme` 的 0.1.0-rc.7 快照）。
- 持久化 key：`dsh.dsh-rs.theme`；`web/index.html` 的头部内联脚本在首屏渲染前把保存值写到 `html[data-dsh-rs-theme]`，插件内也会同步该属性。
- 样式文件（由 `web/src/main.ts` 引入）：
  - `web/src/themes/official.css`：由 `web/src/themes/official-src/*.css` 生成，所有选择器限定在官方作用域。
  - `web/src/themes/legacy-compat.css`：为旧主题补齐官方新增的变量声明（自动生成）。
  - `web/src/themes/compat-aliases.css`：两套主题都缺少的 rs-js 私有变量别名（手写，保持两套主题都完整）。
- 更新官方主题快照后执行 `node web/scripts/build-dsh-rs-themes.mjs` 重新生成；不要手改生成文件。改动主题/设置后需在两套主题下都验证（至少确认切换后设置页、侧栏、模型/API 连接页与常规页面样式正常）。

## 构建与测试

- 源码改动后：先在 `web/src/runtime-plugins/*.js` 改完跑 `npm run build:runtime-plugins`，需要完整前端产物时跑 `npm run build`（产物在 `dist/`，构建产物不入库）。
- 前端 E2E 用例在 `tests/e2e/`；涉及界面改动按仓库的 `dsh-rs--e2e` 技能流程执行（包含截图记录与复测），并在提交前确认 `git status` 只包含应提交的源码/文档。
- P0 目录模型校验：`npm run check:p0`（= `python3 tools/p0/verify_packages_model.py`）；模型数据刷新：`python3 tools/p0/build_p0_model.py`。

## 官方基线目录模型（P0 起，基准 = 官方 deepseek-harness 0.4.0-rc.2）

| 目录 | 角色 | 约束 |
|---|---|---|
| `dsh/` | 官方 0.4.0-rc.2 基线（只读）：官方 `packages/`、`vendor/`、`scripts/`、`patches/`、`apps/` 与根构建配置（`package.json`、`pnpm-workspace.yaml`、`pnpm-lock.yaml`、`tsconfig*.json`、`tsdown.config.ts`、`LICENSE`） | **不得修改**；树哈希记录在 `docs/p0/dsh-baseline.json`，升级对比的旧基线 |
| `dsh-rs/` | 从 `dsh/` 完整复制的 **rs 兼容工作副本**：rs 对官方包的兼容改动都在这里改 | 相对 `dsh/` 的每处改动必须登记到 `docs/p0/dsh-rs-diff.json` 的 `allowedDiffs`，否则 `check:p0` 失败 |
| `packages_rs/` | rs 差异覆盖层：镜像路径只放差异文件，构建解析优先 `packages_rs/` → `dsh-rs/` | 整文件覆盖；改名/新增必须带上游版本＋sha256 旁路台账 |
| `packages_origin/` | 非官方自带增强插件唯一归属（`plugins/` 8 个、rs 私有 runtime 插件） | id 不占官方 id；保持 dsh/cordis 格式 |

- 构建只消费 `dsh-rs/`、`packages_rs/`、`packages_origin/`；**不得引用官方只读基线 `dsh/`**，也不得引用已废弃的 `packages_ds`（构建侧 grep 门禁）。
- `dsh-rs/` 初始必须与 `dsh/` 逐字节相等（`check:p0` 校验未登记差异）；改动前先登记再落改动。

### 升级流程（固定顺序，先 diff 旧基线再替换）

1. `npm run check:p0` 通过（确认 `dsh-rs/` 差异全部登记）。
2. 先 diff 旧基线 `dsh/` vs 新官方 rc（**不要先覆盖**，否则 diff 无对象）。
3. 用新官方 rc 更新 `dsh/`（packages/vendor/scripts/patches/apps/根配置）。
4. 以新 `dsh/` 重建 `dsh-rs/`，逐文件重套旧 `dsh-rs/` 已登记差异并复核（上游 hash 变化的差异强制复核）。
5. 重跑 `python3 tools/p0/build_p0_model.py` 刷新 `docs/p0/`（npm 114 包清单＋38 文件映射＋壳层 8 包来源＋基线哈希）。
6. 回归 `packages_origin/`；`npm run check:p0` → `npm run build` → Playwright Trace E2E。
7. 在 `UPGRADE_LOG.md` 记一笔（含改名/删除包清单）。

### P0-A 交付物（`docs/p0/`）

- `npm-client-manifest.json`：npm 0.4.0-rc.2 含 `lib/client.js` 的 114 包权威清单＋sha256（多文件分包包 / 带 `lib/assets` 包单列）；
- `runtime-plugins-mapping.{json,md}`：38 个 runtime-plugin 逐文件映射（文件→处置→依据→inject 核验→对应官方包）；
- `shell-8-packages.md`：壳层 8 包 rc.2 来源（npm 产物 vs 官方 monorepo 源码）；
- `dsh-baseline.json` / `dsh-rs-diff.json`：官方基线树哈希 / `dsh-rs/` 允许差异清单（初始为空）。
- 回退：`git checkout <基线 tag>`（本轮 `p0-baseline-2026-12-30`）。

> AI生成
