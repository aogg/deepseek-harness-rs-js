# Node 插件宿主协议 v0（stdio NDJSON）

`dsh-rs` 通过 `runtime-js/plugin-host/index.cjs` 运行 profile bundle 插件的 Node/Cordis 宿主半部。
入口只依赖本仓库 `runtime-js/plugin-host/vendor/node_modules` 内嵌的 `@deepseek-ai/cordis`、
`@deepseek-ai/cosmokit`、`@deepseek-ai/schemastery`、`js-yaml` 与 `@deepseek-ai/dsh-session` 兼容 shim，
不再依赖官方安装目录的 `@deepseek-ai/dsh` 或 `DSH_NODE_HOST_DIR`。

## 启动

- 入口：`<JS_ROOT>/runtime-js/plugin-host/index.cjs`（由 Rust Host 传入 `DSH_HOME`、`DSH_PROFILE`、`DSH_JS_ROOT`）。
- Node：Node.js 22+（`DSH_NODE_BIN` 可覆盖 `node` 路径）；版本不满足时安装期与运行期都会给出明确错误。
- stdout 专用于 NDJSON IPC；日志写 stderr，由 Rust Host 收集到 `$DSH_HOME/cache/node-plugin-host.log`。
- 首帧为 `ready`，包含 `protocolVersion`（当前为 `0`）、`http.port`、`http.token`、`capabilities`、`tools`、`inventory`。
  版本不匹配时 Rust Host 拒绝连接并报错，不启动降级路径。

## 帧格式

每行一个 JSON 对象，UTF-8，单帧上限 4 MiB：

```json
{"type":"request","id":"r-1","method":"tools.invoke","params":{}}
{"type":"response","id":"r-1","result":{"value":{}}}
{"type":"response","id":"r-1","error":{"code":"plugin_error","message":"..."}}
{"type":"notification","method":"tools.register","params":{}}
```

- 请求 ID 双向独立：`r-*` 为 Rust → JS，`h-*` 为 JS → Rust。
- 错误码：`version_incompatible`、`method_not_found`、`timeout`、`permission_denied`、`invalid_params`、`plugin_error`、`internal`。
- 默认请求超时 120s（工具可自带 `timeoutMs`），超时返回 `timeout` 错误。

### Rust → JS

| 方法 | 参数 | 结果 |
| --- | --- | --- |
| `ping` | `{}` | `{pong:true, protocolVersion}` |
| `tools.invoke` | `{name, arguments}` | `{value}`；未知工具返回 `method_not_found` |
| `plugins.reload` | `{}` | `{inventory}`（重读 profile 并重建插件） |
| `plugins.inventory` | `{}` | `{inventory}` |
| `shutdown` | `{}` | `{ok:true}` 后退出 |
| `events.publish`（通知） | `{name, payload}` | 投递给插件 `ctx.dsh.events.on(name, ...)` |

### JS → Rust

通知：

- `tools.register`：`{name, description, parameters, timeoutMs?, plugin?}`；Rust 注册到工具运行时，执行时回调 `tools.invoke`，并向插件广播 `tool/before`、`tool/after` 事件。
- `tools.unregister`：`{name, plugin?}`。
- `events.publish`：`{name, payload}`；Rust 侧以 `plugin/event` 广播。

请求：

| 方法 | 参数 | 结果 |
| --- | --- | --- |
| `storage.get` | `{key}` | `{found, value?}`（落盘 `$DSH_HOME/cache/plugin-host-storage.json`） |
| `storage.set` | `{key, value}` | `{ok:true}` |
| `storage.delete` | `{key}` | `{deleted}` |
| `session.list` | `{}` | `{sessions:[{id, live}]}` |
| `session.read` | `{id}` | `{session:{id, live} \| null}` |
| `settings.read` | `{path?}` | `{value}`（读取 `$DSH_HOME/settings.json`，支持点分路径/数组） |
| `workspace.read` | `{path?}` | `{value:{root} \| {path, content}}`（限制在 `DSH_HOME` 内） |
| `session.append` | `{id, event}` | v0 返回 `plugin_error`（未支持写回会话事件） |

