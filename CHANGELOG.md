# Change log

Newest first. Mirrors the Change Log page in the QP OTT Components Figma file. Every release is published together with QP Foundations.

## 0.9.1 — 11 Dec 2026

- **Docs site:** a static documentation site in `site/`, deployable to Vercel.
  - Foundations: color, typography, spacing, shape, elevation, motion, treatments and devices.
  - Every component with a preview, its properties and Figma links.
  - Searchable token reference, styles and changelog.
  - Re-themes live by brand, appearance, device and treatment.
- **Fix:** `weight-strong` type tokens now export as numeric font weights.

## 0.9.0 — 10 Dec 2026

- **Repo:** first export of QP Foundations and QP OTT Components to GitHub. It contains DTCG token JSON, CSS custom properties, resolved values, styles and the component inventory.
- **Content · Card**
  - Card Tag: 6 lifecycle tones × single / stacked / inline.
  - Entitlement and Corner badges.
  - Poster and Landscape cards: S / R / L × Default / Hover / Focused / Pressed.
  - Top 10 in 5 styles.
  - Square, Circle, Live Channel, Match, Match Feature, Match Tile and Episode cards.
  - Feature, Promo, Web Hover Preview and TV Expanded Card.
- **Content · Rail**
  - Rail with 12 types, Rail Header (6 styles), See All Card and the web Rail Arrow.
  - Mobile, web and TV examples.
- **Content · Hero**
  - Hero for Mobile / Tablet / Web / TV × Default / Upcoming / Live / Premium / Ad.
  - Hero Thumbnail, plus a card-carousel alternative.
- **Content · Metadata**
  - Rating Chip, Meta Line, Synopsis, Watch Button (8 types), Detail Action (9 types).
  - Credit Row, Title Block, Detail Info, Info Sheet.
  - Detail pages for mobile, web and TV.
- **File**
  - Cover, Read Me and Change Log pages; a docs frame on every page.
  - Fixed stale icon sizes inside TV-pinned hero buttons.

## 0.8.0 — 9 Dec 2026

- **Player Widgets**
  - Score Bug and Scorecard.
  - Key Moments, Feed Tile and Multi View.
  - Chat, Polls and Order In.
  - Widget Panel: portrait, side and TV.
- **Shorts**
  - Shorts Player: show, sports, sports story and microdrama.
  - Actions and rail, poll chip and sheet, Show Link, progress.
  - Microdrama episodes and unlock.
  - Pulse FAB, Shorts card and rail, Feed Post.
  - 18 supporting screens.
- **Navigation:** a navigation types map covering:
  - navigation by device;
  - behaviour when scrolling, playing, in Shorts, signed out, in Kids and offline;
  - behaviour with a keyboard or sheet open, and on rotation.
- **Commerce**
  - Plan parts, Plan Card (list and tier) and Plan Comparison.
  - Access Option (AVOD / SVOD / Rent / Buy), Rent or Buy and Access sheets.
  - Bundles: App Logo, App Tile, Bundle Card, Bundle Summary.
  - 11 screens across brands.

## 0.7.0 — before 9 Dec 2026

- **Actions**
  - Buttons, including Premium, Destructive and Loading.
  - Icon Buttons.
  - Social sign-in and share targets.
  - Store badges.
- **Selection · Status · Inputs**
  - Selection: Chip, Checkbox, Radio, Toggle, Segmented Control, Tabs.
  - Status: Badge, Live / Meta badges, Count, Progress, Spinner, Download, Tag.
  - Inputs: Text, Search, Phone (country code), Select, PIN.
  - OTP from 4 to 8 digits, with Empty / Typing / Filled / Error states.
- **Navigation · Overlays · Feedback**
  - Navigation: Top Bar, Bottom Navigation, Web Header, and Side Nav rebuilt from Sony LIV web and TV.
  - Overlays: Menu, Bottom Sheet, Dialog, Toast, Tooltip.
  - Feedback: Skeleton, Empty, Error, Banner.
- **Player**
  - Player layouts, including portrait mobile and tablet.
  - Seek Bar: VOD, markers, live and ad.
  - Controls and action buttons.
  - Mini Player / PiP and Track Picker.
- **Foundations**
  - Primitives, Theme (2 brands × dark / light), Treatments (Static / Gradient / Frost) and Device (8 modes).
  - Text, effect and paint styles.
  - Icon (Hugeicons), Social Icons, Artwork, Device Frame.
