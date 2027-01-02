// 前端完整构建入口（rs-js 根目录：npm run build --prefix web）：
//   1) 官方 rc.2 壳构建：在 dsh-rs 里执行 pnpm --filter @deepseek-ai/dsh-web-frontend run build，复制 apps/web/dist → dist/web（index.html、assets/）
//   2) 铺官方预编译基线插件：vendor/deepseek-harness/prebuilt/plugins/* → dist/web/plugins/
//   3) 叠加 web/src/runtime-plugins 覆盖并重写 plugins/manifest.json
//   4) 从 vendor-src 构建侧栏 vendor 资源 → plugins/dsh-sidebar-workbench-suite/lib/ 与 dist/web/plugins/docx-preview-runtime.js
//   5) 重建官方插件包（dsh-rs 源码重建产物）并移除同 id 静态条目
//   6) 自检内置插件声明的客户端资源齐全，缺文件直接构建失败
// 注：官方 rc.2 壳（dsh-rs/apps/web + boot-client.ts assertEntriesActive）已原生隔离非必需插件失败，
// 旧版壳的可选插件启动补丁不再适用也不再执行。
//
// 全部编译产物都落在 rs-js/dist/ 下，每个产物一个目录：dist/web/（前端成品）。
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
    env: { ...process.env },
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

function filterOfficialConflicts() {
  const officialPath = path.join(repoRoot, 'plugins/official-plugins.json');
  if (!fs.existsSync(officialPath)) return;
  const official = new Set(JSON.parse(fs.readFileSync(officialPath, 'utf8')).entries.map((e) => e.name));
  // 官方 0.4.0-rc.2 已移除 / 改名的旧插件 id（见 docs/p0/runtime-plugins-mapping.md 处置=退役）：
  // 继续作为静态条目加载会与官方 rc.2 客户端重复注册服务（如 sessions/workspaces）并阻断启动。
  const retired = new Set([
    '@deepseek-ai/dsh-client-runtime',
    '@deepseek-ai/dsh-client-ui-remote-connection',
    // 旧版静态设置分区：官方 rc.2 设置对话框只保留通用设置/模型/Agent 预设/远程连接，
    // 这些私有插件不再向设置对话主导航注入额外分区。
    '@deepseek-ai/dsh-client-ui-workbench',
    '@deepseek-ai/dsh-client-ui-settings-skill-revisions',
    '@deepseek-ai/dsh-client-ui-settings-capabilities',
    '@deepseek-ai/dsh-client-ui-settings-tool-discovery',
    '@deepseek-ai/dsh-client-ui-dsh-rs',
  ]);
  const manifestPath = path.join(distWeb, 'plugins', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const removed = [];
  const retiredRemoved = [];
  const legacyRemoved = [];
  manifest.entries = manifest.entries.filter((entry) => {
    if (retired.has(entry.id)) {
      retiredRemoved.push(entry.id);
      return false;
    }
    if (!official.has(entry.id)) {
      // 官方 rc.2 客户端插件全部由官方 bundle 动态提供；prebuilt 里残余的私有/旧静态条目
      // 继续注入会因依赖旧 runtime 模块而产生启动 warning/error，且不属于官方界面。
      legacyRemoved.push(entry.id);
      return false;
    }
    removed.push(entry.id);
    return false;
  });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + String.fromCharCode(10));
  console.log(`  官方优先：${removed.length} 条同 id 静态条目改由官方包动态提供（${removed.join(', ') || '无'}）`);
  console.log(`  退役过滤：${retiredRemoved.length} 条 rc.2 已移除的静态条目不再加载（${retiredRemoved.join(', ') || '无'}）`);
  console.log(`  遗留静态条目移除：${legacyRemoved.length} 条（${legacyRemoved.join(', ') || '无'}）`);
}

