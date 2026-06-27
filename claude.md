# CLAUDE.md — Douyin Shop Theme (original build)

> Instructions for Claude Code. Read this file fully before writing any code.
> Goal: build an **original, custom Shopify Online Store 2.0 theme** for `douyinshop.in`
> whose look and behavior are **inspired by** the reference screenshots — a clean
> **elegant monochrome** aesthetic (black / white / soft grey), serif display headings +
> clean grotesk body, INR pricing.
> **There is NO candy / kawaii styling anymore — ignore any prior pink/jelly direction.**

### IP / licensing ground rules (read first — these are hard constraints)

The reference is a paid Shopify Theme Store theme that is **NOT licensed** for this build.
Therefore this is an **original implementation inspired by** the reference, not a copy:

- ❌ **Do NOT** download, pull, scrape, decompile, or copy the reference theme's files,
  Liquid/CSS/JS, snippet/section names, class names, schema, or bundled assets (fonts, icons, images).
- ❌ **Do NOT** reproduce the theme's source verbatim or near-verbatim from any source.
- ✅ **DO** write 100% fresh code from scratch using standard Shopify/Liquid patterns.
- ✅ **DO** treat the **screenshots as a layout/behavior reference only** — general UI patterns
  (sticky header, product grid, cart drawer, marquee, accordions) are fine to implement originally.
- ✅ **DO** use your own naming, your own markup structure, and openly-licensed or
  Shopify-system fonts/icons (see Typography note). Source all product imagery from the
  user's own catalog, not the reference theme's demo assets.

> There is no `_reference/` folder and no theme pull in this project. The screenshots are the
> only reference, and they inform *design intent*, not code. Exact font/color values that can't
> be read from the screenshots are chosen originally (see Section 4) and exposed as theme
> settings so the user can fine-tune — mark them `TODO(confirm)` and list them in your summary.

---

## 1. Non-negotiables (definition of done)

The rebuild is "done" only when ALL of these are true:

- [ ] Online Store 2.0 architecture: JSON templates, sections everywhere, blocks, app blocks supported.
- [ ] Every page in the screenshots is reproduced (originally built): home, collection, product, cart page, cart drawer, predictive search, search results, 404, account pages, contact, generic page.
- [ ] Visual intent matched: fonts, colors, spacing, border-radius, shadows, badge styles, button styles read as the same elegant-monochrome design — implemented in original code, not copied.
- [ ] All listed features (Section 6) work on desktop AND mobile.
- [ ] Fully responsive; mobile layouts match the mobile screenshots (single-column, hamburger drawer nav, sticky mini-header).
- [ ] Merchant-editable: all text, images, colors, links, and toggles are exposed via section/theme settings — no hard-coded copy.
- [ ] `shopify theme check` passes with no errors (warnings triaged).
- [ ] Lighthouse: no major regressions; lazy-load images, no render-blocking custom JS.
- [ ] Accessible: keyboard-navigable nav/drawer/search, focus states, alt text, ARIA on interactive widgets.
- [ ] INR `₹` currency, en-IN formatting, works with Shopify's money filters (no hard-coded prices).

---

## 2. Tech stack & constraints

- **Platform:** Shopify, Online Store 2.0. Liquid + JSON templates.
- **CSS:** Vanilla CSS with CSS custom properties (design tokens) in a single `:root`.
  No Tailwind, no SCSS build step, no CSS framework. Keep it native so it survives in the theme editor.
- **JS:** Vanilla ES6, no framework. Prefer Web Components / small modules. Defer all scripts.
  No jQuery. No external runtime dependencies unless already in the reference theme.
- **Liquid:** Use sections + blocks for everything. No inline content that should be editable.
- **Images:** Always responsive (`srcset`, `sizes`), lazy-loaded below the fold, with width/height to avoid CLS.
- **No app dependencies** for core behavior (quick view, drawer, search, urgency, free-ship bar are theme-native).
  FREEGIFT / free-gift logic: replicate visually; if the live one is app-driven, expose it as a
  cart-line property display + a theme setting, and note where an app/Shopify Function would slot in.
