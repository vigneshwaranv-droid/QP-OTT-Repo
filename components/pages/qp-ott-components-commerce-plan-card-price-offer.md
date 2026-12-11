# Commerce · Plan Card, Price, Offer

Library: **QP OTT Components** · [Open in Figma](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=1-17)

Docs frames: [Plans · Docs](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=145-4862)

| Component | Variants | Properties |
|---|---:|---|
| [Plan Feature](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=140-53) | 2 | **Label** (text)<br>**State**: Included / Excluded |
| [Price Option](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=140-141) | 4 | **Period** (text)<br>**Price** (text)<br>**Show saving** (bool, off)<br>**Original price** (text)<br>**Layout**: Tile / Row<br>**State**: Default / Selected |
| [Coupon Row](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=140-234) | 3 | **State**: Default / Applied / Error |
| [Pay Bar](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=140-300) | 3 | **Total** (text)<br>**Terms** (text)<br>**Type**: Button / Summary / Loading |
| [Plans Header](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=140-368) | 2 | **Headline** (text)<br>**Subtitle** (text)<br>**Show sign in** (bool, on)<br>**Title** (text)<br>**Preview**: With / Without |
| [Plan Card · List](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=141-661) | 6 | **Starts from** (text)<br>**Plan name** (text)<br>**Tagline** (text)<br>**Show badge** (bool, on)<br>**State**: Collapsed / Expanded / Selected<br>**Prices**: Two / One |
| [Plan Card · Tier](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=141-989) | 4 | **Show ribbon** (bool, off)<br>**Ribbon** (text)<br>**Plan name** (text)<br>**Price** (text)<br>**Per** (text)<br>**Saving** (text)<br>**Show saving** (bool, on)<br>**State**: Default / Recommended / Selected / Current |
| [Access Option](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=142-694) | 8 | **Model**: AVOD / SVOD / Rent / Buy<br>**State**: Default / Selected |
| [Rent or Buy Sheet](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=142-954) | 2 | **Title** (text)<br>**Meta** (text)<br>**Preview**: With / Without |
| [Access Sheet](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=142-1178) | 2 | **Title** (text)<br>**Meta** (text)<br>**Preview**: With / Without |
| [App Logo](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=143-839) | 2 | **Initial** (text)<br>**Size**: SM / MD |
| [App Tile](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=143-886) | 4 | **App name** (text)<br>**State**: Default / Selected / Included / Unavailable |
| [Bundle Card](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=143-1107) | 4 | **Bundle name** (text)<br>**Show badge** (bool, on)<br>**Included apps** (text)<br>**Price** (text)<br>**Original price** (text)<br>**Preview**: With / Without<br>**State**: Default / Selected |
| [Bundle Summary](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=143-1171) | 2 | **State**: Building / Ready |

**Single components:** [Plan Comparison](https://www.figma.com/design/f8wZN3ElehsAASLPg1hceZ/?node-id=141-990)

## Usage notes

### Plan Feature

Icon + 2-line caption used in rows of 5 on a plan card (devices, quality, audio, ads). Swap the nested Icon glyph. Excluded = dimmed + struck through.

Key `1fd66f1f5b5e17204bc3ed79207ca6e1e50b41ab` · default size 64×58

### Price Option

Selectable billing period inside a plan (Monthly / Quarterly / Yearly). Tile = two side by side; Row = full width (single period or a list). Show saving reveals the struck-through original price and a Save badge.

Key `75cd5b3ccec199b84bbd68e01e635380844ffb64` · default size 170×60

### Coupon Row

Opens the coupon sheet. Applied shows the saving with Remove; Error explains why the code was rejected.

Key `0f6bfc949b94e40256f35f3bdec673e9e9d0d273` · default size 380×54

### Pay Bar

Sticky bottom bar on plan, bundle and checkout pages. Button-only (Sony), Summary with total + renewal terms, Loading while the payment page opens.

Key `c6408b19b1167311901684b67e80ad9453fb922c` · default size 412×85

### Plans Header

Top of the plans page. With preview: artwork of the title or catalogue the viewer came from (carousel) + pitch. Without preview: plain title bar — for brands that open plans from settings or keep checkout minimal. Sign in hides once signed in.

Key `ba33fe70b3165f505a297423671507339e65965a` · default size 412×340

### Plan Card · List

Sony-style stacked plan list. Collapsed shows name, tagline and "Starts from"; tapping expands to features + billing periods. Selected tints the card with the brand and outlines it. Use Prices=One for single-period plans (e.g. Mobile yearly).

Key `5da529ba1a86782465ac8aa2c26a49f9343821c1` · default size 380×74

### Plan Card · Tier

Column card for tier pickers (horizontal carousel on mobile, 3–4 across on tablet / web / TV). Recommended adds the ribbon and brand outline; Current shows a badge and disables the CTA. Feature rows use tick / cross; edit or hide rows per brand.

Key `3b14a372690f833fb4355017e06d4d168814c33d` · default size 280×372

### Access Option

One way to get a title: AVOD (free with ads), SVOD (subscribe), TVOD Rent or Buy. Used in the Rent or Buy sheet and the Access sheet; brands enable only the models they sell.

Key `e6da079783169af1acdd9615e0a09191e400212b` · default size 380×64

### Rent or Buy Sheet

TVOD sheet from a Detail page. With preview shows the poster; Without keeps it to title + meta. Quality changes the prices; the CTA restates the choice and price.

Key `2bc84d99028d05a143029c2a16a9de4b301fd893` · default size 412×532

### Access Sheet

Hybrid monetisation for a single title: free with ads, subscribe, or rent. Shown when a viewer taps Play on a title they can’t watch yet. Show only the models the brand offers for that title.

Key `bcc14a3b7e276129d40ef1f2a2629092174f8567` · default size 412×562

### App Logo

Partner app / channel logo slot for bundles. Replace the placeholder with the partner’s approved logo image (fill); keep the rounded square. SM overlaps in stacks with a canvas-coloured ring.

Key `cfa916476e3535c8496abe60aeb911ea22a70252` · default size 32×32

### App Tile

Selectable partner app in Build your bundle (3-column grid on mobile). Tap toggles Default ↔ Selected. Included = already in the viewer’s plan (not selectable). Unavailable = not offered in the region / on this device.

Key `ce1f7db8d8d346deb0ab0801acce5dc3be528625` · default size 116×136

### Bundle Card

Pre-built multi-app bundle. With preview shows posters from the included apps; Without keeps it to logos and price. Price compares against buying the apps separately.

Key `2ae0595c9dcd6ee92a1849193bf8890d3cd8e8f1` · default size 380×300

### Bundle Summary

Sticky footer in Build your bundle. Building nudges toward the next discount tier; Ready confirms the saving. Logos show the selected apps.

Key `33fd9de27861681f2be02635f441d5d0132ea9d0` · default size 412×121

### Plan Comparison

Feature comparison for 2–4 plans; the recommended column is tinted with the brand. Edit row labels and cells per brand; ticks / crosses come from the Icon set.

Key `1dfa1aed36ba95a9344378d3850079b84f3ace0f` · default size 380×359

