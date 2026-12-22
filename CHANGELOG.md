# Change log

Newest first. Mirrors the Change Log page in the QP OTT Components Figma file. Every release is published together with QP Foundations.

## 1.16.0 — 22 Dec 2026

- **Video player component** (in *Title*), with a new **Player** page template under *Content*.
  - **Phones and tablets, upright:** an inline 16:9 player at the top with the title, Download, My List, Share and Episodes below.
  - **Phones and tablets, sideways; web; TV:** a full-screen player.
    - Top: back, title and episode, plus cast, picture-in-picture and settings.
    - Centre: rewind 10, play/pause and forward 10 (phones and tablets only).
    - Bottom: seek bar with times, speed, lock, episodes, audio & subtitles, next episode. Web adds volume and full screen; TV shows a focused button and a "More episodes" hint.
  - **Styles:**
    1. Classic
    2. Minimal: play and seek bar only
    3. Episodes panel: a side panel when sideways, an Up next list when upright
    4. Live sports: score bug, key-moment markers on the seek bar, Go live
    5. Vertical video: full-height clip with actions down the side, upright phones and tablets only
    - Web and TV have Styles 1–4.
  - **Settings:** title, episode line, Playing/Paused, how much is watched, controls on/off (the clean picture), subtitles, Skip intro, and a Next episode card.
- **Phones can now be previewed sideways.** The Portrait/Landscape button in the top bar now works for Mobile as well as Tablet.

## 1.15.0 — 22 Dec 2026

- **Every component now has styles** (except Spacer), the same on every device.
  - **Search bar:** rounded box, pill, underline, or voice search with a filter button.
  - **Category chips:** outlined, filled, glass, or text tabs with an underline.
  - **Grid:**
    1. Posters
    2. Posters with titles
    3. Landscape cards with titles
    4. Large posters with tags
  - **Title details:**
    1. Artwork with details below or beside
    2. Poster beside the title, over a blurred backdrop
    3. Centred over the artwork, with an eyebrow line
  - **Episode list:**
    1. List with thumbnails
    2. Cards in a row
    3. Compact numbered list with no pictures, showing progress on the current episode
  - **Heading:** left large, left medium, centred large, centred small.
  - **Text fields:**
    1. Outlined, labels above
    2. Filled, labels inside
    3. Underlined
    4. Outlined, no labels
  - **Buttons:** stacked full width, side by side, stacked centred, left-aligned.
  - **Profile header:** row, centred, card.
  - **List:** grouped, divided, separate cards.
  - **Plans:**
    1. Plan cards
    2. List with a radio
    3. Comparison table, with plans as columns and features as rows
  - **Matches:** title below, title on the card, large cards.
  - **Channels and studios:** medium, large, small tiles.
- **Fix:** the Premium badge on the profile header was unreadable in the row layout.

## 1.14.0 — 22 Dec 2026

- **Text fields: ready-made types.** The new *Type* dropdown on Text fields offers four options.
  - **Custom fields:** as before, one field per line.
  - **Mobile number only:** a country code picker (India flag, +91) and the number field. It shows the SMS helper, or an error for a short number, then *Get OTP*. *Use email instead*, terms and Google/Apple sign-in are optional.
  - **OTP verification:** 4 or 6 digit boxes, and a *Didn't get it? Resend in 00:24* line that you can switch off. Then *Verify* and *Change number*. The error state outlines the boxes in red and says the code isn't right.
  - **Parental PIN:** a lock icon, four masked boxes and *Forgot PIN?*, with a wrong-PIN error. On TV the number pad shows a focused key.
  - OTP verification and Parental PIN can show an on-screen number pad.
- **New page templates** under *Onboarding & sign-in*: **Mobile sign in** and **Parental PIN**. The **Verify code** template now uses the OTP verification type.

## 1.13.0 — 22 Dec 2026

- **Onboarding styles**, the same on every device.
  - **Welcome screen (6 styles):**
    1. Poster wall
    2. Full-screen artwork
    3. Picture card on top, text below
    4. Artwork beside the text (artwork on top on phones)
    5. Benefits list: brand badge plus four "what you get" rows
    6. Illustration
  - **Choice picker (4 styles).** These work with each Type (Chips, Tiles, Posters, Avatars):
    1. Standard
    2. Image tiles: genre pickers show the Quickplay genre images, and profiles become big square tiles
    3. Checklist rows: options with a check circle, and profiles as a list with a chevron
    4. Outlined options that fill with the brand colour when selected, and round profiles with a ring on the selected one

