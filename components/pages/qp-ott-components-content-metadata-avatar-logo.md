# Content · Metadata, Avatar, Logo

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-12)

Docs frames: [Metadata · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=187-3818)

| Component | Variants | Properties |
|---|---:|---|
| [Rating Chip](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=180-55) | 7 | **Type**: IMDb / Likes / Age / Quality / Format / Audio / Language |
| [Meta Line](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=180-60) | 2 | **Meta** (text)<br>**Align**: Center / Left |
| [Synopsis](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=180-81) | 2 | **State**: Collapsed / Expanded |
| [Watch Button](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=180-199) | 8 | **Type**: Watch / Resume / Resume Episode / Latest / Subscribe / Remind / Reminder Set / Trailer |
| [Detail Action](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=180-477) | 18 | **Type**: My List / Added / Like / Liked / Not for me / Download / Downloaded / Share / Remind me<br>**State**: Default / Focused |
| [Title Block](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=184-264) | 4 | **Title**: Text / Logo<br>**Show ratings** (bool, on)<br>**Align**: Center / Left |
| [Detail Info](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=184-622) | 4 | **Type**: Movie / Series / Upcoming / Premium |

**Single components:** [Credit Row](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=180-478), [Info Sheet](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=184-623)

## Usage notes

### Rating Chip

Rating and format markers in the detail title block: IMDb score, community likes %, age rating (boxed), quality (4K / Full HD / HDR, boxed), audio (Dolby Atmos / Vision mark slot), languages. Separate with a thin divider in a row. Replace the Dolby mark with the licensed logo.

Key `40fe41ef43910a1e237de7a61b9fa9661901dfc8` · default size 72×16

### Meta Line

Bullet-separated facts: year • language(s) • age rating • seasons / duration • genres. Order is fixed so viewers learn where to look.

Key `75fa60cac28820911b8d986c46d9f85a8d5ea01d` · default size 276×18

### Synopsis

Two-line synopsis with "more". On mobile "more" opens the Info Sheet with full credits; on web it expands in place; on TV it opens a details overlay.

Key `82b9ed2598e98de62e3cd0ff9ac62a3417acfd93` · default size 380×40

### Watch Button

Full-width primary action on the detail page (Sony LIV). Watch Now / Resume with progress + time left / Resume episode / Watch latest season / Subscribe (premium colour, with a benefit line) / Remind me → Reminder set / Watch trailer. Stack at most two. On web / TV use the standard Button sizes in the hero.

Key `9b06e2b7f5b0cac7a4226811342b54b4df286253` · default size 380×48

### Detail Action

Secondary action on the detail page, in a row of 4–5 (Sony LIV). Toggles: My List ↔ Added, Like ↔ Liked, Download ↔ Downloaded. Active uses Icon Active (brand). Focused for TV.

Key `86c9599b178a9f112a6d3c951060e422a6dd6dd8` · default size 88×62

### Title Block

Title (text or logo), rating row (Rating Chips with a divider after IMDb) and Meta Line. Center for mobile detail pages (Sony LIV), Left for tablet / web / TV over the backdrop.

Key `86c35b9e2dbfd665a6545e3dce957e25f65f0074` · default size 380×78

### Detail Info

Mobile detail metadata under the artwork (Sony LIV): Title Block, one or two Watch Buttons, Synopsis and a row of Detail Actions. Movie (Watch now), Series (Resume S1 E1 + Watch latest season), Upcoming (Remind me + trailer), Premium (free preview + Subscribe). Swap nested buttons / actions for other states (Resume, Added, Liked, Reminder set).

Key `d540c7baa69df1313eff9c8edc77720e9ae99d58` · default size 380×276

### Credit Row

Label: value line for the Info Sheet / web details (Cast, Director, Producer, Genre, Age rating, Release year, Languages, Audio, Subtitles). Bold the label up to the colon.

Key `838af5b66214ad932667c4a723e6a76f7f03cc9f` · default size 340×36

### Info Sheet

Opened from "more" on mobile: full synopsis and credits (Cast, Director, Producer, Genre, Age rating, Audio, Subtitles) as Credit Rows.

Key `48e565d9cb2e12203e9e36540cbcb2c24b9547f0` · default size 380×487

