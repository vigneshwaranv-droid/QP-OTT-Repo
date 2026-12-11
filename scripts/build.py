#!/usr/bin/env python3
"""Build tokens, CSS, styles and component docs from the raw Figma exports.

Usage:  python3 scripts/build.py
Reads:  figma-export/foundations.raw.json
        figma-export/components.raw.json
        figma-export/foundations-components.raw.json
Writes: tokens/, styles/, components/
"""
import html
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXPORT = ROOT / "figma-export"

FOUNDATIONS_KEY = "GQOnlwl1HLPaJNCq0dS1bj"
COMPONENTS_KEY = "f8wZN3ElehsAASLPg1hceZ"

COLLECTION_FILES = {
    "Primitives": "primitives",
    "Theme": "theme",
    "Treatment · Actions": "treatment-actions",
    "Treatment · Surfaces": "treatment-surfaces",
    "Treatment · Badges": "treatment-badges",
    "Device": "device",
}
# data-attribute used to switch each multi-mode collection in CSS
COLLECTION_ATTR = {
    "Theme": "data-qp-theme",
    "Treatment · Actions": "data-qp-actions",
    "Treatment · Surfaces": "data-qp-surfaces",
    "Treatment · Badges": "data-qp-badges",
    "Device": "data-qp-device",
}
WEIGHTS = {"thin": 100, "extralight": 200, "light": 300, "regular": 400, "medium": 500,
           "semibold": 600, "bold": 700, "extrabold": 800, "black": 900}


def slug(s):
    s = s.replace("·", " ").replace("&", "and").replace("×", "x")
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def clean(text):
    """Figma descriptions are double HTML-escaped in places."""
    for _ in range(3):
        text = html.unescape(text)
    return text.strip()


def css_name(var):
    m = re.search(r"--[\w-]+", var.get("web") or "")
    return m.group(0) if m else "--qp-" + slug(var["name"].replace("/", "-"))


def unit_for(name, vtype):
    """CSS unit for a FLOAT token, by naming convention."""
    if vtype != "FLOAT":
        return ""
    n = name.lower()
    if "duration" in n:
        return "ms"
    if any(k in n for k in ("ratio", "/scale", "columns", "/span", "opacity", "weight")):
        return ""
    return "px"


def fmt_number(v):
    return str(int(v)) if float(v).is_integer() else str(round(v, 4))


# ---------------------------------------------------------------- load
F = json.loads((EXPORT / "foundations.raw.json").read_text())
C = json.loads((EXPORT / "components.raw.json").read_text())
FC = json.loads((EXPORT / "foundations-components.raw.json").read_text())

collections = F["collections"]
by_name = {}  # variable name -> (collection, var)
for cname, col in collections.items():
    for v in col["variables"]:
        by_name[v["name"]] = (cname, v)


def css_value(var, raw):
    if isinstance(raw, dict) and "alias" in raw:
        target = by_name.get(raw["alias"])
        return f"var({css_name(target[1])})" if target else "initial"
    t = var["type"]
    if t == "COLOR":
        return raw
    if t == "FLOAT":
        return fmt_number(raw) + unit_for(var["name"], t)
    if t == "BOOLEAN":
        return "1" if raw else "0"
    s = str(raw)
    if var["name"].split("/")[-1].startswith("weight") and s.replace(" ", "").lower() in WEIGHTS:
        return str(WEIGHTS[s.replace(" ", "").lower()])
    if s.startswith(("cubic-bezier", "linear", "ease", "steps")):
        return s
    if re.fullmatch(r"-?\d+(\.\d+)?", s):
        return s
    return json.dumps(s)


def resolve(var, mode_ctx):
    """Resolve an alias chain to a final value; mode_ctx maps collection -> mode name."""
    cname = next(c for c, col in collections.items() if var in col["variables"])
    for _ in range(20):
        col = collections[cname]
        mode = mode_ctx.get(cname, col["modes"][0])
        val = var["values"].get(mode)
        if isinstance(val, dict) and "alias" in val:
            cname, var = by_name[val["alias"]]
            continue
        return val
    return None


# ---------------------------------------------------------------- tokens
tokens_dir = ROOT / "tokens"
if tokens_dir.exists():
    shutil.rmtree(tokens_dir)
(tokens_dir / "json").mkdir(parents=True)
(tokens_dir / "css").mkdir(parents=True)
(tokens_dir / "resolved").mkdir(parents=True)


def dtcg_type(var):
    t, n = var["type"], var["name"]
    if t == "COLOR":
        return "color"
    if t == "FLOAT":
        u = unit_for(n, t)
        return "duration" if u == "ms" else "dimension" if u == "px" else "number"
    if n.endswith("/family"):
        return "fontFamily"
    if n.split("/")[-1].startswith("weight"):
        return "fontWeight"
    return "string"


