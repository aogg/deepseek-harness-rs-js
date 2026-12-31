# 安装指南（deepseek-harness-rs-js）

[`deepseek-harness-rs-js`](https://github.com/aogg/deepseek-harness-rs-js) 是 `deepseek-harness-rs`（dsh-rs，Rust Host）的独立 JS 资产仓库：Web 前端、运行时插件、内置插件、JS 运行时内核与安装期迁移脚本都在这里维护。本仓库**不是独立可运行的程序**，必须由 dsh-rs Host 消费。

> 主安装说明（各平台安装包/便携包、启动方式、数据目录、Linux 依赖、源码构建 dsh-rs、常见问题）在 rs 仓库：[`deepseek-harness-rs/docs/installation.md`](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/installation.md)。本文只说明本仓库自身的获取、接入、构建与打包方式，以及相对 rs 仓库需要补充的差异。

相关文档：[配置说明](configuration.md) · [命令行说明](cli.md) · [JS 来源参数](js-source.md) · [rs 仓库安装指南](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/installation.md)

## 1. 选择接入方式

| 场景 | 是否需要本仓库 | 做法 |
|---|---|---|
| 使用官方 dsh-rs 安装包/便携包 | 不需要 | 发布包已把 `dist/web`（旧版为 `web/dist`）、`plugins`、`runtime-js`、`installer` 放到包根目录，Host 默认使用可执行文件邻接目录 |
| 本地开发 / 源码运行 dsh-rs | 需要 | 克隆本仓库，用 `--js-dir` 或 `DSH_JS_DIR` 指向仓库根目录（不压缩、不复制） |
| 分发到其他机器（不随安装包） | 打包本仓库 | `npm run bundle` 产出 `dist/dsh-js-bundle-v<version>.tar.gz`，由 `--js-url` + `--js-sha256` 下发，或解压后用 `--js-dir` 指向 |

## 2. 环境要求

| 项目 | 要求 |
|---|---|
| 宿主 | `deepseek-harness-rs`（版本需满足 bundle 的 `hostRange`，当前为 `>=0.1.3-alpha.38`） |
| 运行时 | Node.js 与 npm（构建前端、同步运行时插件、打包与运行测试均需要；dsh-rs 官方包自带代码模式用 Node，但**构建本仓库**需系统 Node）与 Python 3（`npm run build` / `npm run bundle` 均需要：侧栏资源构建、可选插件启动补丁与打包脚本都是标准库 Python） |
| 测试（可选） | `npm test`（js-root-flow 规格）与 `tests/e2e/playwright/dsh-rs/web/*.trace.cjs`（Playwright Trace 界面 E2E）需要可用的 Playwright、Chromium 与 `DSH_BIN`（见[命令行说明](cli.md)） |
| 获取 dsh-rs | 使用官方包，或按 rs 安装指南从源码构建 `dsh` /`deepseek-harness-rs` |

## 3. 获取与本地接入

```bash
# 1) 克隆本仓库（目录位置任意，官方约定可放在 dsh-rs 同级）
git clone https://github.com/aogg/deepseek-harness-rs-js.git
cd deepseek-harness-rs-js

# 2) 安装依赖并构建前端（官方包源码已随仓库 vendor/deepseek-harness/ 提供，无需外部官方检出）
npm install
npm run build
#    只改了 web/src/runtime-plugins/*.js 或 src/runtime-plugin-manifest.json 时，可单独同步：
#    npm run build:runtime-plugins

# 3) 启动 dsh-rs 的 Web Host 并指向本仓库根目录（三种等价方式）
/absolute/path/to/dsh web --port 58080 --js-dir /absolute/path/to/deepseek-harness-rs-js
DSH_JS_DIR=/absolute/path/to/deepseek-harness-rs-js /absolute/path/to/dsh web --port 58080
# 或在 $DSH_HOME/settings.json 中写 { "jsBundle": { "dir": "/absolute/path/to/deepseek-harness-rs-js" } }
```

`--js-dir` 指向的目录必须满足 `JS_ROOT` 布局（缺任何一个必需文件，Host 会在启动时直接报错并指出缺失项）：

```text
JS_ROOT/
  dist/web/index.html
  dist/web/plugins/manifest.json
  dist/web/plugins/*.js
  dist/web/assets/*
  plugins/<pkg>/package.json
  plugins/<pkg>/lib/client.js
  runtime-js/runner.cjs
  runtime-js/computer-js.cjs
  runtime-js/acorn.cjs
  runtime-js/browser-video.js
```

> 旧布局 `web/dist/...` 仍被 Host 兼容读取（优先 `dist/web`）。

`dist/web/` 是构建产物，**不入库**（`/dist/` 已在 `.gitignore` 忽略），克隆后先执行 `npm install && npm run build` 生成 `dist/web/` 即可被 Host 加载。前端构建所需官方包源码已随仓库携带在 `vendor/deepseek-harness/`（`web/vite.config.ts` 的别名指向该目录），不再需要仓库外的官方 `deepseek-harness` 检出。

## 4. 构建与打包

```bash
# 完整构建前端 → dist/web（vite build + 预编译基线插件 + runtime-plugins 覆盖 + 侧栏 vendor 资源 + 可选插件启动补丁 + 资源自检）
npm install
npm run build

# 仅同步运行时插件（等价：npm run build:runtime-plugins --prefix web）
npm run build:runtime-plugins

# 产出可发布的 JS 归档包（格式 B，顶层带一层目录 dsh-js-bundle-v<version>/）→ dist/bundle/
npm run bundle
```

`npm run bundle` 等价于 `python3 tools/stage_js_bundle.py`，需要 Python 3（仅标准库）。输出：

```text
dist/bundle/dsh-js-bundle-v<version>.tar.gz
dist/bundle/SHA256SUMS.txt
```

- 打包前 `tools/stage_js_bundle.py` 会校验：`dist/web/index.html` 存在；必需插件与运行时文件齐全（`connection.js`、`ui-settings-general.js`、`ui-permission.js`、`ui-input-trigger.js`、`ui-settings-models.js`、`ui-conversation.js`、`ui-theme.js`、`ui-trajectory.js`、`ui-model-selection.js`、`runtime-js/runner.cjs`、`runtime-js/computer-js.cjs`、`runtime-js/acorn.cjs`、`runtime-js/ACORN-LICENSE`、`runtime-js/browser-video.js`、`runtime-js/plugin-host/index.cjs`、`installer/native-install-upgrade.cjs`）；`dist/web/assets/optional-plugin-boot.js` 与源码一致；`manifest.json` 各条目的 `rev` 与对应 bundle 实际 sha256 前 16 位一致；不存在 `.tmp` / `.hermes-tmp*` 临时文件；`plugins/` 下每个插件都有 `package.json` 且不含符号链接；每个内置插件 `dsh.client.assets` 声明的资源文件存在且位于插件包内、为 `.js` 文件；`dist/web/plugins/docx-preview-runtime.js` 存在且与 `dsh-sidebar-workbench-suite/lib/docx.js` 一致。缺文件或校验失败会直接退出并给出原因；bundle 版本号取自 `web/package.json`。
- bundle 布局：

```text
dsh-js-bundle-v<version>/
  manifest.json            # schemaVersion=1, name, version, hostRange, files{相对路径: sha256}
  dist/web/...             # 前端成品（index.html、assets/、plugins/）
  plugins/...
  runtime-js/...
  installer/...
```

- 归档条目使用固定 mtime/uid/gid 与排序，同一输入可复现同一 sha256；脚本最后向标准输出打印 JSON 摘要（`bundle`、`topLevel`、`files`、`sha256`、`bytes`）。

远端下发示例（在 dsh-rs 侧）：

```bash
dsh web --port 58080 \
  --js-url https://example.com/dsh-js-bundle-v0.1.3-alpha.38.tar.gz \
  --js-sha256 "$(awk '{print $1}' dist/bundle/SHA256SUMS.txt)"
```

也可以直接把 `dist/bundle/dsh-js-bundle-v<version>.tar.gz` 交给 rs 仓库的 `python tools/package_release.py --js-bundle <tar.gz>` 组装官方发行包（见 rs 安装指南第 5.4 节）。

## 5. 前端与插件工程

| 路径 | 说明 |
|---|---|
| `dsh/` | 官方 deepseek-harness 0.4.0-rc.2 只读基线（升级对比用旧基线，不得修改；树哈希见 `docs/p0/dsh-baseline.json`） |
| `dsh-rs/` | 从 `dsh/` 复制的 rs 兼容工作副本：rs 对官方包的兼容改动都在这里改，相对 `dsh/` 的差异须登记 `docs/p0/dsh-rs-diff.json` |
| `dsh-rs-origin/` | 非官方增强插件唯一归属（`plugins/` 8 个内置插件与 rs 私有 runtime 插件；P0-A 阶段仅规则说明） |
| `web/` | Vite 前端工程（`vite.config.ts`）。根目录 `npm run build`（=`npm run build --workspace web`：`vite build` 输出到 `dist/web/`，再铺预编译基线插件、叠加 runtime-plugins 覆盖、构建侧栏 vendor 资源、打可选插件启动补丁并自检插件声明资源）、`npm run dev --prefix web`、`npm run watch --prefix web`；构建产物在 `dist/web/`，不入库（`.gitignore` 忽略） |
| `vendor/deepseek-harness/` | 官方 deepseek-harness 前端依赖包源码快照（`packages/client/*` 8 个包 + `vendor/*` 内核包 + `prebuilt/plugins/` 预编译基线插件），来源见 `SNAPSHOT.md`；`web/vite.config.ts` 别名直接指向这里的源码 |
| `dist/` | 所有编译产物统一目录（不入库）：`dist/web/`（前端成品）、`dist/bundle/`（JS 归档包与 `SHA256SUMS.txt`）、`dist/build/sidebar/`（侧栏资源构建用的隔离依赖树，首次 `npm run build` 自动按 `vendor-src` 锁文件 `npm ci`） |
| `runtime-js/plugin-host/` | dsh-rs 的 Node/Cordis 插件宿主入口（`index.cjs`）与协议/加载器/路由实现；`vendor/node_modules/` 内嵌 `@deepseek-ai/cordis`、`cosmokit`、`schemastery`、`js-yaml` 与 `@deepseek-ai/dsh-session` 兼容 shim，使 bundle 插件宿主半部不依赖官方 `@deepseek-ai/dsh` 安装目录；协议见 `docs/plugin-host-protocol.md` |
| `web/src/runtime-plugins/*.js` | 运行时插件源码；`npm run build:runtime-plugins` 把它们复制进 `dist/web/plugins`，合并 `src/runtime-plugin-manifest.json`，并按文件 sha256 重算 `manifest.rev`/`entry.rev` |
| `plugins/<name>/` | 内置（bundled）插件包：`package.json` + `lib/client.js`，对应 Host 的 `<JS_ROOT>/plugins/<pkg>/`；`dsh-sidebar-workbench-suite/lib/` 下的 `editor.js`、`markdown.js`、`mermaid.js`、`docx.js`、`pdf.js` 是 `tools/build_sidebar_assets.py` 从 `vendor-src/` 生成的产物，不入库，`npm run build` 会自动构建 |
| `runtime-js/` | 4 个运行时内核脚本（`runner.cjs`、`computer-js.cjs` + `acorn.cjs`、`browser-video.js`） |
| `installer/native-install-upgrade.cjs` | 安装期升级迁移脚本，由 rs 发布脚本注入期望哈希后打进 Windows 包 |
| `tests/` | JS DOM/契约 harness（`harness/`）、官方 npm 包参考副本（`compat-fixtures/`）、Flutter 握手 fixture（`flutter/`）、端到端测试（`e2e/`） |
| `archive/` | 只存档不运行：examples 示例插件、count-loc、旧 CDP spike、zsui 对比 demo |
| `tools/build_sidebar_assets.py` | 从 `plugins/dsh-sidebar-workbench-suite/vendor-src/` 构建侧栏 vendor 资源（产物不入库）；依赖隔离安装在 `dist/build/sidebar/`，`npm run build` 第 4 步自动执行 |
| `tools/patch_optional_plugin_boot.py` | 给壳 bundle 打可选客户端插件启动补丁（`npm run build` 第 5 步自动执行） |
| `tools/stage_js_bundle.py` | bundle 打包脚本（输出到 `dist/bundle/`） |

## 6. 测试

```bash
# 前端/宿主加载端到端（Playwright 无头浏览器）
DSH_BIN=/absolute/path/to/dsh npm test

# Playwright Trace 界面 E2E（脚本内启动真实 dsh web、隔离 DSH_HOME 并录制 trace.zip）
DSH_BIN=/absolute/path/to/dsh \
PLAYWRIGHT_BROWSERS_PATH=/opt/vm/preinstall/ms-playwright \
NO_PROXY=127.0.0.1,localhost \
node tests/e2e/playwright/dsh-rs/web/settings-panel.trace.cjs
```

细节与可用环境变量（`DSH_BIN`、`DSH_JS_REPO`、`PLAYWRIGHT_BROWSERS_PATH`）见[命令行说明](cli.md)。

## 7. 插件与迁移约定

- 不改 `@deepseek-ai/*` 包名、插件 id、`package.json` 的 `dsh` 字段与 `cordis` 配置格式，官方插件零改迁移。
- dsh-rs 仍把 `JS_ROOT/plugins/<pkg>` 物化到 `$DSH_HOME/profiles/<profile>/node_modules/<pkg>`，官方插件安装与启用链路不变。
- 第三方插件安装方式见 rs 仓库[安装指南 · 安装第三方插件](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/installation.md#6-安装第三方插件)：只支持纯 Web 插件，来源固定到完整 40 位 commit SHA。

## 8. 常见问题

| 现象 | 处理 |
|---|---|
| Host 报 `JS 目录不可用 … 缺少 dist/web/index.html` | `--js-dir` / `DSH_JS_DIR` 指错了目录，或尚未执行 `npm run build`；应指向本仓库根目录或 bundle 解压后的目录（不是 `web/` 子目录，也不是 `dist/` 子目录） |
| Host 报 `缺少 runtime-js/runner.cjs` 等 | 使用了旧版 JS 目录；更新到包含 `runtime-js/` 的本仓库版本 |
| Host 报 `JS bundle 文件摘要不匹配` | 解压/传输损坏，或 `manifest.json` 与文件不一致；重新打包或重新下载并校验 `--js-sha256` |
| `npm run bundle` 报缺少文件 | 先执行 `npm run build`；仍缺则按提示补齐 `dist/web`、`plugins`、`runtime-js`、`installer` 中的必需文件后重试 |
| `--js-url` 被拒绝 | 只允许 `https://`，`http://127.0.0.1` / `http://localhost` 仅用于本地测试 |
| 修改了运行时插件但界面没变化 | 执行 `npm run build:runtime-plugins` 后重启 `dsh web`（必要时清理浏览器缓存） |