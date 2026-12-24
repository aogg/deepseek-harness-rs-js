# JS 资产来源参数与 bundle 形态说明

本文档说明 `dsh web` 指定 JS 资产时可用的参数、取值形态与处理规则。宿主实现位于 `deepseek-harness-rs`（dsh-rs），本仓库负责按约定产出 bundle 与维护 `JS_ROOT` 目录布局（打包脚本：`tools/stage_js_bundle.py`）。

## 1. 参数总览

| 参数 | 环境变量 | `settings.json` | 取值 |
|---|---|---|---|
| `--js-dir <dir>` | `DSH_JS_DIR` | `jsBundle.dir` | 本地目录（本仓库根目录，或 bundle 解压后的目录） |
| `--js-url <url>` | `DSH_JS_URL` | `jsBundle.url` | 网络地址（见第 3 节两种形态） |
| `--js-sha256 <hex>` | — | — | 对下载到的原始响应体（bundle 或 `manifest.json`）做 sha256 校验 |

优先级：CLI 参数 > 环境变量 > `settings.json` 的 `jsBundle` > 默认（可执行文件邻接目录）。`--js-dir` 与 `--js-url` 二选一。

网络地址只允许 `https://`；`http://127.0.0.1` / `http://localhost` 仅用于本地测试。

## 2. 本地目录（`--js-dir`）

目录必须满足 `JS_ROOT` 布局：

```
JS_ROOT/
  dist/web/index.html
  dist/web/plugins/manifest.json
  dist/web/plugins/*.js
  dist/web/assets/*
  plugins/<pkg>/package.json
  plugins/<pkg>/lib/client.js
```

（旧布局 `web/dist/...` 仍被 Host 兼容读取，优先 `dist/web`。）

不复制、不解压，直接以该目录作为 JS 资产根。

## 3. 网络地址（`--js-url`）

网络地址**压缩包只是其中一种形态**，按响应内容自动识别，不要求一定是归档包。

| 形态 | URL 指向的内容 | 是否压缩包 | 状态 |
|---|---|---|---|
| A 归档包 | `dsh-js-bundle-v<version>.tar.gz` | 是（gzip + tar） | 已实现 |
| B 清单式远端目录 | `manifest.json` | 否，纯 HTTP 文件树 | 规划中（待宿主实现） |

### 形态 A：归档包（tar.gz，已实现）

- URL 形如 `https://example.com/dsh-js-bundle-v<version>.tar.gz`，顶层带一层目录 `dsh-js-bundle-v<version>/`。
- 包内布局：

```
dsh-js-bundle-v<version>/
  manifest.json            # schemaVersion/name/version/hostRange/files{sha256}
  dist/web/...             # 前端成品
  plugins/...
  runtime-js/...           # runner.cjs / computer-js.cjs / acorn.cjs(+ACORN-LICENSE) / browser-video.js
  installer/...            # native-install-upgrade.cjs
```

- 流程：下载响应体 → 按 `--js-sha256` 校验 → 解压到 `$DSH_HOME/cache/js-bundles/<key>/` → 按包内 `manifest.json` 的 `files{sha256}` 二次校验 → 以解压目录作为 `JS_ROOT`。
- 缓存命中后不再联网。

### 形态 B：清单式远端目录（非压缩包，规划中）

远端不做任何打包，直接静态托管一份解包后的文件树 + `manifest.json`：

```
https://example.com/dsh-js-bundle-v<version>/
  manifest.json            # schemaVersion/name/version/hostRange/files{相对路径: sha256}
  dist/web/index.html
  dist/web/plugins/manifest.json
  dist/web/plugins/*.js
  dist/web/assets/*
  plugins/<pkg>/package.json
  plugins/<pkg>/lib/client.js
```

用法：

```bash
dsh web --port 58080 \
  --js-url https://example.com/dsh-js-bundle-v0.1.3-alpha.38/manifest.json \
  --js-sha256 <manifest.json 的 sha256>
```

规则：

1. **识别**：按响应内容判定，不依赖 URL 后缀。响应为 JSON 且含 `schemaVersion` 与 `files` 对象 → 走非归档路径；否则按归档包处理。
2. **`manifest.json` 结构**：与归档包内的 `manifest.json` 完全一致，同一份产物两种形态通用。
3. **拉取与校验**：以 `manifest.json` 的最终 URL 为基准，按 `files` 中的相对路径逐个 GET `<base>/<path>`；每个文件按 `files[path]` 的 sha256 校验。`--js-sha256` 只校验 `manifest.json` 原始字节。
4. **落盘**：全部文件写入临时目录，全部成功并校验通过后原子 rename 为 `$DSH_HOME/cache/js-bundles/<key>/`，目录即 `JS_ROOT` 布局。任一文件缺失或校验失败则整体失败，不留半成品。
5. **传输层压缩**：HTTP `Content-Encoding: gzip/br` 由 HTTP 客户端按标准自动解码，属于传输层行为，不算 bundle 压缩，不影响本条规则。
6. **缓存**：按 `manifest.json` 的最终 URL 生成 key，命中后不再联网。

## 4. 两种形态怎么选

| 场景 | 推荐形态 | 原因 |
|---|---|---|
| CDN 单文件分发、离线拷贝 | A 归档包 | 一个文件，传输和校验都简单 |
| 静态站点/对象存储直接托管、希望复用 HTTP 缓存或单文件更新 | B 清单式远端目录 | 无需解压，可按文件粒度的缓存与校验 |
| 本地开发 | `--js-dir` | 不压缩不复制 |

## 5. 打包产物

```bash
npm run bundle   # 产出 dist/dsh-js-bundle-v<version>.tar.gz + dist/SHA256SUMS.txt
```

归档包内的目录内容，整体拿去静态托管并补一份同内容的 `manifest.json`，即形态 B 的远端文件树。