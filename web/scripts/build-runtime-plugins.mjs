// 把 web/src/runtime-plugins 下的运行时插件覆盖文件同步进前端成品，并重写 plugins/manifest.json：
//   1) 复制 src/runtime-plugins/*.js 覆盖到 <repo>/dist/web/plugins/
//   2) 合并 src/runtime-plugin-manifest.json 的 entries / dependencies
//   3) manifest.rev = rust-v<web/package.json version>，每个 entry.rev = 文件 sha256 前 16 位
//
// 产物目录：rs-js/dist/web/plugins（前端成品根 = rs-js/dist/web，见 vite.config.ts build.outDir）。
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(webRoot, '..');
const root = path.join(webRoot, 'src/runtime-plugins');
const out = path.join(repoRoot, 'dist/web/plugins');

export function buildRuntimePlugins() {
  if (!fs.existsSync(out)) {
    throw new Error(`产物目录不存在：${out}（请先执行 vite build / npm run build）`);
  }
  for (const name of fs.readdirSync(root).filter((n) => n.endsWith('.js'))) {
    fs.copyFileSync(path.join(root, name), path.join(out, name));
  }
  const file = path.join(out, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
  const additions = JSON.parse(fs.readFileSync(path.join(webRoot, 'src/runtime-plugin-manifest.json'), 'utf8'));
  for (const entry of additions.entries) {
    const found = manifest.entries.findIndex((item) => item.id === entry.id);
    if (found < 0) manifest.entries.push(entry);
    else manifest.entries[found] = { ...manifest.entries[found], ...entry };
  }
  for (const entry of manifest.entries) {
    entry.inject = [...new Set([...entry.inject, ...(additions.dependencies[entry.id] || [])])];
  }
  manifest.rev = 'rust-v' + JSON.parse(fs.readFileSync(path.join(webRoot, 'package.json'), 'utf8')).version;
  for (const entry of manifest.entries) {
    const rel = entry.url.startsWith('/') ? entry.url.slice(1) : entry.url;
    entry.rev = crypto.createHash('sha256').update(fs.readFileSync(path.join(repoRoot, 'dist/web', rel))).digest('hex').slice(0, 16);
  }
  fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + String.fromCharCode(10));
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = buildRuntimePlugins();
  console.log(`runtime plugins synced -> ${path.relative(repoRoot, out)} (${manifest.entries.length} entries, rev=${manifest.rev})`);
}