//! DeepSeek Harness 桌面端外壳（Tauri）。
//!
//! 职责边界：
//! 1. 启动 Rust Host 子进程（`dsh web --host 127.0.0.1 --port 0 --ready-file ...`）；
//! 2. 等待 Host 的 ready 文件，读取其实际监听地址；
//! 3. 在主 WebView 中加载 Host 提供的 Web UI（与浏览器访问的是同一页面、同一 HTTP/WebSocket 协议）；
//! 4. 应用退出时结束自己启动的 Host 进程并清理临时目录。
//!
//! 不包含任何业务逻辑：会话、模型、插件、存储等全部由 Rust Host 负责。
//! 前端资源（`dist/web`）来自 deepseek-harness-rs-js 仓库，由 Host 通过 `--js-dir` 提供。

use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use serde::Deserialize;
use tauri::{Manager, RunEvent, WebviewUrl, WebviewWindowBuilder};

const READY_TIMEOUT_SECS: u64 = 60;
const POLL_INTERVAL_MS: u64 = 50;

struct HostState {
    child: Option<Child>,
    ready_dir: Option<PathBuf>,
}

#[derive(Debug, Deserialize)]
struct ReadyFile {
    version: u32,
    pid: u32,
    url: String,
}

struct StartedHost {
    child: Child,
    ready_dir: PathBuf,
    url: String,
}

fn unix_ms() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis())
        .unwrap_or_default()
}

fn log_dir() -> PathBuf {
    if let Some(dir) = std::env::var_os("DSH_TAURI_LOG_DIR") {
        return PathBuf::from(dir);
    }
    #[cfg(windows)]
    {
        if let Some(local) = std::env::var_os("LOCALAPPDATA") {
            return PathBuf::from(local)
                .join("DeepSeek Harness Tauri")
                .join("logs");
        }
    }
    std::env::temp_dir().join("dsh-desktop-tauri-logs")
}

/// 启动日志：只追加，不抛错（日志不可写不影响启动）。
fn log_line(message: &str) {
    let dir = log_dir();
    let _ = fs::create_dir_all(&dir);
    if let Ok(mut file) = OpenOptions::new()
        .create(true)
        .append(true)
        .open(dir.join("desktop.log"))
    {
        let _ = writeln!(file, "[{}] {}", unix_ms(), message);
    }
}

fn host_exe_names() -> &'static [&'static str] {
    #[cfg(windows)]
    {
        &["dsh.exe", "deepseek-harness-rs.exe"]
    }
    #[cfg(not(windows))]
    {
        &["dsh", "deepseek-harness-rs"]
    }
}

fn exe_dir() -> PathBuf {
    std::env::current_exe()
        .ok()
        .and_then(|path| path.parent().map(Path::to_path_buf))
        .unwrap_or_else(|| PathBuf::from("."))
}