## 1.12.0 — 22 Dec 2026

- **Every Home page component now has styles.** The new styles are the same on every device.
  - **Editorial rail (5 styles):**
    1. Large cards with details on the artwork
    2. Artwork with a details panel: eyebrow, title, description, Watch now and +
    3. Big posters
    4. Trailer preview with mute, progress, and play and + below
    5. Large square tiles
  - **Live rail, 2 new styles:**
    - Channel tiles with what's on now, the time slot and progress
    - Now and next, with time left
    - The channel names are demo data.
  - **Shorts, 1 new style:** view count and creator on the clip.

## 1.11.1 — 22 Dec 2026

- **Client Studio:** on web and TV, the side navigation's menu (Subscribe, Search and the page items) is now centred vertically. This covers the web icon rail, the web side nav with labels and the TV side rail. The logo stays at the top and the profile at the bottom.

## 1.11.0 — 22 Dec 2026

- **More styles for the Client Studio**, the same on every device. Pick them from each component's style dropdown.
  - **Continue watching:**
    1. Play button and progress on the card
    2. Progress bar under the card, with a more menu
    3. Posters with an episode label, plus info and more buttons
    4. Large cards with the details and a play button on the artwork
    5. Tiles with the thumbnail beside the title, episode, progress and time left
  - **Promo banner:**
    1. Strip
    2. Artwork card
    3. Brand gradient card
    4. Text beside a picture (picture on top on phones)
    5. Slim notice with a link
    - The banner's Type (Subscribe, Ad, Reminder) still sets the badge, icon and button.
    - Its Images field now works for every type.
  - **Poster rail:** small, title below, large, title on the poster.
  - **Landscape rail:** title below, title on the card, large, small without titles.
  - **Square rail:** title below, no titles, large tiles.
  - **Live rail:** title below, title on the card, large cards.
  - **Shorts:** small, larger, with titles below.

## 1.10.1 — 22 Dec 2026

- **Fix:** changing a component's style no longer jumps the canvas back to the top.
  - On the same device, the page keeps its scroll position.
  - Picking a style for another device switches to that device and scrolls to the selected component.
  - Rails, chips and thumbnail strips keep their sideways scroll position too.

## 1.10.0 — 22 Dec 2026

- **Notes behave like Figma comments.** The yellow note counts on the canvas and in Layers show only while the Notes tab is open. The tab itself shows a small dot when there are open notes.
- **Top 10 rail: 6 styles on every device.**
  1. Outlined numbers
  2. Solid numbers
  3. Rank badge on the poster
  4. TOP 10 ribbon
  5. Wide cards with the number on the artwork
  6. Ranked list: columns of three rows, each with number, thumbnail, title and genre
- **Genres** (previously "Circles"): 4 styles on every device.
  1. Circles
  2. Square cards with the name below
  3. Square cards with the name on the image
  4. Colour tiles
  - A new *Genres* field sets the names, separated by commas.
- **Genre image library.** 25 genres from Quickplay's own artwork, stored in `defaults/genres/` and listed in `catalog.json`.
  - Genres: Action, Action & War, Adventure, Animation, College Romance, Comedy, Cricket, Documentary, Drama, Erotica, Fantasy, Football, History & True Stories, Horror, Lifestyle, Music, Mythology & Devotional, Originals, Reality & Shows, Romance, Sci-Fi, Sci-Fi & Fantasy, Tennis, Thriller & Suspense, UFC.
  - Names are matched with common aliases, such as Thriller, Mythology or Soccer.
  - Images the client uploads to the block still come first. Genres without an image fall back to the demo artwork.

## 1.9.0 — 22 Dec 2026

- **Mobile hero Styles 6 and 7 rebuilt from the Figma style catalogue** (*QP OTT Screens → Mobile → Hero Carousel*). Tablet, web and TV keep their versions of these styles.
  - **Style 6 · Card stack with glass buttons (Hotstar-like).**
    - A rounded 4:5 card with two cards fanned out behind it to the right.
    - A soft glow from the artwork's colours sits behind the stack.
    - Left-aligned info inside the card: tag (Coming soon gets a date chip), title or title art, and metadata.
    - Frosted-glass Watch now and watchlist buttons, with progress bars under the card.
  - **Style 7 · Match card with artwork (FanCode-like).**
    - A tall card with the league badge at the top left, a LIVE badge, and a row per team with crest, name and score.
    - Below the teams: the match status, a one-line description and a full-width glass Watch live button. Dots sit under the card.
    - The card uses the client's uploaded match artwork. Until there is some, it shows artwork drawn in the two team colours.
    - The demo fixtures now also have a short league name and a description line.

