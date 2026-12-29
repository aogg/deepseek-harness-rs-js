# 命令行说明（deepseek-harness-rs-js）

本仓库不提供自己的可执行二进制；这里列出**在本仓库内执行的 npm / 脚本命令**、端到端测试入口，以及**宿主侧与 JS 资产相关的命令行参数**。

> `dsh` / `deepseek-harness-rs` 的完整命令（`web`、`headless`、`plugin`、`history`、`sandbox`、`dsh-launcher` 参数、退出码）见 rs 仓库：[`deepseek-harness-rs/docs/cli.md`](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/cli.md)。

相关文档：[安装指南](installation.md) · [配置说明](configuration.md) · [rs 仓库命令行说明](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/cli.md)

## 1. 本仓库命令（在仓库根目录执行）

| 命令 | 等价/实现 | 说明 |
|---|---|---|
| `npm run build` | `npm run build --workspace web` → `node web/scripts/build.mjs` | 完整前端构建：`vite build` 用 `vendor/deepseek-harness/` 的官方包源码编译壳 → `dist/web/`；铺 `prebuilt/plugins` 基线插件；叠加 `web/src/runtime-plugins` 覆盖并重算 manifest；按 `vendor-src` 锁文件（依赖装在 `dist/build/sidebar/`）构建侧栏 vendor 资源；打可选插件启动补丁；自检内置插件声明的客户端资源齐全 |
| `npm run build:runtime-plugins` | `npm run build:runtime-plugins --workspace web` → `node web/scripts/build-runtime-plugins.mjs` | 把 `web/src/runtime-plugins/*.js` 复制到 `dist/web/plugins/`，合并 `web/src/runtime-plugin-manifest.json` 的条目与依赖注入，把 `manifest.rev` 设为 `rust-v<web/package.json version>`，按文件 sha256 前 16 位重算每个 `entry.rev`。修改运行时插件后必须执行，再重启 `dsh web` |
| `npm run bundle` | `python3 tools/stage_js_bundle.py` | 校验必需文件后产出 `dist/bundle/dsh-js-bundle-v<version>.tar.gz` 与 `dist/bundle/SHA256SUMS.txt`，并在标准输出打印 JSON 摘要 `{ bundle, topLevel, files, sha256, bytes }` |
| `npm test` | `node tests/e2e/specs/dsh-rs/web/js-root-flow.spec.cjs` | 用 Playwright 启动真实 `dsh web` 验证 JS 来源加载：`--js-dir`、`DSH_JS_DIR`、`settings.json jsBundle.dir`、`--js-url + --js-sha256` |

`npm test` 需要先设置 `DSH_BIN`（`dsh` 或 `deepseek-harness-rs` 可执行文件绝对路径）；缺少时会明确报错。Playwright 模块从本地 `node_modules` 或 `NODE_PATH` / 环境预装路径查找。

### 前端工程子命令（`web/`）

| 命令 | 说明 |
|---|---|
| `npm run build --prefix web` | 完整构建 `dist/web/` 与侧栏资源（`node scripts/build.mjs`：vite build + 预编译插件 + runtime-plugins 覆盖 + 侧栏 vendor 资源 + 可选插件补丁 + 资源自检） |
| `npm run dev --prefix web` | `vite` 开发服务器 |
| `npm run watch --prefix web` | `vite build --watch` |
| `npm run build:runtime-plugins --prefix web` | 同步运行时插件并重算 `dist/web/plugins/manifest.json`（根目录同名脚本即为其转发） |

### Playwright Trace 界面 E2E 套件

界面 E2E 全部位于 `tests/e2e/playwright/dsh-rs/web/<feature>.trace.cjs`，使用 Playwright（预装或本地 `node_modules`）+ 无头 Chromium + 真实 `dsh web`（脚本内自动创建临时 `DSH_HOME` 与动态空闲端口），并录制 `trace.zip` 供 trace.playwright.dev 回放：

```bash
DSH_BIN=/absolute/path/to/dsh \
PLAYWRIGHT_BROWSERS_PATH=/opt/vm/preinstall/ms-playwright \
NO_PROXY=127.0.0.1,localhost \
node tests/e2e/playwright/dsh-rs/web/settings-panel.trace.cjs
```

公共 harness 在 `tests/e2e/playwright/dsh-rs/lib/harness.cjs`：负责启动/清理真实 `dsh web`、fake LLM/MCP/市场等测试服务、开启 `context.tracing.start({ snapshots: true, screenshots: true, sources: true })` 并在结束时写出 `trace.zip` 与 `run-log.json`。每个脚本独立 `DSH_HOME`，退出时回收自己启动的 `dsh` 与临时目录。

## 2. 命令使用的环境变量

| 变量 | 使用方 | 说明 |
|---|---|---|
| `DSH_BIN` | `npm test`、Playwright Trace E2E | `dsh` 可执行文件路径；Trace 套件默认 `/home/user/deepseek-harness-rs/target/debug/dsh` |
| `DSH_JS_REPO` | `npm test`、Playwright Trace E2E | 本仓库根目录 |
| `PLAYWRIGHT_BROWSERS_PATH` / `NODE_PATH` | `npm test`、Playwright Trace E2E | 查找 Playwright 模块与浏览器内核（使用预装环境时需要） |

Playwright Trace E2E 脚本各自为被测实例创建临时 `DSH_HOME`，不会读写你的真实数据目录。

## 3. 宿主侧与 JS 资产相关的参数

以下参数属于 `dsh` / `deepseek-harness-rs`，完整列表与语义以 rs 仓库命令行说明为准：

| 参数 | 环境变量 | `settings.json` | 说明 |
|---|---|---|---|
| `--js-dir <dir>` | `DSH_JS_DIR` | `jsBundle.dir` | 指向本仓库根目录或 bundle 解压目录；与 `--js-url` 互斥，只能指定一次 |
| `--js-url <url>` | `DSH_JS_URL` | `jsBundle.url` | 归档包地址（`https://`，本机回环 `http://` 例外） |
| `--js-sha256 <hex>` | `DSH_JS_SHA256` | `jsBundle.sha256` | 对下载的 tar.gz 原始字节做校验；只能与 `url` 搭配 |

```bash
# 本地仓库直接联调
dsh web --port 58080 --js-dir /absolute/path/to/deepseek-harness-rs-js
# 环境变量
DSH_JS_DIR=/absolute/path/to/deepseek-harness-rs-js dsh web --port 58080
# 远端归档包
dsh web --port 58080 --js-url https://example.com/dsh-js-bundle-v0.1.3-alpha.38.tar.gz --js-sha256 <sha256>
```

`--js-url` 未配置 `--js-sha256` 时只校验归档内 `manifest.json` 的 `files` 摘要；建议始终同时提供 `--js-sha256`。

## 4. 相关文档

- [安装指南（本仓库）](installation.md)
- [配置说明（本仓库）](configuration.md)
- [JS 来源参数](js-source.md)
- [命令行说明（rs 主仓库）](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/cli.md)