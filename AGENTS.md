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
- **自动化测试启动 `dsh web` 必须带 `--skip-onboarding`**：跳过首次打开页面的内测/预览声明和 API Key 引导弹窗（Rust 宿主把该标记写入 `window.__DSH_BOOT__.skipOnboarding`，前端 onboarding 协调器不再渲染引导步骤）。Playwright harness 的 `startDsh` 默认已带该参数，`tests/e2e/specs/` 里自行 spawn 的脚本也要加；只有专门测试首次引导弹窗的用例可以显式省略（`startDsh({ skipOnboarding: false })`），并保留兜底关闭逻辑用于官方 dsh 二进制。