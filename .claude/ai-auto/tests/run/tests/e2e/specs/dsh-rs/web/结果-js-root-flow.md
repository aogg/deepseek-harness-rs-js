# E2E 测试结果：dsh-rs 独立 JS 仓库加载流程

- 执行时间：2026-12-22T04:38:45.272Z
- 测试脚本：tests/e2e/specs/dsh-rs/web/js-root-flow.spec.cjs
- 浏览器：Playwright 无头 Chromium（/opt/vm/preinstall/ms-playwright/chromium-1169/chrome-linux/chrome）
- dsh 二进制：/home/user/Doubao/chats/38461371115827970/target/debug/dsh
- JS 仓库：/home/user/deepseek-harness-rs-js

| 场景 | 结果 | 耗时 | 说明 |
| --- | --- | --- | --- |
| S1 --js-dir 本地目录启动 + 首页/插件中心交互 | PASS | 5632ms | port=59101, home=/tmp/dsh-e2e-jsdir-TK0Xav |
| S2 DSH_JS_DIR 环境变量启动 | PASS | 4915ms | port=59102, home=/tmp/dsh-e2e-env-r0v1Ex |
| S3 settings.json jsBundle.dir 配置启动 | PASS | 4997ms | port=59103, home=/tmp/dsh-e2e-settings-JVlPmj |
| S4 --js-url 网络地址 + sha256 加载格式 B 压缩包 | PASS | 7063ms | bundle=dsh-js-bundle-v0.1.3-alpha.38.tar.gz, sha256=e2a56d35a1b5..., home=/tmp/dsh-e2e-url-3BETEC |

## 关键截图

- `关键截图/01-首页加载完成.png`
- `关键截图/02-插件中心打开.png`
- `关键截图/03-返回会话.png`
- `关键截图/04-环境变量启动首页.png`
- `关键截图/05-settings配置启动首页.png`
- `关键截图/06-网络地址启动首页.png`

## 详细输出

### S1 --js-dir 本地目录启动 + 首页/插件中心交互 — PASS

```
port=59101, home=/tmp/dsh-e2e-jsdir-TK0Xav
```

### S2 DSH_JS_DIR 环境变量启动 — PASS

```
port=59102, home=/tmp/dsh-e2e-env-r0v1Ex
```

### S3 settings.json jsBundle.dir 配置启动 — PASS

```
port=59103, home=/tmp/dsh-e2e-settings-JVlPmj
```

### S4 --js-url 网络地址 + sha256 加载格式 B 压缩包 — PASS

```
bundle=dsh-js-bundle-v0.1.3-alpha.38.tar.gz, sha256=e2a56d35a1b5..., home=/tmp/dsh-e2e-url-3BETEC
```
