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
