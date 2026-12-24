# 官方 deepseek-harness 前端依赖源码快照

本目录是 [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)
官方仓库中「构建 Web 前端（`web/`）所必需的包」的源码副本，用于让
`deepseek-harness-rs-js` 独立完成 `vite build`，不再依赖仓库外的官方检出。

## 快照来源

| 项 | 值 |
|---|---|
| 上游仓库 | `https://github.com/deepseek-ai/deepseek-harness` |
| 上游提交 | `f2830fec6ddaf898cf09036043b840e3b9b129ea`（2026-08-15，`dsh-v0.1.0-rc.7` 标签之前） |
| 选取依据 | 该提交的 `apps/web/vite.config.ts` 与 `apps/web/package.json` 与 `rs-js/web/` 逐字节一致（仅版本号字段除外），即本仓前端 fork 的原始来源 |
| 许可证 | 上游 MIT，见同目录 `LICENSE` |

复制时剔除了各包的 `tests/`、`lib/` 与 `node_modules/`；另外为了让 vite/esbuild 的单文件转译能读取最近的 tsconfig，
删除了各包 `tsconfig.json` 的 `references` 中指向**未随快照复制**的项目（如 `../runtime`、`../../runtime-diagnostics/invariants`、`vendor/include`）。
源码文件本身未做任何改动。

## 目录与用途

### `packages/client/`（被 `web/vite.config.ts` 别名直接编译的客户端包）

| 包 | 用途 |
|---|---|
| `web` | 前端壳库 `@deepseek-ai/dsh-client-web`：`AppWebEntry` 入口、loader 生命周期、客户端模块表播种、客户端插件装配（`boot.tsx`） |
| `web-react` | React 渲染层：把插槽注册表渲染成 React 组件树 |
| `ui-slots` | 界面插槽注册表（SlotRegistry） |
| `ui-primitives` | 基础 UI 组件库（按钮、弹层、Markdown/代码高亮等） |
| `ui-attachment` | 附件/图片渲染组件 |
| `schema-form` | 按 schema 自动生成配置表单 |
| `modules` | 客户端模块系统（浏览器侧模块发现/加载） |
| `ui-theme` | 主题包：只用到 `src/styles/*.css`（被 `web/src/base.css` `@import`） |

### `vendor/`（内核与配置基础包）

| 包 | 用途 |
|---|---|
| `cordis` | 插件内核与服务容器（运行时插件 `require('@deepseek-ai/cordis')` 的来源） |
| `loader` | 插件加载器（`@deepseek-ai/cordis-plugin-loader`） |
| `cosmokit` | 公共工具函数 |
| `schemastery` | schema 校验与配置描述 |
| `group` | cordis 插件组（`@deepseek-ai/cordis-plugin-group`，上游 `apps/web` 的 devDependency） |

### 其余声明的包（不参与本次 `vite build`）

| 包 | 说明 |
|---|---|
| `packages/boot/cmdline` | `@deepseek-ai/dsh-cmdline`，上游 `apps/web` 的 devDependency（宿主/测试侧命令行），前端源码未引用 |
| `packages/shell/pwsh-local` | `@deepseek-ai/dsh-pwsh-local`，上游 `apps/web` 的 devDependency（PowerShell 本地执行器，上游 e2e 用），前端源码未引用 |

### `prebuilt/plugins/`（官方预编译基线插件）

官方仓库构建出的客户端插件 bundle 中，**未被 `web/src/runtime-plugins/*.js` 覆盖**的那部分（17 个 `*.js` 与基线 `manifest.json`）。
`npm run build` 在 vite 构建之后把它们铺进 `dist/web/plugins/`，再叠加 `web/src/runtime-plugins` 的覆盖并重算各 entry 的 `rev`。
这些文件来自上游构建产物（与 rs-js 历史上跟踪的 `web/dist/plugins/` 中同名文件逐字节一致），不在本快照的源码闭包里，故单独存放。

### 根配置文件

- `tsconfig.base.json` / `tsconfig.base.client.json`：上游根 tsconfig，被 `web/tsconfig.json` 与各包 tsconfig `extends`。

## 说明

- 各包 `tsconfig.json` 里的 `references` 仍指向上游 monorepo 里的其它项目（如 `../runtime`、`../../runtime-diagnostics/invariants`、`vendor/include`），
  这些包不参与 `vite build`（esbuild 按源码即时编译，不走 TS 项目引用），因此未随快照复制；
  如需在本目录跑 `tsc -b`，需自行补齐这些引用。
- 运行时插件（`web/src/runtime-plugins/*.js`）是上游编译产物的覆盖版本，不在这里编译。