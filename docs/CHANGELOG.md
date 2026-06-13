# Changelog — Douyin Shop redesign (`redesign/auto`)

Running log of what changed per phase. Newest at bottom.

## Setup (2026-06-13)
- Audited theme: read all `templates/*.json`, `sections/*-group.json`, `layout/theme.liquid`.
- Discovered the live store runs on custom `minimal-*` / `douyin-*` sections, **not**
  Dawn defaults and **not** the BUILD-PLAN's proposed `ds-*` sections. PDP = `main-product-minimal`,
  header = `minimal-header`, cart = `minimal-cart-drawer`, bottom nav = `douyin-mobile-nav` snippet.
- Wrote `docs/THEME-INVENTORY.md` (active vs orphan map) and `docs/OPEN-ITEMS.md`.
- Created branch `redesign/auto`; snapshot commit.
- Strategy pivot: restyle the **active custom sections in place** (no duplicates),
  add foundation assets (`ds-tokens.css`, `ds-fonts.css`, `ds-motion.js`, `ds-wishlist.js`),
  and fix the constraint-violating fake-ratings engine.

## Phase 0 — Foundation (2026-06-13)
- **`assets/ds-tokens.css`** (new): candy palette, tints, gradients (`--grad-cta` pink→lilac),
  radii 12–24px + pill, soft shadows, bouncy motion easings, font vars. Ships reusable
  `.ds-cta` (glossy rounded-full CTA), `.ds-badge` variants, `.ds-blob`, and the
  `[data-ds-reveal]` scroll-in styles. `prefers-reduced-motion` disables all motion.
- **`assets/ds-fonts.css`** (new): Fredoka/Nunito `@font-face` blocks commented-ready for
  woff2 drop-in (TODO open #1); active rounded system fallback now, zero extra network cost.
  Sets `body` to the brand body stack without touching `settings_data.json`.
- **`assets/ds-motion.js`** (new): IntersectionObserver reveal, transform/opacity only,
  honors reduced-motion, re-scans on `shopify:section:load` + `window.dsMotionRescan`.
- **`assets/ds-wishlist.js`** (new): single wishlist engine. Keeps `douyin_wishlist`
  localStorage key + `window.toggleDouyinHeart` for back-compat; adds `window.DSWishlist`
  API, `ds:wishlist:change` event, auto-syncs heart `.is-active` + count badges.
- **`snippets/ds-badge.liquid`** (new): candy pill badge (sale/bestseller/new/low-stock/soft).
- **`layout/theme.liquid`**: load `ds-tokens.css` + `ds-fonts.css` right after `base.css`;
  defer `ds-motion.js` + `ds-wishlist.js` in head.
- Self-check: tokens load before component CSS ✓; no external font fetch ✓; motion
  transform/opacity-only + reduced-motion ✓; localStorage wishlist-only ✓.

## Phase 1 — Global elements (2026-06-13)
- **`minimal-header.liquid`**: frosted translucent sticky bar; nav links get a candy
  gradient underline-on-hover + pink hover; logo uses display font; cart badge → `--grad-cta`
  pill with candy shadow; search overlay input → pill with candy focus ring; result price → candy-pink.
  JS (sticky reveal, cart sync, search) untouched.
- **`minimal-footer.liquid`**: newsletter input → rounded pill + gradient circular submit CTA
  (bounce); headings/logo → display font + grape-ink; links hover candy-pink with slide.
- **`minimal-cart-drawer.liquid`**: recolored deep-pink → candy tokens; checkout CTA → `--grad-cta`
  gradient pill; added **switch-ready free-ship progress bar (OFF, hidden, no free-ship copy shown)**
  per constraint. All AJAX sync JS untouched. Empty-state SVG uses concrete hex (SVG attr-safe).
- **`douyin-mobile-nav.liquid`** (bottom nav snippet): recolored to candy tokens; category mega-CTA
  → gradient pill; **added Wishlist count badge** (`#DouyinWishlistCount`, `data-ds-wishlist-count`)
  wired to `ds-wishlist.js`. Cart-sync JS untouched.
- Self-check: no Shop Pay/COD/free-ship copy ✓; sticky header + drawer behavior intact ✓;
  wishlist badge driven by central engine ✓; reduced-motion honored via tokens ✓.

## Phase 2 — Homepage (2026-06-13)
- **CONSTRAINT FIX — fake ratings removed.** New shared `snippets/ds-doran-rating.liquid`
  renders stars ONLY from real Doran metafields (`doran.prAvgRating` / `prReviewCount`);
  renders nothing when there's no real data. Deleted the "SMART RATING ENGINE" (which read
  `custom.fake_rating` and generated `"4.x"` ratings + `seed*17+34` counts) from both
  `minimal-product-carousel.liquid` and `product-minimal-car2.liquid`.