## 1.8.1 — 22 Dec 2026

- **Hero style catalogue in Figma.** The *QP OTT Screens* file now holds a *Hero Carousel* section on each device page (Mobile, Tablet, Web, TV) with all 8 hero styles as editable screens. The Studio's hero styles will be updated from those frames.
- **Fix:** Card stack and Poster heroes on landscape screens (tablet landscape, web, TV) no longer blow the 2:3 card up to most of the screen width.

## 1.8.0 — 22 Dec 2026

- **Client Studio: three new hero styles on every device.** These are Styles 6–8 in the hero's style dropdown.
  - **Style 6 · Thumbnail strip (Hotstar-like).**
    - Large artwork with a full-width Watch button and a watchlist button.
    - A strip of small thumbnails to jump between titles.
    - On phones the strip sits under the button; on web and TV it sits at the bottom right.
  - **Style 7 · Match card (FanCode-like).** A sports hero built in code, with no title artwork.
    - Shows team crests in the team colours, the scores, the tournament, and the live status or start time.
    - Each Type changes what it shows: Live shows the score and Watch live; Upcoming shows the start time and Remind me; other types show the final result and Watch highlights.
    - The fixtures are made-up demo data.
  - **Style 8 · Cinematic (Apple TV-like).** Edge-to-edge artwork with quiet, left-aligned text, a white pill Watch button and page dots in the centre.
  - All three styles work with the Show switches and with Blend into page.

## 1.7.3 — 21 Dec 2026

- **Client Studio:** the client's logo now sits at the top left of the builder, in place of the colour square. The builder uses the logo for dark backgrounds, or the light one if that's the only one uploaded. Until a logo is added, it shows the Quickplay flame with the client's name.

## 1.7.2 — 21 Dec 2026

- **Client Studio:** the left pane's Pages · Components · Layers · Images tabs now look like the right pane's Design · Notes tabs. They show text only, with no icons or counts; the counts appear on hover.

## 1.7.1 — 21 Dec 2026

- **Hero carousel: simple on/off switches.** A *Show* group in the hero panel replaces the text inputs. It has switches for Tag, Title, Title art, Metadata, Description, Play button, Watchlist, Trailer, Age rating, Mute and Slide indicator.
  - Each switch starts from what the chosen style shows.
  - Like every other edit, a switch can apply to one device or to all of them.

## 1.7.0 — 21 Dec 2026

- **Client Studio: cleaner, minimal panels.**
  - **Resizable side panes.** Drag the edge of the left or right pane. Widths are remembered on that computer, and double-clicking an edge resets it. Labels no longer get squeezed.
  - **Calmer fields:**
    - Help text moved into small (i) tooltips.
    - The "Mobile only" badges became a small blue dot; click the dot to go back to the shared value. A hollow dot means another device has its own value.
    - Toggles sit on one line with their label.
    - Segmented buttons switch to a dropdown whenever their labels wouldn't fit. Page *Screen* and *Without client artwork* are now dropdowns.
  - **Hero content is grouped** into Basics, Carousel, Look and Artwork, with shorter labels.
  - *Edit Mobile only / Edit all devices* is a small dropdown beside the Content heading. The per-component actions became two links: *Copy Mobile to all devices* and *Reset Mobile*.
- **Notes moved to their own tab**, beside **Design** in the right pane and working like comments.
  - The Notes tab shows the selected component's thread with a composer (type and device), plus the other notes on the page. Click one to jump to its component.
  - The tab shows a count of open notes, and the yellow counts on the canvas stay.

## 1.6.1 — 21 Dec 2026

- Fixed the blended hero on phones:
  - The generic purple and blue glow no longer appears, so the only colour behind the hero now comes from its own artwork.
  - Card layouts (card stack, poster and peeking cards) keep their full scrim again, so titles, details and the Watch now button stay crisp on light posters.

## 1.6.0 — 21 Dec 2026

