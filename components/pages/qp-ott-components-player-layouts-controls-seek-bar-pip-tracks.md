# Player · Layouts, Controls, Seek Bar, PiP, Tracks

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-16)

Docs frames: [Player · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=109-1215)

| Component | Variants | Properties |
|---|---:|---|
| [Seek Bar](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=105-211) | 8 | **Times** (bool, on)<br>**Type**: VOD / Markers / Live / Ad<br>**State**: Default / Scrubbing |
| [Player Control](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=105-302) | 10 | **Type**: Play / Pause / Back 10 / Forward 10 / Next<br>**State**: Default / Focused |
| [Player Action Button](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=105-390) | 14 | **Type**: Skip Intro / Skip Recap / Skip Ad countdown / Skip Ad / Go Live / Watch Credits / Next Episode<br>**State**: Default / Focused |
| [Player](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=106-989) | 6 | **Layout**: Mobile Portrait / Mobile Landscape / Tablet Portrait / Tablet Landscape / Web / TV |
| [Mini Player](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=107-764) | 3 | **Type**: In-app bar / Floating PiP / Web PiP |
| [Track Picker](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=107-1012) | 2 | **Layout**: Panel / Sheet |

**Single components:** [Scrub Preview](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=105-212)

## Usage notes

### Seek Bar

Player timeline. VOD: played (color/ott/progress/fill), buffered, track. Markers: ad breaks (premium gold) and key moments (white ticks) — sports and chapters. Live: red played bar with LIVE label and time behind live (DVR); jump to live with the Go Live action. Ad: gold ad progress, not seekable. Scrubbing: thicker bar, bigger thumb, show Scrub Preview above the thumb. Set width to Fill; resize Played/Buffer to set position. TV: move with left/right in 10 s steps.

Key `f2f7a57b0d5bfd19c16a3f385bfd8cceb353f79b` · default size 360×40

### Player Control

Centre transport controls over video: Play / Pause (XL icon, 16 px pad), Back 10 / Forward 10 and Next (LG icon). Default is a glass circle (color/surface/overlay + Material/Glass) so it reads on any frame; Focused (TV / keyboard) is the Treatment · Actions › Secondary circle. Double-tap left/right on touch seeks ±10 s.

Key `7ad065cac388aec0d6109b81017e851671cd2735` · default size 64×64

### Player Action Button

Contextual buttons over the video, bottom-right above the Seek Bar. Skip Intro / Skip Recap (during marked intros), Skip Ad countdown → Skip Ad (after 5 s), Go Live (behind live edge), Watch Credits (with Next Episode), Next Episode (thumbnail + title; the brand bar fills as the auto-play countdown runs). Default glass; Focused = Treatment · Actions › Secondary. On TV the button takes focus automatically when it appears.

Key `357e326e6927969a14c7b4d165cde60ff0862890` · default size 139×46

### Player

Full player chrome per device. Mobile / Tablet Portrait: inline 16:9 player at the top of the screen (minimise chevron, Cast, Settings, centre controls, compact seek bar + fullscreen); content and Player Widgets scroll below. Landscape (mobile, tablet): full-screen with title, centre controls, seek bar, Lock / Episodes / Audio & Subtitles / Next episode, Skip Intro. Web: bottom control bar with PiP and fullscreen. TV: no top chrome; title, Skip Intro (auto-focused), seek bar and an action row. Controls auto-hide after 3 s (5 s on TV). Uses Scrim/Player Top + Scrim/Media Bottom over the video.

Key `f23f293dfadad22eb93dc8485d3af9e2e2658032` · default size 412×232

### Mini Player

Keeps playback going while people browse. In-app bar: docked above the Bottom Navigation when the player is minimised (swipe down / chevron); tap to expand, × to stop; progress line on top. Floating PiP: draggable 16:9 window (in-app PiP or the OS picture-in-picture), snaps to corners, tap to show expand / close / play. Web PiP: bottom-right window with ±10 s; also the browser's native PiP. Live sports keep the score bug visible in PiP.

Key `95cc1f4cf2c640da69d393ae2f9e84046e094948` · default size 412×64

### Track Picker

Audio & subtitle selection. Panel (web / TV): two columns over the dimmed player, D-pad moves between columns; choice applies immediately. Sheet (mobile / tablet): Segmented Control switches Audio / Subtitles; ticked row is the active track. Video quality and playback speed use the same pattern (Menu Items with a tick).

Key `a909554436e98cc4dd087ac3c3716ca5ef1ffca9` · default size 640×296

### Scrub Preview

Frame preview above the Seek Bar thumb while scrubbing (trick-play thumbnails). 160 × 90 on mobile/web, scale with Device on TV. Key-moment label can replace the time ("Wicket · 18.3").

Key `536449184aaf3149a3ce8c5574e3f48e956d6c7d` · default size 160×116

