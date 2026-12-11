# Shorts · Feed, Microdrama, Pulse

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=120-2)

Docs frames: [Shorts · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=131-4541)

| Component | Variants | Properties |
|---|---:|---|
| [Shorts Action](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=120-208) | 16 | **Type**: Sound / Muted / Share / Like / Liked / My List / Added / Episodes<br>**Size**: Regular / Compact |
| [Poll Chip](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=120-273) | 2 | **State**: Default / Voted |
| [Show Link](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=120-284) | 2 | **Label** (text)<br>**Style**: Artwork / Logo |
| [Shorts Progress](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=120-298) | 2 | **State**: Playing / Scrubbing |
| [Story Progress](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=120-315) | 2 | **Segments**: 4 / 6 |
| [Shorts Action Rail](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=122-191) | 3 | **Type**: Shorts / Microdrama / Inline |
| [Shorts Meta](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=122-235) | 2 | **Show poll** (bool, on)<br>**Show link** (bool, on)<br>**Genre** (text)<br>**Description** (text)<br>**Title**: Logo / Text |
| [Shorts Player](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=122-553) | 4 | **Paused** (bool, off)<br>**Title** (text)<br>**CTA** (text)<br>**Type**: Show / Sports / Sports Story / Microdrama |
| [Episode Cell](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=123-526) | 4 | **Number** (text)<br>**State**: Default / Current / Watched / Locked |
| [Episode Sheet](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=123-792) | 2 | **Count** (text)<br>**Size**: Half / Full |
| [Episode Tile](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=123-846) | 3 | **Episode** (text)<br>**State**: Default / Playing / Locked |
| [Poll Option](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=123-950) | 4 | **Option** (text)<br>**Percent** (text)<br>**State**: Default / Selected / Result / Result · Your vote |
| [Poll Sheet](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=123-1117) | 3 | **Question** (text)<br>**State**: Open / Selected / Submitted |
| [Shorts Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=127-850) | 4 | **Title** (text)<br>**Show title** (bool, off)<br>**Size**: Regular / Large<br>**State**: Default / Watched |
| [Pulse FAB](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=127-961) | 3 | **Label** (text)<br>**State**: Default / Preview / Expanded |
| [Feed Post](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=127-1080) | 2 | **Source** (text)<br>**Headline** (text)<br>**Show poll** (bool, on)<br>**Media**: Portrait / Landscape |

**Single components:** [Glyph/Volume](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=120-4), [Glyph/Volume Off](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=120-9), [Unlock Sheet](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=123-847), [Shorts Rail](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=127-851)

## Usage notes

### Shorts Action

Round glass action on the Shorts / Microdrama player. Regular 48 (vertical rail) and Compact 36 (inline row on sports story). Sound ↔ Muted, Like ↔ Liked, My List ↔ Added toggle in place. Episodes opens the Microdrama episode sheet.

Key `4168221ce0bf7ddd4e18b951fb32fb34666cb8f3` · default size 48×48

### Poll Chip

Glass pill above the title on a Short that carries a poll. Opens the Poll Sheet. Voted after submitting.

Key `350310527e790a46a692195d0515e63c61969615` · default size 136×36

### Show Link

Arch thumbnail bottom-right of a Short that links to the full title. Artwork for shows/episodes (label: Watch Episode, Episode 2, Watch Show); Logo for sports/tournaments (dashed ring, label: Highlights, Watch Live).

Key `3d6b050328253ab4c281011c4ddb8b4cd99c6e96` · default size 100×94

### Shorts Progress

Seekable progress along the bottom of every Short. Thin while playing; grows with a thumb and time readout while the user drags.

Key `40b412430ec15956dc5f41102399fd0bc44fcf3f` · default size 380×4

### Story Progress

Segmented progress for a sports / event story of several clips (one segment per clip). Watched segments fill, current fills with time.

Key `379f1e96e15e47db5a9d5ecf3bf078afb09e308a` · default size 380×4

### Shorts Action Rail

Stack of Shorts Actions. Shorts: sound, share, like, My List. Microdrama adds Episodes. Inline: compact row beside the CTA on sports stories. Swap each instance to Muted / Liked / Added for state.