/// 查找 dsh Host 可执行文件。
///
/// 优先级：`DSH_HOST_EXE` 环境变量 > 桌面端旁 `host/` 或同级目录 > 官方安装目录
/// > `DSH_RS_REPO` 的 target 目录（开发用） > PATH。
fn find_host_exe() -> Option<PathBuf> {
    if let Some(path) = std::env::var_os("DSH_HOST_EXE").map(PathBuf::from) {
        if path.is_file() {
            return Some(path);
        }
    }

    let dir = exe_dir();
    let mut candidates: Vec<PathBuf> = Vec::new();
    for name in host_exe_names() {
        candidates.push(dir.join("host").join(name));
        candidates.push(dir.join(name));
    }
    #[cfg(windows)]
    {
        for drive in ["D:", "C:"] {
            candidates.push(PathBuf::from(format!(
                "{drive}\\Program Files (x86)\\DeepSeek Harness-rs\\core\\deepseek-harness-rs.exe"
            )));
        }
    }
    #[cfg(not(windows))]
    {
        for root in ["/opt", "/usr/local/lib"] {
            candidates.push(
                PathBuf::from(root)
                    .join("deepseek-harness-rs")
                    .join("core")
                    .join("deepseek-harness-rs"),
            );
        }
    }
    if let Some(repo) = std::env::var_os("DSH_RS_REPO").map(PathBuf::from) {
        for profile in ["release", "debug"] {
            for name in host_exe_names() {
                candidates.push(repo.join("target").join(profile).join(name));
            }
        }
    }
    if let Some(path) = candidates.into_iter().find(|path| path.is_file()) {
        return Some(path);
    }

    let path_var = std::env::var_os("PATH")?;
    for dir in std::env::split_paths(&path_var) {
        for name in host_exe_names() {
            let candidate = dir.join(name);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }
    None
}

fn is_js_root(path: &Path) -> bool {
    path.join("dist").join("web").join("index.html").is_file()
}

/// 查找 JS 资产根目录（需包含 `dist/web/index.html`）。
///
/// 优先级：`DSH_JS_DIR` 环境变量 > 桌面端旁边的 `js/`、`web/` 或同级目录
/// > 可执行文件祖先目录（开发检出：`desktop_tauri/src-tauri/target/debug/…` 向上即仓库根）。
fn find_js_dir() -> Option<PathBuf> {
    if let Some(path) = std::env::var_os("DSH_JS_DIR").map(PathBuf::from) {
        if is_js_root(&path) {
            return Some(path);
        }
    }
    let dir = exe_dir();
    for candidate in [dir.join("js"), dir.join("web"), dir.clone()] {
        if is_js_root(&candidate) {
            return Some(candidate);
        }
    }
    for ancestor in dir.ancestors() {
        if is_js_root(ancestor) {
            return Some(ancestor.to_path_buf());
        }
    }
    None
}

fn read_log_tail(path: &Path) -> String {
    fs::read_to_string(path)
        .map(|text| {
            let lines: Vec<&str> = text.lines().rev().take(20).collect();
            lines.into_iter().rev().collect::<Vec<_>>().join("\n")
        })
        .unwrap_or_default()
}

/// 启动 Host 子进程并等待 ready 文件给出监听地址。
fn start_host(host_exe: &Path, js_dir: &Path) -> Result<StartedHost, String> {
    let run_id = format!("{}-{}", std::process::id(), unix_ms());
    let ready_dir = std::env::temp_dir().join(format!("dsh-tauri-ready-{run_id}"));
    fs::create_dir_all(&ready_dir).map_err(|error| format!("创建 ready 目录失败: {error}"))?;
    let ready_file = ready_dir.join("ready.json");
    let host_log = ready_dir.join("host.log");

    let mut command = Command::new(host_exe);
    command
        .arg("web")
        .arg("--host")
        .arg("127.0.0.1")
        .arg("--port")
        .arg("0")
        .arg("--no-open")
        .arg("--js-dir")
        .arg(js_dir)
        .arg("--ready-file")
        .arg(&ready_file)
        .arg("--stdio-log")
        .arg(&host_log)
        .current_dir(host_exe.parent().unwrap_or_else(|| Path::new(".")))
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        command.creation_flags(CREATE_NO_WINDOW);
    }

    let mut child = command
        .spawn()
        .map_err(|error| format!("启动 dsh Host 失败 ({}): {error}", host_exe.display()))?;

    let deadline = Instant::now() + Duration::from_secs(READY_TIMEOUT_SECS);
    loop {
        if ready_file.is_file() {
            let bytes =
                fs::read(&ready_file).map_err(|error| format!("读取 ready 文件失败: {error}"))?;
            let ready: ReadyFile = serde_json::from_slice(&bytes)
                .map_err(|error| format!("ready 文件格式错误: {error}"))?;
            if ready.version != 1 || ready.pid != child.id() {
                let _ = child.kill();
                let _ = child.wait();
                return Err(format!(
                    "ready 文件与子进程不匹配 (version={}, pid={}, child={})",
                    ready.version,
                    ready.pid,
                    child.id()
                ));
            }
            return Ok(StartedHost {
                child,
                ready_dir,
                url: ready.url,
            });
        }
        if let Ok(Some(status)) = child.try_wait() {
            let tail = read_log_tail(&host_log);
            return Err(format!("dsh Host 在就绪前退出: {status}\n{tail}"));
        }
        if Instant::now() >= deadline {
            let _ = child.kill();
            let _ = child.wait();
            let tail = read_log_tail(&host_log);
            return Err(format!(
                "等待 dsh Host 就绪超时 ({READY_TIMEOUT_SECS}s)\n{tail}"
            ));
        }
        std::thread::sleep(Duration::from_millis(POLL_INTERVAL_MS));
    }
}

fn cleanup_host(handle: &tauri::AppHandle) {
    if let Some(state) = handle.try_state::<Mutex<HostState>>() {
        if let Ok(mut guard) = state.lock() {
            if let Some(mut child) = guard.child.take() {
                let _ = child.kill();
                let _ = child.wait();
            }
            if let Some(dir) = guard.ready_dir.take() {
                let _ = fs::remove_dir_all(dir);
            }
        }
    }
}

/// 启动 Host，然后把主窗口导航到 Host 提供的 Web UI。
fn launch_desktop(handle: &tauri::AppHandle) -> Result<(), String> {
    let host_exe = find_host_exe()
        .ok_or_else(|| "找不到 dsh Host 可执行文件（可用 DSH_HOST_EXE 指定）".to_string())?;
    let js_dir = find_js_dir().ok_or_else(|| {
        "找不到 JS 资产目录（需包含 dist/web/index.html，可用 DSH_JS_DIR 指定）".to_string()
    })?;
    log_line(&format!("host exe: {}", host_exe.display()));
    log_line(&format!("js dir: {}", js_dir.display()));

    let started = start_host(&host_exe, &js_dir)?;
    log_line(&format!(
        "host ready: pid={} url={}",
        started.child.id(),
        started.url
    ));

    {
        let state = handle.state::<Mutex<HostState>>();
        let mut guard = state
            .lock()
            .map_err(|_| "Host 状态锁失败".to_string())?;
        guard.child = Some(started.child);
        guard.ready_dir = Some(started.ready_dir);
    }

    let url = tauri::Url::parse(&started.url)
        .map_err(|error| format!("Host URL 无效 {}: {error}", started.url))?;
    WebviewWindowBuilder::new(handle, "main", WebviewUrl::External(url))
        .title("DeepSeek Harness")
        .inner_size(1440.0, 900.0)
        .min_inner_size(800.0, 560.0)
        .build()
        .map_err(|error| format!("创建主窗口失败: {error}"))?;
    log_line("main window created");
    Ok(())
}

fn main() {
    let _ = fs::create_dir_all(log_dir());
    log_line("desktop shell starting");

    tauri::Builder::default()
        .setup(|app| {
            app.manage(Mutex::new(HostState {
                child: None,
                ready_dir: None,
            }));
            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                if let Err(error) = launch_desktop(&handle) {
                    log_line(&format!("startup failed: {error}"));
                    eprintln!("[dsh-desktop] startup failed: {error}");
                    cleanup_host(&handle);
                    handle.exit(1);
                }
            });
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application")
        .run(|app_handle, event| {
            if let RunEvent::Exit = event {
                cleanup_host(app_handle);
            }
        });
}