## 工具与路由

- 插件通过 `ctx.dsh.tools.register({name, description, parameters, timeoutMs?}, execute)` 注册工具；`execute(args)` 的返回值放入 `{value}` 回传。
- 插件通过 `ctx.connection.fetch.register({path, methods, fetch})` 注册 `/api/<plugin>/*` 路由，`fetch(request)` 接收标准 `Request` 并返回 `Response`（支持流式响应）。
- JS 宿主在 `127.0.0.1` 随机端口提供回环 HTTP 服务；每个请求必须带 `x-dsh-plugin-host-token`（来自 `ready.http.token`）。
  Rust Host 只把归属已安装、启用中的 bundle 插件的 `/api/<plugin>/*` 请求转发到该端口，并透传方法、业务头、请求体与流式响应。

## 插件发现与生命周期

- 扫描 profile `package.json` 的 `dependencies` 与 `dsh.profile.bundles` 中被安装且声明 `dsh.bundle.patch` 的包，解析 `cordis.patch.yml` 的 `insert` 行；开发模式可设置 `DSH_PLUGIN_DEV_PATHS`（平台路径分隔符分隔的目录列表），把源码目录中的 bundle 插件一并加载并允许其 `/api/<plugin>/*` 路由；`disabled: true` 的行与 `plugins.json` 中停用的包/行（含 `package` 标记）都跳过。
- 行引用的插件包从 profile `node_modules`（或 bundle 包内 `node_modules`）解析，按 `exports["."]` / `main` 加载 ESM/CJS 模块，交给 Cordis 挂载。
- profile 变更（HMR）或宿主进程异常退出时，Rust Host 丢弃旧宿主、撤销其注册的工具，下一次请求或下次启动重新拉起；恢复之间不阻塞 Web 前端。

## 插件类型与发现（全类型统一）

Node 插件宿主负责 active profile 内**所有**插件类型：

| 类型 | 判定 | 宿主职责 |
| --- | --- | --- |
| 纯 Web | `dsh.client.platform === "web"` + `exports["./client"]` | 客户端模块注册表（`ClientModuleRegistry`）输出 `WebBootGraph`，提供 `/plugins` 资源 |
| 纯 Node | `dsh.bundle.patch`（无客户端半部） | Cordis 装载宿主半部，注册工具/事件/`/api/<plugin>/*` |
| 混合 | 两者都有 | 同时执行上面两行 |
| 复合 bundle | patch `insert` 行引用带 `dsh.client` 的子包 | 子包作为独立 Web 模块进入图，宿主行照常挂载 |

- 候选取自 profile `package.json.dependencies`、`dsh.profile.bundles`、`plugins.json` 行（含 `package`）、bundle patch 的 `insert` 行子包，以及 `DSH_PLUGIN_DEV_PATHS` 开发目录（bundle 或纯 Web 均可）。
- 单个包清单/产物/元数据错误只记录到 `errors` 并隔离该包，不影响其余包；缺构建产物时报错并提示执行包构建（`pnpm run build`）。
- `dsh.client` 字段：`platform`、`inject`（依赖的模块 id，按依赖先行拓扑排序）、`external`（引用的动态模块，自引用与环会被拒绝）、`immediately`。`plugins.json` 行的隔离标记 `__unstable_enable_client_isolation` / `isolation`（`script`/`style`/`scriptandstyle`）原样进入图。

## `ready` 帧与图更新

`ready` 额外包含：

- `graph`：当前 `WebBootGraph`（见下节）。
- `errors`：客户端模块扫描错误列表 `[{id, error}]`。
- `capabilities`：新增 `plugins.graph`、`plugins.client-modules`。
- `inventory`：统一清单，每行带 `type`（`web`/`node`/`hybrid`）与可选 `client` 元数据。

JS → Rust 新增通知：

