# Status · Badge, Tag, Progress, Live indicator

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-7)

Docs frames: [Badges · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=47-644), [Progress · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=53-264), [Tags · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=59-386)

| Component | Variants | Properties |
|---|---:|---|
| [Badge](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=43-277) | 16 | **Label** (text)<br>**Leading icon** (bool, off)<br>**Tone**: Premium / Upcoming / Glass / Neutral / Success / Warning / Error / Info<br>**Size**: SM / MD |
| [Live Badge](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=45-8) | 4 | **Label** (text)<br>**Leading icon** (bool, off)<br>**Label2** (text)<br>**Viewer count** (bool, off)<br>**Viewers** (text)<br>**Style**: Minimal / Solid<br>**Size**: SM / MD |
| [Meta Badge](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=46-54) | 6 | **Label** (text)<br>**Leading icon** (bool, off)<br>**Style**: Outline / Filled / On media<br>**Size**: SM / MD |
| [Count Indicator](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=46-61) | 4 | **Count** (text)<br>**Type**: Dot / Count<br>**Size**: SM / MD |
| [Progress Bar](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=51-361) | 9 | **Buffer** (bool, off)<br>**Style**: Inset / Flush / Indeterminate<br>**Size**: SM / MD / LG |
| [Spinner](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=51-386) | 8 | **Tone**: Brand / Neutral<br>**Size**: SM / MD / LG / XL |
| [Download Indicator](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=51-499) | 12 | **State**: Idle / Queued / Downloading / Paused / Done / Error<br>**Size**: MD / LG |
| [Tag](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=58-561) | 16 | **Label** (text)<br>**Leading icon** (bool, off)<br>**Style**: Outline / Filled<br>**Size**: SM / MD<br>**State**: Default / Hover / Pressed / Focused |

## Usage notes

### Badge

Short status label on cards, heroes and detail pages. Tones: Premium / Upcoming follow Treatment · Badges (Static / Gradient / Frost per client); Glass for badges over artwork (New Episode, New Release); Neutral for editorial labels (Trending, Top 10); Success / Warning / Error / Info for download & entitlement states. Label: 1–2 words, uppercase by brand convention. For live content use Live Badge. Sizes: SM on cards, MD on hero/detail; spacing and icon sizes follow the Device mode.

Key `5709fdc1184c510259ab18691719d7cb153c70ca` · default size 33×19

### Live Badge

Live indicator. Solid follows Treatment · Badges › Live (Static / Gradient / Frost per client); Minimal is dot + label for rows over artwork or the player. Optional viewer count ("· 12.4K"). Animate the dot with Motion/Pulse (opacity 1 → 0.4, 1.2 s loop); respect reduced motion. Use only for content that is live now — Upcoming badge for scheduled.

Key `966d9e683f6371822b4e3b15052e0a30d1bec918` · default size 39×19

### Meta Badge

Content metadata: age rating (U/A 13+, A, 16+), quality and accessibility (4K, HDR, Dolby Atmos, CC, AD), language count. Not a status — never coloured. Outline on page surfaces, Filled in dense rows, On media over artwork (scrim + Material/Glass). Ratings follow each region's certification labels verbatim.

Key `09cd08eac1ac11a99eba2e7d95603c62e0024670` · default size 45×20

### Count Indicator

Unread / new-item indicator pinned to the top-right of an Icon Button, nav item or avatar (offset −4 px). Dot = something new; Count = number, cap at "99+". Fill color/ott/live; 2 px canvas-colour ring separates it from the icon. Never use on TV focus targets — announce counts in the label for screen readers.

Key `b7ad0d7331122d3dad4408ed26c86c1349e383c9` · default size 8×8

### Progress Bar

Linear progress. Inset: watch progress under a card title or in lists (rounded). Flush: pinned to the bottom edge of artwork on Continue Watching cards (square ends, full card width). Indeterminate: loading with unknown duration (animate Segment left→right, motion/duration/slower, loop). Set the value by resizing the Fill layer (it scales with the bar). Buffer (optional) shows downloaded/buffered amount. Height SM 3 · MD 4 · LG 6 (TV). Player seek bar with thumb lives on the Player page.

Key `ee1f29aef7e18bdb6972f900cab7b0df817c2d8a` · default size 240×3

### Spinner

Indeterminate loading. Rotate the Arc 360° linear, 0.9 s loop; with reduced motion, pulse opacity instead. Brand for page / rail loading, Neutral over artwork or inside buttons. SM 16 inline · MD 24 buttons/rows · LG 40 page · XL 64 player buffering & TV. Show after 300 ms; prefer Skeletons for content areas.

Key `069c702217bdabeedc3dc7f5663138bf6b4b110d` · default size 16×16

### Download Indicator

Offline download status for episode rows, Action Item and detail pages. Idle → Queued (short arc, spinning) → Downloading (ring = % complete, tap Stop) → Paused (neutral ring, tap to resume) → Done (filled check) / Error (tap to retry). Set progress by editing the Progress arc's sweep. Always pair with a text status or accessible label ("Downloading, 60%"). Place inside Icon Button/Ghost for the touch target.

Key `d6b59dbdccfbdb6205bcd78a91cc96369b27f76a` · default size 24×24

### Tag

Descriptive, non-selectable label for genre, language, mood or cast — e.g. on detail pages under the title. Tappable tags link to a browse page (Hover / Pressed / Focused); static tags just use Default. Outline on page surfaces; Filled follows Treatment · Surfaces › Chip (Static / Gradient / Frost per client) and reads on artwork. For selecting or filtering, use Chip (Selection) — tags never toggle.

Key `ce9f087388e8240bbc5af67c89647e67661e2965` · default size 64×22

