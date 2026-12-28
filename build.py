#!/usr/bin/env python3
"""把 Rust/WASM、CSS、JS 和 35 张像素角色/援助图合并为单文件 index.html。"""
from __future__ import annotations

import base64
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
WASM = ROOT / "game.wasm"
MANIFEST = ROOT / "assets" / "characters" / "manifest.json"
OUT = ROOT / "index.html"


def main() -> int:
    shell = (SRC / "shell.html").read_text(encoding="utf-8")
    styles = (SRC / "styles.css").read_text(encoding="utf-8")
    app_js = (SRC / "app.js").read_text(encoding="utf-8")
    frames_js = (SRC / "frames.js").read_text(encoding="utf-8")
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))

    if not WASM.exists():
        print("缺少 game.wasm，请先 cargo build --target wasm32-unknown-unknown --release", file=sys.stderr)
        return 1

    wasm_b64 = base64.b64encode(WASM.read_bytes()).decode("ascii")

    chars = manifest["characters"]
    sins = manifest.get("sins", [])
    if len(chars) != 28 or len(sins) != 7:
        print(f"manifest 需要 28 个角色与 7 个援助，当前 {len(chars)} / {len(sins)}", file=sys.stderr)
        return 1

    base_url = manifest["base_url"]
    pool_lines = ['<div class="asset-pool" aria-hidden="true">']
    for item in (chars + sins):
        url = base_url + item["upload_id"]
        pool_lines.append(
            f'  <img id="asset-{item["code"]}" src="{url}" alt="" width="80" height="80">'
        )
    pool_lines.append("</div>")
    pool_html = "\n".join(pool_lines)

    html = shell
    replacements = {
        "/*__STYLES__*/": styles,
        "<!--__POOL__-->": pool_html,
        "/*__APP_JS__*/": (frames_js + "\n\n" + app_js).replace("</script", "<\\/script"),
        "__WASM_BASE64__": wasm_b64,
    }
    for token, value in replacements.items():
        if token not in html:
            print(f"模板缺少占位符：{token}", file=sys.stderr)
            return 1
        html = html.replace(token, value, 1)

    leftovers = re.findall(r"/\*__[A-Z_]+__\*/|<!--__[A-Z_]+__-->|__WASM_BASE64__", html)
    if leftovers:
        print(f"仍有未替换占位符：{leftovers}", file=sys.stderr)
        return 1

    # 防回归：不得残留旧的非像素角色 URL，也不得使用 Base64 内嵌图片。
    if "aka.doubaocdn.com" in html or "data:image" in html:
        print("检测到旧素材链接或 data:image 内嵌图，终止构建", file=sys.stderr)
        return 1

    OUT.write_text(html, encoding="utf-8", newline="\n")
    size_kb = OUT.stat().st_size / 1024
    print(f"built {OUT.name}: {size_kb:.1f} KB (wasm {len(wasm_b64)} b64 chars, {len(app_js)} js chars, {len(styles)} css chars)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())