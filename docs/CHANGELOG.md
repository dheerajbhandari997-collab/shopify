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