- `plugins.graph`：`{graph, errors}`；宿主在 bundle 重载或纯 Web 清单重扫发生变更时推送。Rust 侧把图写入内存快照（并落盘 `$DSH_HOME/cache/plugin-graph-<profile>.json` 供诊断），页面注入时使用最近一次快照；宿主进程退出后快照清除，不再注入任何外部 Web 插件（核心预置 UI 保持可用）。

Rust → JS 新增方法：

| 方法 | 参数 | 结果 |
| --- | --- | --- |
| `plugins.graph` | `{}` | `{graph, errors}` |
| `plugins.refreshClient` | `{}` | `{graph, errors, changed}`（只重扫纯 Web 清单与模块表，不 dispose 任何 Cordis fiber） |
| `plugins.errors` | `{}` | `{errors}` |

`plugins.reload` 结果为 `{inventory, graph}`：重读 profile 重建 bundle 插件并重扫客户端模块，随后推送 `plugins.graph`。

## `/plugins` 资源路由（官方客户端模块契约）

`/plugins` 由 Rust Web 服务器以**前缀路由**交给宿主 `ClientModuleRegistry`（仅 GET/HEAD，其它方法 405 + `Allow: GET, HEAD`），响应流式回传、不缓冲请求体：

| 请求 | 含义 |
| --- | --- |
| `/plugins/??<pkgA>/client.js,<pkgB>/client.js&rev=<rev>` | combo 脚本（单文件多模块拼接，末尾 `//# sourceMappingURL=??…client.js.map&rev=…`） |
| `/plugins/??<pkgA>/client.js.map,…&rev=<rev>` | Indexed Source Map v3（偏移按行累加；有独立 map 时重定位 `sources`，否则按行生成 identity 映射） |
| `/plugins/<pkg>/client.<chunk>.js?rev=<rev>` | 包内懒加载分块（拒绝 `client.node*.js` 与不合规文件名） |
| `/plugins/<pkg>/client.<chunk>.js.map?rev=<rev>` | 分块 source map |
| `/plugins/<pkg>/assets/<path>` | 通过 `exports["./assets/*"]` 解析的包资源，仅 9 种扩展名（svg/png/webp/jpg/jpeg/woff2/woff/ttf/otf），`Cache-Control: public, max-age=31536000, immutable`、`ETag: "<path>"`（`If-None-Match` 命中返回 304）、`X-Content-Type-Options: nosniff`，SVG 追加 `Content-Security-Policy: script-src 'none'` |

`WebBootGraph` 形状：

```json
{
  "rev": "12 位十六进制",
  "release": {"version": "x.y.z", "commit": "可选"},
  "entries": [{"id": "pkg", "url": "plugins/??pkg/client.js&rev=…", "rev": "…", "inject": ["…"], "immediately": true, "external": ["…"], "isolation": "script"}],
  "batches": [{"phase": "bootstrap | application", "url": "plugins/??…&rev=…", "rev": "…", "entries": ["pkg"]}]
}
```

- 条目 `rev` 由客户端入口文件的 `(mtimeMs, ctimeMs, size)` 派生（不读内容取哈希，不对未请求的 bundle 取内容）。
- `immediately: true` 且 id 为 `@deepseek-ai/dsh-client-modules` 的条目单独进入 `bootstrap` 批次；脚本隔离条目不进 combo；其余按图顺序打包为 `application` 批次，单个 combo URL 超过 3 KiB 时拆分为多个批次。
- combo/分块脚本与 source map 首次 GET 时拼接生成并缓存；bundle 文件内容在首次请求前不读入内存。
- 未知资源返回 404 JSON；core 预置插件（`dist/web/plugins/<file>`）由 Rust 侧先按同名文件服务，未命中再交给宿主，外部资源与核心插件互不影响。
- 停用（`plugins.json` 行级/包级 `disabled`）或 `inject` 级联失效的包由 Rust 侧按禁用图过滤：地址被禁用的 `/plugins/<pkg>/…` 或 combo 请求直接 404，不转发宿主；`availableEntries` 仍保留完整目录供插件管理页重新启用。
- 旧 `/plugins/external/...` 路由已删除（返回 404）。
