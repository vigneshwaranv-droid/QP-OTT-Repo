# Navigation · Top Nav, Side Nav, Tabs, Pagination

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-13)

Docs frames: [Navigation · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=83-1001), [Navigation · Types map](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=134-2294)

| Component | Variants | Properties |
|---|---:|---|
| [Avatar](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=79-118) | 8 | **Initials** (text)<br>**Type**: Image / Initials<br>**Size**: XS / SM / MD / LG |
| [Nav Item](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=79-183) | 6 | **Label** (text)<br>**Show Label** (bool, on)<br>**Selected**: False / True<br>**State**: Default / Pressed / Focused |
| [Bottom Navigation](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=79-445) | 5 | **Style**: Solid / Floating / Centre action<br>**Items**: 4 / 5 |
| [Brand Logo](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=203-13485) | 4 | **Brand**: Quickplay / Sony LIV / Sony LIV Side Nav / Quickplay Mark |
| [Top Bar](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=80-620) | 9 | **Title** (text)<br>**Type**: Home / Detail / Title<br>**Background**: Transparent / Solid / Glass |
| [Web Nav Link](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=80-645) | 6 | **Label** (text)<br>**Selected**: False / True<br>**State**: Default / Hover / Focused |
| [Web Header](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=80-814) | 3 | **Background**: Transparent / Solid / Glass |
| [Page Indicator](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=81-780) | 3 | **Count**: 3 / 5 / 7 |
| [Side Nav Item](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=90-1812) | 12 | **Label** (text)<br>**Platform**: Web / TV<br>**Expanded**: False / True<br>**State**: Default / Hover / Selected / Focused |
| [Side Nav](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=93-2400) | 4 | **Platform**: Web / TV<br>**Expanded**: False / True |

**Single components:** [Nav Centre Action](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=79-184), [Subscribe Nudge](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=90-1695)

## Usage notes

### Avatar

Profile picture or initials (brand primary fill). XS 24 bottom nav · SM 32 top bar / web header · MD 40 lists · LG 64 profile switcher ("Who's watching?" uses Profile Tile in Content).

Key `cb2db8ff6929e56595cf534f0e99ee7cdf8e1afb` · default size 24×24

### Nav Item

Bottom-navigation destination: icon + short label. Selected uses color/icon/brand + color/text/brand (Caption/Medium Strong). Swap the Icon glyph per destination; use Avatar (XS) for the profile tab. 72 × 56 hit area.

Key `382fc7c8f35dbb845ff7630205213f9c1c0f9bf0` · default size 72×56

### Bottom Navigation

Mobile primary navigation, 4–5 destinations. Solid: full-width bar with a hairline top edge, height size/nav/bottom + safe area. Floating: inset glass pill (moodboard), 16 px from the edges and above the home indicator. Centre action: raised brand button in the middle slot. Fill / stroke / blur follow Treatment · Surfaces › Nav (Static / Gradient / Frost). Swap each item's Selected; hide on scroll down, show on scroll up.

Key `a205177089f2f66eb549952871fa90b52020dd54` · default size 412×64

### Brand Logo

Client logo slot used by Top Bar, Web Header and Side Nav. Quickplay = flame mark + wordmark (reference brand); Quickplay Mark = flame only, for the collapsed Side Nav rail; Sony LIV = square mark; Sony LIV Side Nav = mark + Subscribe Nudge for the web / TV side navigation. Add a variant per client; keep height 24 (size/logo/height) and never recolour a client's mark.

Key `c923fb6f4de978bab09858d2d08d72fbcecd34a6` · default size 118×24

### Top Bar

Mobile / tablet top app bar. Home: client logo + Cast, Search, profile. Detail: back + Cast, Share over the hero. Title: back + page title + one action. Transparent sits on artwork with the Scrim/Player Top gradient and Overlay icon buttons; it turns Solid (Treatment · Surfaces › Nav) or Glass once the page scrolls under it. Height size/nav/top + status-bar safe area; margins layout/margin.

Key `d124640e3160c4c22d0e1249c642bb585e349efc` · default size 412×56

### Web Nav Link

Primary link in the Web Header. Selected: color/text/primary + 16 px brand indicator (Label/Large throughout); Hover lifts the colour to primary. Keyboard focus shows the focus ring.

Key `a7ea13c49c5ec51c4370f77097342ed8b2109180` · default size 80×40

### Web Header

Alternative web navigation: top header with logo, primary links (Web Nav Link), Search, Notifications and profile. Sony LIV uses the Side Nav instead — pick one per client. Transparent over the hero with Scrim/Player Top, Solid (Treatment · Surfaces › Nav) or Glass on scroll. Height 72; margins follow the Web Device mode.

Key `99409d6786e525525504374e0af8aa51bbc48719` · default size 1440×72

### Page Indicator

Hero carousel position. Active dot stretches to 24 px (animate width over motion/duration/base; with autoplay, fill it left→right as a timer). Place centred under the hero or bottom-left on TV. Not focusable on TV — left/right on the hero moves slides.

Key `c7a46e65d3291e2099c83df18f577f5fd00dc651` · default size 48×6

### Side Nav Item

Side-navigation destination for Web and TV (Sony LIV pattern). Web: 42 px icon box (radius 9) + Label/Medium 14; Hover tints the box (color/surface/hover) and bolds the label; Selected = filled icon (Icon State=Active) + bold primary label. TV: collapsed 80 × 64 with a 32 px icon; expanded 336 × 72 (radius 16, 24 px label, 40 px icon); Focused = Treatment · Actions › Secondary pill (Sony: white→grey gradient) with dark content; Selected = filled icon. Swap the Icon glyph per destination.

Key `7c7aee530649ce33b3beeeae19f83e597468a853` · default size 42×42

### Side Nav

Primary navigation for Web and TV (Sony LIV pattern — a left rail, no top header). Collapsed 100 px rail: logo, Subscribe Nudge, destination icons, profile at the bottom. Expands on hover (Web, 212 px) or when D-pad focus moves left (TV, 384 px) over a Scrim/Hero Left gradient with labels. TV: the focused item is the Treatment · Actions › Secondary pill; "Subscribe Now" (premium gold) is the first TV item; profile shows name + "Profile & Settings". Selected destination = filled icon. Device modes: Web 1920 / TV.

Key `0d12d42f82e936c5cb67d8f251eac431e44fd24b` · default size 100×1080

### Nav Centre Action

Floating centre button for the bottom nav (moodboard: raised play / "Live" / shorts entry). Brand primary, Elevation/1, sits 16 px above the bar. Use for one hero destination only.

Key `6e704ac4fc918c69bcf5d5868b06d18db29a2f62` · default size 56×56

### Subscribe Nudge

Premium upsell pill under the logo in the side nav (Sony LIV: glass pill, crown + "Subscribe" in the premium gold). Hidden for subscribers. Opens the plans page.

Key `835726d66c2abf756353e6a27d1ad419d435afb3` · default size 88×26