def dtcg_value(var, raw):
    if isinstance(raw, dict) and "alias" in raw:
        return "{" + raw["alias"].replace("/", ".") + "}"
    t = dtcg_type(var)
    if t in ("dimension", "duration"):
        return fmt_number(raw) + unit_for(var["name"], var["type"])
    return raw


def put(tree, path, leaf):
    node = tree
    for p in path[:-1]:
        node = node.setdefault(p, {})
    node[path[-1]] = leaf


for cname, col in collections.items():
    base = COLLECTION_FILES[cname]
    multi = len(col["modes"]) > 1
    out_dir = tokens_dir / "json" / base if multi else tokens_dir / "json"
    out_dir.mkdir(parents=True, exist_ok=True)
    for mode in col["modes"]:
        tree = {}
        for v in col["variables"]:
            leaf = {"$type": dtcg_type(v), "$value": dtcg_value(v, v["values"][mode])}
            if v.get("description"):
                leaf["$description"] = clean(v["description"])
            leaf["$extensions"] = {"figma": {"scopes": v.get("scopes", []), "css": css_name(v)}}
            put(tree, v["name"].split("/"), leaf)
        fname = (slug(mode) if multi else base) + ".json"
        (out_dir / fname).write_text(json.dumps(tree, indent=2, ensure_ascii=False) + "\n")

# resolved flat values (handy for apps that don't want alias chains)
theme_modes = collections["Theme"]["modes"]
for tm in theme_modes:
    flat = {v["name"]: resolve(v, {"Theme": tm}) for v in collections["Theme"]["variables"]}
    for tcol in ("Treatment · Actions", "Treatment · Surfaces", "Treatment · Badges"):
        for trm in collections[tcol]["modes"]:
            for v in collections[tcol]["variables"]:
                flat[f"{v['name']}@{trm.lower()}"] = resolve(v, {"Theme": tm, tcol: trm})
    (tokens_dir / "resolved" / f"theme.{slug(tm)}.json").write_text(json.dumps(flat, indent=1, ensure_ascii=False) + "\n")
for dm in collections["Device"]["modes"]:
    flat = {v["name"]: resolve(v, {"Device": dm}) for v in collections["Device"]["variables"]}
    (tokens_dir / "resolved" / f"device.{slug(dm)}.json").write_text(json.dumps(flat, indent=1, ensure_ascii=False) + "\n")

# CSS
HEADER = "/* Generated by scripts/build.py from QP Foundations (Figma). Do not edit by hand. */\n"
css_files = []
for cname, col in collections.items():
    base = COLLECTION_FILES[cname]
    lines = [HEADER]
    if len(col["modes"]) == 1:
        lines.append(":root {")
        for v in col["variables"]:
            lines.append(f"  {css_name(v)}: {css_value(v, v['values'][col['modes'][0]])};")
        lines.append("}\n")
    else:
        attr = COLLECTION_ATTR[cname]
        for i, mode in enumerate(col["modes"]):
            sel = f'[{attr}="{slug(mode)}"]'
            if i == 0:
                sel = f":root, {sel}"
            lines.append(f"/* {cname} · {mode} */")
            lines.append(sel + " {")
            for v in col["variables"]:
                lines.append(f"  {css_name(v)}: {css_value(v, v['values'][mode])};")
            lines.append("}\n")
    fname = f"qp-{base}.css"
    (tokens_dir / "css" / fname).write_text("\n".join(lines))
    css_files.append(fname)
(tokens_dir / "css" / "qp-tokens.css").write_text(
    HEADER + "".join(f'@import "./{f}";\n' for f in css_files))

# ---------------------------------------------------------------- styles
styles_dir = ROOT / "styles"
if styles_dir.exists():
    shutil.rmtree(styles_dir)
styles_dir.mkdir()
for kind in ("text", "effect", "paint"):
    items = F["styles"][kind]
    for s in items:
        if s.get("description"):
            s["description"] = clean(s["description"])
    (styles_dir / f"{kind}-styles.json").write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n")

md = ["# Styles", "", "Published styles in **QP Foundations**. Values shown are the Quickplay Base · Dark / Mobile defaults; "
      "every property listed under *Bound* follows the variable, so the style changes with Theme and Device modes.", ""]
md += ["## Text styles", "", "| Style | Family / weight | Size / line height | Bound variables |", "|---|---|---|---|"]
for s in F["styles"]["text"]:
    lh = s["lineHeight"]
    lh = f"{fmt_number(lh['value'])}{'px' if lh.get('unit') == 'PIXELS' else '%'}" if "value" in lh else "auto"
    bound = ", ".join(sorted(set(s.get("bound", {}).values()))) or "—"
    md.append(f"| {s['name']} | {s['fontFamily']} {s['fontStyle']} | {fmt_number(s['fontSize'])}px / {lh} | {bound} |")
