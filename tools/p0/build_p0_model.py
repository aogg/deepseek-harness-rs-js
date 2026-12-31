#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""P0-A 模型数据生成器（deepseek-harness-rs-js）。

生成目录模型的 P0-A 前置交付物（可重复运行，升级时重跑）：
  1. docs/p0/npm-client-manifest.json  —— 官方 npm 0.4.0-rc.2 的 114 个含 lib/client.js 包权威清单＋sha256
  2. docs/p0/runtime-plugins-mapping.{json,md} —— 38 个 runtime-plugins 文件逐文件映射表
  3. docs/p0/shell-8-packages.md —— 壳层 8 包 rc.2 来源落地表
  4. docs/p0/dsh-baseline.json —— dsh/ 与 dsh-rs/ 目录基线（文件数、字节、树哈希）

用法（默认路径可用参数覆盖）：
  python3 tools/p0/build_p0_model.py \
      --official-packages C:/code/dsh-官方/packages \
      --npm-dir C:/dsh-workspace/official-dsh/node_modules/@deepseek-ai
"""
import argparse
import hashlib
import io
import json
import os
import re
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
OFFICIAL_VERSION = "0.4.0-rc.2"

SHELL_VENDOR_DIRS = [
    "modules", "schema-form", "ui-attachment", "ui-primitives",
    "ui-slots", "ui-theme", "web", "web-react",
]
SHELL_EXTRA = ["store"]

# rc.2 中 npm 无独立产物、官方源码也无同名包的壳层条目（写作来源结论）
SHELL_MISSING_NOTES = {
    "web-react": "rc.2 已由 @deepseek-ai/dsh-client-ui-react（npm 产物，含 lib/client.js）取代",
    "schema-form": "rc.2 无同名包（npm 与官方源码均无）；表单能力由 ui-settings* + ui-primitives 承担",
}

# rc.2 已改名/移除的旧官方客户端入口（id → 说明）
RETIRED_IDS = {
    "@deepseek-ai/dsh-client-runtime": "rc.2 无同名包（旧 runtime 客户端壳，rc.2 由 ui-session/ui-renderer 等取代）",
    "@deepseek-ai/dsh-client-ui-remote-connection": "rc.2 改为 @deepseek-ai/dsh-client-remote-connection（lib/client.js）",
}
# 旧 manifest 里的短别名 → 正式包 id
ALIASES = {
    "connection": "@deepseek-ai/dsh-client-connection",
}


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def read_json(path):
    with io.open(path, encoding="utf-8") as f:
        return json.load(f)


def write_json(path, value):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with io.open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(value, f, ensure_ascii=False, indent=1)
        f.write("\n")


def write_text(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with io.open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def client_export_target(pkg):
    """解析 package.json exports['./client']，返回相对路径或 None。"""
    exports = pkg.get("exports")
    if not isinstance(exports, dict):
        return None
    client = exports.get("./client")
    if client is None:
        return None
    if isinstance(client, str):
        return client
    if isinstance(client, dict):
        for key in ("default", "browser", "import", "require"):
            value = client.get(key)
            if isinstance(value, str):
                return value
    return None


def scan_npm(npm_dir):
    packages = []
    for name in sorted(os.listdir(npm_dir)):
        pkg_dir = os.path.join(npm_dir, name)
        pj = os.path.join(pkg_dir, "package.json")
        if not os.path.isfile(pj):
            continue
        pkg = read_json(pj)
        full = pkg.get("name") or name
        client_js = os.path.join(pkg_dir, "lib", "client.js")
        if not os.path.isfile(client_js):
            continue
        lib_dir = os.path.join(pkg_dir, "lib")
        lib_names = os.listdir(lib_dir)
        split = sorted(
            n for n in lib_names
            if re.match(r"^client\.[A-Za-z0-9][A-Za-z0-9._-]*\.js$", n)
        )
        assets_dir = os.path.join(lib_dir, "assets")
        assets_count = 0
        assets_bytes = 0
        if os.path.isdir(assets_dir):
            for root, _dirs, files in os.walk(assets_dir):
                for fn in files:
                    assets_count += 1
                    assets_bytes += os.path.getsize(os.path.join(root, fn))
        dsh_client = ((pkg.get("dsh") or {}).get("client") or {})
        packages.append({
            "name": full,
            "version": pkg.get("version"),
            "clientFile": "lib/client.js",
            "clientBytes": os.path.getsize(client_js),
            "clientSha256": sha256_file(client_js),
            "splitChunks": split,
            "assetsFiles": assets_count,
            "assetsBytes": assets_bytes,
            "inject": dsh_client.get("inject") or [],
            "external": dsh_client.get("external") or [],
            "immediately": bool(dsh_client.get("immediately")),
            "clientExport": client_export_target(pkg),
        })
    return packages


def scan_official_clients(npm_dir):
    """所有声明了 exports['./client'] 且产物存在的官方 npm 包（含 client.browser.js 等非 client.js 形态）。"""
    out = {}
    for name in sorted(os.listdir(npm_dir)):
        pkg_dir = os.path.join(npm_dir, name)
        pj = os.path.join(pkg_dir, "package.json")
        if not os.path.isfile(pj):
            continue
        pkg = read_json(pj)
        target = client_export_target(pkg)
        if not target:
            continue
        rel = target[2:] if target.startswith("./") else target
        full = os.path.join(pkg_dir, rel.replace("/", os.sep))
        if not os.path.isfile(full):
            continue
        out[pkg.get("name") or name] = {
            "version": pkg.get("version"),
            "clientFile": rel,
            "clientSha256": sha256_file(full),
        }
    return out


def tree_digest(root):
    """确定性目录摘要：文件相对路径（/ 分隔）+ sha256，按路径排序后汇总。"""
    entries = []
    total_bytes = 0
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames.sort()
        for fn in sorted(filenames):
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root).replace(os.sep, "/")
            size = os.path.getsize(full)
            total_bytes += size
            entries.append((rel, sha256_file(full), size))
    h = hashlib.sha256()
    for rel, digest, _size in entries:
        h.update(rel.encode("utf-8"))
        h.update(b"\0")
        h.update(digest.encode("ascii"))
        h.update(b"\n")
    return {"files": len(entries), "bytes": total_bytes, "treeSha256": h.hexdigest()}


def build_runtime_plugin_mapping(repo, npm_by_id, official_clients):
    rp_dir = os.path.join(repo, "web", "src", "runtime-plugins")
    manifest_path = os.path.join(repo, "web", "src", "runtime-plugin-manifest.json")
    manifest = read_json(manifest_path)
    entries = {e["id"]: e for e in manifest.get("entries", [])}
    deps_map = manifest.get("dependencies", {})
    known_ids = set(official_clients) | set(entries)

    rows = []
    for fn in sorted(os.listdir(rp_dir)):
        if not fn.endswith(".js"):
            continue
        path = os.path.join(rp_dir, fn)
        text = open(path, encoding="utf-8", errors="replace").read()
        m = re.search(r"id:\s*[`\"']([^`\"']+)[`\"']", text[:3000])
        entry_id = m.group(1) if m else "?"
        file_sha = sha256_file(path)
        npm = npm_by_id.get(entry_id)
        official = official_clients.get(entry_id)

        if official is not None:
            equal = official["clientSha256"] == file_sha
            disposition = "回官方" if equal else "dsh-rs"
            basis = (
                "npm %s 有同名 ./client 出口（%s，sha256 相同 → rs 未改，回官方）" % (official["version"], official["clientFile"])
                if equal else
                "npm %s 有同名 ./client 出口（%s，sha256 不同 → rs 兼容改动落在 dsh-rs/，差异登记 docs/p0/dsh-rs-diff.json，官方原文留 dsh/）"
                % (official["version"], official["clientFile"])
            )
            official_pkg = entry_id
        elif entry_id in RETIRED_IDS:
            disposition = "退役"
            basis = RETIRED_IDS[entry_id]
            official_pkg = "-"
        else:
            disposition = "dsh-rs-origin"
            basis = "npm %s 的 390 个 @deepseek-ai 包中无同名 ./client（rs 私有功能）→ 入 dsh-rs-origin" % OFFICIAL_VERSION
            official_pkg = "-"

        declared = list(entries.get(entry_id, {}).get("inject") or [])
        for dep in deps_map.get(entry_id, []):
            if dep not in declared:
                declared.append(dep)
        unresolved = []
        for dep in declared:
            norm = ALIASES.get(dep, dep)
            if norm not in known_ids:
                unresolved.append(dep)
        inject_check = (
            "全部可解析（%d 项：%s）" % (len(declared), ", ".join(declared))
            if declared and not unresolved else
            ("可解析 %d 项，未解析 %d 项：%s" % (len(declared) - len(unresolved), len(unresolved), ", ".join(unresolved))
             if declared else "无声明 inject")
        )
        rows.append({
            "file": fn,
            "id": entry_id,
            "bytes": os.path.getsize(path),
            "sha256": file_sha,
            "disposition": disposition,
            "basis": basis,
            "injectCheck": inject_check,
            "officialPackage": official_pkg,
            "npmVersion": npm["version"] if npm else None,
        })
    return rows


def shell_sources(repo, npm_by_id, official_packages):
    vendor_root = os.path.join(repo, "vendor", "deepseek-harness", "packages", "client")
    rows = []
    for name in SHELL_VENDOR_DIRS + SHELL_EXTRA:
        vendor_dir = os.path.join(vendor_root, name)
        vendor_version = None
        vp = os.path.join(vendor_dir, "package.json")
        if os.path.isfile(vp):
            vendor_version = read_json(vp).get("version")
        npm_name = "@deepseek-ai/dsh-client-" + name
        npm_entry = npm_by_id.get(npm_name)
        src_dir = os.path.join(official_packages, "client", name)
        src_exists = os.path.isdir(src_dir)
        if npm_entry is not None:
            source = "npm %s 产物（%s）" % (npm_entry["version"], npm_entry["clientFile"])
            kind = "npm"
        elif src_exists:
            source = "官方 monorepo 源码（packages/client/%s，npm 无产物，需 scripts/vendor/tsconfig/pnpm catalog 构建支撑）" % name
            kind = "monorepo-src"
        else:
            note = SHELL_MISSING_NOTES.get(
                name,
                "缺失（npm 无产物且官方源码无 packages/client/%s）" % name)
            source = note
            kind = "missing"
        rows.append({
            "shellPackage": "@deepseek-ai/dsh-client-" + name,
            "vendorDir": "vendor/deepseek-harness/packages/client/" + name,
            "vendorVersion": vendor_version,
            "npmArtifact": bool(npm_entry),
            "npmVersion": npm_entry["version"] if npm_entry else None,
            "monorepoSource": "packages/client/" + name if src_exists else None,
            "decision": source,
            "kind": kind,
            "inShell8": name in SHELL_VENDOR_DIRS,
        })
    return rows


def md_escape(text):
    return str(text).replace("|", "\\|").replace("\n", " ")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--official-packages", default=r"C:\code\dsh-官方\packages")
    ap.add_argument("--npm-dir", default=r"C:\dsh-workspace\official-dsh\node_modules\@deepseek-ai")
    args = ap.parse_args()

    repo = REPO
    out_dir = os.path.join(repo, "docs", "p0")
    npm_packages = scan_npm(args.npm_dir)
    npm_by_id = {p["name"]: p for p in npm_packages}
    official_clients = scan_official_clients(args.npm_dir)
    split_pkgs = [p["name"] for p in npm_packages if p["splitChunks"]]
    asset_pkgs = [p["name"] for p in npm_packages if p["assetsFiles"] > 0]

    manifest_doc = {
        "schema": "dsh-rs-p0-npm-client-manifest@1",
        "officialVersion": OFFICIAL_VERSION,
        "source": "@deepseek-ai/* npm 0.4.0-rc.2（含 lib/client.js 的包，权威验收口径）",
        "total": len(npm_packages),
        "summary": {
            "withSplitChunks": len(split_pkgs),
            "withAssets": len(asset_pkgs),
            "totalClientBytes": sum(p["clientBytes"] for p in npm_packages),
        },
        "splitChunkPackages": split_pkgs,
        "assetsPackages": asset_pkgs,
        "packages": npm_packages,
    }
    write_json(os.path.join(out_dir, "npm-client-manifest.json"), manifest_doc)

    mapping = build_runtime_plugin_mapping(repo, npm_by_id, official_clients)
    write_json(os.path.join(out_dir, "runtime-plugins-mapping.json"), {
        "schema": "dsh-rs-p0-runtime-plugins-mapping@1",
        "officialVersion": OFFICIAL_VERSION,
        "dispositions": ["回官方", "dsh-rs", "dsh-rs-origin", "退役"],
        "total": len(mapping),
        "summary": {
            d: sum(1 for r in mapping if r["disposition"] == d)
            for d in ["回官方", "dsh-rs", "dsh-rs-origin", "退役"]
        },
        "rows": mapping,
    })

    lines = []
    lines.append("# P0-A ① runtime-plugins 38 文件逐文件映射表\n")
    lines.append("- 官方基准：deepseek-harness **%s**（`npm @deepseek-ai/*` 390 包，其中含 `lib/client.js` 的 114 包）\n" % OFFICIAL_VERSION)
    lines.append("- 生成方式：`python3 tools/p0/build_p0_model.py`（可重复运行，结果幂等）\n")
    lines.append("- 处置口径（目录模型）：官方存在且未改 → **回官方**；官方存在但 rs 改过 → **dsh-rs**（改动落在 `dsh-rs/`，差异登记 `docs/p0/dsh-rs-diff.json`）；官方没有 → **dsh-rs-origin**；rc.2 已改名/移除 → **退役**\n")
    counts = {d: sum(1 for r in mapping if r["disposition"] == d) for d in ["回官方", "dsh-rs", "dsh-rs-origin", "退役"]}
    lines.append("- 统计：共 %d 个文件 ｜ 回官方 %d ｜ dsh-rs %d ｜ dsh-rs-origin %d ｜ 退役 %d\n" % (
        len(mapping), counts["回官方"], counts["dsh-rs"], counts["dsh-rs-origin"], counts["退役"]))
    lines.append("\n| # | 文件 | 模块 id | 处置 | 依据 | inject 依赖核验 | 对应官方包 |")
    lines.append("|---|---|---|---|---|---|---|")
    for i, r in enumerate(mapping, 1):
        lines.append("| %d | `%s` | `%s` | %s | %s | %s | %s |" % (
            i, md_escape(r["file"]), md_escape(r["id"]), r["disposition"],
            md_escape(r["basis"]), md_escape(r["injectCheck"]),
            "`%s`" % r["officialPackage"] if r["officialPackage"] != "-" else "-"))
    lines.append("")
    write_text(os.path.join(out_dir, "runtime-plugins-mapping.md"), "\n".join(lines))

    shell = shell_sources(repo, npm_by_id, args.official_packages)
    write_json(os.path.join(out_dir, "shell-8-packages.json"), {
        "schema": "dsh-rs-p0-shell-8-packages@1",
        "officialVersion": OFFICIAL_VERSION,
        "rows": shell,
    })
    sl = []
    sl.append("# P0-A ② 壳层 8 包 rc.2 来源落地表\n")
    sl.append("- 官方基准：deepseek-harness **%s**（npm `@deepseek-ai/*` + 官方 monorepo 源码 `packages/client/`）\n" % OFFICIAL_VERSION)
    sl.append("- 规则：npm 有 rc.2 产物 → 消费 npm 产物；npm 无产物 → 用官方 monorepo 源码 + 构建支撑（scripts/、vendor/、tsconfig、pnpm workspace/catalog）在 C 盘构 lib；未结清不得废止 vendor 快照。\n")
    sl.append("\n| 壳层包 | vendor 快照版本 | npm rc.2 产物 | 官方 monorepo 源码 | rc.2 来源决策 |")
    sl.append("|---|---|---|---|---|")
    for r in shell:
        sl.append("| `%s`%s | %s | %s | %s | %s |" % (
            r["shellPackage"], "" if r["inShell8"] else "（关联依赖包 store）",
            r["vendorVersion"] or "（无 package.json）",
            "有（%s）" % r["npmVersion"] if r["npmArtifact"] else "无",
            "`%s`" % r["monorepoSource"] if r["monorepoSource"] else "无",
            md_escape(r["decision"])))
    sl.append("")
    write_text(os.path.join(out_dir, "shell-8-packages.md"), "\n".join(sl))

    baseline = {"schema": "dsh-rs-p0-dsh-baseline@1", "officialVersion": OFFICIAL_VERSION, "dirs": {}}
    for d in ("dsh", "dsh-rs"):
        p = os.path.join(repo, d)
        if os.path.isdir(p):
            baseline["dirs"][d] = tree_digest(p)
    write_json(os.path.join(out_dir, "dsh-baseline.json"), baseline)

    print("npm client packages:", len(npm_packages), "splitChunk:", len(split_pkgs), "assets:", len(asset_pkgs))
    print("runtime plugins:", len(mapping), counts)
    print("shell rows:", [(r["shellPackage"].split("/")[-1], r["kind"]) for r in shell])
    print("baseline dirs:", list(baseline["dirs"].keys()))
    return 0


if __name__ == "__main__":
    sys.exit(main())
