# deepseek-harness-rs-js

`deepseek-harness-rs`（Rust Host，简称 dsh-rs）的独立 JS 资产仓库。Web 前端、运行时插件与内置插件全部在这里维护，dsh-rs 只通过 `JS_ROOT` 目录约定消费，不改插件包名与插件 id，保证官方插件零改迁移。

本仓库不是独立可运行的程序；安装、配置与命令行的主说明在 rs 仓库，本仓库的文档引用主文档并补充自身构建/打包内容。

## 文档导航

| 文档 | 内容 |
|---|---|
| [安装指南（本仓库）](docs/installation.md) | 获取本仓库、本地接入 dsh-rs、接入方式选择、前端与插件工程、构建与打包、测试、常见问题；主安装说明见 rs 仓库 [installation.md](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/installation.md) |
| [配置说明（本仓库）](docs/configuration.md) | JS 资产来源配置（`jsBundle` / `DSH_JS_*` / `--js-*`）、`JS_ROOT` 布局、bundle `manifest.json` 字段；宿主完整配置见 rs 仓库 [configuration.md](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/configuration.md) |
| [命令行说明（本仓库）](docs/cli.md) | `npm run build:runtime-plugins` / `npm run bundle` / `npm test`、Playwright Trace E2E 与环境变量、宿主侧 JS 相关参数；宿主完整命令见 rs 仓库 [cli.md](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/cli.md) |
| [JS 来源参数](docs/js-source.md) | JS 来源的解析优先级、归档包与远端清单两种形态的识别、校验与缓存规则 |

## 目录结构

| 路径 | 内容 |
|---|---|
| `dsh/` | 官方 deepseek-harness 0.4.0-rc.2 只读基线（`packages/`、`vendor/`、`scripts/`、`patches/`、`apps/` 与根构建配置；不得修改，树哈希见 `docs/p0/dsh-baseline.json`） |
| `dsh-rs/` | 从 `dsh/` 复制的 rs 兼容工作副本：rs 对官方包的兼容改动都在这里改，相对 `dsh/` 的差异须登记 `docs/p0/dsh-rs-diff.json` |
| `dsh-rs-origin/` | 非官方增强插件唯一归属（`plugins/` 8 个内置插件与 rs 私有 runtime 插件；P0-A 阶段仅规则说明） |
| `web/` | Vite 前端工程：`src/`（入口与 runtime-plugins 源码）、`scripts/`（`build.mjs` 完整构建、`build-runtime-plugins.mjs`）、`public/`、`lib/`、`stress-tests/`；编译产物统一写到仓库根 `dist/web/`（不入库） |
| `vendor/deepseek-harness/` | 官方 deepseek-harness 前端依赖包源码快照（来源与清单见 `SNAPSHOT.md`）：8 个客户端包（`packages/client/*`）+ 内核包（`vendor/*`）+ 预编译基线插件（`prebuilt/plugins/`）。`web/vite.config.ts` 的别名全部指向这里，构建不再依赖仓库外的官方检出 |
| `dist/` | 所有编译产物，每个一个目录（不入库）：`dist/web/`（前端成品：`index.html`、`assets/`、`plugins/`）、`dist/bundle/`（`dsh-js-bundle-v<version>.tar.gz` 与 `SHA256SUMS.txt`） |
| `plugins/` | 内置（bundled）插件包，对应 dsh-rs 的 `<JS_ROOT>/plugins/<name>/package.json + lib/client.js` |
| `runtime-js/` | dsh-rs 的运行时内核（Host 在运行期按 `JS_ROOT/runtime-js/` 读取）：`runner.cjs`（code_runtime）、`computer-js.cjs` + `acorn.cjs`(+`ACORN-LICENSE`)（computer_use_js）、`browser-video.js`（视频帧脚本） |
| `installer/` | 安装期升级迁移脚本 `native-install-upgrade.cjs`（dsh-rs 打包时从 `--js-dir`/`DSH_JS_DIR` 读取并注入期望哈希） |
| `tests/harness/` | JS DOM / 契约 harness（从 dsh-rs `tools/tests` 迁入） |
| `tests/compat-fixtures/` | 官方 npm 插件包的只读参考副本（兼容性比对输入数据） |
| `tests/flutter/` | Flutter 桌面端启动握手测试的伪 dsh CLI fixture |
| `tests/e2e/` | 端到端流程测试：`playwright/dsh-rs/web/*.trace.cjs`（Playwright 无头 Chromium + 真实 dsh web + Trace 录制）与 `specs/dsh-rs/web/js-root-flow.spec.cjs`（JS 来源加载回归） |
| `archive/` | 只存档不运行：examples 示例插件、count-loc、旧 CDP spike、zsui 对比 demo |
| `tools/` | JS 资产构建 / 修补 / 打包脚本：`build_sidebar_assets.py`（侧栏 vendor 资源，`npm run build` 自动执行）、`patch_optional_plugin_boot.py`（壳 bundle 的可选插件启动补丁，`npm run build` 自动执行）、`stage_js_bundle.py`（产出 bundle） |

## 快速接入

dsh-rs 使用官方安装包时已内置本仓库产物，无需单独安装。源码联调：克隆本仓库 → `npm install` → `npm run build`（用仓库内 `vendor/deepseek-harness/` 的官方包源码编译前端并同步运行时插件、构建侧栏资源，产出 `dist/web/`；构建产物不入库，见[安装指南](docs/installation.md)）→ 用 `--js-dir` 指向本仓库根目录启动 `dsh web`。三种配置方式与优先级（命令行 > 环境变量 > `settings.json` 的 `jsBundle` > 可执行文件邻接目录）见[安装指南](docs/installation.md)与[配置说明](docs/configuration.md)；可发布归档 `npm run bundle` 产出 `dist/bundle/dsh-js-bundle-v<version>.tar.gz`。

## 插件迁移承诺

- 不改 `@deepseek-ai/*` 包名、插件 id、`package.json` 的 `dsh` 字段与 `cordis` 配置格式。
- dsh-rs 自带的物化逻辑仍把 `JS_ROOT/plugins/<pkg>` 复制到 `$DSH_HOME/profiles/<profile>/node_modules/<pkg>`，官方插件安装与启用链路不变。
- `web/src/runtime-plugins/*.js` 覆盖构建后通过 `npm run build:runtime-plugins` 同步进 `dist/web/plugins` 与 manifest rev（`npm run build` 已包含这一步）。