- **Do not** invent product data. Use `{{ product }}` objects and metafields. Document any metafield used in `METAFIELDS.md`.

---

## 3. File / folder structure

```
/
├── CLAUDE.md                  # this file
├── TOKENS-MEASURED.md         # exact fonts/colors/radii captured from the live site (design targets)
├── METAFIELDS.md              # any metafields the theme reads (you create)
├── assets/
│   ├── base.css               # tokens + resets + shared utilities
│   ├── component-*.css        # one file per component (card, drawer, search…)
│   ├── section-*.css          # section-specific styles when large
│   └── *.js                   # one module per behavior, named by feature
├── config/
│   ├── settings_schema.json   # theme settings (typography, colors, layout, social…)
│   └── settings_data.json     # presets seeded from reference
├── layout/
│   └── theme.liquid           # global doc, announcement+header+footer includes
├── locales/
│   └── en.default.json        # ALL copy strings live here, not in markup
├── sections/                  # see Section 5
├── snippets/                  # reusable partials: product-card, price, badge, icons…
└── templates/                 # JSON templates per Section 5
```

Conventions:
- One concern per file. Name by feature: `cart-drawer.js`, `predictive-search.js`, `quick-view.js`.
- All user-facing strings go through `locales/en.default.json` + `{{ 'key' | t }}`.
- CSS uses tokens only (`var(--…)`), never raw hex/px for themeable values.

---

## 4. Design system (original tokens; screenshots inform intent only)

> These are the theme's own tokens, chosen to match the design *intent* of the screenshots.
> **These are MEASURED values** captured from the live site's rendered CSS (Playwright), so they
> are exact, not guessed. They define the *design intent* the original theme must hit. Implement
> them in your own fresh CSS/Liquid — do not copy the reference theme's stylesheets or class names.
> Recreating the same visual tokens with original code is the whole point. Full machine-readable
> dump lives in `TOKENS-MEASURED.md` alongside this file.

### 4.1 Color tokens (measured)
Monochrome base + warm neutrals for section backgrounds + small functional accents.
```
--color-bg:            #ffffff   /* page background */
--color-bg-soft:       #f2f2f2   /* light grey panels / cart page bg */
--color-ink:           #000000   /* primary text, black header/footer, buttons */
--color-ink-1b:        #1b1b1b   /* near-black footer/section bg */
--color-ink-1d:        #1d1d1d   /* near-black bg variant */
--color-ink-soft:      #292f1f?  /* secondary text — see soft greys below */
--color-line:          #dddddd   /* hairlines / dividers / compare-at strike */
--color-on-dark:       #ffffff   /* text on black */
/* warm neutral section backgrounds seen on home/collection placeholders */
--color-tan:           #ad937c   /* tan hero/collection block */
--color-tan-2:         #d8b39b   /* lighter tan */
--color-sand:          #d8ccb5   /* sand block ("Nature's touch") */
--color-cream:         #f2e5d2   /* cream block */
--color-espresso:      #3f280c   /* dark brown text/btn on cream */
--color-brown-text:    #382718   /* brown body text on tan */
/* lilac / plum accents (Self-Care promo blocks) */
--color-lilac:         #dbbbe3   /* lilac block */
--color-lilac-soft:    #e5ddf5   /* pale lilac */
--color-plum:          #54346f   /* plum text/button on lilac */
--color-periwinkle:    #bfccd8   /* blue-grey block */
/* functional accents (measured) */
--badge-sale-bg:       #ffffff;  --badge-sale-text:    #000000   /* SALE pill: white bg, black text */
--badge-soldout-bg:    #000000;  --badge-soldout-text: #ffffff   /* SOLDOUT pill: black bg, white text */
--badge-discount-bg:   #e50000;  --badge-discount-text:#ffffff   /* red discount/FREEGIFT chip */
--badge-preorder-bg:   #8f00ff   /* preorder purple */
--badge-custom-bg:     #000080   /* custom badge navy */
--color-success:       #496716   /* free-shipping progress bar green (rgb 73,103,22) */
--color-ship-bar:      #7ea341   /* brighter green seen on progress fill (rgb 126,163,65) */
--color-error:         #ff0000   /* urgency / error icon */
--color-pink-accent:   #d46692   /* small pink accent (rgb 212,102,146) */
--overlay-rgb:         0,0,0;    --overlay-opacity: 0.3   /* image overlays */
--backdrop-rgb:        0,0,0;    --backdrop-opacity:0.7   /* drawer/modal backdrop */
```
> Note: the **SALE badge is white with black text** and **SOLDOUT is black with white text** — the
> opposite of my earlier guess. Match the measured values. The cart "FREEGIFT (-₹0)" chip uses the
> red discount badge `#e50000`.
- Header and footer are **black** with white text on inner pages; on the home hero the header is
  **transparent** over the hero and the logo reads muted gold/brown — replicate.

