# Build Plan — Douyin Shop (Dawn) Section/Block Map

Companion to `docs/PRD.md`. Maps every PRD module to concrete **Dawn** files + `{% schema %}` settings so everything is editable in the theme customizer. Convention: **custom** sections/snippets are prefixed `ds-`; existing **Dawn** files are marked *(Dawn — modify)*.

> Shopify mechanisms used throughout: **metafields** for shade swatches & skin-concern; **Search & Discovery** app for filters + predictive search; **Product Recommendations API** for FBT/related; **Shopify Bundles** for sets; **`show_dynamic_checkout`** on buy-buttons for "Buy it now"; **Doran** Liquid snippets for ratings/reviews; **localStorage** for wishlist.

---

## 0. Foundation (Phase 1)

| Module | File | Notes |
|---|---|---|
| Design tokens | `assets/ds-tokens.css` | CSS vars: candy palette, radii (16–24px), shadows, gradients, motion timings. Imported first. |
| Typography | `assets/ds-fonts.css` + `assets/fonts/*.woff2` | Self-host Fredoka (display) + Nunito (body); `@font-face` w/ `font-display:swap`; preload hero weight in `theme.liquid`. |
| Motion utils | `assets/ds-motion.js` | `IntersectionObserver` scroll-in; honors `prefers-reduced-motion`; transform/opacity only. |
| Wishlist engine | `assets/ds-wishlist.js` | `localStorage` add/remove/list; heart toggle; count event for header/bottom-nav badges. |
| Badge/sticker | `snippets/ds-badge.liquid` | Params: `label`, `type` (sale/bestseller/new/low-stock). Renders candy pill. |
| Product card | `snippets/card-product.liquid` *(Dawn — modify)* | Rounded card, % off + compare-at, **real Doran rating**, wishlist heart, quick-add, badge. |

---

## 1. Global elements (Phase 2)

| Module | File | Type | Key schema / settings |
|---|---|---|---|
| Header (slim sticky) | `sections/header.liquid` *(Dawn — modify)* | section | logo (SVG), menu, **search trigger**, cart count, **wishlist count**; sticky reveal-on-scroll. |
| Announcement bar | `sections/announcement-bar.liquid` *(Dawn — modify)* | section group | rotating blocks: `text`, `link`; speed setting. |
| Predictive search | `sections/predictive-search` + `snippets/predictive-search.liquid` *(Dawn — modify)* | drawer | Powered by Search & Discovery; full-screen slide-over; product thumb + price + rating. |
| Cart drawer + upsell | `snippets/cart-drawer.liquid` *(Dawn — modify)* + `snippets/ds-cart-upsell.liquid` | drawer | line items, qty steppers, **upsell strip** (Recommendations API). Progress bar **off in v1**, switch-ready. |
| Footer | `sections/footer.liquid` *(Dawn — modify)* | section group | accordion menus, payment/trust badges, inline newsletter, policy links. |
| Sticky bottom nav | `sections/ds-bottom-nav.liquid` | section (footer group) | blocks: Home · Shop · Search · Wishlist · Cart. Icons + active state. |

---

## 2. Homepage (Phase 3) — `templates/index.json`

| # | Module | File | Type | Key schema / settings |
|---|---|---|---|---|
| 1 | Promo bar | *(announcement bar above)* | — | — |
| 2 | Hero carousel (portrait) | `sections/ds-hero-carousel.liquid` | section | slide **blocks**: `image`, `image_mobile` (portrait/webp), `heading`, `subheading`, `cta_label`, `cta_link`. Poster-first; swipeable; autoplay optional. |
| 3 | Trust strip | `sections/ds-trust-strip.liquid` | section | item **blocks**: `icon`, `text` (e.g. "100% Authentic", "Pan-India via Delhivery"). |
| 4 | Category bubbles | `sections/ds-category-bubbles.liquid` | section | bubble **blocks**: `image`, `label`, `link`. Horizontal scroll. |
| 5 | Bestsellers rail | `sections/ds-product-rail.liquid` | section | settings: `collection`, `heading`, `badge_label`, `show_view_all`, `card_quick_add`. **Reusable.** |
| 6 | New Arrivals rail | `sections/ds-product-rail.liquid` *(2nd instance)* | section | `collection: new-arrivals`, heading "New / This Week". |
| 7 | Trending rail | `sections/ds-product-rail.liquid` *(3rd instance)* | section | `collection: trending`. |
| 8 | Shop by Brand | `sections/ds-brand-rail.liquid` | section | brand **blocks**: `logo`, `name`, `link` (to brand collection). Bubble logos. |
| 9 | Hero product / bundle | `sections/ds-hero-product.liquid` | section | `product` or bundle, before/after media, "Save X%" hook, ATC. |
| 10 | Value props | `sections/ds-value-props.liquid` | section | icon **blocks** (inline SVG): authentic, fast dispatch, easy returns, secure prepaid. |
| 11 | Shoppable UGC | `sections/ds-ugc-gallery.liquid` | section | media **blocks**: `video/image`, `product_link`. Lazy-loaded. |
| 12 | Reviews (Doran) | `sections/ds-reviews-home.liquid` | section | renders Doran summary/widget snippet; lazy below fold. |
| 13 | Email capture | `sections/newsletter.liquid` *(Dawn — modify)* | section | Shopify Forms; "Join the cutie club — 10% off". |
| 14 | Shop by concern | `sections/ds-collection-tiles.liquid` | section | tile **blocks**: `image`, `label`, `collection` ("Glass skin", "Y2K glam", "Gift sets"). |
| — | Bottom nav + footer | *(global)* | — | — |