md += ["", "## Effect styles", "", "| Style | Effects | Description |", "|---|---|---|"]
for s in F["styles"]["effect"]:
    eff = "; ".join(f"{e['type'].lower().replace('_', ' ')} {fmt_number(e.get('radius') or 0)}" for e in s["effects"])
    md.append(f"| {s['name']} | {eff} | {(s.get('description') or '').replace('|', '/')} |")
md += ["", "## Paint styles", "", "| Style | Paint | Description |", "|---|---|---|"]
for s in F["styles"]["paint"]:
    p = s["paints"][0] if s["paints"] else {}
    if p.get("type") == "SOLID":
        desc = f"solid {p.get('variable') or p.get('color')}"
    else:
        stops = " → ".join(st.get("variable") or st["color"] for st in p.get("stops", []))
        desc = f"{p.get('type', '').lower().replace('_', ' ')}: {stops}"
    md.append(f"| {s['name']} | {desc} | {(s.get('description') or '').replace('|', '/')} |")
(styles_dir / "README.md").write_text("\n".join(md) + "\n")

# ---------------------------------------------------------------- components
comp_dir = ROOT / "components"
if comp_dir.exists():
    shutil.rmtree(comp_dir)
(comp_dir / "pages").mkdir(parents=True)


def node_url(key, node_id):
    return f"https://www.figma.com/design/{key}/?node-id={node_id.replace(':', '-')}"


def prop_summary(props):
    out = []
    for name, d in props.items():
        if d["t"] == "VARIANT":
            opts = d["opts"] if isinstance(d["opts"], str) else " / ".join(d["opts"])
            out.append(f"**{name}**: {opts}")
        elif d["t"] == "BOOLEAN":
            out.append(f"**{name}** (bool, {'on' if d.get('def') else 'off'})")
        elif d["t"] == "TEXT":
            out.append(f"**{name}** (text)")
        else:
            out.append(f"**{name}** (swap)")
    return "<br>".join(out) or "—"


inventory = {"foundations": [], "components": []}
index = ["# Components", "", "Every published component set and component in the two Figma libraries, "
         "with its variant axes and properties. Generated from Figma by `scripts/build.py`.", "",
         "| Page | Sets | Single components | Variants |", "|---|---:|---:|---:|"]


def write_page(page, file_key, library):
    sets, comps = page["sets"], page["comps"]
    name = page["page"]
    fname = f"{slug(library)}-{slug(name)}.md"
    lines = [f"# {name}", "", f"Library: **{library}** · [Open in Figma]({node_url(file_key, page['id'])})", ""]
    if page.get("sections"):
        docs = [s for s in page["sections"] if "Docs" in s["name"] or "map" in s["name"].lower()]
        if docs:
            lines.append("Docs frames: " + ", ".join(f"[{s['name']}]({node_url(file_key, s['id'])})" for s in docs))
            lines.append("")
    if sets:
        lines += ["| Component | Variants | Properties |", "|---|---:|---|"]
        for s in sets:
            lines.append(f"| [{s['name']}]({node_url(file_key, s['id'])}) | {s['variants']} | {prop_summary(s['props'])} |")
        lines.append("")
    if comps:
        lines += ["**Single components:** " + ", ".join(
            f"[{c['name']}]({node_url(file_key, c['id'])})" if c.get("id") else c["name"] for c in comps), ""]
    lines += ["## Usage notes", ""]
    for s in sets + comps:
        d = clean(s.get("desc", ""))
        if d:
            lines += [f"### {s['name']}", "", d, ""]
            if s.get("key"):
                lines += [f"Key `{s['key']}`" + (f" · default size {s['w']}×{s['h']}" if s.get("w") else ""), ""]
    (comp_dir / "pages" / fname).write_text("\n".join(lines) + "\n")
    variants = sum(s["variants"] for s in sets)
    index.append(f"| [{library} · {name}](pages/{fname}) | {len(sets)} | {len(comps)} | {variants} |")
    return variants


tot = [0, 0, 0]
for page in FC:
    v = write_page(page, FOUNDATIONS_KEY, "QP Foundations")
    inventory["foundations"].append(page)
for page in C:
    v = write_page(page, COMPONENTS_KEY, "QP OTT Components")
    inventory["components"].append(page)
    tot[0] += len(page["sets"]); tot[1] += len(page["comps"]); tot[2] += v
index += ["", f"**QP OTT Components total:** {tot[0]} component sets, {tot[1]} single components, {tot[2]} variants.", ""]
for lib in inventory.values():
    for page in lib:
        for s in page["sets"] + page["comps"]:
            if s.get("desc"):
                s["desc"] = clean(s["desc"])
(comp_dir / "inventory.json").write_text(json.dumps(inventory, indent=1, ensure_ascii=False) + "\n")
(comp_dir / "README.md").write_text("\n".join(index) + "\n")

counts = {c: len(col["variables"]) for c, col in collections.items()}
print("variables", counts, "total", sum(counts.values()))
print("styles", {k: len(v) for k, v in F["styles"].items()})
print("components", tot)