- **Hero carousel blends into the background** in every hero style on every device. It's on by default; switch it off with *Blend into the background* on the hero.
  - The artwork fades into the page instead of ending on a solid colour band. On web and TV it also fades from the left behind the text.
  - A blurred, colour-boosted copy of each slide's artwork glows behind the hero and down behind the rails below. It cross-fades with the slide.
  - Text stays readable with a light tint of the page colour. The glow is toned down in light mode.

## 1.5.0 — 21 Dec 2026

- **Client Studio: content can differ by device.** Every component, including the top bar and navigation, keeps shared content plus per-device changes.
  - Edits save to the device you're previewing by default. Example: hide the hero title on Mobile and keep it on Tablet. *Changes apply to → All devices* sets the shared value instead.
  - A field with its own value on this device is highlighted and shows a "Mobile only ↺" badge. Click the badge to go back to the shared value.
  - **Use Mobile values everywhere** and **Reset Mobile to shared** handle a whole component at once.
  - **Show on [device]** hides a component on one device. In the editor it appears as a dashed placeholder; in Present mode and client links it's left out.
- **Notes on every component** for development, design, requirements and questions.
  - Each note can be for all devices or one, and shows its author and time. Notes can be resolved, reopened or deleted.
  - Open notes show as a yellow count on the component in the editor and in Layers. Page settings list all open notes on the page.
  - Notes never appear in Present mode, and the view-only link API removes them.

## 1.4.0 — 21 Dec 2026

- **Hero carousel: 5 styles on every device.**
  - Mobile: full bleed, card stack, poster with colour wash, peeking cards, and artwork on top with text below.
  - Tablet: full bleed, peeking cards, card stack, split, and spotlight with thumbnails.
  - Web: billboard, spotlight with thumbnails, peeking cards, cinematic with centred text, and split.
  - TV: billboard, spotlight, cinematic with centred text, split, and peeking cards.
  - Two new layouts make this possible: **Split**, with text beside the artwork (stacked on phones), and a centred **Cinematic** billboard.
- **Top bar → Logo size:** 50–250% of each device's standard logo size. It also applies to the side-nav logo.
- **Navigation → Menu items:**
  - Add a menu item from an existing page, or create a new page (Home, Movies, Shows, Sports, Kids, My List, Search, Downloads, Settings or blank).
  - Remove, reorder, rename and pick an icon for each item.
  - Phones and tablets show the first 5. Web and TV show them all.

## 1.3.0 — 21 Dec 2026

- **Real default artwork.** The Quickplay demo catalogue (19 titles) replaces the abstract gradient samples in the Client Studio and the App Builder.
  - Each title has a 2:3 poster and a 16:9 image, resized and compressed to WebP (4 MB in total) and served from `site/studio/defaults/`.
  - Posters go on poster cards, and wide images on wide cards and the hero.
  - Titles, descriptions, ratings and genres come from `catalog.json`.
- The catalogue is used until a client has artwork of its own. In the Studio, **Images → Without client artwork, show** switches each client between the demo catalogue and abstract samples.
- Hero **Show the title as** now has **Hidden**, for artwork that already shows the title.

## 1.2.0 — 21 Dec 2026

- **Client Studio: Quickplay logo by default.** Until a client logo is uploaded, the app, the client cards, Present mode and brand setup show the Quickplay logo.
- **Colours from CSS or JSON.** *Import colours* in brand setup accepts pasted text or a file.
  - Formats: CSS custom properties, SCSS and LESS variables, nested JSON, W3C or Style Dictionary design tokens (`value` / `$value`), or a plain list of colours.
  - Colours can be hex, rgb() or hsl().
  - Each colour found gets a suggested role from its name. Change any role, then apply. Every colour can also go into the brand palette.
- **More colours.** Besides Primary, Secondary and the two backgrounds, *More colour roles* adds:
  - dark and light surfaces
  - text on dark and on light
  - gradient start and end
  - links, live, premium, error, success and warning

  Each role maps onto the design tokens. The **brand palette** keeps any number of named colours, and every role can pick from the palette.
- **Custom shape and finish values.**
  - **Corners → Custom:** set cards, hero cards, thumbnails, text fields and badges in px.
  - **Buttons → Custom:** button corners, chip corners and button height.
  - **Finish → Custom:** pick a base (solid, gradient or frost), then set the gradient angle, frost blur and glass strength.
- **Style selection is a dropdown** for each device (Mobile, Tablet, Web, TV). Changing one also switches the preview to that device.

## 1.1.0 — 21 Dec 2026