---

## 3. PDP (Phase 4) — `templates/product.json` → `sections/main-product.liquid` *(Dawn — modify)*

Blocks within `main-product` (top-to-bottom). Custom blocks added to the section's `{% schema %}` `blocks` array.

| # | Block | Source | Notes |
|---|---|---|---|
| 1 | Media gallery | Dawn `product-media-gallery` | **Video-first**; pinch-zoom; swatch-linked images via variant media. |
| 2 | Title + rating | Dawn `title` block + `snippets/ds-doran-rating.liquid` | **Real per-product** Doran rating; tappable → reviews. |
| 3 | Price | Dawn `price` block (`snippets/price.liquid`) | compare-at strikethrough + "Save X%" via `ds-badge`. |
| 4 | Urgency | `snippets/ds-urgency.liquid` (custom block) | low-stock from `product.selected_or_first_available_variant.inventory_quantity`; countdown (metafield end-time). |
| 5 | Variant picker | Dawn `variant_picker` (`product-variant-options`) | **Makeup:** shade-circle swatches via swatch metafield. **Skincare:** size pills. |
| 6 | Bundle / FBT | `snippets/ds-fbt.liquid` (custom block) | Recommendations API / fixed bundle; "frequently bought with". |
| 7 | Buy buttons | Dawn `buy_buttons` (`buy-buttons.liquid`) | **Enable `show_dynamic_checkout`** → "Buy it now" (Razorpay). ATC opens cart drawer. |
| 8 | Trust microcopy | `snippets/ds-trust-line.liquid` (custom block) | secure prepaid · dispatch ETA · returns. |
| 9 | Benefits | `ds-benefits` (custom block) | icon benefit lines (rich-text style). |
| 10 | Collapsibles | Dawn `collapsible_tab` blocks | Description · How to use · **Ingredients** · Shipping & returns. |
| 11 | Reviews (full) | `sections/ds-reviews-product.liquid` or Doran app block | full list, photo reviews; **lazy-loaded**. |
| 12 | Sticky ATC bar | `sections/ds-sticky-atc.liquid` | own section; show-on-scroll JS; thumb + price + ATC. **Non-negotiable.** |
| 13 | Pairs well with | `sections/ds-product-rail.liquid` | Recommendations API. |
| 14 | Recently viewed | `sections/ds-recently-viewed.liquid` | localStorage IDs → Section Rendering API hydrate. |

**Dual-mode logic:** conditional blocks keyed off product `type`/tags (`makeup`, `skincare`, `fragrance`) — see PRD §7 + tagging scheme.

---

## 4. Collection + filtering (Phase 5) — `templates/collection.json`

| Module | File | Notes |
|---|---|---|
| Collection banner | `sections/main-collection-banner.liquid` *(Dawn)* | restyle. |
| Product grid + facets | `sections/main-collection-product-grid.liquid` + `snippets/facets.liquid` *(Dawn — modify)* | Filters: **category, shade, skin concern, price, rating, availability** (Search & Discovery + metafields/tags). Mobile filter = slide-up sheet. 2-up rounded cards, lazy images, "load more". |
| Brand collections | reuse collection template | one collection per brand; linked from `ds-brand-rail`. |

---

## 5. Wishlist (Phase 7) — `templates/page.wishlist.json`

| Module | File | Notes |
|---|---|---|
| Wishlist page | `sections/ds-wishlist.liquid` | reads `localStorage` IDs → hydrates cards via Section Rendering API; empty state; move-to-cart. |
| Heart toggles | in `card-product` + PDP | wired to `ds-wishlist.js`; updates header/bottom-nav count. |

---

## 6. Account + policies (Phase 6)

Restyle Dawn `customers/*` templates and policy/`page` templates to the candy/kawaii system. No structural changes.

---

## 7. Conversion features (Phase 7) — implementation pointers

- **Bundles & sets:** Shopify Bundles app or fixed bundle products → surfaced via `ds-hero-product` / `ds-fbt`.
- **FBT:** `ds-fbt.liquid` using Product Recommendations API (`/recommendations/products`).
- **Post-purchase upsell:** 🔶 requires Shopify post-purchase extension or app (no free native path) — out of pure-theme scope; integrate when chosen.
- **Low-stock + countdown:** `ds-urgency.liquid` (truthful inventory; metafield-driven end time).
- **Cart upsell:** `ds-cart-upsell.liquid` in cart drawer.
- **Email/SMS:** Shopify Forms in `newsletter` + footer → Shopify Email flows.

---

## 8. Build order (matches PRD §13)

1. Foundation (§0) → 2. Global (§1) → 3. Homepage (§2) → 4. PDP (§3) → 5. Collection (§4) → 6. Account/policies (§6) → 7. Conversion + Wishlist (§5, §7) → 8. Performance pass (PRD §10).

## 9. Pre-build setup checklist

- [ ] Metafields: `shade.swatch` (color/image), `skin.concern`, `countdown.end` (date).
- [ ] Tags/type: `makeup` / `skincare` / `fragrance` for PDP dual-mode + facets.
- [ ] Collections: `new-arrivals`, `trending`, bestsellers, per-brand, concern collections.
- [ ] Install/enable: Search & Discovery, Shopify Bundles, Doran (confirm snippets).
- [ ] Theme settings: enable dynamic checkout button (Buy it now).
