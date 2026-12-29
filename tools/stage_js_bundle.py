"""Build the deterministic dsh JS bundle (format B: one top-level directory).

Output:
  dist/bundle/dsh-js-bundle-v<version>.tar.gz
  dist/bundle/SHA256SUMS.txt

Bundle layout:
  dsh-js-bundle-v<version>/
    manifest.json        # schemaVersion/name/version/hostRange/files{sha256}
    dist/web/**          # 前端成品（vite build + 预编译基线插件 + runtime-plugins 覆盖）
    plugins/**
    runtime-js/**        # runner.cjs / computer-js.cjs / acorn.cjs(+LICENSE) / browser-video.js / plugin-host
    installer/**         # native-install-upgrade.cjs
"""
from __future__ import annotations

import gzip
import hashlib
import io
import json
import pathlib
import re
import tarfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
DIST_WEB = ROOT / "dist" / "web"
DIST = ROOT / "dist" / "bundle"
HOST_RANGE = ">=0.1.3-alpha.38"

REQUIRED_RELIABILITY_BUNDLES = (
    "dist/web/plugins/connection.js",
    "dist/web/plugins/ui-settings-general.js",
    "dist/web/plugins/ui-permission.js",
    "dist/web/plugins/ui-input-trigger.js",
)

REQUIRED_RUNTIME_JS = (
    "runtime-js/runner.cjs",
    "runtime-js/computer-js.cjs",
    "runtime-js/acorn.cjs",
    "runtime-js/ACORN-LICENSE",
    "runtime-js/browser-video.js",
    "runtime-js/plugin-host/index.cjs",
    "runtime-js/plugin-host/client-modules.cjs",
    "installer/native-install-upgrade.cjs",
)

REQUIRED_ALPHA4_BUNDLES = (
    "dist/web/plugins/ui-settings-models.js",
    "dist/web/plugins/ui-conversation.js",
    "dist/web/plugins/ui-theme.js",
    "dist/web/plugins/ui-trajectory.js",
    "dist/web/plugins/ui-model-selection.js",
)


