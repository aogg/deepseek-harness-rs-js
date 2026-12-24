# 配置说明（deepseek-harness-rs-js）

本仓库**没有独立的配置文件和命令行配置文件**：所有与本仓库相关的配置都由宿主 `deepseek-harness-rs` 读取。本仓库提供的只是"被配置的对象"——`JS_ROOT` 目录布局与对可发布的 bundle 归档 `manifest.json`。

> 宿主侧完整配置（数据目录 `DSH_HOME`、`settings.json` 全部配置段、环境变量、Profile 配置层）见 rs 仓库：[`deepseek-harness-rs/docs/configuration.md`](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/configuration.md)。本文只列出与 JS 资产相关的部分以及本仓库内 `manifest.json` 的字段规范。

相关文档：[安装指南](installation.md) · [命令行说明](cli.md) · [JS 来源参数](js-source.md)

## 1. JS 资产来源配置（宿主侧）

优先级：命令行 > 环境变量 > `settings.json` 的 `jsBundle` > 可执行文件邻接目录。

| 方式 | 命令行 | 环境变量 | `$DSH_HOME/settings.json` |
|---|---|---|---|
| 本地目录 | `--js-dir <dir>` | `DSH_JS_DIR` | `"jsBundle": { "dir": "<绝对路径>" }` |
| 网络归档包 | `--js-url <url>` + `--js-sha256 <hex>` | `DSH_JS_URL` (可选 `DSH_JS_SHA256`) | `"jsBundle": { "url": "<url>", "sha256": "<hex>" }` |

字段规则（由宿主校验）：

| 字段 | 规则 |
|---|---|
| `dir` | 本地 `JS_ROOT` 目录：本仓库根目录或 bundle 解压目录；就地在用，不复制不解压；与 `url` 互斥 |
| `url` | 只允许 `https://`（`http://127.0.0.1`、`http://localhost` 仅本地测试）；当前仅支持归档包形态 `dsh-js-bundle-v<version>.tar.gz`（单顶层目录 + `manifest.json`），最大 256 MiB |
| `sha256` | 只能与 `url` 同时出现；64 位十六进制小写，对下载到的原始响应体（tar.gz）做校验 |

解析与缓存：

- bundle 下载并校验后解压到 `$DSH_HOME/cache/js-bundles/<key>/`（有 `sha256` 时 key 为 sha256，否则为 URL 的 sha256），命中缓存后不再联网。
- 解压后按包内 `manifest.json` 的 `files{相对路径: sha256}` 逐文件二次校验，任何不匹配都会失败；解压拒绝符号链接、硬链接、`..` 路径和越界条目。

示例 `settings.json`（仅 JS 相关部分，其余配置见 rs 仓库文档）：

```json
{
  "jsBundle": { "dir": "/home/dev/deepseek-harness-rs-js" }
}
```

```json
{
  "jsBundle": {
    "url": "https://example.com/dsh-js-bundle-v0.1.3-alpha.38.tar.gz",
    "sha256": "<64 位十六进制 sha256>"
  }
}
```

## 2. `JS_ROOT` 目录布局（本仓库即 JS_ROOT）

宿主只按目录约定读取，不关心来源是仓库目录还是解压后的 bundle：

```text
JS_ROOT/
  dist/web/index.html            # 必需（旧布局 web/dist/index.html 仍兼容）
  dist/web/plugins/manifest.json # 必需
  dist/web/plugins/*.js          # 运行时插件 bundle
  dist/web/assets/*              # Vite 静态资源
  plugins/<pkg>/package.json     # 内置插件清单
  plugins/<pkg>/lib/client.js    # 内置插件客户端入口
  runtime-js/runner.cjs          # 必需
  runtime-js/computer-js.cjs     # 必需
  runtime-js/acorn.cjs           # 必需（与 acorn 许可证同目录）
  runtime-js/browser-video.js    # 必需
```

缺少任一必需文件时宿主启动失败并列出缺失项；`plugins/<pkg>` 会被物化到 `$DSH_HOME/profiles/<profile>/node_modules/<pkg>`。

## 3. bundle 归档的 `manifest.json`

由 `npm run bundle`（`tools/stage_js_bundle.py`）生成，位于归档顶层目录 `dsh-js-bundle-v<version>/manifest.json`：

| 字段 | 类型 | 说明 |
|---|---|---|
| `schemaVersion` | number | 固定 `1`；宿主不认识其他值 |
| `name` | string | 固定 `deepseek-harness-rs-js` |
| `version` | string | 本仓库版本，与根 `package.json`、`web/package.json` 的 `version` 一致 |
| `hostRange` | string | 兼容的 dsh-rs Host 版本范围，当前为 `>=0.1.3-alpha.38` |
| `files` | object | `{ "相对路径": "<sha256 hex>" }`，覆盖 `dist/web/`、`plugins/`、`runtime-js/`、`installer/` 下所有普通文件 |

- `files` 的键使用 `/` 分隔的相对路径，不允许绝对路径、`..` 或空值。
- 宿主解压后逐文件核对 `files` 中的 sha256；任何缺失、多出或内容不一致都会报 `JS bundle 文件摘要不匹配`。
- 归档本身不含 `manifest.json` 的顶层哈希；远端校验依赖 `--js-sha256` / `DSH_JS_SHA256` / `settings.json jsBundle.sha256`。

## 4. 本仓库内的构建期配置

| 文件 | 作用 |
|---|---|
| `package.json` | 根脚本：`build` / `build:web`、`build:runtime-plugins`、`bundle`、`test`；`version` 参与校验；`workspaces: ["web"]` |
| `web/package.json` | Vite 前端脚本与依赖（`build` → `node scripts/build.mjs`）；`version` 决定 bundle 文件名与 `manifest.rev`，必须与根 `package.json` 保持一致 |
| `vendor/deepseek-harness/` | 官方 deepseek-harness 前端依赖包源码快照（来源与包清单见 `SNAPSHOT.md`）；`web/vite.config.ts` 的别名指向其源码 |
| `web/src/runtime-plugin-manifest.json` | 运行时插件清单源；`build:runtime-plugins` 据此修改 `dist/web/plugins/manifest.json` 并重算 `rev` |
| `web/vite.config.ts` | 前端构建配置（别名指向 `vendor/deepseek-harness/` 源码，构建产物输出到 `dist/web`） |

## 5. 相关文档

- [安装指南（本仓库）](installation.md)
- [命令行说明（本仓库）](cli.md)
- [JS 来源参数（检测、校验与缓存规则）](js-source.md)
- [配置说明（rs 主仓库）](https://github.com/aogg/deepseek-harness-rs/blob/main/docs/configuration.md)