# Inputs · Text Field, Search, PIN / OTP

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-8)

Docs frames: [Inputs · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=73-431)

| Component | Variants | Properties |
|---|---:|---|
| [Text Field](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=71-233) | 6 | **Label** (text)<br>**Show label** (bool, on)<br>**Placeholder** (text)<br>**Helper** (text)<br>**Show helper** (bool, on)<br>**Leading icon** (bool, off)<br>**Trailing icon** (bool, off)<br>**Value** (text)<br>**Error message** (text)<br>**State**: Default / Hover / Focused / Filled / Error / Disabled |
| [Search Field](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=71-332) | 6 | **Query** (text)<br>**Trailing icon** (bool, on)<br>**Style**: Solid / Glass<br>**State**: Default / Focused / Filled |
| [Phone Field](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=76-474) | 6 | **Label** (text)<br>**Show label** (bool, on)<br>**Country code** (text)<br>**Placeholder** (text)<br>**Value** (text)<br>**Helper** (text)<br>**Error message** (text)<br>**Show helper** (bool, on)<br>**Trailing icon** (bool, off)<br>**Flag** (swap)<br>**State**: Default / Hover / Focused / Filled / Error / Disabled |
| [Select](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=72-182) | 10 | **Value** (text)<br>**Style**: Field / Inline<br>**State**: Default / Hover / Focused / Open / Disabled |
| [Code Cell](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=72-197) | 8 | **Digit** (text)<br>**State**: Empty / Focused / Filled / Error<br>**Masked**: False / True |
| [OTP Input](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=77-732) | 20 | **Error message** (text)<br>**Helper** (text)<br>**Show helper** (bool, on)<br>**Length**: 4 / 5 / 6 / 7 / 8<br>**State**: Empty / Typing / Filled / Error |
| [PIN Input](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=77-824) | 8 | **Error message** (text)<br>**Helper** (text)<br>**Show helper** (bool, on)<br>**Length**: 4 / 6<br>**State**: Empty / Typing / Filled / Error |

**Single components:** [Flag/India](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=76-598)

## Usage notes

### Text Field

Single-line text input for sign-in (email, phone, name), profile and payment forms. Label above, optional helper or error below. Focused: 2 px brand border + caret; Error: 2 px error border + error helper (keep the user's value). Trailing icon: eye for password visibility or cancel to clear. Width = Fill in forms; height size/control/lg (TV scales via Device). On TV prefer the system keyboard / phone pairing.

Key `982f2e53ef7d542b6d0927fef8ebf433ba2c043a` · default size 320×90

### Search Field

Search entry for the Search tab and the top bar. Default shows the placeholder and voice (mic) action; Filled swaps the trailing icon to clear (cancel). Solid on page surfaces; Glass follows Treatment · Surfaces › Chip for search over artwork or in a floating top bar. Show recent and trending searches below while empty; results update as you type (debounce ~300 ms). On TV pair with the on-screen keyboard and voice.

Key `8f03552f1218f7597ccef46394661ed918d33a4c` · default size 360×48

### Phone Field

Mobile number input for phone sign-in. Country segment (flag + dialling code + chevron) opens a searchable country picker sheet; default to the user's region. Number formats as you type (e.g. 98765 43210) and uses the phone keypad. Same states and tokens as Text Field. Pair with Code Input (OTP 4–8 digits) on the next step.

Key `6f8b677b6b076e2ededab6253b38948224aff43a` · default size 320×90

### Select

Opens a list of options. Field: form select (language, country, video quality) — same box as Text Field. Inline: the season selector on detail pages ("Season 1 ▾", Headline/Small) and sort menus. Open rotates the chevron; the options appear in a Menu (mobile: bottom sheet; web: dropdown; TV: side panel). Show the current value, never a placeholder, for seasons.

Key `87bbdf35b71ff56f2290c25ed505e33605ea0d7b` · default size 240×48

### Code Cell

One digit of a verification code or PIN. Masked shows a dot (parental PIN, purchase PIN). Width size/control/lg so cells grow on TV.

Key `6196409de9e94ab6802973fb8525b8a28f7ae73d` · default size 48×56

### OTP Input

One-time code from SMS / email. Length 4–8 to match the provider. States: Empty (screen opens, first cell gets focus on tap), Typing (filled cells + caret cell), Filled (all digits — auto-submit), Error (all cells red + error message, digits kept so the user can fix them). Helper shows the resend timer, switch to a "Resend code" Link when it reaches 0. Cells share the width (max 360 px). Auto-fill from SMS where the OS allows; paste fills every cell.

Key `94e535123d6f5c246de6fd3bf2f50692b46fdd4a` · default size 216×80

### PIN Input

Masked PIN for parental controls, purchases and profile locks. Length 4 or 6. Same states as OTP Input; Error shows attempts left. Never reveal digits; offer "Forgot PIN?" (Link) below.

Key `46636f86332bbb62429ce78902dc6557ed4fc95f` · default size 216×80

### Flag/India

Country flag for Phone Field / country picker. 20×14, 2 px radius, hairline edge. Add other countries as Flag/<Country> components (from a licensed flag set) and swap via the Phone Field "Flag" property.

Key `09bea57fd42aa1c2c552fb67f0e5f1e93cd8006b` · default size 20×14

