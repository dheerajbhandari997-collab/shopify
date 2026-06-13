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
