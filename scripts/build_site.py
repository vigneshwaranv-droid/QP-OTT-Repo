#!/usr/bin/env python3
"""Build the documentation site data (site/data.json) and copy token CSS into site/css.

Run after scripts/build.py:
    python3 scripts/build.py && python3 scripts/build_site.py
The site itself (site/index.html, app.js, app.css) is static and reads data.json at runtime.
"""
import html
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
F = json.loads((ROOT / "figma-export/foundations.raw.json").read_text())
INV = json.loads((ROOT / "components/inventory.json").read_text())
DIMS = json.loads((SITE / "previews/_dims.json").read_text()) if (SITE / "previews/_dims.json").exists() else {}

cols = F["collections"]
by_name = {}
for cname, col in cols.items():
    for v in col["variables"]:
        by_name[v["name"]] = (cname, v)


def slug(s):
    s = s.replace("·", " ").replace("&", "and").replace("×", "x")
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def css_name(v):
    m = re.search(r"--[\w-]+", v.get("web") or "")
    return m.group(0) if m else "--qp-" + slug(v["name"])


def resolve(cname, v, ctx):
    for _ in range(25):
        col = cols[cname]
        mode = ctx.get(cname, col["modes"][0])
        val = v["values"].get(mode)
        if isinstance(val, dict) and "alias" in val:
            cname, v = by_name[val["alias"]]
            continue
        return val
    return None


def clean(t):
    for _ in range(3):
        t = html.unescape(t or "")
    return t.strip()


tokens = []
for cname, col in cols.items():
    for v in col["variables"]:
        entry = {"n": v["name"], "c": cname, "t": v["type"], "css": css_name(v), "v": {}, "a": {}}
        for m in col["modes"]:
            raw = v["values"][m]
            if isinstance(raw, dict) and "alias" in raw:
                entry["a"][m] = raw["alias"]
        if cname == "Primitives":
            entry["v"]["Value"] = v["values"]["Value"]
        elif cname == "Device":
            for m in col["modes"]:
                entry["v"][m] = resolve(cname, v, {"Device": m})
        elif cname == "Theme":
            for m in col["modes"]:
                entry["v"][m] = resolve(cname, v, {"Theme": m})
        else:  # treatments: value per treatment mode × theme mode
            for m in col["modes"]:
                for tm in cols["Theme"]["modes"]:
                    entry["v"][f"{m}|{tm}"] = resolve(cname, v, {cname: m, "Theme": tm})
        if not entry["a"]:
            del entry["a"]
        tokens.append(entry)

pages = []
for lib, key in (("foundations", "GQOnlwl1HLPaJNCq0dS1bj"), ("components", "f8wZN3ElehsAASLPg1hceZ")):
    for p in INV[lib]:
        items = []
        for s in p["sets"] + p["comps"]:
            nid = s.get("id")
            fid = nid.replace(":", "-") if nid else None
            items.append({
                "name": s["name"], "id": nid, "key": s.get("key"), "desc": clean(s.get("desc", "")),
                "variants": s.get("variants", 1), "props": s.get("props", {}),
                "w": s.get("w"), "h": s.get("h"),
                "preview": f"previews/{fid}.webp" if fid and fid in DIMS else None,
                "pw": DIMS.get(fid, [None, None])[0] if fid else None,
                "ph": DIMS.get(fid, [None, None])[1] if fid else None,
                "single": s not in p["sets"],
            })
        docs = [d for d in p.get("sections", []) if "Docs" in d["name"] or "map" in d["name"].lower()]
        title = p["page"].split(" · ")
        pages.append({
            "slug": slug(p["page"]), "lib": "QP Foundations" if lib == "foundations" else "QP OTT Components",
            "fileKey": key, "pageId": p["id"], "title": p["page"],
            "group": title[0] if len(title) > 1 else p["page"],
            "subtitle": " · ".join(title[1:]) if len(title) > 1 else "",
            "docs": docs, "items": items,
        })

styles = F["styles"]
for k in styles:
    for s in styles[k]:
        s["description"] = clean(s.get("description", ""))

changelog = (ROOT / "CHANGELOG.md").read_text()

PATTERNS = json.loads((ROOT / "figma-export/patterns.json").read_text())
PDIMS = json.loads((SITE / "patterns/_dims.json").read_text()) if (SITE / "patterns/_dims.json").exists() else {}
for dev in PATTERNS:
    for sec in dev["sections"]:
        sec["src"] = f"patterns/{sec['img']}.webp"
        sec["w"], sec["h"] = PDIMS.get(sec["img"], [None, None])

data = {
    "generated": "2026-12-11",
    "modes": {c: col["modes"] for c, col in cols.items()},
    "tokens": tokens,
    "styles": styles,
    "pages": pages,
    "changelog": changelog,
    "patterns": PATTERNS,
    "files": {
        "foundations": "https://www.figma.com/design/GQOnlwl1HLPaJNCq0dS1bj/",
        "components": "https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/",
        "repo": "https://github.com/vigneshwaranv-droid/QP-OTT-Repo",
        "site": "https://qp-ott-repo.vercel.app",
    },
}
(SITE / "data.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))

css_dir = SITE / "css"
if css_dir.exists():
    shutil.rmtree(css_dir)
shutil.copytree(ROOT / "tokens/css", css_dir)

print("tokens", len(tokens), "pages", len(pages), "items", sum(len(p["items"]) for p in pages),
      "with preview", sum(1 for p in pages for i in p["items"] if i["preview"]),
      "data.json", round((SITE / "data.json").stat().st_size / 1024), "KB")
