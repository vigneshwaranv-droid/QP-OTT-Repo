# Content · Hero & Spotlight

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-11)

Docs frames: [Hero · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=178-5858)

| Component | Variants | Properties |
|---|---:|---|
| [Hero Thumbnail](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=169-17) | 3 | **State**: Default / Active / Focused |
| [Hero](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=169-1329) | 20 | **Show description** (bool, on)<br>**Show slide nav** (bool, on)<br>**Show mute** (bool, on)<br>**Device**: Mobile / Tablet / Web / TV<br>**Content**: Default / Upcoming / Live / Premium / Ad |

## Usage notes

### Hero Thumbnail

Small 16:9 slide picker in the web / TV hero. Active = the slide on screen, with an auto-advance timer bar. Focused = TV focus. Size from size/card/16x9/s.

Key `71c4519cdb8e824c53f8c2ea622fdca9494bf2f9` · default size 161×91

### Hero

Top-of-page spotlight / masthead. Full-bleed artwork or autoplay trailer with Scrim/Hero Bottom (and Scrim/Hero Left on wide screens), content eyebrow, title logo, meta, synopsis and actions. Mobile is centred with page dots; Tablet / Web / TV are left-aligned with a mute toggle and, on Web / TV, a strip of Hero Thumbnails to jump between slides. Content: Default (Play + My List), Upcoming (Coming soon tag, Remind me), Live (LIVE + Watch live), Premium (crown + Subscribe to watch), Ad (Sponsored masthead). Each variant is pinned to its Device mode. Text is edited directly on the instance.

Key `74efd098cb39e9c28a9c8d0b3e15b52d5317eeb0` · default size 412×600

