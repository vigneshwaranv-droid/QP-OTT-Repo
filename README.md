# QP-OTT-Repo

The **Quickplay OTT design system** in code form: the tokens, styles and component inventory behind the two Figma libraries that Quickplay uses to build white-label streaming apps for many clients (Quickplay Base, Sony LIV, …) across mobile, tablet, web and TV.

| Figma library | What it holds | File |
|---|---|---|
| **QP Foundations** | Variables (primitives, theme, treatments, device), text / effect / paint styles, Icon, Artwork, Device Frame | [GQOnlwl1HLPaJNCq0dS1bj](https://www.figma.com/design/GQOnlwl1HLPaJNCq0dS1bj/) |
| **QP OTT Components** | 136 component sets and 13 single components (1,087 variants) across 15 pages, each with a docs frame | [f8wZN3ElehsAASLPg1hceZ](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/) |

Figma is the source of truth. Everything in this repo is exported from it and rebuilt with `scripts/build.py`.

**Web app:** https://qp-ott-repo.vercel.app — the application shell uses Next.js App Router, TypeScript, Tailwind CSS, and GSAP. Run `npm install`, then `npm run dev` from the repository root. `npm run build` prepares the existing site assets and builds the Next.js app for Vercel.

The docs, App Builder, and Client Studio are mounted from `site/` inside the Next.js shell to preserve their existing behavior during the migration. `npm run sync:public` copies the legacy static assets into the ignored `public/` build directory. New shell UI uses Tailwind; the legacy application screens still use their existing styles and scripts and can be migrated incrementally.

**Client Studio:** https://qp-ott-repo.vercel.app/studio/ is for Quickplay managers, PMs and sales, and needs the team password. For each new client, set up their brand: logo, colours, fonts and shape. Then build their app from templates and components, choosing each component's style separately for mobile, tablet, web and TV. Everything autosaves to a shared cloud database (Upstash Redis through the Next.js `/api/studio` route). Each client can have a view-only link. To set up, add Upstash Redis to the Vercel project and set `TEAM_PASSWORD` in Environment Variables.

**Studio workspace (React):** `/studio/c/<id>` opens the new workspace from the Studio Figma redesign: flows and pages on the left, the device switcher and Sitemap / Page Design at the top, and style & properties or notes on the right, with style previews, Saved styles, page styles and Ask AI. Page Design shows the page on mobile, tablet, web and TV side by side; pick one device in the top bar, or click its name, to work on it alone. Screens are still painted by `site/studio/render.js`, inside an iframe (`site/studio/screen.html` + `lib/studio/screen-host.ts`), so they look the same as before. The previous builder stays at `/studio/c/<id>/classic` for image libraries, sheet import and menu items, and Preview still uses its present mode. Both edit the same client document.

**Sitemap:** *Structure* shows each flow with its pages in order: add, remove, duplicate, or move them up and down. *Prototype* connects a page, or one component on it, to any other page. Connections are saved in `doc.links` and are clickable in Preview and in the view-only link. A *Splash screen* page shows one full-screen image or video for a set number of seconds (1–15, set in Prototype or in its properties), then opens the page it's connected to. Uploaded videos can be up to 2 MB; link to bigger files.

**Demo artwork:** `site/studio/defaults/catalog.json` lists the Quickplay demo catalogue (title, description, rating, genres, plus `port` 2:3 and `land` 16:9 WebP files in the same folder). To add a title, put `<slug>-2x3.webp` (600×900) and `<slug>-16x9.webp` (1600×900) there and add an entry to the list.

**App Builder:** https://qp-ott-repo.vercel.app/builder/ — a client-facing tool in `site/builder/` for composing an app page by page. Clients pick a page, add heroes, rails, banners, grids and plans, and choose each component's style. They can preview on mobile, tablet, web and TV with any brand, appearance and treatment, then share the result as a link or export it as JSON.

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
app/             Next.js App Router routes and API handlers
components/      Design-system docs and reusable UI components
lib/             Client Studio Redis handler
site/            Existing docs, builder and studio assets, copied to public/ at build time
public/          Generated static assets (ignored; created by scripts/sync-public.mjs)
figma-export/    Raw JSON pulled from the Figma files (input to the build)
scripts/build.py      Rebuilds tokens/, styles/ and components/ from figma-export/
scripts/build_site.py Rebuilds site/data.json and site/css/ from the above
scripts/sync-public.mjs Copies site assets into public/ for the Next.js app
vercel.json      Vercel config for the Next.js deployment
CHANGELOG.md
```

Token counts: Primitives 318 · Theme 273 · Treatments 54 · Device 150 (795 variables). Styles: 21 text, 22 effect, 27 paint.

## Using the tokens

- **CSS:** import `tokens/css/qp-tokens.css` and set the `data-qp-*` attributes on a root element. Every variable is prefixed `--qp-`, matching the WEB code syntax set on each Figma variable.
- **Style Dictionary / Tokens Studio:** point the source at `tokens/json/**`. The multi-mode collections are one file per mode, so build one platform output per theme and device.
- **Native apps (iOS / Android / TV):** read `tokens/resolved/theme.*.json` and `tokens/resolved/device.*.json` for final values without alias chains. Treatment tokens carry an `@static`, `@gradient` or `@frost` suffix.

Units: sizes, spacing, radius, blur and type are `px`; durations are `ms`; ratios, scales, columns and spans have no unit. Font weights are numeric in CSS, and family names are strings.

## Components

Browse [components/README.md](components/README.md). Full-screen flows for every device are on the Mobile, Tablet, Web and TV Patterns pages in Figma, and on the docs site under Patterns. The page groups are:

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

- **Publish QP Foundations.** This rolls out the Custom Glyphs (Volume, Volume Off), the Logo component and the Sony LIV Light contrast fixes. After that:
  - accept the library update in QP OTT Components;
  - swap the local volume glyphs on the Shorts page to the Foundations Custom Glyphs.
- **Sony LIV Light:** fills stay brand yellow with dark labels, and indicators use `color/border/brand`. Review any custom yellow text placed on light surfaces.
- **Brand Logo:** add a variant for each new client as clients are onboarded.
