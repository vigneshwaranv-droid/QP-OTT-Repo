# Content · Card

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-9)

Docs frames: [Cards · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=158-4348)

| Component | Variants | Properties |
|---|---:|---|
| [Card Tag](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=148-81) | 18 | **Label 2** (text)<br>**Tone**: Upcoming / Available / Live / Registration / Leaving / Brand<br>**Layout**: Single / Stacked / Inline |
| [Entitlement Badge](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=148-119) | 7 | **Type**: Free / Free preview / Episode free / Premium / Premium label / Rent / Included |
| [Corner Badge](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=148-140) | 6 | **Label** (text)<br>**Duration** (text)<br>**Type**: Top 10 / Time / Provider / Duration / Tab / Replay |
| [Poster Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=149-540) | 12 | **Title** (text)<br>**Subtitle** (text)<br>**Show text** (bool, off)<br>**Show subtitle** (bool, on)<br>**Show more** (bool, off)<br>**Entitlement** (bool, on)<br>**Corner badge** (bool, on)<br>**Content tag** (bool, on)<br>**Play icon** (bool, off)<br>**Progress** (bool, off)<br>**Scrim** (bool, off)<br>**Size**: S / R / L<br>**State**: Default / Hover / Focused / Pressed |
| [Landscape Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=149-1012) | 12 | **Title** (text)<br>**Subtitle** (text)<br>**Show text** (bool, on)<br>**Show subtitle** (bool, on)<br>**Show more** (bool, on)<br>**Entitlement** (bool, on)<br>**Corner badge** (bool, off)<br>**Content tag** (bool, on)<br>**Play icon** (bool, on)<br>**Progress** (bool, off)<br>**Scrim** (bool, on)<br>**Size**: S / R / L<br>**State**: Default / Hover / Focused / Pressed |
| [Top 10 Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=151-336) | 10 | **Rank** (text)<br>**Content tag** (bool, on)<br>**Style**: Outline / Solid / Shadow / Corner / Label<br>**State**: Default / Focused |
| [Square Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=151-371) | 4 | **Title** (text)<br>**Type**: App / Game<br>**State**: Default / Focused |
| [Circle Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=151-404) | 4 | **Name** (text)<br>**Type**: Person / Team<br>**State**: Default / Focused |
| [Live Channel Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=151-457) | 2 | **Channel** (text)<br>**Programme** (text)<br>**State**: Default / Focused |
| [Match Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=151-534) | 6 | **Status**: Upcoming / Live / Result<br>**State**: Default / Focused |
| [Episode Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=151-592) | 2 | **Show label** (bool, on)<br>**Title** (text)<br>**Meta** (text)<br>**Progress** (bool, off)<br>**Entitlement** (bool, on)<br>**State**: Default / Focused |
| [Match Feature Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=162-2762) | 6 | **Layout**: Portrait / Landscape<br>**Status**: Upcoming / Live / Replay |
| [Match Tile](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=162-2833) | 4 | **Style**: Split / Image<br>**Status**: Upcoming / Live |
| [Feature Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=154-526) | 2 | **Title**: Logo / Text |
| [Promo Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=154-597) | 2 | **Type**: Banner / Ad |
| [TV Expanded Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=154-724) | 2 | **State**: Collapsed / Expanded |

**Single components:** [Web Hover Preview](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=154-598)

## Usage notes

### Card Tag

Content-announcement tag on the bottom edge of a card (Sony 3.0 badging). Tone by lifecycle: Upcoming (brand gradient) · Available (new season / episode / show) · Live · Registration · Leaving / not available · Brand (recently added, top pick). Single line, Stacked (event + date / frequency, Sony) or Inline (New episode | Watch now, Netflix). Max 30 characters.

Key `362a2091e5a3b22c2a1d0e8c1ca16ab8a1c47885` · default size 90×20

### Entitlement Badge

Top-left of a card: who can watch it. Free / Free preview / EP1 free (brand gradient), Premium crown (paid — Sony shows the crown only), Premium label (sports apps), Rent with price (TVOD), Included (with the viewer’s plan / partner). Show one at a time.

Key `e124d240e7818bc59aa20d0a8a710931ef727047` · default size 41×20

### Corner Badge

Top-right / bottom corner markers: Top 10 (rank row), Time (live/upcoming slot), Provider (partner or channel logo slot), Duration (sports replay / clips), Tab (Prime-style corner label: New season, Trending), Replay / Highlights label. Use Live Badge for live content.

Key `4bdf353dd7b282e05435b01829449e6bd18ab2a1` · default size 29×34

### Poster Card

