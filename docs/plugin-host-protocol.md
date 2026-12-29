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
