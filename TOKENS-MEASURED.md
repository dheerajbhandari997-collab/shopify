# TOKENS-MEASURED.md — exact values from the live site

> Captured via Playwright from the rendered storefront (computed CSS).
> These are the **design-intent targets** for the original build. Recreate them in your own
> fresh CSS/Liquid — do NOT copy the reference theme's stylesheets, class names, or asset files.
> Fonts below are public Google Fonts (SIL Open Font License); load them yourself, that's fine.

## Fonts actually loaded
- **Tenor Sans** (400) — headings / display
- **DM Sans** (400, 700, +italics) — body / UI / prices / buttons
- **Inter** (400, 700, +italics) — accent
- (GTStandard-M and swiper-icons also appear; GTStandard is the reference theme's own bundled face —
  do NOT use it. Stick to Tenor Sans / DM Sans / Inter, all free on Google Fonts.)

```json
[
  "DM Sans 400 normal",
  "DM Sans 700 normal",
  "DM Sans 400 italic",
  "DM Sans 700 italic",
  "Tenor Sans 400 normal",
  "Inter 400 normal",
  "Inter 700 normal",
  "Inter 400 italic",
  "Inter 700 italic",
  "swiper-icons 400 normal",
  "GTStandard-M 450 normal",
  "GTStandard-M 500 normal",
  "GTStandard-M 600 normal"
]
```

## :root custom properties (verbatim, home page)
```css
{
  "--heading-font-family": "\"Tenor Sans\", sans-serif",
  "--heading-font-weight": "400",
  "--heading-font-style": "normal",
  "--heading-font-scale": "1",
  "--heading-line-height": "1.1",
  "--heading-letter-spacing": "0.0px",
  "--body-font-family": "\"DM Sans\", sans-serif",
  "--body-font-weight": "400",
  "--body-font-style": "normal",
  "--body-font-scale": "1",
  "--body-line-height": "1.5",
  "--body-letter-spacing": "0.0px",
  "--accent-font-family": "Inter, sans-serif",
  "--accent-font-weight": "400",
  "--accent-font-style": "normal",
  "--accent-font-scale": "1",
  "--accent-line-height": "1.1",
  "--accent-letter-spacing": "0.0px",
  "--section-radius": "50px",
  "--container": "100%",
  "--container-sm": "100%",
  "--container-md": "100%",
  "--preloader-font-family": "var(--heading-font-family)",
  "--preloader-font-size": "190px",
  "--h1-large": "calc(var(--heading-font-scale) * 120px)",
  "--h1": "calc(var(--heading-font-scale) * 100px)",
  "--h2": "calc(var(--heading-font-scale) * 70px)",
  "--h3": "calc(var(--heading-font-scale) * 60px)",
  "--h4": "calc(var(--heading-font-scale) * 50px)",
  "--h5": "calc(var(--heading-font-scale) * 40px)",
  "--h6": "calc(var(--heading-font-scale) * 28px)",
  "--h6-small": "calc(var(--heading-font-scale) * 20px)",
  "--text-xxs": "calc(var(--body-font-scale) * 12px)",
  "--text-xs": "calc(var(--body-font-scale) * 14px)",
  "--text-sm": "calc(var(--body-font-scale) * 16px)",
  "--text": "calc(var(--body-font-scale) * 18px)",
  "--text-md": "calc(var(--body-font-scale) * 20px)",
  "--text-lg": "calc(var(--body-font-scale) * 22px)",
  "--text-xl": "calc(var(--body-font-scale) * 26px)",
  "--text-xxl": "calc(var(--body-font-scale) * 28px)",
  "--text-stroke-width": "1px",
  "--button-font-family": "var(--body-font-family)",
  "--button-font-weight": "var(--body-font-weight)",
  "--button-font-style": "var(--body-font-style)",
  "--button-radius": "100px",
  "--button-text-transform": "inherit",
  "--card-radius": "30px",
  "--product-card-radius": "25px",
  "--product-card-border": "",
  "--product-card-title-line-clamp": "0",
  "--image-ratio": "100%",
  "--img-square": "100%",
  "--img-portrait": "130%",
  "--img-landscape": "75%",
  "--image-height": "auto",
  "--spacer-height": "100px",
  "--image-overlay-background": "0, 0, 0",
  "--image-overlay-opacity": "0.3",
  "--border-size": "calc(var(--body-font-scale) * 1px)",
  "--form-input-radius": "40px",
  "--form-input-border-thickness": "1px",
  "--form-input-border-opacity": "1",
  "--sale-badge-text": "#000000",
  "--sale-badge-background": "#ffffff",
  "--soldout-badge-text": "#ffffff",
  "--soldout-badge-background": "#000000",
  "--preorder-badge-text": "#ffffff",
  "--preorder-badge-background": "#8F00FF",
  "--discount-badge-text": "#ffffff",
  "--discount-badge-background": "#e50000",
  "--custom-badge-text": "#ffffff",
  "--custom-badge-background": "#000080",
  "--text-bgshape-stroke-width": "8px",
  "--slider-arrow-size": "48px",
  "--slider-arrow-radius": "48px",
  "--error-color": "#FF0000",
  "--success-color": "#496716",
  "--backdrop-overlay-background": "0,0,0",
  "--backdrop-overlay-opacity": "0.7",
  "--heading-overlay-radius": "8px",
  "--swiper-theme-color": "#007aff",
  "--swiper-navigation-size": "44px"
}
```

