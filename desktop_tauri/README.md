# DeepSeek Harness 桌面端（Tauri）

Tauri 桌面端外壳：Rust 壳启动本机 Rust Host（`dsh web`），等待 Host 就绪后在 WebView 中加载
Host 提供的 Web UI。WebView 访问的是与浏览器完全相同的页面与 HTTP/WebSocket 协议，
不重写前端、不改 Host 业务逻辑。

## 目录结构

```
desktop_tauri/
├── ui/                     # Tauri 内嵌占位页（Host 就绪前显示）
└── src-tauri/
    ├── src/main.rs         # Rust 壳：启动 Host、等待 ready 文件、创建窗口、退出清理
    ├── tauri.conf.json
    ├── Cargo.toml
    └── icons/icon.ico
```

## 运行流程

1. `setup` 中异步启动 Host 子进程：

   ```
   dsh web --host 127.0.0.1 --port 0 --no-open --js-dir <JS_ROOT>
           --ready-file <tmp>/ready.json --stdio-log <tmp>/host.log
   ```

2. 轮询 ready 文件（每 50ms，最多 60s），校验 `version == 1` 且 `pid == 子进程 id`，读取 `url`。
3. 创建主窗口（1440×900，最小 800×560），加载 `WebviewUrl::External(url)` —— 即 Host 提供的
   `dist/web/index.html`。
4. 应用退出时结束自己启动的 Host 子进程并删除临时目录。

WebView 访问 `127.0.0.1` 属于回环请求；Host 把回环对端视作 owner，无需 `?token=` 登录参数。

## 环境变量

| 变量 | 说明 |
|---|---|
| `DSH_HOST_EXE` | dsh Host 可执行文件路径（最高优先级） |
| `DSH_JS_DIR` | JS 资产根目录（需包含 `dist/web/index.html`） |
| `DSH_RS_REPO` | deepseek-harness-rs 仓库路径（回退查找 `target/{release,debug}/dsh`） |
| `DSH_TAURI_LOG_DIR` | 启动日志目录（默认 `%LOCALAPPDATA%\DeepSeek Harness Tauri\logs`） |

未设置时的自动查找：

- Host：`<exe>/host/dsh.exe`、`<exe>/dsh.exe`、官方安装目录、`DSH_RS_REPO` 的 target、PATH
- JS：`<exe>/js`、`<exe>/web`、`<exe>`，再沿祖先目录寻找 `dist/web/index.html`
  （开发检出的 `desktop_tauri/src-tauri/target/debug/…` 会直接命中仓库根）

## 构建

需要 Rust 1.97.1 与 WebView2 运行时（Windows 11 自带）。

```powershell
# 1) 构建 dsh Host（在 deepseek-harness-rs 仓库）
cargo build -p dsh-host-cli --bin dsh

# 2) 构建桌面壳（在 desktop_tauri/src-tauri）
cargo build
# 产物: target/debug/dsh-desktop-tauri.exe
```

打包安装包（可选）：`npm install` 后 `npm run tauri build`（需要 Tauri CLI 与打包工具链）。

## 启动

```powershell
$env:DSH_HOST_EXE = "<dsh-rs 仓库>\target\debug\dsh.exe"
.\src-tauri\target\debug\dsh-desktop-tauri.exe
```

启动日志位于 `%LOCALAPPDATA%\DeepSeek Harness Tauri\logs\desktop.log`，Host 就绪后会记录
`host ready: pid=<id> url=http://127.0.0.1:<port>`；随后主窗口加载该 URL 的 Web UI。

## 范围与限制

- 仅桌面壳：不包含业务逻辑，UI 与 Web 版一致（同一套 `dist/web` 与 Host）。
- 关闭主窗口即退出应用，并结束本应用启动的 Host 进程（与 Flutter 版“关闭窗口保留后台”不同）。
- 尚未实现：托盘、自动更新、原生文件对话框、系统通知等桌面增强。

> AI生成
