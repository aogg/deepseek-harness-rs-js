#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 dsh-rs/ 源码重建出来的官方包整理成 JS_ROOT/plugins 可物化的插件包。

规则（官方优先）：
  - 只消费 dsh-rs/（官方 0.4.0-rc.2 兼容工作副本）的构建产物，不读只读基线 dsh/，也不读 npm 预编译产物；
  - 收录 dsh.client.platform == "web" 的客户端包，以及声明 dsh.bundle.patch 的宿主 bundle 包；
  - 每个包输出到 plugins/<slug>/（slug = @deepseek-ai__<name>，package.json + lib + locale + *.yml + presets），
    宿主 materialize_bundled 会把 JS_ROOT/plugins/<dir> 物化进 profile 的 node_modules/<包名>；
  - 默认启用范围取官方 web-app / base bundle 的 cordis.patch.yml 名单（行 name 命中官方包名），
    写入 plugins/official-plugins.json，供宿主决定哪些包默认进 entries。

用法：python3 tools/stage_official_plugins.py [--check]
  --check  只校验产物是否齐全并打印统计，不写文件
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
DSH_RS = ROOT / "dsh-rs"
PLUGINS = ROOT / "plugins"
META = PLUGINS / "official-plugins.json"
STAGED_PREFIX = "@deepseek-ai__"

# 官方 web 面默认启用的 bundle patch（顺序与官方 profile 模板一致）
DEFAULT_BUNDLE_PATCHES = (
    "packages/bundle/base/cordis.patch.yml",
    "packages/bundle/web-app/cordis.patch.yml",
)

SKIP_TOP_DIRS = {"src", "tests", "node_modules", ".turbo"}


def read_json(path: pathlib.Path):
    return json.loads(path.read_text(encoding="utf-8"))


def slug_of(name: str) -> str:
    return "@deepseek-ai__" + name.split("/", 1)[1]


def iter_packages():
    for package_json in sorted(DSH_RS.glob("packages/*/*/package.json")):
        if "node_modules" in package_json.parts:
            continue
        try:
            manifest = read_json(package_json)
        except Exception:
            continue
        if not isinstance(manifest.get("name"), str):
            continue
        yield package_json.parent, manifest


def client_entry_file(package_dir: pathlib.Path, manifest: dict) -> str | None:
    exports = manifest.get("exports")
    if not isinstance(exports, dict):
        return None
    client = exports.get("./client")
    candidates = []
    if isinstance(client, str):
        candidates.append(client)
    elif isinstance(client, dict):
        for key in ("default", "import", "browser", "node"):
            value = client.get(key)
            if isinstance(value, str):
                candidates.append(value)
    for relative in candidates:
        rel = relative[2:] if relative.startswith("./") else relative
        if (package_dir / rel).is_file():
            return rel
    return None


def bundle_patch_files(manifest: dict) -> list[str]:
    patch = ((manifest.get("dsh") or {}).get("bundle") or {}).get("patch")
    if isinstance(patch, str):
        return [patch]
    if isinstance(patch, list):
        return [item for item in patch if isinstance(item, str)]
    return []


def default_enabled_names() -> set[str]:
    """解析官方 base/web-app bundle patch：name 命中官方客户端包名的行即默认启用。"""
    names: set[str] = set()
    for relative in DEFAULT_BUNDLE_PATCHES:
        path = DSH_RS / relative
        if not path.is_file():
            continue
        lines = [
            re.sub(r"!!js\s.*", "js-expr", line)
            for line in path.read_text(encoding="utf-8").splitlines()
            if not line.lstrip().startswith("#")
        ]
        for line in lines:
            match = re.match(r"^\s*(?:-\s*)?name:\s*['\"]?(@deepseek-ai/[A-Za-z0-9._/-]+)['\"]?", line)
            if match:
                names.add(match.group(1))
    return names


