# Content · Rail

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-10)

Docs frames: [Rails · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=168-5377)

| Component | Variants | Properties |
|---|---:|---|
| [Rail Header](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=164-165) | 6 | **Title** (text)<br>**Show action** (bool, on)<br>**Action label** (text)<br>**Subtitle** (text)<br>**Eyebrow** (text)<br>**Style**: Default / Subtitle / Eyebrow / Logo / Sponsored / Filters |
| [See All Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=164-219) | 6 | **Label** (text)<br>**Ratio**: 2:3 / 16:9 / Circle<br>**State**: Default / Focused |
| [Rail Arrow](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=164-253) | 4 | **Direction**: Left / Right<br>**State**: Default / Hover |
| [Rail](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=165-2079) | 12 | **See all card** (bool, off)<br>**Show header** (bool, on)<br>**Type**: Portrait / Big Portrait / Landscape / Continue Watching / Top 10 / Square / Circle / Live / Matches / Shorts / Editorial / Branded |

## Usage notes

### Rail Header

Section header above a rail. Side padding is layout/margin so it lines up with the first card on every device; title is Title/Large (scales by device). Styles: Default (title + See all), Subtitle (editorial line, Apple TV), Eyebrow (league / collection kicker, sports), Logo (partner or channel rails, Prime channels), Sponsored ("Presented by" + sponsor logo slot), Filters (chips that re-filter the rail, e.g. Top 10 by language). On TV hide the action and use a See All card at the end of the rail instead.

Key `97f7f3cd1db20a8ce052a908c9bc7ad280ec995d` · default size 412×22

### See All Card

Last item in a rail that opens the full listing. Matches the rail’s card size (size/card/*/r). Required on TV (no header action there); optional on web and mobile.

Key `09284a7518ef9edeb6e55eb9775970819044ce7c` · default size 248×372

### Rail Arrow

Web only. Appears over the rail edges while the pointer is on the rail; pages by one screen width. Height matches the card row. Hidden on the left at the start and on the right at the end. Not used on touch or TV.

Key `45139e0801da3b75eabbd7b8fe230f49618b02d3` · default size 80×200

### Rail

A horizontal row of cards with its section header. Resize the instance to the screen width (412 mobile, 834 tablet, 1440 / 1920 web, 1920 TV) and set the Device mode: card sizes, margins (layout/margin) and gaps (layout/rail-gap) follow. Types (from Sony’s tray layouts and the moodboard): Portrait, Big Portrait, Landscape, Continue Watching, Top 10 (with language filters), Square (apps / genres), Circle (stars / teams), Live (channels), Matches, Shorts, Editorial (header with subtitle) and Branded (sponsored tray on a background image). Header is exposed so its title, action and style can be edited per rail; See all card optional (required on TV).

Key `9a413cefb3ca8908e977bc3ca07bd69978cd617f` · default size 412×216