### 4.2 Typography (measured — three real families)
The live theme uses **three** Google-hosted families. All are free/open (SIL OFL) and safe to load
yourself via Shopify font picker or `@font-face` from Google Fonts — you are not copying theme assets,
just using the same public typefaces. Expose all three as theme settings.
```
--heading-font: "Tenor Sans", sans-serif;   /* weight 400 only. Headings, page/section titles,
                                                "SEARCH RESULTS", "GLOW IN YOUR INBOX", product H1.
                                                NOTE: it's a refined SANS, not a serif — my earlier
                                                "serif" read was wrong. Often UPPERCASE + slight tracking. */
--body-font:    "DM Sans", sans-serif;       /* weights 400/700 (+italics). Body, nav, prices,
                                                buttons, captions. */
--accent-font:  "Inter", sans-serif;         /* weights 400/700. Accent/UI bits. */
--heading-weight: 400;  --heading-line-height: 1.1;  --heading-letter-spacing: 0;
--body-weight:    400;  --body-line-height:    1.5;  --body-letter-spacing:    0;
```
Type scale (measured CSS vars — desktop; these are the theme's own `--hN` / `--text-*`):
```
--h1-large: 120px;  --h1: 100px;  --h2: 70px;  --h3: 60px;  --h4: 50px;  --h5: 40px;
--h6: 28px;  --h6-small: 20px;
--text-xxs:12px; --text-xs:14px; --text-sm:16px; --text:18px; --text-md:20px;
--text-lg:22px; --text-xl:26px; --text-xxl:28px;
--heading-font-scale: 1;  --body-font-scale: 1;   /* both exposed as theme settings; scale globally */
```
- Hero/section headlines use a **stroked/outline effect** on part of the text (measured
  `--text-stroke-width: 1px`, and a heavier `--text-bgshape-stroke-width: 8px` for shaped headings).
  Implement with `-webkit-text-stroke` + transparent fill on the outlined span; expose as a setting.
- Real measured element sizes for sanity-check: product **H1 = 20px / 400 / Tenor Sans**;
  **price = 16px / 400 / DM Sans**; compare-at strike uses `#dddddd` border color.

### 4.3 Spacing, radius, shadow (measured)
```
--section-radius:      50px    /* big rounded section corners (e.g. content blocks) */
--card-radius:         30px    /* general cards / panels */
--product-card-radius: 25px    /* product card image */
--button-radius:       100px   /* full pill buttons */
--form-input-radius:   40px    /* inputs (newsletter, search) — very rounded */
--slider-arrow-size:   48px;  --slider-arrow-radius: 48px   /* round gallery prev/next */
--image-ratio:         100%   /* square default */
--img-portrait:        130%;  --img-square: 100%;  --img-landscape: 75%
--spacer-height:       100px  /* default vertical spacer */
--container:           100%   /* full-bleed; the theme runs edge-to-edge, padding via inner wrappers */
--border-size:         1px
/* measured shadows */
--shadow-card:    0 10px 30px rgba(65,72,86,.05);
--shadow-up:      0 -3px 30px -5px rgba(0,0,0,.25);   /* sticky bars / drawer top edge */
--radius-misc:    3px, 4px, 6px, 10px, 15px, 20px, 40px, 45px;  /* other measured radii in use */
```
- Buttons: full **pill** (`--button-radius:100px`), solid black bg, white text; hover = subtle invert/opacity.
- "Shop Now" hero CTA: a small round arrow button beside a pill label.
- Filter / Grid toggle / "QUICK VIEW" are pill-shaped controls.
- The theme is **full-width** (`--container:100%`); don't cap at 1440 — match edge-to-edge layout with inner padding.

---

## 5. Templates & sections (build each; match screenshots)

### Global (in `theme.liquid` via sections group or includes)
- **Announcement bar** — thin top strip, left-aligned text: "Exclusive Beauty Deals – Limited Time Only!"
  Editable message(s), optional rotation, optional link. Light bg on home, sits above header.
- **Header** (`sections/header.liquid`)
  - Left: primary nav — `Home`, `Face ▾`, `Eye ▾`, `Lip ▾`, `Perfume`, `Skin-care`, `Contact`.
    Dropdown carets on Face/Eye/Lip (mega-menu or simple dropdown from a linklist).
  - Center: text logo "Douyin Shop" (support image logo setting; gold/brown tint over hero).
  - Right: search icon (opens predictive search overlay), account icon, cart icon with **count bubble**.
  - **Sticky** on scroll; transparent over home hero, solid black elsewhere.
  - **Mobile:** hamburger opens a full nav **drawer** with the same menu (accordion for sub-items),
    centered logo, search + account + cart on the bar.
  - **Mobile bottom tab bar** (measured — present on every mobile page): fixed bottom bar with 6 tabs —
    `Home`, `Menu`, `Search`, `Shop`, `Cart`, `Account` (icon + label each). Build as its own
    section/snippet, shown only ≤ mobile breakpoint.
- **Footer** (`sections/footer.liquid`)
  - "GLOW IN YOUR INBOX" newsletter (email input + Subscribe pill).
  - Skin-quote paragraph block (editable).
  - Multiple "Footer menu" linklist columns.
  - **Marquee strip**: scrolling "Special Offers on Skincare!" repeated (CSS animation, editable text, pausable, reduced-motion safe).
  - Bottom: "© {year} Douyin Shop. Powered by Shopify".
- **Cart drawer** (`snippets/cart-drawer.liquid` + `cart-drawer.js`) — see 6.3.

### `templates/index.json` — Home
Stack of sections (all editable/orderable):
1. **Hero** — full-bleed image bg, headline with outline-effect span, subcopy, Shop Now CTA (arrow + pill).
   (Reference currently shows placeholder line-art because hero images aren't set — wire up image settings.)
2. **Rich text / intro** ("Indulge in the ultimate beauty experience…") used as collection/section subhead.
3. **"Self-Care Starts Here"** product/category grid (cards w/ title + price).
4. **Promo marquee** ("…50% Off … Your Glow Essentials") — same marquee component as footer.
5. **Featured collection** carousel ("Collection title", "HYDRATION HEROES").
6. **"Reveal Smoother, Brighter Skin with Nature-Infused Formulas"** — image + feature list (Eco-Friendly Packaging, Dermatologist-Tested…).
7. **"Beauty Deals You'll Love"** product grid.
8. **"Floral Fresh"** featured-product block with color/size swatches + add-to-cart.
9. Newsletter handled by footer.

### `templates/collection.json` — Collection / category
- **Collection banner**: dark hero with collection **title** (serif) + description, faint lifestyle bg image.
- **Toolbar**: left `Filter` pill (opens facet drawer/panel using Shopify `filters`),
  right `Grid` toggle switching columns (e.g. 4 ⇄ 8 desktop; reflect on mobile as 2-up).
- **Product grid** of product cards (see 7.1): SALE/SOLDOUT badge, image (rounded), QUICK VIEW on hover,
  title, price + compare-at strikethrough.
- Pagination or infinite scroll (match reference; default to paginate).

### `templates/product.json` — Product
- **Left column:** stacked **collapsible accordions** — "INTERNATIONAL SHIPPING" (open by default),
  "NATURAL BEAUTY", "PURE INGREDIENTS". Content editable via blocks/metafields.
- **Center:** gallery — large image with prev/next round arrows + thumbnail row; supports video; zoom optional.
- **Right column (product form):**
  - Title (Tenor Sans, 20px/400), price + compare-at strikethrough, `Shipping` link → "calculated at checkout."
  - Short description line ("Add short description here." placeholder when empty).
  - **Variant picker**: shown as a labeled row e.g. `SHADE : 982` with selectable swatch chips
    (`982`, `210`, `193`, `122`, `105`, `Set (5 pieces)`). Built as **radio `<input>` + `<label
    class="product-variant-label">`** pairs (accessible, works without JS). Measured *selected* state:
    **black bg, white text, 10px DM Sans, padding 3px 6px, near-square** (unselected = outline/white).
    Build from `product.options_with_values`; updates price/availability/media.
  - **Quantity** stepper (− value +).
  - **Urgency**: "Hurry, only N item left in stock!" with ⚠ icon (threshold = setting).
  - **Trust row**: Verified payment · Cost-free returns · 4-day shipping (icons + labels, editable; measured padding 12–14px, gap 3px).
  - **Add to cart** (black pill) + **Buy it now** (dynamic checkout) side by side.
  - **Social share** row: Facebook, X, Pinterest, Telegram, WhatsApp, Email.
- **Related products** section below (heading "Related Products", same product-card grid; uses
  Shopify product recommendations API).

> **Measurement caveats (product page).** In `product-report.json` a few selectors landed on
> wrappers/hidden inputs, so trust the screenshots over these readings: the **Add to cart** and
> **Buy it now** controls are solid-black **100px pills with white DM Sans text** (the `Arial` /
> transparent / `0px` values are capture artifacts, not the real buttons). What IS real and should be
> kept: **price + accordion rows use a `#dddddd` bottom hairline** (`border-bottom:1px solid #ddd`),
> H1 is **20px/400 Tenor Sans**, price **16px DM Sans**, trust row padding **~12–14px / gap 3px**.

### `templates/cart.json` — Cart page
- **Empty state** (measured): centered basket icon, "YOUR CART IS EMPTY" (heading font), and a
  "Continue shopping" pill button. Below it a faint oversized "Add items in your cart" outline heading.
- **Filled state:**
  - Big "SHOPPING BAG" heading + "Add short description about your cart" (editable).
  - Left: line items (image, title, unit price, FREEGIFT chip, qty stepper, Remove, line total).
  - Right: **Order summary** card — "You got free shipping." + green progress bar,
    "Order special instructions" (collapsible note field), "Estimate Shipping" (collapsible),
    Subtotal, taxes/discounts/shipping note, **Grand total**, **Check out** pill.

### `templates/search.json` — Search results
- "SEARCH RESULTS" serif heading, big search input + CLEAR, "N Results found for '…'",
  Filter pill, Grid toggle (4 / 6 / 8), product grid, then footer.

### Other templates (build, minimal but on-brand)
- `templates/page.json`, `templates/page.contact.json` (Contact form),
  `templates/blog.json`, `templates/article.json`,
  `templates/404.json`, `templates/list-collections.json`,
  `templates/customers/*` (login, register, account, order, addresses, reset, activate),
  `templates/password.json`, `templates/gift_card.liquid`.

---

## 6. Feature behaviors (must work, desktop + mobile)

### 6.1 Predictive search overlay
- Search icon opens a full-width overlay (screenshot: term echoed top-left, `Clear`, **Suggestions** as
  highlighted chips, **Products** grid with image + title + "From ₹X ₹Y" compare-at).
- Use Shopify Predictive Search API (`/search/suggest.json` or section rendering). Debounced input.
- Keyboard accessible (Esc closes, arrow nav optional), traps focus while open, restores on close.

### 6.2 Quick view
- "QUICK VIEW +" on card hover (desktop) / always-tap (mobile) opens a modal with gallery + product form
  (variant selectors, qty, add to cart) without leaving the page. Fetch via section rendering.

### 6.3 Cart drawer
- Opens on add-to-cart and on cart icon click. Title "Shopping bag".
- **Verified structure (from live capture):** implement as a custom element `<cart-drawer>` (right-side
  overlay, narrow — theme calls it `drawer-size-xsmall`). Header: "Shopping bag" (heading font) + ✕ close.
  Line item: thumbnail · title + variant subtitle (e.g. "982") · price right-aligned · qty stepper
  (`− 1 +` round buttons) · "Remove" link. Footer card: "Order special instructions" (collapsible `+`),
  Subtotal, "Taxes, discounts and shipping calculated at checkout.", Grand total, then **View cart** +
  **Check out** pills (black, 100px radius).
- **Free-shipping progress bar**: custom `<progress-bar class="cart-shipping-progress">`, **track `#dddddd`,
  radius 20px (`rounded-full`), fill green `#496716`**; label `.cart-aside-free-shipping-text` at
  **12px / line-height 18px DM Sans**. "You got free shipping." when threshold met; otherwise
  "Spend ₹X more for free shipping" with partial fill. Threshold = theme setting (cart currency).
- "Order special instructions" collapsible note (writes to cart `note`).
- Updates via Cart AJAX API; optimistic UI; sticky footer summary. Empty state shows the basket icon +
  "YOUR CART IS EMPTY" + Continue shopping (same as cart page empty state).

### 6.4 Grid toggle
- Switches collection/search grid density; persists choice (localStorage); reflows responsively.

### 6.5 Faceted filtering
- `Filter` opens facets from Shopify `collection.filters` (price, availability, type, vendor, etc.).
- Updates results without full reload where possible; URL reflects active filters; clear-all control.

### 6.6 Inventory urgency
- Show low-stock message when `variant.inventory_quantity <= threshold` and tracked. Hide otherwise.

### 6.7 Marquee
- Reused on home + footer. Pure CSS animation, duplicated content for seamless loop,
  respects `prefers-reduced-motion`, editable text + speed setting.

### 6.8 Social share + dynamic checkout + newsletter
- Share buttons build correct share URLs. "Buy it now" uses `{{ form | payment_button }}`.
- Newsletter posts to Shopify customer form (`customer` form type, tag `newsletter`).

---

## 7. Component specs

### 7.1 Product card (`snippets/product-card.liquid`)
- Rounded image (`--radius-card`), object-fit cover, fixed aspect ratio (confirm; ~3:4 portrait).
- Badge top-left: `SALE` if compare-at > price, `SOLDOUT` if unavailable (black pill, white text).
- Hover (desktop): reveal "QUICK VIEW +" bar at image bottom; subtle image zoom optional.
- Below image: title (clamp 2 lines), then price row: sale price + `<s>` compare-at in `--color-ink-soft`.
- Whole card links to PDP except quick-view control.
- Lazy-load images; provide `sizes` for the active grid density.

### 7.2 Price (`snippets/price.liquid`)
- Handles compare-at strikethrough, "From ₹X" for ranged variants, sold-out, unit price. Money filters only.

### 7.3 Badge, icons, accordion, quantity-input, modal — small reusable snippets. SVG icon sprite.

---

## 8. Settings to expose (schema)

`config/settings_schema.json` groups:
- **Typography:** heading font, body font, base size, heading letter-spacing/uppercase toggle.
- **Colors:** every token in 4.1 as a setting (bg, ink, ink-soft, line, sale, ship, on-dark, header bg, footer bg).
- **Layout:** container width, section spacing, card radius, button radius.
- **Header:** logo (text + image), sticky toggle, transparent-on-home toggle, menu pickers.
- **Cart:** drawer vs page, free-shipping threshold, enable note, enable estimate-shipping.
- **Product:** urgency threshold, trust-badge items (repeatable), accordion blocks, share toggle.
- **Social/footer:** social links, marquee text + speed, newsletter heading + copy.
- **Badges:** sale text, soldout text, FREEGIFT label.

Per-section settings via each section's `{% schema %}`. Seed sensible original defaults in
`settings_data.json` so the theme looks right immediately on install.

---

## 9. Workflow & commands (Claude Code)

```bash
# scaffold a fresh, empty Online Store 2.0 theme to build into (do NOT clone the reference theme)
shopify theme init                             # or start from an empty skeleton; write all files yourself

# develop the new theme (work in repo root)
shopify theme dev --store douyinshop.in        # local preview + hot reload, desktop & mobile
shopify theme check                            # lint Liquid/JSON/schema — keep clean

# preview as an unpublished theme on the store before going live
shopify theme push --unpublished --json        # creates a preview theme, returns id/url
# DO NOT publish. Publishing/going live is the user's call — never run `theme push --live`
# or change the published theme without explicit instruction from the user.
```

> Note on `shopify theme init`: it scaffolds Shopify's own starter (Dawn), which is open-source
> (MIT) and fine to build *into*. If you prefer a truly blank slate, write the files from scratch.
> Either way, the build must be your original code — do not introduce the **reference** theme's files.

Rules for the agent:
- **No reference theme files, ever.** Do not pull, scrape, or copy the paid reference theme.
  Screenshots inform layout/behavior only; all code is written fresh.
- Build incrementally: tokens + `theme.liquid` + header/footer/cart-drawer first, then home, then
  collection, then product, then cart, then search, then the rest. Verify each against its screenshot
  before moving on.
- After each milestone, run `shopify theme check` and a quick mobile + desktop visual pass.
- Never publish/live-swap the theme. Never hard-code prices, copy, or product data.
- If a token/font/color can't be read from the screenshots, choose an original value, leave a
  `TODO(confirm):` comment, and list it in your summary for the user to fine-tune.
- Keep diffs reviewable; commit per milestone with clear messages.

---

## 10. Out of scope / explicit "do nots"

- ❌ **No copying the reference theme.** Don't pull, scrape, decompile, or reuse its files, code,
  class/section names, schema, or bundled fonts/icons/images. Original code only; screenshots = layout reference.
- ❌ No candy / kawaii / pink-jelly styling. Monochrome elegant only.
- ❌ No paid apps required for core theme behavior.
- ❌ No publishing to live, no theme settings changes on the live theme, no destructive ops.
- ❌ No invented brand names, copy, or product info — pull from real objects/locales/settings.
- ❌ No CSS frameworks or JS frameworks.

---

## 11. Acceptance checklist (run before declaring done)

- [ ] No reference-theme code present; tokens in `base.css` are original choices, `TODO(confirm)` items listed.
- [ ] All templates in Section 5 exist as JSON + sections and render with placeholder/real data.
- [ ] Header (sticky, transparent-on-home, mobile drawer), footer (marquee, newsletter), announcement bar match the design intent.
- [ ] Product card, badges, price, quick view match the screenshots' layout.
- [ ] Cart drawer: free-ship bar, FREEGIFT chip, note, totals, checkout — all functional.
- [ ] Predictive search overlay + search results page match and work.
- [ ] Collection filter + grid toggle work; product page accordions, gallery, urgency, trust row, share work.
- [ ] Responsive across mobile/tablet/desktop; matches mobile screenshots.
- [ ] `shopify theme check` clean; a11y + lazy-load + no CLS verified.
- [ ] Everything editable via theme/section settings; copy in locales.
- [ ] Summary written: what matches the design intent, what was an original choice, every `TODO(confirm)`.
