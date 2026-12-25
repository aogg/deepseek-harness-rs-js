// 前端完整构建入口（rs-js 根目录：npm run build --prefix web）：
//   1) vite build：用 vendor/deepseek-harness/ 里的官方包源码编译前端壳 → dist/web（index.html、assets/）
//   2) 铺官方预编译基线插件：vendor/deepseek-harness/prebuilt/plugins/* → dist/web/plugins/
//   3) 叠加 web/src/runtime-plugins 覆盖并重写 plugins/manifest.json
//   4) 从 vendor-src 构建侧栏 vendor 资源 → plugins/dsh-sidebar-workbench-suite/lib/ 与 dist/web/plugins/docx-preview-runtime.js
//   5) 给壳 bundle 打可选插件启动补丁（tools/patch_optional_plugin_boot.py）
//   6) 自检内置插件声明的客户端资源齐全，缺文件直接构建失败
//
// 全部编译产物都落在 rs-js/dist/ 下，每个产物一个目录：dist/web/（前端成品）。
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(webRoot, '..');
const distWeb = path.join(repoRoot, 'dist', 'web');
const prebuilt = path.join(repoRoot, 'vendor/deepseek-harness/prebuilt/plugins');
const sidebarRoot = path.join(repoRoot, 'plugins/dsh-sidebar-workbench-suite');
const sidebarSources = path.join(sidebarRoot, 'vendor-src');
// 依赖装在 dist/build 下而不是 vendor-src 内：plugins/** 会原样进 bundle 与宿主 profile，
// 不能夹带 node_modules（符号链接会被打包校验拒绝，体积也会膨胀）。
const sidebarBuild = path.join(repoRoot, 'dist', 'build', 'sidebar');
const sidebarModules = path.join(sidebarBuild, 'node_modules');

function ensureSidebarDependencies() {
  // vendor-src 是独立的依赖树（自带 package-lock.json），不在根 workspaces 内：
  // 首次构建（含干净 clone / CI）时按锁文件安装到 dist/build/sidebar，已安装且锁文件未变则复用。
  fs.mkdirSync(sidebarBuild, { recursive: true });
  const sourcePackage = fs.readFileSync(path.join(sidebarSources, 'package.json'));
  const sourceLock = fs.readFileSync(path.join(sidebarSources, 'package-lock.json'));
  const stagedPackage = path.join(sidebarBuild, 'package.json');
  const stagedLock = path.join(sidebarBuild, 'package-lock.json');
  const installed =
    fs.existsSync(path.join(sidebarModules, 'esbuild', 'package.json')) &&
    fs.existsSync(stagedLock) &&
    fs.readFileSync(stagedLock).equals(sourceLock);
  fs.writeFileSync(stagedPackage, sourcePackage);
  if (installed) return;
  fs.writeFileSync(stagedLock, sourceLock);
  fs.rmSync(sidebarModules, { recursive: true, force: true });
  console.log('安装侧栏资源构建依赖（dist/build/sidebar 按 vendor-src 锁文件 npm ci）');
  execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['ci', '--no-audit', '--no-fund', '--ignore-scripts'], {
    cwd: sidebarBuild,
    env: { ...process.env, CYPRESS_INSTALL_BINARY: '0' },
    shell: process.platform === 'win32',
    stdio: 'inherit',
  });
}

function verifyBundledPluginAssets() {
  const pluginRoot = path.join(repoRoot, 'plugins');
  const problems = [];
  for (const entry of fs.readdirSync(pluginRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const manifestPath = path.join(pluginRoot, entry.name, 'package.json');
    if (!fs.existsSync(manifestPath)) continue;
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const assets = manifest?.dsh?.client?.assets;
    if (!assets || typeof assets !== 'object') continue;
    const packageRoot = path.resolve(pluginRoot, entry.name);
    for (const [assetName, relative] of Object.entries(assets)) {
      if (!/^[A-Za-z0-9_-][A-Za-z0-9._-]*\.js$/.test(assetName)) {
        problems.push(`${entry.name}: 非法资源名 ${assetName}`);
        continue;
      }
      if (typeof relative !== 'string') {
        problems.push(`${entry.name}/${assetName}: 资源路径不是字符串`);
        continue;
      }
      const resolved = path.resolve(packageRoot, relative);
      if (!resolved.startsWith(packageRoot + path.sep) || !fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        problems.push(`${entry.name}/${assetName}: 缺少 ${relative}`);
      }
    }
  }
  const docxRuntime = path.join(distWeb, 'plugins', 'docx-preview-runtime.js');
  const sidebarDocx = path.join(sidebarRoot, 'lib', 'docx.js');
  if (!fs.existsSync(docxRuntime)) {
    problems.push('dist/web/plugins/docx-preview-runtime.js 缺失');
  } else if (!fs.existsSync(sidebarDocx) || !fs.readFileSync(docxRuntime).equals(fs.readFileSync(sidebarDocx))) {
    problems.push('dist/web/plugins/docx-preview-runtime.js 与 dsh-sidebar-workbench-suite/lib/docx.js 不一致');
  }
  if (problems.length > 0) {
    console.error(`内置插件资源自检失败：\n  - ${problems.join('\n  - ')}`);
    process.exit(1);
  }
}

console.log('[1/6] vite build (官方包源码：vendor/deepseek-harness) -> dist/web');
await build({ root: webRoot, configFile: path.join(webRoot, 'vite.config.ts'), logLevel: 'info' });

console.log('[2/6] stage 预编译基线插件 -> dist/web/plugins');
fs.mkdirSync(path.join(distWeb, 'plugins'), { recursive: true });
for (const name of fs.readdirSync(prebuilt)) {
  fs.copyFileSync(path.join(prebuilt, name), path.join(distWeb, 'plugins', name));
}

console.log('[3/6] 叠加 runtime-plugins 覆盖并重写 manifest');
execFileSync(process.execPath, [path.join(webRoot, 'scripts/build-runtime-plugins.mjs')], { stdio: 'inherit' });

console.log('[4/6] 构建侧栏 vendor 资源（tools/build_sidebar_assets.py）-> plugins/dsh-sidebar-workbench-suite/lib + dist/web/plugins/docx-preview-runtime.js');
ensureSidebarDependencies();
execFileSync('python3', [path.join(repoRoot, 'tools/build_sidebar_assets.py'), '--node-modules', sidebarModules], { stdio: 'inherit' });

console.log('[5/6] 给壳 bundle 打可选插件启动补丁（tools/patch_optional_plugin_boot.py）');
execFileSync('python3', [path.join(repoRoot, 'tools/patch_optional_plugin_boot.py')], { stdio: 'inherit' });

console.log('[6/6] 自检内置插件声明的客户端资源');
verifyBundledPluginAssets();

console.log(`构建完成：${path.relative(repoRoot, distWeb)}/`);