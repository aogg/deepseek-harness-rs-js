# E2E 测试用例说明：JS 独立仓库加载流程（dsh-rs）

## 测试目标

验证 `deepseek-harness-rs`（dsh-rs）在移除内置 `web/` 与 `release/plugins/` 后，能够从独立的 `deepseek-harness-rs-js` 仓库加载 Web 前端与内置插件，并覆盖四种来源指定方式：

1. CLI 参数 `--js-dir <本地目录>`
2. 环境变量 `DSH_JS_DIR=<本地目录>`
3. 环境变量 / `settings.json` 配置方式（`settings.json` 的 `jsBundle.dir`）
4. CLI 参数 `--js-url <http://local-test/...tar.gz> --js-sha256 <hex>`（格式 B：顶层套一层目录 `dsh-js-bundle-v<version>/` 的 tar.gz）

## 测试文件

`tests/e2e/specs/dsh-rs/web/js-root-flow.spec.cjs`

## 测试工具

- 浏览器：Playwright 无头 Chromium（headless，`--no-sandbox`，桌面视口 1440x900）
- 服务：`target/debug/dsh web --port <port>`，每个场景使用独立临时 `DSH_HOME`
- 文件服务：Node 内置 `http` 提供本地 tar.gz，模拟网络地址

## 场景与 BDD

### 场景 1：`--js-dir` 本地目录启动并完成首页与插件中心交互

- Given：dsh-rs 二进制已构建，独立 JS 仓库目录存在且包含 `web/dist/index.html`、`web/dist/plugins/manifest.json`、`plugins/*`，使用全新临时 `DSH_HOME`
- When：执行 `dsh web --port 59101 --js-dir <JS 仓库>` 并等待 HTTP 200；用无头浏览器访问首页，关闭引导弹窗；点击侧边栏「插件」按钮
- Then：首页标题为 `DeepSeek Harness` 且 `#root` 渲染出界面；`/assets/index-*.js`、`/plugins/manifest.json` 均返回 200；内置插件被物化到 `$DSH_HOME/profiles/web/node_modules/*/lib/client.js`；插件中心页面出现「插件中心」「Session plugins」文案
- 截图：`01-首页加载完成.png`、`02-插件中心打开.png`、`03-返回会话.png`

### 场景 2：`DSH_JS_DIR` 环境变量启动

- Given：使用全新临时 `DSH_HOME`，环境变量 `DSH_JS_DIR` 指向独立 JS 仓库，不传 CLI JS 参数
- When：执行 `dsh web --port 59102` 并用浏览器访问首页
- Then：HTTP 200，标题 `DeepSeek Harness`，首页正常渲染，内置插件物化成功
- 截图：`04-环境变量启动首页.png`

### 场景 3：`settings.json` 的 `jsBundle.dir` 启动

- Given：全新临时 `DSH_HOME`，写入 `settings.json`：`{"jsBundle":{"dir":"<JS 仓库>"}}`
- When：执行 `dsh web --port 59103` 并用浏览器访问首页
- Then：HTTP 200，标题 `DeepSeek Harness`，首页正常渲染
- 截图：`05-settings配置启动首页.png`

### 场景 4：`--js-url` + `--js-sha256` 加载格式 B tar.gz

- Given：本地 `dist/dsh-js-bundle-v<version>.tar.gz` 存在，顶层目录为 `dsh-js-bundle-v<version>/`，已计算 sha256；启动本地 HTTP 服务模拟下载
- When：执行 `dsh web --port 59104 --js-url http://127.0.0.1:<httpPort>/dsh-js-bundle-v<version>.tar.gz --js-sha256 <sha256>` 并访问首页
- Then：HTTP 200，标题 `DeepSeek Harness`；`$DSH_HOME/cache/js-bundles/` 下生成了解压后的 `web/dist/index.html` 与 `plugins/`；浏览器首页正常渲染
- 截图：`06-网络地址启动首页.png`

## 截图约定

所有截图保存在 `.claude/ai-auto/tests/run/tests/e2e/specs/dsh-rs/web/关键截图/`，每个完成的用户操作截一张图；测试结果写入同目录 `结果-js-root-flow.md`。