Key `cfb7b407fb54501f2304e39c3f3978af0bb60192` · default size 48×237

### Shorts Meta

Bottom-left info on a Short: optional Poll Chip, title logo (Text fallback when no logo), genre · languages, 2-line description with More, and the Show Link on the right.

Key `b57de839c966587894aec2dbd9acd719e8f174ac` · default size 380×170

### Shorts Player

Full-screen vertical Short (412×917 mobile frame). Show: poll chip + Show Link to the episode. Sports: logo link to Highlights. Sports Story: segmented progress, title + event logo header, CTA with inline actions. Microdrama: rail adds Episodes; Show Link jumps to the next episode. Paused shows a centre play button. Swipe up / down moves between Shorts.

Key `32848cda626401579c103da095df37e270d8279c` · default size 412×917

### Episode Cell

Numbered episode in the Microdrama episode sheet. Current = brand fill + playing wave. Watched = progress underline. Locked = lock + muted number (opens Unlock Sheet). Set Number to "Promo" for the trailer cell.

Key `1d92493ae416e8077cf0e7701cdf5c0b1708e27a` · default size 56×56

### Episode Sheet

Microdrama episode picker opened from the Episodes action. Half sheet over the playing episode; drag up for Full. Range pills page through long series (30 per range). First cell is the Promo.

Key `38b85ad034fec309e10a6039343771ddd179abaa` · default size 412×509

### Episode Tile

Vertical thumbnail for the Microdrama Episodes grid screen (4 columns on mobile). Playing shows wave + progress; Locked dims and swaps the play glyph for a lock.

Key `f1b0f6f4f6854a6973e3b3f8e494ad76f26a43d5` · default size 89×158

### Poll Option

Answer row in the Shorts Poll Sheet. Results fill the bar to the vote share; your vote uses the brand tint with a tick.

Key `8f832fef10a34bd7d894a769e31d9728704e5fdd` · default size 364×44

### Poll Sheet

Half sheet opened from the Poll Chip on a Short. The video keeps playing above. Submit stays disabled until an answer is picked; after submitting, results show with your vote highlighted and the chip changes to Voted.

Key `05698db4fee51e38bc604635948904bcb1bd1271` · default size 412×489

### Shorts Card

Vertical 9:16 card for Shorts / Pulse rails (home, category pages, the Pulse tab on Details). Badge marks it as a Short. Tapping opens the Shorts Player at that clip; swiping continues through the rail. Optional 2-line title.

Key `8ee7f11dd5b5985812332571d9f7245bb3297750` · default size 118×210

### Pulse FAB

Floating Pulse entry bottom-right above the Bottom Navigation on Home, Movies, Originals and Sports. Default: animated pulse glyph. Preview: rotating thumbnail of the next contextual Short with a progress ring. Expanded: label on first visit or after scroll stops. Opens the Shorts Player.

Key `4047265ab252f005d6705da8d2a02efe3fa9545e` · default size 64×64

### Feed Post

Story-style feed card (Pulse feed carousel): autoplay media with poll chip + inline actions, progress, carousel dots for multi-clip posts, source (show or creator), headline and body text.

Key `62e8e83ab7a342867772401bd72ec941dce37c33` · default size 380×614

### Glyph/Volume

Speaker / sound on. Local stand-in: Hugeicons library has no volume glyph. Move to Foundations Icons.

Key `c59dd40158b39cd88127cdcb4e45b1096d192bb6` · default size 24×24

### Glyph/Volume Off

Speaker muted. Local stand-in — move to Foundations Icons.

Key `e35d912bb34e75d19a2a817859861ae62e3e3473` · default size 24×24

### Unlock Sheet

Shown when a viewer swipes into or taps a locked Microdrama episode. Premium unlocks the series; an optional rewarded-ad path unlocks one episode.

Key `c3aa738113fdeafae947fe48d8c729aabebdee58` · default size 412×375

### Shorts Rail

Contextual Shorts / Pulse rail inside a page (Home, Movies, Originals, Sports) or the Pulse tab on Details. First cards are contextual to the page, then mixed recommendations.

Key `0c86ac125dcd9f5cdf0555c6d2737aa5525ad15e` · default size 412×244

