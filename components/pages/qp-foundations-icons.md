# Icons

Library: **QP Foundations** · [Open in Figma](https://www.figma.com/design/GQOnlwl1HLPaJNCq0dS1bj/?node-id=72-14)

| Component | Variants | Properties |
|---|---:|---|
| [Icon](https://www.figma.com/design/GQOnlwl1HLPaJNCq0dS1bj/?node-id=72-65) | 10 | **Icon** (swap)<br>**Size**: XS / SM / MD / LG / XL<br>**State**: Default / Active |
| [Social Icons](https://www.figma.com/design/GQOnlwl1HLPaJNCq0dS1bj/?node-id=83-2754) | 25 | **Variant**: 25 options |
| [Custom Glyphs](https://www.figma.com/design/GQOnlwl1HLPaJNCq0dS1bj/?node-id=103-561) | 2 | **Glyph**: Volume / Volume Off |

## Usage notes

### Icon

Brand- and device-aware icon. Swap "Icon" to any Hugeicons icon. Style/Corner come from Theme (icon/style/default|active, icon/corner); size and stroke from Device (size/icon/*, icon/stroke/*); color from the "Color" layer (default color/icon/primary — override with any color/icon/* token).

Key `ce01eb38d4dbf28fa65373ee40e638a7da476afd`

### Social Icons

Official brand logos (full colour) for social sign-in, share targets and footers. Not themeable — brand colours are fixed by each owner. Mono logos (Apple, Instagram, GitHub, Medium) may be recoloured black or white only, for contrast. Use at Icon sizes (bind width/height to icon size tokens). Used by Social Button/* and Share Target in QP OTT Components.

Key `2c475b90017a59a21880b67250ce4eada7a19ce6`

### Custom Glyphs

Glyphs missing from Hugeicons, drawn on the same 24 px grid with 1.5 px rounded strokes. Use through the Icon component's Icon swap (the glyph is a mask, so colour comes from Icon). Volume = sound on; Volume Off = muted.

Key `f611ee16abbe2b96400a8ef5391079c1294e046c`

