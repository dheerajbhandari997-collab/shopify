# SUMMARY.md — Douyin Shop theme build

Original Online Store 2.0 theme, written 100% from scratch (no reference-theme code).
Design intent recreated from the measured tokens in `TOKENS-MEASURED.md` / `base.css`.

## Build status

All milestones (M0–M8) complete. `shopify theme check` → **0 errors, 4 warnings**
(the 4 warnings are one `RemoteAsset` notice ×4 for loading Inter from Google Fonts).

| Area | Files |
| --- | --- |
| Layout | `theme.liquid`, `password.liquid` |
| Section groups | `header-group.json`, `footer-group.json` |
| Global furniture | announcement-bar, header, mega-menu, mobile-nav-drawer, mobile-tab-bar, cart-drawer, footer, marquee |
| Shared components | product-card, price, badge, accordion, quantity-input, variant-picker, product-form, quick-view, icon |
| Home | hero, rich-text, category-grid, promo-marquee, featured-collection, feature-list, product-grid, featured-product, promo-blocks |
| Collection | collection-banner, collection-grid, facets, grid-toggle.js, facets.js |
| Product | main-product, product-gallery.js, related-products (lazy) |
| Cart | main-cart, cart.js (+ cart-drawer) |
| Search & rest | main-search, predictive-search overlay, page, contact, list-collections, blog, article, 404, 7 customer templates, password, gift_card |

## What matches the design intent (from the measured tokens)

- **Monochrome elegant** palette: white/black/soft-grey base, warm tan/sand/cream and
  lilac/plum promo blocks, all as settings.
- **Three fonts**: Tenor Sans (headings, uppercase + tracking), DM Sans (body/UI/price),
  Inter (accent). Tenor Sans + DM Sans via Shopify font library; Inter via Google.
- **Radii**: pill buttons (100px), inputs (40px), product cards (25px), cards (30px),
  sections (50px), free-ship bar (20px), 48px round slider arrows.
- **Badges**: SALE = white/black, SOLD OUT = black/white, FREEGIFT chip `#e50000`.
- **Free-ship bar**: `#ddd` track, green `#496716` fill, 12/18px label.
- **Full-bleed** layout (`--container:100%`) with inner `.page-width` wrapper.
- Sticky header, **transparent-over-home-hero** (with a legibility scrim), mobile nav
  drawer + 6-tab bottom bar, marquee (reduced-motion safe).
- Variant pills selected = black bg / white text; product H1 ~20px Tenor Sans; price
  16px DM Sans; `#ddd` hairlines on price/accordion rows.

## Original choices (TODO(confirm) — tune in the editor)

- **Inter via Google Fonts** → 4 `RemoteAsset` warnings. Accepted; can self-host Inter
  (`woff2` + `@font-face`) to silence them and drop the external request.
- **Mobile type scale** — the steps in `base.css` are sensible defaults, not measured;
  confirm against mobile screenshots.
- **Product card aspect ratio** — portrait `1 : 1.3`; exposed as a param. Confirm.
- **Muted/secondary text** — resolved to `#b2b2b2` (measured). Pink accent `#d46692`
  token defined but unused by default.
- **Hover second-image swap** on product cards — added as a nicety, not in the spec.
- **Section vertical spacing / page width / radii** — all exposed as theme settings with
  measured defaults; fine-tune live.

## Behaviors implemented (vanilla JS, no frameworks)

Predictive search overlay (debounced `/search/suggest.json`), quick view (Section
Rendering API), cart drawer + cart page (Cart AJAX API, optimistic UI), free-ship
progress, faceted filtering with URL sync + history, grid density toggle (localStorage),
variant resolution + media swap, dynamic checkout (`payment_button`), low-stock urgency,
social share, newsletter (customer form), shipping estimator. All custom elements,
focus-trapped drawers, Esc-to-close, reduced-motion safe.

## Acceptance checklist

- [x] OS 2.0: JSON templates, sections + blocks, app-block-ready, section groups.
- [x] Every page in the spec built (home, collection, product, cart, drawer, predictive
      search, search results, 404, account pages, contact, generic page, blog, password,
      gift card).
- [x] Merchant-editable: copy in `locales/en.default.json`; colors/fonts/toggles in
      settings; no hard-coded prices/copy.
- [x] `shopify theme check` clean (0 errors; 4 Inter RemoteAsset warnings triaged).
- [x] INR-ready: money filters throughout, `en-IN` JS formatting fallback.
- [x] A11y: keyboard nav, focus states, ARIA on drawers/menus/quick-view, alt text.
- [x] Perf: lazy-loaded below-fold images with width/height (no CLS), deferred JS, shared
      CSS de-duplicated (loaded once in layout).

## Notes / verify live (needs store content + session)

- Most pages need **store content** (collections, products, menus) to look populated —
  the theme renders placeholders otherwise.
- AJAX flows (add-to-cart, filtering, predictive search, quick view, variant switch,
  recommendations) follow standard Shopify APIs; worth a click-through on `theme dev`.
- FREEGIFT is display-only (see `METAFIELDS.md`).
- Nothing has been published. Going live is the merchant's call.
