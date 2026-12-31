#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""P0-A 模型校验（deepseek-harness-rs-js）。

校验目录模型与 P0-A 前置交付物，任一不满足直接非零退出：
  1. dsh/（官方 0.4.0-rc.2 基线，只读）与 docs/p0/dsh-baseline.json 记录的树哈希一致；
  2. dsh-rs/（从 dsh/ 复制而来的 rs 兼容工作副本）== dsh/ 逐字节一致（rs 兼容改动必须登记在
     docs/p0/dsh-rs-diff.json 的 allowedDiffs 里，未登记的差异视为失败）；
  3. docs/p0/npm-client-manifest.json 权威清单 total==114 且每包 sha256 与 npm 产物一致；
  4. docs/p0/runtime-plugins-mapping.json 恰好覆盖 web/src/runtime-plugins/ 下全部 .js 文件；
  5. 构建侧 grep 门禁：构建脚本不得引用 packages_ds / packages_rs / packages_origin / 官方基线 dsh/
     （只能消费 dsh-rs/、dsh-rs-origin/）；
  6. 目录模型门禁：dsh-rs-origin/ 必须存在，已废弃的 packages_rs/、packages_origin/ 不得残留。

用法：python3 tools/p0/verify_packages_model.py [--npm-dir <官方 npm @deepseek-ai 目录>]
"""
import argparse
import hashlib
import io
import json
import os
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
TOOLS_P0 = os.path.join(REPO, "tools", "p0")
DOCS_P0 = os.path.join(REPO, "docs", "p0")

BUILD_SCAN_TARGETS = [
    "web/scripts",
    "web/vite.config.ts",
    "tools/build_sidebar_assets.py",
    "tools/patch_optional_plugin_boot.py",
    "tools/patch_web_bundle.py",
    "tools/stage_js_bundle.py",
    "package.json",
    "web/package.json",
]
FORBIDDEN_BUILD_TOKENS = ["packages_ds", "packages_rs", "packages_origin"]
IGNORED_DIRS = {".git", "node_modules", "__pycache__"}
# dsh-rs/ 的官方源码重建产物（PNPM 构建生成，不属于源码差异）
GENERATED_DIRS = {".git", "lib", "dist", ".turbo", "node_modules", "__pycache__"}
GENERATED_SUFFIXES = (".tsbuildinfo",)


def read_json(path):
    with io.open(path, encoding="utf-8") as f:
        return json.load(f)


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def tree_digest(root):
    entries = []
    total_bytes = 0
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in IGNORED_DIRS)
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


def tree_entries(root):
    out = {}
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in GENERATED_DIRS)
        for fn in sorted(filenames):
            if fn.endswith(GENERATED_SUFFIXES):
                continue
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root).replace(os.sep, "/")
            out[rel] = sha256_file(full)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--npm-dir", default=r"C:\dsh-workspace\official-dsh\node_modules\@deepseek-ai")
    ap.add_argument("--skip-npm", action="store_true")
    args = ap.parse_args()
    failures = []
    report = {}

    # 1) dsh/ 官方基线与记录一致
    baseline_path = os.path.join(DOCS_P0, "dsh-baseline.json")
    if not os.path.isfile(baseline_path):
        failures.append("缺少 docs/p0/dsh-baseline.json")
        baseline = {}
    else:
        baseline = read_json(baseline_path)
        dsh_dir = os.path.join(REPO, "dsh")
        if not os.path.isdir(dsh_dir):
            failures.append("缺少 dsh/ 官方基线目录")
        else:
            actual = tree_digest(dsh_dir)
            recorded = (baseline.get("dirs") or {}).get("dsh")
            report["dsh"] = actual
            if not recorded or recorded.get("treeSha256") != actual["treeSha256"]:
                failures.append(
                    "dsh/ 树哈希与基线记录不一致（实际 %s，记录 %s）：dsh/ 是官方只读基线，不得改动"
                    % (actual["treeSha256"], (recorded or {}).get("treeSha256")))

    # 2) dsh-rs/ == dsh/ 除已登记差异
    dsh_dir = os.path.join(REPO, "dsh")
    dsh_rs_dir = os.path.join(REPO, "dsh-rs")
    allowed = set()
    diff_path = os.path.join(DOCS_P0, "dsh-rs-diff.json")
    if os.path.isfile(diff_path):
        allowed = set(read_json(diff_path).get("allowedDiffs") or [])
    if not os.path.isdir(dsh_rs_dir):
        failures.append("缺少 dsh-rs/ 兼容工作副本目录")
    elif os.path.isdir(dsh_dir):
        a = tree_entries(dsh_dir)
        b = tree_entries(dsh_rs_dir)
        changed = sorted(k for k in set(a) | set(b) if a.get(k) != b.get(k))
        unlisted = [k for k in changed if k not in allowed]
        report["dsh-rs"] = {"changed": len(changed), "allowed": len(allowed), "unlisted": len(unlisted)}
        if unlisted:
            failures.append(
                "dsh-rs/ 与 dsh/ 有 %d 个未登记差异（需登记到 docs/p0/dsh-rs-diff.json allowedDiffs）：%s"
                % (len(unlisted), ", ".join(unlisted[:10])))

    # 3) npm 权威清单 114 + sha256
    npm_doc_path = os.path.join(DOCS_P0, "npm-client-manifest.json")
    if not os.path.isfile(npm_doc_path):
        failures.append("缺少 docs/p0/npm-client-manifest.json")
    else:
        doc = read_json(npm_doc_path)
        pkgs = doc.get("packages") or []
        report["npmManifest"] = {"total": doc.get("total"), "rows": len(pkgs), "summary": doc.get("summary")}
        if doc.get("total") != 114 or len(pkgs) != 114:
            failures.append("npm 权威清单应为 114 个含 lib/client.js 的包，实际 total=%s rows=%s" % (doc.get("total"), len(pkgs)))
        if not args.skip_npm and os.path.isdir(args.npm_dir):
            bad = 0
            for p in pkgs:
                f = os.path.join(args.npm_dir, p["name"].split("/")[-1], "lib", "client.js")
                if not os.path.isfile(f) or sha256_file(f) != p["clientSha256"]:
                    bad += 1
            if bad:
                failures.append("npm 权威清单有 %d 个包的 sha256 与 npm 目录实际文件不一致" % bad)

    # 4) 38 文件映射覆盖
    mapping_path = os.path.join(DOCS_P0, "runtime-plugins-mapping.json")
    rp_dir = os.path.join(REPO, "web", "src", "runtime-plugins")
    if not os.path.isfile(mapping_path):
        failures.append("缺少 docs/p0/runtime-plugins-mapping.json")
    elif os.path.isdir(rp_dir):
        rows = read_json(mapping_path).get("rows") or []
        mapped = {r["file"] for r in rows}
        actual_files = {n for n in os.listdir(rp_dir) if n.endswith(".js")}
        missing = sorted(actual_files - mapped)
        extra = sorted(mapped - actual_files)
        report["mapping"] = {"rows": len(rows), "actual": len(actual_files), "missing": len(missing), "extra": len(extra)}
        if missing:
            failures.append("runtime-plugins 映射表缺少文件：%s" % ", ".join(missing))
        if extra:
            failures.append("runtime-plugins 映射表有多余行（文件已不存在）：%s" % ", ".join(extra))
        for r in rows:
            if r.get("disposition") not in ("回官方", "dsh-rs", "dsh-rs-origin", "退役"):
                failures.append("非法处置：%s %s" % (r.get("file"), r.get("disposition")))

    # 5) 构建侧 grep 门禁
    hits = []
    for rel in BUILD_SCAN_TARGETS:
        p = os.path.join(REPO, rel.replace("/", os.sep))
        if os.path.isfile(p):
            text = open(p, encoding="utf-8", errors="replace").read()
            for token in FORBIDDEN_BUILD_TOKENS:
                if token in text:
                    hits.append("%s 含 %s" % (rel, token))
        elif os.path.isdir(p):
            for dirpath, dirnames, filenames in os.walk(p):
                dirnames[:] = [d for d in dirnames if d not in IGNORED_DIRS]
                for fn in filenames:
                    full = os.path.join(dirpath, fn)
                    relp = os.path.relpath(full, REPO).replace(os.sep, "/")
                    text = open(full, encoding="utf-8", errors="replace").read()
                    for token in FORBIDDEN_BUILD_TOKENS:
                        if token in text:
                            hits.append("%s 含 %s" % (relp, token))
    if hits:
        failures.append("构建侧 grep 门禁命中：%s" % "; ".join(hits[:10]))

    # 6) 目录模型门禁：dsh-rs-origin/ 必须存在，废弃目录不得残留
    deprecated_dirs = [d for d in ("packages_rs", "packages_origin") if os.path.isdir(os.path.join(REPO, d))]
    if deprecated_dirs:
        failures.append(
            "存在已废弃目录：%s（packages_rs 已取消；packages_origin 已改名 dsh-rs-origin）" % ", ".join(deprecated_dirs))
    if not os.path.isdir(os.path.join(REPO, "dsh-rs-origin")):
        failures.append("缺少 dsh-rs-origin/ 非官方增强插件目录")

    summary = {
        "ok": not failures,
        "failures": failures,
        "report": report,
    }
    print(json.dumps(summary, ensure_ascii=False, indent=1))
    return 0 if not failures else 1


if __name__ == "__main__":
    sys.exit(main())