- **Client Studio editor: left pane tabs.** The left pane now has four tabs: **Pages**, **Components**, **Layers** and **Images**, each with a count. Opening a template switches to Layers, and a blank page switches to Components.
- **Top bar and Navigation are components with styles.** Click them on the screen or in Layers. They're shared by every page and styled separately for each device.
  - **Top bar:** transparent over the hero, solid, or a centred logo. You choose which actions to show: logo, search, cast, notifications and profile.
  - **Navigation:**
    - Phones and tablets: solid bottom bar, floating pill, or a centre action button.
    - Web: side nav with icons only, side nav with labels, or a top header menu.
    - TV: side rail or top menu.
    - Labels and the Subscribe button can be switched on or off.
- **Hero carousel plays in every preview** (builder, brand setup, present and view-only links).
  - Slides cross-fade with a slow zoom, and the progress bars fill as each slide plays.
  - Clicking the progress, dots or thumbnails jumps to that slide. Hovering pauses it.
- **Title art in the hero:** choose *Show the title as* Text or Title art, and upload transparent PNG or SVG title logos, one per slide.

## 1.0.0 — 21 Dec 2026

- **Client Studio** at `/studio/`: a team dashboard for Quickplay managers, PMs and sales to show prospective clients their app.
  - **Sign in** with the shared team password and your name. Edits show who made them.
  - **Clients list:** create, duplicate, delete, present and share. Everything autosaves to a shared cloud database. If two people edit the same client at once, the Studio asks which version to keep.
  - **Brand setup for each new client:**
    - Client name, plus logos for dark and light backgrounds.
    - Primary and secondary colours, and optional dark and light backgrounds. Surfaces, borders and fades are worked out from the backgrounds. Appearance can be dark, light or both.
    - Heading and body fonts, from Google Fonts or uploaded files.
    - Corners, button shape, and a Solid, Gradient or Frost finish.
    - A live preview updates on every device. The brand can be changed at any time and updates everywhere.
  - **Builder:** 19 page templates and 27 components.
    - Every placed component has its own **style for each device** (Mobile, Tablet, Web, TV), separate from its content.
    - Each component and the app navigation start with Style 1. Styles from the Figma style repo will be added as they're designed.
  - **Present mode:** pages, devices and dark or light. The app's own navigation can be clicked.
  - **View-only links** for clients, which can be turned off or replaced.
  - **Client artwork:** uploads or a spreadsheet import, stored for the team.

## 0.13.0 — 21 Dec 2026

- **App Builder starts empty.** There are no default pages. The empty screen offers a blank page or a template, and **Clear all pages** in the left panel removes every page while keeping the images library and brand settings. Undo brings the pages back.
- **New page menu** with 19 templates:
  - Browse: Home, Movies, Shows, Sports, Kids
  - Content: Title details, Search, My List, List (downloads)
  - Account: Settings, Edit profile, Profiles ("Who's watching?"), Plans
  - Onboarding and sign-in: Onboarding, Sign in, Create account, Verify code (OTP), Genre picker, Language picker
- **New components:**
  - **Heading:** title, supporting text and eyebrow.
  - **Text fields:**
    - One field per line. Password, email, phone (with country code), OTP boxes, date, dropdown, search and message fields are recognised from the label.
    - Outlined, Filled or Underlined style; labels above, inside or hidden; placeholder or typed values.
    - First-field state Default, Focused, Filled or Error, plus helper text, a link, a checkbox, buttons, Google/Apple sign-in and terms.
  - **Buttons:** primary, secondary and link, stacked or side by side, with a destructive option.
  - **List:** settings and menu rows.
    - Leading item: icon, avatar, thumbnail or poster. Trailing item: chevron, toggle, value, checkbox, radio, download progress or more.
    - Grouped, Plain or Divided style.
  - **Profile header:** avatar, name, plan badge and edit button.
  - **Onboarding:** poster wall, full-bleed image, image on top, or icon, with slide dots and buttons.
  - **Choice picker:** chips, tiles, posters or profile avatars.
  - **Spacer.**
- **Screen setting for each page:** with app bars, back bar, or full screen (no bars) for onboarding, sign-in and profile pickers.
- On web, tablet and TV, forms and lists sit in a centred column.

## 0.12.0 — 21 Dec 2026

