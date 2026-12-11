# Feedback · Toast, Banner, Skeleton, Empty & Error

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-15)

Docs frames: [Feedback · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=104-893)

| Component | Variants | Properties |
|---|---:|---|
| [Skeleton](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=103-240) | 7 | **Type**: Text / Title / Avatar / Button / Card 16:9 / Card 2:3 / Rail |
| [Empty State](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=103-339) | 3 | **Action** (bool, on)<br>**Type**: No results / Empty list / No downloads |
| [Error State](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=103-495) | 4 | **Error code** (bool, on)<br>**Type**: Offline / Generic / Not in region / Playback |
| [Banner](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=103-597) | 4 | **Action** (bool, on)<br>**Dismissible** (bool, on)<br>**Tone**: Info / Success / Warning / Error |

## Usage notes

### Skeleton

Loading placeholders shaped like the content they replace (color/surface/raised + a 6 % white shimmer; animate the shimmer left→right over ~1.2 s, pause under reduced motion). Use for rails, cards, detail pages and lists on first load; use Spinner only for short actions. Artwork itself has a Skeleton state in the Foundations Artwork component.

Key `424c09abf971f8a46b1ebc476d73c1115ca5e63c` · default size 240×52

### Empty State

Shown when a list has nothing to show yet — search with no results, empty My List, no downloads. Friendly title, one-line guidance and one action that moves people forward. Illustration slot uses brand subtle + icon; swap for client illustrations when available (Illustration & Artwork foundation).

Key `42bc586ddef3f9017cbbc37f4b78a1a57a9af011` · default size 360×286

### Error State

Full-screen or full-panel error. Offline (keeps a path to Downloads), Generic (with error code for support), Not in region (geo-blocked), Playback (inside the player — Try again + Change quality). Error code is small and copyable; never blame the user. On TV, focus starts on the primary action.

Key `36a14e57d2c467dfc043950cb11dac6ce14b0333` · default size 360×286

### Banner

Inline, persistent message inside a page — account and entitlement states (payment due / failed, subscription active), feature nudges. Tone = color/status/*/subtle background + status icon; title, one line of body, optional text action and dismiss. Use Toast for transient confirmations and Dialog for blocking decisions.

Key `d64237611f5afdbab0b91bb4308c021a65a4493b` · default size 420×88