## Palette — backgrounds in use
```json
[
  "rgb(255, 255, 255)",
  "rgba(255, 255, 255, 0.2)",
  "rgb(173, 147, 124)",
  "rgb(254, 254, 254)",
  "rgba(0, 0, 0, 0.7)",
  "rgb(212, 102, 146)",
  "rgb(0, 0, 0)",
  "rgb(126, 163, 65)",
  "rgb(89, 158, 222)",
  "rgb(252, 100, 100)",
  "rgb(242, 242, 242)",
  "rgb(221, 221, 221)",
  "rgb(73, 103, 22)",
  "color(srgb 0.952941 0.952941 0.952941 / 0.9)",
  "rgb(27, 27, 27)",
  "rgb(29, 29, 29)",
  "rgb(191, 204, 216)",
  "rgb(216, 179, 155)",
  "rgb(242, 229, 210)",
  "rgb(229, 221, 245)",
  "rgb(219, 187, 227)",
  "rgb(84, 52, 111)",
  "rgb(216, 204, 181)",
  "rgb(63, 40, 12)"
]
```

## Palette — text colors in use
```json
[
  "rgb(0, 0, 0)",
  "rgb(255, 255, 255)",
  "rgb(242, 242, 242)",
  "rgb(56, 39, 24)",
  "rgb(221, 221, 221)",
  "rgb(41, 31, 31)",
  "rgb(230, 230, 230)",
  "rgb(84, 52, 111)",
  "rgb(219, 187, 227)",
  "rgb(63, 40, 12)",
  "rgb(216, 204, 181)",
  "rgb(189, 189, 193)",
  "rgb(178, 178, 178)"
]
```

## Border radii in use
```json
[
  "3px",
  "100%",
  "50%",
  "30px",
  "4px",
  "100px",
  "10px 10px 0px 0px",
  "10px 0px 0px",
  "0px 10px 0px 0px",
  "20px",
  "30px 30px 0px 0px",
  "40px",
  "50px",
  "0px 0px 50px 50px",
  "25px",
  "15px",
  "6px",
  "45px"
]
```

## Box shadows in use
```json
[
  "rgba(65, 72, 86, 0.05) 0px 10px 30px 0px",
  "rgba(0, 0, 0, 0.25) 0px -3px 30px -5px",
  "rgba(0, 0, 0, 0.25) 0px -0.77px 3.08px 0px"
]
```

## Key takeaways already folded into CLAUDE.md §4
- Heading font is **Tenor Sans (a sans)**, not a serif.
- **SALE** badge = white bg / black text; **SOLDOUT** = black bg / white text; discount/FREEGIFT chip = `#e50000`.
- Buttons pill `100px`; inputs `40px`; product card `25px`; cards `30px`; sections up to `50px`.
- Layout is full-width (`--container:100%`), edge-to-edge with inner padding.
- Free-shipping bar green ≈ `#496716`/`#7ea341`; urgency/error red `#ff0000`.
- Warm neutral section bgs: tan `#ad937c`, sand `#d8ccb5`, cream `#f2e5d2`, espresso text `#3f280c`;
  lilac/plum promo blocks: lilac `#dbbbe3`, plum `#54346f`.