def sha256_file(path: pathlib.Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def validate() -> str:
    version = json.loads((WEB / "package.json").read_text(encoding="utf-8"))["version"]
    source = DIST_WEB
    if not (source / "index.html").is_file():
        raise SystemExit(f"missing web distribution: {source}")
    missing = [
        relative
        for relative in REQUIRED_RELIABILITY_BUNDLES + REQUIRED_ALPHA4_BUNDLES + REQUIRED_RUNTIME_JS
        if not (ROOT / relative).is_file()
    ]
    if missing:
        raise SystemExit(f"missing required release bundles: {', '.join(missing)}")
    temporary = sorted(
        path.relative_to(source).as_posix()
        for path in source.rglob("*")
        if path.is_file() and (path.name.startswith(".hermes-tmp") or path.name.endswith(".tmp"))
    )
    if temporary:
        raise SystemExit(f"temporary files cannot be staged: {', '.join(temporary)}")
    optional_boot = source / "assets" / "optional-plugin-boot.js"
    if (
        not optional_boot.is_file()
        or optional_boot.read_bytes() != (WEB / "src/optional-plugin-boot.js").read_bytes()
    ):
        raise SystemExit("optional plugin startup adapter is missing or stale")
    shells = list((source / "assets").glob("index-*.js"))
    if len(shells) != 1 or "__dshBootPluginEntries" not in shells[0].read_text(encoding="utf-8"):
        raise SystemExit("Web shell has not integrated optional plugin failure isolation")
    manifest = json.loads((source / "plugins" / "manifest.json").read_text(encoding="utf-8"))
    for entry in manifest.get("entries", []):
        bundle = source / entry["url"].lstrip("/")
        if not bundle.is_file():
            raise SystemExit(f"manifest bundle is missing: {entry['url']}")
        actual = hashlib.sha256(bundle.read_bytes()).hexdigest()[:16]
        if entry.get("rev") != actual:
            raise SystemExit(
                f"manifest revision is stale for {entry['url']}: {entry.get('rev')} != {actual}"
            )
    plugin_root = ROOT / "plugins"
    if not plugin_root.is_dir():
        raise SystemExit(f"missing bundled plugins: {plugin_root}")
    for entry in sorted(plugin_root.iterdir()):
        if not entry.is_dir():
            continue
        package = entry / "package.json"
        if not package.is_file():
            raise SystemExit(f"bundled plugin is missing package.json: {entry.name}")
        for path in entry.rglob("*"):
            if path.is_symlink():
                raise SystemExit(f"bundled plugin contains a symlink: {path}")
        plugin_manifest = json.loads(package.read_text(encoding="utf-8"))
        assets = ((plugin_manifest.get("dsh") or {}).get("client") or {}).get("assets") or {}
        if not isinstance(assets, dict):
            raise SystemExit(f"bundled plugin has invalid client assets: {entry.name}")
        plugin_root_path = entry.resolve()
        for asset_name, relative in assets.items():
            if not re.fullmatch(r"[A-Za-z0-9_-][A-Za-z0-9._-]*\.js", asset_name):
                raise SystemExit(f"bundled plugin has unsafe client asset name: {entry.name}/{asset_name}")
            if not isinstance(relative, str):
                raise SystemExit(f"bundled plugin has non-string client asset path: {entry.name}/{asset_name}")
            try:
                asset_path = (entry / relative).resolve()
            except (OSError, RuntimeError):
                asset_path = None
            if (
                asset_path is None
                or not asset_path.is_relative_to(plugin_root_path)
                or asset_path.suffix != ".js"
                or not asset_path.is_file()
            ):
                raise SystemExit(
                    f"bundled plugin client asset is missing or unsafe: {entry.name}/{asset_name} -> {relative}"
                    "（先执行 npm run build 生成侧栏 vendor 资源）"
                )
    docx_runtime = source / "plugins" / "docx-preview-runtime.js"
    docx_canonical = plugin_root / "dsh-sidebar-workbench-suite" / "lib" / "docx.js"
    if (
        not docx_runtime.is_file()
        or not docx_canonical.is_file()
        or docx_runtime.read_bytes() != docx_canonical.read_bytes()
    ):
        raise SystemExit(
            "dist/web/plugins/docx-preview-runtime.js is missing or differs from"
            " plugins/dsh-sidebar-workbench-suite/lib/docx.js（先执行 npm run build）"
        )
    return version


def bundle_files() -> list[tuple[str, pathlib.Path]]:
    files: list[tuple[str, pathlib.Path]] = []
    for root in (DIST_WEB, ROOT / "plugins", ROOT / "runtime-js", ROOT / "installer"):
        if not root.is_dir():
            continue
        for path in sorted(root.rglob("*")):
            if path.is_file() and not path.is_symlink():
                files.append((path.relative_to(ROOT).as_posix(), path))
    return files


def main() -> None:
    version = validate()
    top = f"dsh-js-bundle-v{version}"
    DIST.mkdir(parents=True, exist_ok=True)
    files = bundle_files()
    manifest = {
        "schemaVersion": 1,
        "name": "deepseek-harness-rs-js",
        "version": version,
        "hostRange": HOST_RANGE,
        "files": {name: sha256_file(path) for name, path in files},
    }
    manifest_bytes = (json.dumps(manifest, ensure_ascii=False, indent=2, sort_keys=True) + "\n").encode("utf-8")

    output = DIST / f"{top}.tar.gz"
    buffer = io.BytesIO()
    with tarfile.open(fileobj=buffer, mode="w") as archive:
        entries: list[tuple[str, bytes]] = [(f"{top}/manifest.json", manifest_bytes)] + [
            (f"{top}/{name}", path.read_bytes()) for name, path in files
        ]
        for name, data in entries:
            info = tarfile.TarInfo(name)
            info.size = len(data)
            info.mtime = 0
            info.mode = 0o644
            info.uid = 0
            info.gid = 0
            info.uname = ""
            info.gname = ""
            archive.addfile(info, io.BytesIO(data))
    with gzip.GzipFile(filename="", mode="wb", fileobj=output.open("wb"), mtime=0) as compressed:
        compressed.write(buffer.getvalue())

    digest = sha256_file(output)
    (DIST / "SHA256SUMS.txt").write_text(f"{digest}  {output.name}\n", encoding="utf-8")
    print(
        json.dumps(
            {
                "bundle": str(output),
                "topLevel": top,
                "files": len(files) + 1,
                "sha256": digest,
                "bytes": output.stat().st_size,
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()