- Removed duplicated inline wishlist scripts from both carousels (now handled by `ds-wishlist.js`).
- Recolored both carousels + cards to candy tokens; Buy-Now CTA → `--grad-cta` gradient pill.
- **`douyin-brands.liquid`**: title → display font + grape-ink; body font tokenized.
- **`minimal-categories.liquid`**: category bubbles get a candy gradient ring + bounce hover;
  title → display font; label hover → candy-pink.
- **`minimal-hero.liquid`**: heading → display font; segmented active bar → gradient; added an
  optional **CTA chip** (`cta_label` setting, visual-only to avoid nested `<a>`). Poster-first
  LCP (eager first slide + `fetchpriority=high` + srcset) left intact.
- Self-check: all section schema JSON valid ✓; ratings real-data-only ✓; no fake counts remain
  in homepage sections ✓; carousel/hero JS behavior untouched ✓.

## Phase 3 — PDP (2026-06-13)
- **`main-product-minimal.liquid`** (active PDP):
  - **CONSTRAINT FIX — removed Google Fonts `<link>`** (external font fetch hurts LCP + violates
    self-host rule). Body now uses `--ds-font-body`.
  - **CONSTRAINT FIX — fake ratings gone.** Rating engine now reads ONLY `doran.prAvgRating` /
    `prReviewCount`; the rating row, review badge, and reviews count are gated behind `has_reviews`
    and render nothing without real data. Removed `custom.fake_rating` + generated fallback.
  - **CONSTRAINT FIX — fabricated "X items sold in last 2 hours" removed.** Replaced with truthful
    urgency: real low-stock ("Only N left", only when inventory is tracked + deny + ≤10) else a
    neutral "Secure prepaid checkout · dispatched in 48h" line. Deleted the JS sold-count generator.
    Added `countdown.end` metafield read for switch-ready countdown.
  - Replaced pseudo-random marketing trust pills (Top Rated/Trending) with **fixed honest pills**:
    "Secure Prepaid" + "100% Authentic".
  - **Buy Now** recolored from off-brand green (#00A859) → `--grad-cta` candy gradient pill. Keeps
    add-to-cart → /checkout flow (Razorpay prepaid, no Shop Pay). All pink → candy tokens.
  - **Perf:** gallery now loads only the first media `eager`+`fetchpriority=high` with `srcset`/`sizes`;
    rest `lazy` (was all-eager).
  - Wishlist heart delegated to global `ds-wishlist.js` (`data-ds-heart`); removed local toggle dup.
- **`minimal-recommendations.liquid`** (Product Recommendations API, real): removed fake-rating engine
  → `ds-doran-rating` snippet; Buy CTA → gradient; tokens; post-API-render hearts now re-synced via
  `dsWishlistRescan` (+ `dsMotionRescan`); removed duplicate wishlist toggle.
- Added shared `.ds-rating--card` / `.ds-rating--pdp` styles to `ds-tokens.css` so the rating snippet
  renders correctly in any section.
- Self-check: no external fonts ✓; no fabricated ratings/sold-counts ✓; sticky ATC + variant/stock
  JS intact ✓; no Shop Pay/COD ✓; schemas valid ✓.

## Phase 4 — Collection + Search (2026-06-13)
- **`main-collection-minimal.liquid`** (active collection): removed Google Fonts link; fake-rating
  engine → `ds-doran-rating`; wishlist delegated to `ds-wishlist.js` (rescan after infinite-scroll
  append); Add CTA → `--grad-cta`; all pink → tokens; spinner SVG stroke set to concrete hex.
  Tag-pill filter retained (functional, mobile-friendly); richer Search & Discovery facets noted
  as OPEN-ITEM #7.
- **`main-search.liquid`** (active search): removed Google Fonts link; fake-rating engine →
  `ds-doran-rating`; wishlist delegated to global engine; search submit/Buy/empty-state CTAs →
  gradient; tokens throughout.
- **`main-list-collections-minimal.liquid`** (all collections): display-font titles, candy radius +
  shadow, card-title hover → candy-pink.
- Self-check: schemas valid ✓; ratings real-only ✓; no Google Fonts on these surfaces ✓;
  infinite scroll + cart sync intact ✓.

## Phase 5 — Account + policies (2026-06-13)
- New **`assets/ds-account.css`**: candy restyle for Dawn customer/policy/page templates —
  display-font headings, rounded candy inputs with focus ring, glossy gradient pill buttons,
  candy links, rounded order-history table, readable policy container. No structural changes.
- **`layout/theme.liquid`**: loads `ds-account.css` only when `request.page_type` is
  customers/policy/page; added `template-{{ request.page_type | handle }}` body class so
  page-scoped rules can target reliably.
- Self-check: scoped to `.customer`/`.shopify-policy__`/`.template-page` (no bleed) ✓;
  loaded only on relevant templates ✓; no Shop Pay/COD ✓.

## Phase 6 — Conversion + Wishlist (2026-06-13)
- **`douyin-wishlist.liquid`** (wishlist page): removed Google Fonts link; **removed JS fake-rating
  generator** (`product.id % 5` → "4.x") and the rating row — `/products/{handle}.js` has no Doran
  data, so no rating is shown here (cards link to PDP for real reviews); `removeWishlistItem` now uses
  `DSWishlist.remove` so header/bottom-nav counts stay in sync; tokens throughout. **This was the last
  fake-ratings offender — zero remain theme-wide.**
- **`main-cart-footer.liquid`** (cart page): removed Google Fonts link; checkout button → `--grad-cta`
  pill; totals/notes/discounts → candy tokens. Native dynamic-checkout buttons block left intact
  (Razorpay; no Shop Pay markup added).
- **`main-cart-items.liquid`** (cart page): primary `.button` → gradient pill (tertiary remove/info
  kept ghosted); line items, name/price hovers, qty selectors, search tray → candy tokens; body font tokenized.
- Cart-page upsell rail (`minimal-product-carousel`) + PDP Recommendations cover upsell/FBT intent;
  in-drawer upsell + combined-ATC FBT deferred (OPEN-ITEMS #11, #12).
- Self-check: 0 fake ratings theme-wide ✓; no Google Fonts on active surfaces ✓; cart sync JS intact ✓;
  no free-ship/COD/Shop Pay ✓; schemas valid ✓.

## Phase 7 — Performance + motion pass (2026-06-13)
- **Reduced-motion a11y guard** added to `ds-tokens.css`: a theme-wide
  `@media (prefers-reduced-motion: reduce)` block neutralizes decorative CSS animation/transition
  (heart pop, candy bounce, ghost-bag, pulse, spinners, hover scales, drawer slide).
- **`minimal-hero.liquid`**: autoplay now disabled under `prefers-reduced-motion` (JS guard).
- **Regression fix:** an earlier bulk recolor put `var()` into SVG `stop-color`/`stroke` presentation
  attributes (CSS vars aren't valid on SVG attributes → would render black). Fixed 5 gradient stops
  (heart-fill gradient) and 2 stroke attrs (spinner, empty-cart icon) back to concrete hex.
- Cleaned up harmless double-nested `var(--ds-font-body, var(--ds-font-body, …))` from re-runs.
- **Verified:** all section `{% schema %}` JSON valid; all `ds-*` assets/snippets exist and are
  referenced; PDP gallery first-image eager + `fetchpriority=high`, rest lazy; hero poster-first;
  below-fold imagery `loading="lazy"`; tokens/fonts tiny + early; no JS libraries added.
- **Final compliance audit (active surfaces):** no COD UI, no free-shipping messaging (only the
  hidden switch-ready bar + explanatory comments), no Shop Pay/Apple Pay/Google Pay, no Google Fonts,
  0 fabricated ratings, `localStorage` used only for `douyin_wishlist` (never cart/checkout).
- Note: `ds-motion.js` is wired + ready (IntersectionObserver reveal honoring reduced-motion); not
  retrofitted into the dense legacy custom sections (which already carry abundant motion) to avoid
  invisible-content edge cases — available for new `ds-` sections via `data-ds-reveal`.

## Upsell + SEO revamp (2026-06-13) — branch `feature/upsell-seo-revamp`

### SEO (structured data — "SEO first")
- **`snippets/ds-product-schema.liquid`** (new) rendered on the active PDP: **Product JSON-LD**
  (name, brand, images, sku, INR offers/AggregateOffer, real availability) + **BreadcrumbList**.
  `aggregateRating` emitted ONLY from real Doran data — never fabricated. This was the #1 SEO gap
  (the active PDP `main-product-minimal` previously had no structured data).
- **`main-collection-minimal.liquid`**: added **CollectionPage + BreadcrumbList** JSON-LD.
- **`ds-faq.liquid`** emits **FAQPage JSON-LD** (rich-result eligible).
- (Organization + WebSite + sitelinks SearchAction already shipped globally via `meta-tags.liquid`.)

### Upsells
- **`minimal-recommendations.liquid`**: new customizer settings — **Related vs Complementary**
  intent + **product count** (2–10). Flip to Complementary for true "bought together" (needs
  Search & Discovery product relationships).
- **`sections/ds-fbt.liquid`** (new): "Frequently Bought Together" on the PDP — anchor product +
  complementary picks, per-item checkboxes, live running total, single **Add selected to bag**
  (`/cart/add.js` items[]), then opens the cart drawer. Added to `templates/product.json`.
- **In-drawer upsell** (`minimal-cart-drawer.liquid`): sync-aware "Complete your routine" strip
  hydrated from `/recommendations/products.json`, excludes items already in bag, quick-add `+`,
  re-hydrates after the drawer's HTML refresh.

### Cart revamp
- **Drawer**: truthful **savings line** (real compare-at), upsell strip, **trust microcopy**
  (secure prepaid · authentic · pan-India). No COD/free-ship claims.
- **Cart page** (`main-cart-footer`): **savings banner** + 4-item **trust strip**.

### New homepage sections
- **`ds-trust-strip.liquid`** (new): editable USP row (authentic / secure prepaid / pan-India /
  easy returns), semantic `<ul>`. Added after the hero.
- **`ds-faq.liquid`** (new): accordion (`<details>`, zero-JS, a11y) + FAQPage schema. Added to homepage footer.

### Compliance
- No COD UI (FAQ only *answers* "do you offer COD?" with prepaid-only — honest + long-tail SEO),
  no free-shipping messaging (switch-ready bar still off), no Shop Pay/Apple/Google Pay, no
  fabricated ratings, all section schemas + templates valid.

## Bugfixes + cart revamp + speed (2026-06-13) — branch `fix/cart-pdp-speed`
- **Cart drawer rewrite (fixes "items not showing, only recs visible"):** the drawer now renders
  its line items **client-side from `/cart.js` on every open** (and on `cart:updated` / qty change),
  instead of relying on stale server HTML + fragile row-matching. Uses `/cart/change.js` (returns the
  updated cart) for instant qty/remove. Empty state, subtotal, discount-savings line, upsell, trust,
  and payment badges all driven from real cart state. Public fns (`openCartDrawer`, `closeCartDrawer`,
  `updateDrawerQty`, `dyDrawerQuickAdd`) preserved so other sections keep working.
- **Wishlist count now shows on load:** the bottom-nav badge is injected on `window.load` (after
  `ds-wishlist.js` had already booted on DOMContentLoaded), so an existing count wasn't shown until a
  toggle. Fix: the nav calls `dsWishlistRescan()` right after injecting + listens for `ds:wishlist:change`;
  `ds-wishlist.js` also re-syncs on `window.load`.
- **PDP desktop gallery zoom/alignment:** media slides were `flex: 0 0 100vw`, so inside the 54% desktop
  column the image overflowed / looked zoomed-in. Desktop now sizes slides to the column with a
  contained, centered image (`flex-basis:100%`, `object-fit:contain`, capped height).
- **Cart page revamp:** Dawn table → clean candy **cards** (grid-area layout, rounded media, candy
  qty pill, single total column), centered 760px column, **order-summary card** with savings banner +
  trust strip + payment badges. Dawn's `cart.js` AJAX qty/remove untouched.
- **Speed / instant nav:** replaced the `instant.page` CDN `<script>` (hardcoded SRI `integrity` hash
  that, if wrong, **blocks** the script → no prefetch) with self-hosted **`assets/ds-prefetch.js`** —
  prefetches internal links on hover (desktop) / touchstart (mobile) via event delegation (covers
  JS-injected mega-menu + bottom-nav category links). Skips cart/checkout/account, respects Save-Data/2g.

## Brands revamp + Shop by Concern (2026-06-13) — branch `feature/brands-concern`
- **`douyin-brands.liquid` revamp:** candy tiles (cream/white surface, gradient ring + pop on hover),
  **gradient initial-letter chip** when no logo is uploaded, optional **brand-name caption** under tiles
  (recognition + SEO), and a new per-brand **Link** setting (link to a brand collection; falls back to
  search by name). Renamed section to "Shop by Brand", up to 16 blocks.
- **`ds-collection-tiles.liquid` (new) — "Shop by Concern":** editable image tiles with gradient label
  overlay, 3/4/5-col desktop (2-col mobile), collection picker (image defaults to the collection image),
  optional subtitle, gradient placeholder until images are added. SEO-friendly links into concern collections.
- **Homepage (`index.json`):** added 4 more brand slots (Florasis, Judydoll, INTO YOU, Joocyee — rename/
  replace with your real brands + upload logos) with brand names on; added **Shop by Concern** section after
  brands; **reordered** so Shop by Category sits right after the trust strip (fastest browse path).

## Fine-tune to real catalog (2026-06-13)
- Store has no bestsellers/concern/brand collections — retuned the homepage to use ONLY collections
  that exist so nothing links to a dead/empty page:
  - **Reverted** the 4 speculative brands (Florasis/Judydoll/INTO YOU/Joocyee) → kept the real four
    (Gege Bear, Cappuvini, Herorange, YSL). Brands use the search-by-name fallback (no brand collections needed).
  - **Repurposed "Shop by Concern" → "Shop by Category"** pointing at the real collections
    (skin-care / face-makeup / eye-make-up / lip-makeup-1) reusing the existing curated category images,
    as premium image tiles. Removed the small category circles from the homepage order (kept the section
    available) so categories aren't shown twice.
- Homepage order now: Hero → Trust → Shop by Category (tiles) → New Arrivals rail → Shop by Brand →
  Trending rail → FAQ. The `ds-collection-tiles` / `ds-faq` / `ds-trust-strip` sections remain reusable
  for when concern/bestseller collections are created later.
