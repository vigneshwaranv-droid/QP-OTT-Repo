# Player Widgets · Score, Key Moments, Multi View, Chat, Polls, Shop

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=109-2518)

Docs frames: [Player Widgets · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=114-2002)

| Component | Variants | Properties |
|---|---:|---|
| [Score Bug](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=110-34) | 2 | **Sport**: Cricket / Football |
| [Scorecard](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=110-126) | 2 | **Sport**: Cricket / Football |
| [Key Moment](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=110-307) | 18 | **Type**: Wicket / Six / Four / Goal / Card / Highlight<br>**State**: Default / Focused / Playing |
| [Feed Tile](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=112-165) | 3 | **Feed name** (text)<br>**State**: Default / Focused / Active |
| [Multi View](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=112-265) | 3 | **Layout**: 2-up / 4-up / 1+3 |
| [Chat Message](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=112-327) | 4 | **Type**: Message / Host / Reaction / System |
| [Poll](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=112-465) | 3 | **State**: Open / Voted / Closed |
| [Order In](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=112-538) | 2 | **Type**: Food / Merch |
| [Widget Panel](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=113-656) | 3 | **Layout**: Portrait / Side / TV |

**Single components:** [Chat Composer](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=112-328)

## Usage notes

### Score Bug

Compact live score over the video (top-left, below the top bar) and in PiP. Glass pill, Live Badge, team crests (swap for licensed logos), score and over / match clock. Taps open the Scorecard widget. Keep inside the TV title-safe area.

Key `78c1f11315a0e6d09015169088ea689e32af2709` · default size 409×38

### Scorecard

Live scorecard widget. Cricket: innings header, batting and bowling tables, this over (W in error red, 4/6 in brand). Football: score + clock, team stats with comparison bars. Data refreshes live; numbers use tabular figures. Lives in the Widget Panel (Scorecard tab).

Key `0bacfc041f5e9be457a2e64f1f2a6efb55033633` · default size 360×279

### Key Moment

One moment in the Key Moments list and a marker on the Seek Bar (Markers type). Thumbnail with a type tag (Wicket / Six / Four / Goal / Card / Highlight), time (over or minute) and a one-line description. Tap or select to jump the stream; Playing = the moment currently on screen. Edit the Time / Title text per moment.

Key `93ee04460162ee88128f5fc27334b8330913b618` · default size 360×72

### Feed Tile

One camera / match feed in Multi View. Active = the feed whose audio is playing (brand outline + AUDIO tag); Focused = D-pad / keyboard focus. Select a tile to make it active; long-press or OK-hold to make it the main feed.

Key `9ee3bc38d35bc7165027bdb6ce66a75e4f580636` · default size 320×180

### Multi View

Watch several feeds at once (cameras, matches or commentary languages). 2-up, 4-up and 1+3 (main + side feeds). Only the Active tile plays audio. Available on tablet landscape, web and TV; on phones offer 2-up in landscape only. Exit returns to the single player with the active feed.

Key `356fe9aa3625a3432e50f5012273886b935a5c3a` · default size 960×540

### Chat Message

Live chat line. Message (avatar, name, text), Host (pinned announcement on brand subtle with PINNED tag), Reaction (message with reaction counts), System (joins, slow-mode notices). Newest at the bottom; auto-scroll pauses when the user scrolls up. Moderation and report live in the message long-press menu.

Key `3866f66a84da24f2445ee4bfd1c2f6b0eea483bc` · default size 360×52

### Poll

Live poll / prediction. Open: options as Secondary buttons with a countdown. Voted: results with your choice ticked (brand bar). Closed: final result, winner highlighted. Can pop up over the player as a compact card, or live in the Polls tab. Points / leaderboard extend this card.

Key `eee95e606a14f07baaace4c49dd89a85290f463b` · default size 360×264

### Order In

Shoppable card shown in the Shop tab or as a timed overlay during breaks — food ordering (Order In) or official merch. Sponsored label in premium gold, product image, title, delivery / size info, price and a Primary CTA. Checkout opens in a sheet without stopping playback. Partner logos replace the bag icon per deal.

Key `ead80bce21e422c1c16c48313278fe1c26d7e40d` · default size 360×126

### Widget Panel

Container for player widgets. Portrait (phone / tablet portrait): sits under the inline player; Underline tabs Live · Scorecard · Key moments · Chat · Shop; content scrolls while video stays pinned. Side (landscape tablet / web): 392 px panel beside the video (video shrinks), Pill tabs. TV: right-side panel over the video opened from the action row; D-pad focus moves into the list; Back closes it. Swap the Content instances for any widget: Scorecard, Key Moment list, Multi View switcher, Chat, Poll, Order In.

Key `2b0c84604b15d79a803c330ee9621e549b73d927` · default size 412×640

### Chat Composer

Chat input pinned to the bottom of the Chat tab: text field, emoji/reaction picker and send. Shows slow-mode countdown and sign-in prompt when needed. Not shown on TV (read-only chat).

Key `88c2b17fef35629f91bc2a0919d7c12b82bb96ec` · default size 360×56

