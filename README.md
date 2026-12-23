# deepseek-harness-rs-js

`deepseek-harness-rs`（Rust Host，简称 dsh-rs）的独立 JS 资产仓库。Web 前端、运行时插件与内置插件全部在这里维护，dsh-rs 只通过 `JS_ROOT` 目录约定消费，不改插件包名与插件 id，保证官方插件零改迁移。

## 目录结构

| 路径 | 内容 |
|---|---|
| `web/` | Vite 前端工程：`src/`（runtime-plugins 源码）、`dist/`（预编译发布产物，必须随仓库维护）、`public/`、`lib/`、`stress-tests/` |
| `plugins/` | 内置（bundled）插件包，对应 dsh-rs 的 `<JS_ROOT>/plugins/<name>/package.json + lib/client.js` |
| `runtime-js/` | dsh-rs 的 4 个运行时内核（由 dsh-rs Host 在运行期按 `JS_ROOT/runtime-js/` 读取）：`runner.cjs`（code_runtime）、`computer-js.cjs` + `acorn.cjs`(+`ACORN-LICENSE`)（computer_use_js）、`browser-video.js`（视频帧脚本） |
| `installer/` | 安装期升级迁移脚本 `native-install-upgrade.cjs`（dsh-rs 打包时从 `--js-dir`/`DSH_JS_DIR` 读取并注入期望哈希） |
| `tests/harness/` | 原有 JS DOM / 契约 harness（从 dsh-rs `tools/tests` 迁入） |
| `tests/compat-fixtures/` | 官方 npm 插件包的只读参考副本（兼容性比对输入数据） |
| `tests/flutter/` | Flutter 桌面端启动握手测试的伪 dsh CLI fixture |
| `archive/` | 只存档不运行：examples 示例插件、count-loc、旧 CDP spike、zsui 对比 demo |
| `tests/e2e/` | 启动 dsh-rs 的端到端流程测试（Playwright 无头浏览器 + 截图） |
| `tools/` | JS 资产构建 / 修补 / 打包脚本（`stage_js_bundle.py` 产出 bundle） |

## 运行时目录约定（`JS_ROOT`）

dsh-rs 启动时把以下目录当作 `JS_ROOT`：

```
JS_ROOT/
  web/dist/index.html
  web/dist/plugins/manifest.json
  web/dist/plugins/*.js
  web/dist/assets/*
  plugins/<pkg>/package.json
  plugins/<pkg>/lib/client.js
  runtime-js/runner.cjs
  runtime-js/computer-js.cjs
  runtime-js/acorn.cjs
  runtime-js/browser-video.js
```

`--js-dir` 可以直接指向本仓库根目录（开发即运行布局），也可以指向 bundle 解压后的目录。

## dsh-rs 如何指定本仓 JS

优先级：CLI 参数 > 环境变量 > `$DSH_HOME/settings.json` 的 `jsBundle` > 默认（可执行文件邻接目录）。

```bash
# 本地目录（开发推荐，不压缩不复制）
dsh web --port 58080 --js-dir /absolute/path/to/deepseek-harness-rs-js

# 环境变量
DSH_JS_DIR=/absolute/path/to/deepseek-harness-rs-js dsh web --port 58080

# settings.json
# { "jsBundle": { "dir": "/absolute/path/to/deepseek-harness-rs-js" } }

# 网络地址：归档包（bundle tar.gz，顶层带一层目录 dsh-js-bundle-v<version>/）
dsh web --port 58080 --js-url https://example.com/dsh-js-bundle-v0.1.3-alpha.38.tar.gz --js-sha256 <sha256>
DSH_JS_URL=https://example.com/dsh-js-bundle-v0.1.3-alpha.38.tar.gz dsh web --port 58080

# 网络地址：非压缩包（清单式远端目录，URL 指向 manifest.json，规划中）
dsh web --port 58080 --js-url https://example.com/dsh-js-bundle-v0.1.3-alpha.38/manifest.json --js-sha256 <sha256>
```

网络地址只允许 `https://`（`http://127.0.0.1` / `http://localhost` 仅用于本地测试）。压缩包只是其中一种形态：归档包下载后校验并解压到 `$DSH_HOME/cache/js-bundles/<key>/`，非压缩包的清单式远端目录按 `manifest.json` 逐文件拉取校验后落盘，缓存命中后不再联网。完整的参数取值、两种形态的识别与校验规则见 [docs/js-source.md](docs/js-source.md)。

## 构建与打包

```bash
npm run build:runtime-plugins   # 等价于 npm run build:runtime-plugins --prefix web
npm run bundle                  # 产出 dist/dsh-js-bundle-v<version>.tar.gz + dist/SHA256SUMS.txt
```

bundle 格式（格式 B，外面套一层目录）：

```
dsh-js-bundle-v<version>/
  manifest.json            # schemaVersion/name/version/hostRange/files{sha256}
  web/dist/...
  plugins/...
```

## 插件迁移承诺

- 不改 `@deepseek-ai/*` 包名、插件 id、`package.json` 的 `dsh` 字段与 `cordis` 配置格式。
- dsh-rs 自带的物化逻辑仍把 `JS_ROOT/plugins/<pkg>` 复制到 `$DSH_HOME/profiles/<profile>/node_modules/<pkg>`，官方插件安装与启用链路不变。
- `web/src/runtime-plugins/*.js` 覆盖构建后通过 `npm run build:runtime-plugins` 同步进 `web/dist/plugins` 与 manifest rev。