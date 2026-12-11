# QP-OTT-Repo

The **Quickplay OTT design system** in code form: the tokens, styles and component inventory behind the two Figma libraries that Quickplay uses to build white-label streaming apps for many clients (Quickplay Base, Sony LIV, …) across mobile, tablet, web and TV.

| Figma library | What it holds | File |
|---|---|---|
| **QP Foundations** | Variables (primitives, theme, treatments, device), text / effect / paint styles, Icon, Artwork, Device Frame | [GQOnlwl1HLPaJNCq0dS1bj](https://www.figma.com/design/GQOnlwl1HLPaJNCq0dS1bj/) |
| **QP OTT Components** | 136 component sets and 13 single components (1,087 variants) across 15 pages, each with a docs frame | [f8wZN3ElehsAASLPg1hceZ](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/) |

Figma is the source of truth. Everything in this repo is exported from it and rebuilt with `scripts/build.py`.

**Documentation site:** https://qp-ott-repo.vercel.app — `site/` is a static docs site (foundations, components with previews, token reference, changelog) that re-themes live by brand, appearance, device and treatment. It deploys to Vercel with no build step (`vercel.json` serves `site/`), and every push to `main` redeploys it automatically. Preview locally with `python3 -m http.server -d site`.

## How theming works

One component renders for any client by combining four independent switches. Each switch is a variable collection in Figma and a `data-` attribute in CSS:

| Switch | Figma collection | Modes | CSS attribute |
|---|---|---|---|
| **Brand × appearance** | Theme | Quickplay Base · Dark / Light, Sony LIV · Dark / Light | `data-qp-theme` |
| **Action treatment** | Treatment · Actions | Static, Gradient, Frost | `data-qp-actions` |
| **Surface treatment** | Treatment · Surfaces | Static, Gradient, Frost | `data-qp-surfaces` |
| **Badge treatment** | Treatment · Badges | Static, Gradient, Frost | `data-qp-badges` |
| **Device** | Device | Mobile, Tablet, Web · 1920 / 1440 / 1024 / 744 / 412, TV | `data-qp-device` |

The layers stack like this:

```
Primitives (raw values: brand palettes, core scales)
   └─ Theme (semantic colour, type, shape, paint/* per brand × appearance)
         └─ Treatments (Static / Gradient / Frost picks which paint/* a button, surface or badge uses)
Device (type sizes, spacing, layout grid, control and card sizes, blur, motion per screen class)
```

So a Sony LIV dark TV app with frosted surfaces and gradient buttons is:

```html
<link rel="stylesheet" href="tokens/css/qp-tokens.css">

<body data-qp-theme="sony-liv-dark"
      data-qp-device="tv"
      data-qp-actions="gradient"
      data-qp-surfaces="frost"
      data-qp-badges="static">
```

```css
.button-primary {
  background: linear-gradient(90deg, var(--qp-action-primary-fill-start), var(--qp-action-primary-fill-end));
  color: var(--qp-action-primary-content);
  backdrop-filter: blur(var(--qp-action-primary-blur));
  height: var(--qp-size-control-md);
  padding-inline: var(--qp-space-component-button-x);
  border-radius: var(--qp-shape-radius-button);
}
```

With no attributes set, `:root` falls back to **Quickplay Base · Dark**, **Mobile** and **Static**.

## What's in the repo

```
tokens/
  json/          W3C design-token (DTCG) files, one per collection and mode, with aliases kept as {references}
    primitives.json
    theme/<brand-appearance>.json
    treatment-actions|surfaces|badges/<static|gradient|frost>.json
    device/<device>.json
  css/           CSS custom properties; qp-tokens.css imports them all
  resolved/      Flat name → final value maps per theme and per device (aliases resolved), for apps or tests
styles/          Text, effect and paint styles (JSON + README table) with the variables they bind to
components/
  README.md      Index of every Figma page with counts
  pages/*.md     Per page: each component, its variant axes and properties, usage notes, Figma links
  inventory.json Machine-readable inventory (names, keys, node ids, properties, descriptions)
site/            Static documentation site (index.html, app.js, app.css, data.json, previews/, css/)
figma-export/    Raw JSON pulled from the Figma files (input to the build)
scripts/build.py      Rebuilds tokens/, styles/ and components/ from figma-export/
scripts/build_site.py Rebuilds site/data.json and site/css/ from the above
vercel.json      Vercel config: serves site/ as a static deployment
CHANGELOG.md
```

Token counts: Primitives 318 · Theme 273 · Treatments 54 · Device 150 (795 variables). Styles: 21 text, 22 effect, 27 paint.

## Using the tokens

- **CSS:** import `tokens/css/qp-tokens.css` and set the `data-qp-*` attributes on a root element. Every variable is prefixed `--qp-`, matching the WEB code syntax set on each Figma variable.
- **Style Dictionary / Tokens Studio:** point the source at `tokens/json/**`. The multi-mode collections are one file per mode, so build one platform output per theme and device.
- **Native apps (iOS / Android / TV):** read `tokens/resolved/theme.*.json` and `tokens/resolved/device.*.json` for final values without alias chains. Treatment tokens carry an `@static`, `@gradient` or `@frost` suffix.

Units: sizes, spacing, radius, blur and type are `px`; durations are `ms`; ratios, scales, columns and spans have no unit. Font weights are numeric in CSS, and family names are strings.

## Components

Browse [components/README.md](components/README.md). The page groups are:

- **Core:** Actions, Selection, Status, Inputs
- **Content:** Card, Rail, Hero & Spotlight, Metadata
- **Navigation:** includes the navigation types map
- **Overlays and Feedback**
- **Player and Player Widgets**
- **Shorts / Microdrama / Pulse**
- **Commerce:** SVOD / TVOD / AVOD plans and bundles

Each page doc links to its Figma docs frame, which holds the full guidelines.

Component keys in `inventory.json` let code or plugins import a component with `importComponentSetByKeyAsync(key)`.

## Updating from Figma

1. Publish the libraries in Figma.
2. Re-export the raw JSON into `figma-export/`. It is the same data the Figma Plugin API returns for variables, styles and component sets.
3. Run `python3 scripts/build.py && python3 scripts/build_site.py`. Refresh `site/previews/` if components changed visually.
4. Add an entry to `CHANGELOG.md` (keep it in step with the Change Log page in Figma), then commit.

## Open items

- Publish QP Foundations so the new **Custom Glyphs** (Volume, Volume Off) are available. Then swap the local glyphs on the Shorts page to them.
- The Filled glyph style is overridden by the theme icon style (IMDb star, play).
- The Rail Arrow edge fade is a fixed near-black. Bind it to the canvas colour for light themes.
- Sony yellow lacks contrast on the Light appearance. Frost selected chips look weak.
- The **Brand Logo** set on the Navigation page has a placeholder property name ("Property 1") and no description.
- The Device patterns pages (Mobile, Tablet, Web, TV) are still empty.
- 17 component previews are still missing on the docs site, mostly on Commerce, because the Figma plan's tool-call limit was reached. They show "Preview pending" for now.