- **App Builder: your own images.**
  - **Images library** in the left panel: upload images once and they replace the sample artwork across the app. Portrait images go on posters and landscape images on wide cards.
  - **Images on each component:** heroes, rails, grids, title details, episode lists and ad banners can each have their own images. Image 1 goes on card or slide 1, and so on. Images can be reordered, renamed (the name becomes the card title) or removed.
  - **Drag and drop:** drop image files onto any component on the screen, or onto the library.
  - **Storage:** images are downscaled in the browser and kept there.
  - **Import trays from a spreadsheet:** paste a Google Sheets link, or choose an .xlsx or .csv file.
    - Each tab becomes a rail named after the tab. The rail type is picked from the tab name: Top 10, Continue Watching, Live, Sports, Collection, Rent and so on.
    - The builder reads a title column, “Image 2x3” and “Image 16x9” link columns, and an optional rating column.
    - The titles' images also replace the sample artwork across the app.
    - A card whose image link doesn't load falls back to sample artwork.
  - **Export and Import:** Export now includes the images, and Import opens an exported app again. Share links carry linked images from a sheet, but not uploaded files.

## 0.11.0 — 18 Dec 2026

- **App Builder** at `/builder/` on the docs site: a client-facing tool for composing an OTT app from the design system.
  - **Pages:** pick Home, Movies, Shows, Sports, Kids, Search, My List, Title details or Plans. Each starts from a ready-made layout and can be renamed, reset or shown in the navigation.
  - **Components:** add Hero, Rail, Category chips, Promo banner, Grid, Search bar, Title details, Episode list and Plans. Reorder them by dragging, and duplicate or delete them.
  - **Styles for each component:**
    - Rails have 12 types: Portrait, Big Portrait, Landscape, Continue Watching, Top 10, Square, Circle, Live, Matches, Shorts, Feature and Branded. There are also six one-click card styles.
    - Each card can set size S–XL, title placement, tag text and position, entitlement badge, play icon, progress, header style and See all.
    - Hero layouts follow the new per-device sets: Mobile Full Bleed, Card Stack or Poster; Tablet Full Bleed or Card Carousel; Web Billboard, Spotlight or Card Carousel; TV Billboard or Spotlight. Each hero can show one title or a carousel, with ambient glow.
  - **Preview controls:** Mobile, Tablet (portrait and landscape), Web and TV; Quickplay, Sony LIV or a custom brand (name, colour and logo); light or dark; Solid, Gradient or Frost; and navigation style.
  - **Saving and sharing:** work is saved in the browser. Share link puts the whole app in a URL, and Export downloads a JSON configuration.
  - Everything renders from the same `--qp-` tokens as the docs site and Figma.
  - **New page:** clients can add a blank page and build it from scratch. The empty page offers quick-add buttons. Any page can be renamed, reordered, duplicated, cleared, deleted or added to the navigation.

## 0.10.0 — 11 Dec 2026

- **Logo**
  - The Quickplay flame logo is a vector Logo component in QP Foundations, with four styles: Color, Reverse, Glyph and Mono.
  - It appears on both Figma covers and in Brand Logo.
  - Brand Logo's property is now called Brand: Quickplay, Quickplay Mark, Sony LIV and Sony LIV Side Nav. The collapsed Side Nav uses the mark only.
- **Device patterns:** Mobile, Tablet, Web and TV Patterns pages, assembled from library components.
  - Mobile: browse; title & watch; search & library; Shorts; sign in & plans.
  - Tablet: portrait and landscape.
  - Web: browse; title & watch; search.
  - TV: browse; title & watch; system moments.
  - New screens: players with live widgets; search; My List empty; offline; sign in; tablet portrait and landscape; TV audio & subtitles, widgets and exit dialog.
- **Fixes**
  - Play, pause, next and the IMDb star are now filled (Icon State=Active) in cards, metadata, the player and Shorts.
  - Selected Chip, Segment and Pill Tab get a solid outline at `border/selected`, so Frost selection is clear.
  - The Rail Arrow fade is bound to `color/scrim/canvas/*` and follows light themes.
  - 32 small brand indicators (tab underlines, radio rings, dots, progress) now use `color/border/brand`.
- **Contrast:** Sony LIV Light `color/border/brand` is now the deep amber `sony-liv/primary/900` (about 5:1). Quickplay Light `color/brand/secondary/hover` is now `secondary/600`.
- **Docs site**
  - New Patterns area for every device.
  - All 155 component previews are in place, and the logo is on the site.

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