def collect_entries() -> tuple[list[dict], dict]:
    roster = default_enabled_names()
    entries = []
    problems = []
    for package_dir, manifest in iter_packages():
        name = manifest["name"]
        dsh = manifest.get("dsh") or {}
        client = dsh.get("client") or {}
        is_client = client.get("platform") == "web"
        patches = bundle_patch_files(manifest) if dsh.get("bundle") else []
        is_bundle = bool(patches)
        if not is_client and not is_bundle:
            continue
        if is_client and client_entry_file(package_dir, manifest) is None:
            problems.append(f"{name}: dsh.client 声明了 web，但没有构建出 exports['./client'] 产物")
            continue
        if is_bundle:
            missing = [p for p in patches if not (package_dir / p).is_file()]
            if missing:
                problems.append(f"{name}: bundle patch 缺失 {', '.join(missing)}")
                continue
            if not (package_dir / "lib" / "index.js").is_file():
                problems.append(f"{name}: bundle 包缺少 lib/index.js")
                continue
        entries.append(
            {
                "name": name,
                "packageDir": package_dir,
                "dir": slug_of(name),
                "version": manifest.get("version"),
                "kind": "both" if (is_client and is_bundle) else ("client" if is_client else "bundle"),
                "defaultEnabled": name in roster,
                "clientEntry": client_entry_file(package_dir, manifest) if is_client else None,
                "bundlePatches": patches if is_bundle else [],
                "source": "dsh-rs",
            }
        )
    stats = {
        "total": len(entries),
        "client": sum(1 for e in entries if e["kind"] in ("client", "both")),
        "bundle": sum(1 for e in entries if e["kind"] in ("bundle", "both")),
        "defaultEnabled": sum(1 for e in entries if e["defaultEnabled"]),
    }
    return entries, {"stats": stats, "problems": problems}




def copy_runtime_tree(source: pathlib.Path, dest: pathlib.Path) -> None:
    """复制运行期需要的文件：跳过 sourcemap、类型声明目录和 tsbuildinfo（仅构建期使用）。"""
    for path in source.rglob("*"):
        rel = path.relative_to(source)
        if any(part in ("types", "node_modules") for part in rel.parts):
            continue
        if path.is_file() and (path.suffix in (".map", ".tsbuildinfo") or path.name.endswith(".d.ts")):
            continue
        target = dest / rel
        if path.is_dir():
            target.mkdir(parents=True, exist_ok=True)
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, target)

def stage(entries: list[dict]) -> None:
    PLUGINS.mkdir(parents=True, exist_ok=True)
    for stale in PLUGINS.glob(STAGED_PREFIX + "*"):
        shutil.rmtree(stale)
    for entry in entries:
        name = entry["name"]
        package_dir = entry.pop("packageDir")
        dest = PLUGINS / entry["dir"]
        dest.mkdir(parents=True, exist_ok=True)
        shutil.copy2(package_dir / "package.json", dest / "package.json")
        for top in package_dir.iterdir():
            if top.name in SKIP_TOP_DIRS or top.name == "package.json":
                continue
            if top.is_file():
                if top.suffix in (".yml", ".yaml") or top.name == "LICENSE":
                    shutil.copy2(top, dest / top.name)
            elif top.is_dir() and top.name in ("lib", "locale", "presets", "assets"):
                copy_runtime_tree(top, dest / top.name)
        # bundle patch 可能指向根目录下任意相对路径（如 ./cordis.patch.yml），上面已复制 *.yml


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()

    entries, report = collect_entries()
    if report["problems"]:
        print("[stage_official_plugins] 产物不完整：", file=sys.stderr)
        for problem in report["problems"][:40]:
            print(f"  - {problem}", file=sys.stderr)
        return 1
    if not entries:
        print("[stage_official_plugins] dsh-rs/ 下没有已构建的官方插件包（先在 dsh-rs 执行官方构建）", file=sys.stderr)
        return 1
    meta = {
        "schema": "dsh-rs-official-plugins@1",
        "officialVersion": read_json(DSH_RS / "package.json").get("version"),
        "source": "dsh-rs（源码重建，非 npm 预编译）",
        **report,
        "entries": sorted(entries, key=lambda e: e["name"]),
    }
    if args.check:
        print(json.dumps(meta["stats"], ensure_ascii=False))
        return 0
    stage(entries)
    META.parent.mkdir(parents=True, exist_ok=True)
    META.write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"official plugins staged -> {PLUGINS.relative_to(ROOT)}/{STAGED_PREFIX}* ({json.dumps(meta['stats'], ensure_ascii=False)})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