2:3 portrait card. Width/height come from Device tokens size/card/2x3/{s,r,l}/* so one card scales across mobile, tablet, web and TV. Overlay slots: Entitlement (top-left), Corner badge (top-right), Play icon (direct playback), Content tag (bottom edge), Progress, Scrim; title block below is optional (off for Sony posters). States: Hover = web (lift Elevation/3, brand play, quick add; scale by motion/scale/focus), Focused = TV / keyboard (ring color/focus/ring at border/focus + Focus Glow, title revealed), Pressed = touch.

Key `9c2581071a9a0798b08c4ce36f044fee231a124c` · default size 161×242

### Landscape Card

16:9 card for continue watching, episodes, sports, clips. Sized by size/card/16x9/{s,r,l}/*. Same slots and states as Poster Card; title + subtitle + More menu below on by default; turn on Progress for continue watching.

Key `6d826561fa8a54d2cd639832b8aaaa168a20d4ee` · default size 161×142

### Top 10 Card

Ranked card for Top 10 rows, five industry styles. Outline: outlined numeral behind the poster (Netflix). Solid: bright gradient numeral over the poster’s bottom-left (JioHotstar). Shadow: large dark numeral behind (sports apps). Corner: Top 10 corner badge on a normal poster. Label: Trending badge + "#1 in Movies today" under the poster (Prime). Rank is one shared property; Default / Focused (TV).

Key `490e93b3d091a7f87ae8587447722bfc4da884e8` · default size 200×210

### Square Card

1:1 card for partner apps / OTT providers, genres, mobile games and music. Size via size/card/1x1/*.

Key `fa8d511410dd44d40ed0c0a09466676a7be91f12` · default size 120×147

### Circle Card

Round card for cast / celebrities, teams, leagues and followed competitions (watchlist). Team uses a logo on a light plate.

Key `3654bd64842e5c8ededf2341ec5a170cf3ba6ac0` · default size 96×124

### Live Channel Card

Linear / FAST channel: live frame, channel logo, LIVE badge, programme name and time with a progress bar for how far the programme has run.

Key `4eedbfa5005f586917152ca2d35bafd20de855aa` · default size 248×191

### Match Card

Sports fixture card for schedule / live rows: tournament, two teams with logos and scores, and a status line (start time, live situation, result). Live adds the LIVE badge.

Key `b8038898a0f13fed789b7452420067259b2ce7b4` · default size 260×144

### Episode Card

Episode row for Detail pages and the TV episode list: thumbnail with entitlement, play and progress; label (Free preview / Latest), title, number · date · duration, 2-line synopsis.

Key `9dc379fa794bd16e54c99ee4f826072b5dea1de3` · default size 560×128

### Match Feature Card

Large match card for a sports hero carousel or a featured row. Portrait (Apple TV MLS style): full-bleed art, league logo, status (time chip / LIVE / Replay), two team rows with logos and score, provider + status line, 2-line preview, Watch live CTA when live. Landscape (Prime / Sony style): 16:9 VS lockup with team logos and score, league + status, title and entitlement below. Team logos and league logo are image slots from the sports feed.

Key `933b27cca83d4d7625393500f723283b22ac0d09` · default size 364×520

### Match Tile

16:9 match tile for schedule and "Live now" rows. Split (Apple TV): home / away team colours split diagonally with both logos, time chip or LIVE, league and fixture below. Image (FanCode / sports apps): match photo with LIVE / time, tournament and two team rows with logos. Team colours come from the sports feed (placeholders use brand tokens).

Key `8674f2cca3c64c7df11f85554a447dee2e367be2` · default size 252×206

### Feature Card

Large mobile hero card (Netflix / JioHotstar style) at the top of Home: 3:4 art, content tag, title logo or text, meta row and Play + My List. Stack in a peek carousel with Page Indicator.

Key `0d423da43f1056bf1d4be1cdbd2f3606fe485aed` · default size 364×520

### Promo Card

Full-width promotional card between rails: partner / event banner or sponsored ad (Sponsored label required). 21:9 art faded left behind the headline + CTA.

Key `a7448cafa6f107c6612aa5e36a86101d0f349fb3` · default size 380×160

### TV Expanded Card

TV focus pattern (JioHotstar / Prime): the focused poster widens in place to landscape art with title logo, meta, synopsis and a content tag; neighbours slide right. Use the Poster Card Focused state when the rail should not expand. Sized for TV (1920).

Key `4ca1eb920ff2ff594c87d0b4645fdeaf8d52d210` · default size 195×292

### Web Hover Preview

Web only. After ~600 ms hover on a Poster / Landscape card, this pops out centred on the card at ~1.5× with trailer autoplay (muted), Play, My List, Like, More info, rating, meta and a 2-line synopsis. Leaving the card collapses it. Not used on touch.

Key `2b6a1bb795206411b4b4503f43da2e7279fef045` · default size 360×364

