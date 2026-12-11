# Overlays · Modal, Sheet, Menu, Tooltip

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-14)

Docs frames: [Overlays · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=102-595)

| Component | Variants | Properties |
|---|---:|---|
| [Menu Item](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=100-181) | 6 | **Label** (text)<br>**Description** (bool, off)<br>**Description text** (text)<br>**Leading icon** (bool, on)<br>**Trailing icon** (bool, off)<br>**State**: Default / Hover / Pressed / Focused / Selected / Disabled |
| [Menu](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=100-320) | 2 | **Items**: 3 / 5 |
| [Bottom Sheet](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=100-557) | 3 | **Type**: Actions / Picker / Confirm |
| [Dialog](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=101-471) | 6 | **Icon** (bool, off)<br>**Type**: Confirm / Destructive / Info<br>**Size**: Compact / Large |
| [Toast](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=101-504) | 3 | **Action** (bool, on)<br>**Action label** (text)<br>**Message** (text)<br>**Type**: Neutral / Success / Error |
| [Tooltip](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=101-517) | 4 | **Label** (text)<br>**Placement**: Top / Bottom / Left / Right |

## Usage notes

### Menu Item

Row inside a Menu, Bottom Sheet or settings list. Leading icon, label + optional description, trailing chevron (navigates) or check (Selected). Selected uses color/surface/selected + brand icon. 48 px minimum height (size/control/lg on TV via padding tokens). Destructive rows: recolour label/icon to color/status/error/text.

Key `172cc7069ee8db69b8c4b15fdfffeac770478e07` · default size 320×48

### Menu

Dropdown / context menu for Web and Tablet (opens from Select, "…" buttons, profile). Surface follows Treatment · Surfaces › Sheet with Elevation/3; 8 px inset. On mobile the same content appears as a Bottom Sheet; on TV as a side panel.

Key `e639d359a9c1d2f4d7bddfae6e0a97bd132a2f70` · default size 280×162

### Bottom Sheet

Mobile overlay that slides up from the bottom over a color/scrim/modal backdrop. Actions: header with thumbnail + title (moodboard) and Menu Items. Picker: choose one option (season, audio, quality) — Selected row is ticked. Confirm: illustration, title, body and stacked Primary + Tertiary buttons. Surface follows Treatment · Surfaces › Sheet (Static / Gradient / Frost), top radius shape/radius/sheet, 24 px bottom safe area. Drag the handle or tap the scrim to dismiss.

Key `7167a4416bce737907477fd6cde89f02cab369a3` · default size 412×339

### Dialog

Modal that interrupts for a decision, centred over color/scrim/modal. Confirm (Secondary + Primary), Destructive (Secondary + Destructive Outline — the safe choice is never the bright button), Info (single Primary). Compact 328 for phones, Large 480 for tablet, web and TV (Sony LIV TV exit dialog pattern: centred title, body, two equal buttons; focus starts on the safe option). Surface follows Treatment · Surfaces › Sheet + Elevation/4; radius shape/radius/modal; padding space/component/modal. Optional status icon. Edit Title/Body text directly per use.

Key `c56e315219574a1ba840cd6ba691e370104274c3` · default size 328×184

### Toast

Brief, non-blocking confirmation that appears above the bottom nav (mobile) or bottom-centre (web / TV) for 4 s. Neutral for simple confirmations ("Added to My List" + Undo), Success / Error with a status icon; one optional text action. Never put the only way to do something in a toast. radius shape/radius/toast, Elevation/3.

Key `5a02f96074dc0fcc570e72a86884a58d4c3dc47d` · default size 360×52

### Tooltip

Short label for an icon-only control on Web (hover) and TV (after 1 s focus). Inverse surface, Caption/Medium, 6 px arrow pointing at the control. Placement = side of the control the tooltip sits on. Not used on touch.

Key `a357a8bb7f8d0bc0c2b0c74524ff48e0afe23018` · default size 103×28

