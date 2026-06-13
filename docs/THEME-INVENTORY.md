# Theme Inventory — Douyin Shop (Dawn, heavily customized)

> **Source of truth = the template JSON + layout, NOT filenames.** This theme has
> many orphan/legacy Dawn sections plus a parallel set of custom `minimal-*` /
> `douyin-*` sections that actually power the live store. The BUILD-PLAN's
> proposed `ds-*` section names mostly **do not exist** — the real work is to
> restyle the **active custom sections** in place (never duplicate them).
>
> Generated 2026-06-13 from `templates/*.json`, `sections/*-group.json`, and `layout/theme.liquid`.

## How rendering actually wires up (layout/theme.liquid)

`layout/theme.liquid` does **not** use Dawn's `header-group`. It renders custom
chrome directly:

| Slot | What's rendered | File |
|---|---|---|
| Cart drawer snippet | `{% render 'cart-drawer' %}` — only if `cart_type == 'drawer'` | `snippets/cart-drawer.liquid` — **INACTIVE** (`cart_type` is `notification`) |
| Header | `{% section 'minimal-header' %}` | **`sections/minimal-header.liquid`** ✅ ACTIVE |
| Footer | `{% sections 'footer-group' %}` | see footer-group below |
| Cart drawer (real) | `{% section 'minimal-cart-drawer' %}` (always) | **`sections/minimal-cart-drawer.liquid`** ✅ ACTIVE |
| Bottom nav | `{% render 'douyin-mobile-nav' %}` | **`snippets/douyin-mobile-nav.liquid`** ✅ ACTIVE |

`header-group.json` (announcement-bar + Dawn `header`) is **never rendered** →
those files are orphan.

## Active section files by surface

| Surface | Template | ACTIVE section(s) → file |
|---|---|---|
| **Header** | layout | `minimal-header.liquid` |
| **Cart drawer** | layout | `minimal-cart-drawer.liquid` |
| **Bottom nav** | layout | `snippets/douyin-mobile-nav.liquid` |
| **Footer** | `footer-group.json` | `minimal-footer.liquid` (Dawn `footer` present but **disabled**) |
| **Homepage** | `index.json` | `minimal-hero.liquid`, `divider.liquid` (×several), `product-minimal-car2.liquid` (New Arrivals), `douyin-brands.liquid` (Top Brands), `minimal-product-carousel.liquid` (Trending), `minimal-categories.liquid` (Shop by Category). `multicolumn` present but **disabled**. |
| **PDP** | `product.json` | `main-product-minimal.liquid` (Dawn `main-product` is **orphan**), `minimal-recommendations.liquid` (You May Also Like) |
| **Cart page** | `cart.json` | `main-cart-items.liquid`, `main-cart-footer.liquid`, `minimal-product-carousel.liquid` (upsell rail), `apps` (Koin) |
| **Collection** | `collection.json` | `main-collection-minimal.liquid` (Dawn `main-collection-product-grid` is **orphan**). `main-collection-banner` present but **disabled**. |
| **All collections** | `list-collections.json` | `main-list-collections-minimal.liquid` (`main-list-collections` is **orphan**) |
| **Search** | `search.json` | `main-search.liquid` + `snippets/predictive-search.liquid` |
| **Wishlist** | `page.wishlist.json` | `douyin-wishlist.liquid` (Dawn `main-page` present but **disabled**) |
| **Page (generic/contact)** | `page.json`, `page.contact.json`, `page.games.json` | `main-page.liquid` (+ `contact-form.liquid` on contact) |
| **Loyalty LP** | `page.essential-loyalty.json` | `essential-loyalty-landing-page.liquid` + Essential Loyalty app blocks |
| **Blog/Article** | `blog.json`, `article.json` | `main-blog.liquid`, `main-article.liquid` |
| **404** | `404.json` | `main-404.liquid` |
| **Customer account** | `customers/*.json` | `main-account`, `main-login`, `main-register`, `main-addresses`, `main-order`, `main-activate-account`, `main-reset-password` |

## ORPHAN sections (present on disk, NOT used by any active template — DO NOT edit/delete)

- `header.liquid`, `announcement-bar.liquid` — Dawn header-group, not rendered
- `footer.liquid` — disabled in footer-group
- `cart-drawer.liquid` (section) + `snippets/cart-drawer.liquid` — `cart_type` is `notification`, not `drawer`
- `main-product.liquid` — Dawn PDP, replaced by `main-product-minimal`
- `main-collection-product-grid.liquid` — replaced by `main-collection-minimal`
- `main-list-collections.liquid` — replaced by `main-list-collections-minimal`
- `minimal-marquee.liquid`, `minimal-video.liquid` — not placed in any template
- `douyin-memory-game.liquid`, `douyin-rewards-hub.liquid`, `douyin-spin-wheel.liquid` — not placed (page.games uses `main-page`)
- **Dawn library (valid presets, just not placed):** `collage`, `slideshow`, `image-banner`, `image-with-text`, `featured-product`, `featured-collection`, `featured-blog`, `rich-text`, `multirow`, `multicolumn`, `video`, `collapsible-content`, `collection-list`, `newsletter`, `email-signup-banner`, `quick-order-list`, `bulk-quick-order-list`, `related-products`, `pickup-availability`, `custom-liquid`, `apps`, `page`, `main-product-minimal` variants

## Constraint flags found during audit

- 🚩 **FAKE RATINGS** in `product-minimal-car2.liquid` (and likely siblings): a
  "SMART RATING ENGINE" reads `custom.fake_rating`/`custom.fake_review_count` and,
  failing that, **generates** `"4.x"` ratings + `math_seed*17+34` review counts.
  This **violates** CLAUDE.md ("real per-product Doran data, never hardcode/repeat
  placeholder counts"). Redesign must make ratings render **only** from real Doran
  metafields (`doran.prAvgRating` / `doran.prReviewCount`) and hide the widget when
  there's no real data.
- 🚩 Hardcoded brand colors (`#FF1493`, `#FF69B4`) and `'Inter'` font in inline
  `<style>` blocks across custom sections → migrate to `ds-tokens.css` vars.
- 🚩 Wishlist logic duplicated inline (`localStorage 'douyin_wishlist'`,
  `window.toggleDouyinHeart`) per section → centralize in `ds-wishlist.js`
  (keep the `douyin_wishlist` key + `toggleDouyinHeart` name for compatibility).
- `cart_type` is `notification` (not `drawer`) in `settings_data.json`. The active
  drawer is the custom `minimal-cart-drawer` section, rendered unconditionally.
  We do **not** change settings_data (live data).
