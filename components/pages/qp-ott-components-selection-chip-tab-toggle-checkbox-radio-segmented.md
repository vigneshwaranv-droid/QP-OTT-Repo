# Selection · Chip, Tab, Toggle, Checkbox, Radio, Segmented

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-6)

Docs frames: [Chips · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=63-198), [Checkbox, Radio & Toggle · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=66-354), [Segmented Control & Tabs · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=69-850)

| Component | Variants | Properties |
|---|---:|---|
| [Chip](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=61-364) | 20 | **Label** (text)<br>**Leading icon** (bool, off)<br>**Trailing icon** (bool, off)<br>**Style**: Outline / Filled<br>**Selected**: False / True<br>**State**: Default / Hover / Pressed / Focused / Disabled |
| [Checkbox](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=65-644) | 15 | **Label** (text)<br>**Show label** (bool, on)<br>**Description** (bool, off)<br>**Description text** (text)<br>**Checked**: False / True / Indeterminate<br>**State**: Default / Hover / Pressed / Focused / Disabled |
| [Radio](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=65-645) | 10 | **Label** (text)<br>**Show label** (bool, on)<br>**Description** (bool, off)<br>**Description text** (text)<br>**Selected**: False / True<br>**State**: Default / Hover / Pressed / Focused / Disabled |
| [Toggle](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=65-646) | 10 | **Label** (text)<br>**Show label** (bool, on)<br>**Description** (bool, off)<br>**Description text** (text)<br>**On**: False / True<br>**State**: Default / Hover / Pressed / Focused / Disabled |
| [Segment](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=68-775) | 10 | **Label** (text)<br>**Leading icon** (bool, off)<br>**Selected**: False / True<br>**State**: Default / Hover / Pressed / Focused / Disabled |
| [Segmented Control](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=68-868) | 3 | **Items**: 2 / 3 / 4 |
| [Tab](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=68-1037) | 16 | **Label** (text)<br>**Leading icon** (bool, off)<br>**Style**: Underline / Pill<br>**Selected**: False / True<br>**State**: Default / Hover / Pressed / Focused |
| [Tab Bar](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=68-1312) | 6 | **Style**: Underline / Pill<br>**Items**: 3 / 4 / 5 |

## Usage notes

### Chip

Selectable pill for filters and single/multi choice — genre filters on Browse, language & interest pickers in onboarding, sort/filter bars, season pickers on small screens. Selected uses the client's Secondary action treatment (Treatment · Actions › Secondary) so it always contrasts; unselected is Outline (page) or Filled (Treatment · Surfaces › Chip — Static / Gradient / Frost, for floating glass filter bars). Leading icon: tick for multi-select or a category icon. Trailing icon: chevron for a dropdown chip, or swap to cancel for a removable (applied-filter) chip. Height size/control/sm; TV scales via Device.

Key `f0ffe6ae00d58a4f1db317b740f2f5cbfaa25c3d` · default size 70×32

### Checkbox

Multi-select and consent (e.g. "Remember me", download quality options, parental-control categories). Checked and Indeterminate fill with the brand primary. 40 px touch target with a 20 px box; the whole row is tappable. Label + optional description.

Key `5522debfdb3279e472c4bf3bf9f91af1d5016367` · default size 88×40

### Radio

Single choice from a short visible list (video quality, subtitle language, plan selection when cards aren't used). Selected ring + dot use the brand primary. For 6+ options or long lists prefer a select / sheet; for 2–4 visual options prefer Segmented Control.

Key `7c07f80b92dedb5f3880c8407e2e5c0fe9cbc606` · default size 88×40

### Toggle

Instant on/off setting — autoplay next episode, download on Wi-Fi only, notifications, data saver. Takes effect immediately (no Save button). On track uses the brand primary; thumb grows 16 → 20 px. On TV the whole row is the focus target.

Key `bcff078c5f5693e46cc4eb37cba739effc5a12d4` · default size 100×40

### Segment

One option inside a Segmented Control. Selected = Treatment · Actions › Secondary; unselected = transparent on the control's chip track. Use only inside Segmented Control.

Key `c171273a0d8cd6b50f724a00db2e35081c77848e` · default size 85×32

### Segmented Control

2–4 mutually exclusive views of the same content — Movies / Shows on a Browse page, Episodes / Trailers / More like this on small screens, Day / Week schedules. Track follows Treatment · Surfaces › Chip (great as a floating glass bar), selected segment follows Treatment · Actions › Secondary. Swap a segment's Selected property to move the selection. Set width to Fill for equal-width segments on mobile.

Key `10d95c340309160207e73d904fa109574f14a4d3` · default size 153×38

### Tab

Switches between sections of the same page — Episodes / More like this / Trailers on a detail page, Home / Movies / Shows sub-navigation, Account tabs. Underline: selected label color/text/primary + 3 px brand indicator (color/brand/primary/default). Pill: selected uses Treatment · Actions › Secondary. Label/Large for Underline, Label/Medium for Pill. Use Tab Bar to lay tabs out.

Key `d9e8c9e9dd812571b256356bda8ee1eb2f9db177` · default size 53×40

### Tab Bar

Row of Tabs. Underline sits on a 1 px color/border/subtle divider; Pill tabs are spaced 8 px. Scroll horizontally on mobile when tabs overflow (keep the selected tab in view); on TV, focus moves with left/right and content updates on focus after 300 ms. Swap a tab's Selected property to move the selection.

Key `dafb7fc6480bbaba45ad62808e67fe067ec4d13a` · default size 305×41