console.log('[1/7] 官方 rc.2 前端壳构建（dsh-rs/apps/web：pnpm --filter @deepseek-ai/dsh-web-frontend run build）-> dist/web');
const officialRepo = path.join(repoRoot, 'dsh-rs');
const officialShellDist = path.join(officialRepo, 'apps', 'web', 'dist');
const dshRsPackage = JSON.parse(fs.readFileSync(path.join(officialRepo, 'package.json'), 'utf8'));
// 官方客户端构建环境：品牌 logo/wordmark、页面标题、版本号与 commit 都通过
// DSH_CLIENT_* 在构建期注入；缺少本环境会退化成 "DSH Local Build" 且品牌 slot 不注册。
const officialClientEnv = {
  ...process.env,
  DSH_CLIENT_BUILD_PROFILE: 'official',
  DSH_CLIENT_TITLE: 'DeepSeek Harness',
  DSH_CLIENT_VERSION: process.env.DSH_CLIENT_VERSION || dshRsPackage.version,
  DSH_CLIENT_COMMIT_HASH: process.env.DSH_CLIENT_COMMIT_HASH || '327753d',
};
const clientProfileStamp = path.join(repoRoot, 'dist', 'build', 'official-client-profile.json');
const wantedProfile = JSON.stringify({
  DSH_CLIENT_BUILD_PROFILE: officialClientEnv.DSH_CLIENT_BUILD_PROFILE,
  DSH_CLIENT_TITLE: officialClientEnv.DSH_CLIENT_TITLE,
  DSH_CLIENT_VERSION: officialClientEnv.DSH_CLIENT_VERSION,
  DSH_CLIENT_COMMIT_HASH: officialClientEnv.DSH_CLIENT_COMMIT_HASH,
});
const brandClient = path.join(officialRepo, 'packages', 'client', 'ui-brand-official', 'lib', 'client.js');
const profileReady =
  fs.existsSync(clientProfileStamp) &&
  fs.existsSync(brandClient) &&
  fs.readFileSync(clientProfileStamp, 'utf8') === wantedProfile;
if (!profileReady) {
  console.log('  构建官方客户端插件库（dsh-rs: pnpm run build:lib:client，DSH_CLIENT_PROFILE=official）');
  fs.mkdirSync(path.dirname(clientProfileStamp), { recursive: true });
  execFileSync(process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm', ['run', 'build:lib:client'], {
    cwd: officialRepo,
    env: officialClientEnv,
    shell: process.platform === 'win32',
    stdio: 'inherit',
  });
  fs.writeFileSync(clientProfileStamp, wantedProfile);
}
execFileSync(process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm', ['--filter', '@deepseek-ai/dsh-web-frontend', 'run', 'build'], {
  cwd: officialRepo,
  env: officialClientEnv,
  shell: process.platform === 'win32',
  stdio: 'inherit',
});
if (!fs.existsSync(officialShellDist)) {
  console.error(`官方前端壳构建产物缺失：${officialShellDist}`);
  process.exit(1);
}
fs.rmSync(distWeb, { recursive: true, force: true });
fs.mkdirSync(distWeb, { recursive: true });
fs.cpSync(officialShellDist, distWeb, { recursive: true });

console.log('[2/7] stage 预编译基线插件 -> dist/web/plugins');
fs.mkdirSync(path.join(distWeb, 'plugins'), { recursive: true });
if (fs.existsSync(prebuilt)) {
  for (const name of fs.readdirSync(prebuilt)) {
    fs.copyFileSync(path.join(prebuilt, name), path.join(distWeb, 'plugins', name));
  }
}
if (!fs.existsSync(path.join(distWeb, 'plugins', 'manifest.json'))) {
  fs.writeFileSync(path.join(distWeb, 'plugins', 'manifest.json'), JSON.stringify({ entries: [], dependencies: {} }, null, 2) + '\n');
}

console.log('[3/7] 叠加 runtime-plugins 覆盖并重写 manifest');
execFileSync(process.execPath, [path.join(webRoot, 'scripts/build-runtime-plugins.mjs')], { stdio: 'inherit' });

console.log('[4/7] 构建侧栏 vendor 资源（tools/build_sidebar_assets.py）-> plugins/dsh-sidebar-workbench-suite/lib + dist/web/plugins/docx-preview-runtime.js');
ensureSidebarDependencies();
execFileSync('python3', [path.join(repoRoot, 'tools/build_sidebar_assets.py'), '--node-modules', sidebarModules], { stdio: 'inherit' });

console.log('[5/7] 重建官方插件包（dsh-rs 源码重建产物）-> plugins/@deepseek-ai__* + plugins/official-plugins.json');
execFileSync('python3', [path.join(repoRoot, 'tools/stage_official_plugins.py')], { stdio: 'inherit' });

console.log('[6/7] 官方优先：移除与官方包同 id 的静态 manifest 条目');
filterOfficialConflicts();

console.log('[7/7] 自检内置插件声明的客户端资源');
verifyBundledPluginAssets();

console.log(`构建完成：${path.relative(repoRoot, distWeb)}/`);