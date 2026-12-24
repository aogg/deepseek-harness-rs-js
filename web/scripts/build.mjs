// 前端完整构建入口（rs-js 根目录：npm run build --prefix web）：
//   1) vite build：用 vendor/deepseek-harness/ 里的官方包源码编译前端壳 → dist/web（index.html、assets/）
//   2) 铺官方预编译基线插件：vendor/deepseek-harness/prebuilt/plugins/* → dist/web/plugins/
//   3) 叠加 web/src/runtime-plugins 覆盖并重写 plugins/manifest.json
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

console.log('[1/4] vite build (官方包源码：vendor/deepseek-harness) -> dist/web');
await build({ root: webRoot, configFile: path.join(webRoot, 'vite.config.ts'), logLevel: 'info' });

console.log('[2/4] stage 预编译基线插件 -> dist/web/plugins');
fs.mkdirSync(path.join(distWeb, 'plugins'), { recursive: true });
for (const name of fs.readdirSync(prebuilt)) {
  fs.copyFileSync(path.join(prebuilt, name), path.join(distWeb, 'plugins', name));
}

console.log('[3/4] 叠加 runtime-plugins 覆盖并重写 manifest');
execFileSync(process.execPath, [path.join(webRoot, 'scripts/build-runtime-plugins.mjs')], { stdio: 'inherit' });

console.log('[4/4] 给壳 bundle 打可选插件启动补丁（tools/patch_optional_plugin_boot.py）');
execFileSync('python3', [path.join(repoRoot, 'tools/patch_optional_plugin_boot.py')], { stdio: 'inherit' });

console.log(`构建完成：${path.relative(repoRoot, distWeb)}/`);