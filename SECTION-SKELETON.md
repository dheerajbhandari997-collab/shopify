# SECTION-SKELETON.md — build order & file checklist

Original theme build. Work top-to-bottom; each item is its own fresh file (no reference-theme code).
Tokens come from `base.css` / `TOKENS-MEASURED.md`. Verify each milestone against the screenshots
and the live-captured behavior in `CLAUDE.md` before moving on. Run `shopify theme check` after each.

## Milestone 0 — foundation
- [ ] `assets/base.css` — tokens + reset (provided; extend as needed)
- [ ] `layout/theme.liquid` — doc head, font loading (Tenor Sans / DM Sans / Inter via Google), `{{ content_for_header }}`, section group includes
- [ ] `locales/en.default.json` — all copy strings
- [ ] `config/settings_schema.json` — typography, colors, layout, header, footer, cart, product, badges (per CLAUDE.md §8)
- [ ] `config/settings_data.json` — seed defaults matching the measured tokens

## Milestone 1 — global furniture
- [ ] `sections/announcement-bar.liquid` — "Exclusive Beauty Deals – Limited Time Only!", editable, optional rotation
- [ ] `sections/header.liquid` — nav (Home, Face▾, Eye▾, Lip▾, Perfume, Skin-care, Contact), center logo, search/account/cart(+count); sticky; transparent-over-hero
- [ ] `snippets/mega-menu.liquid` — dropdown/mega panel for Face/Eye/Lip
- [ ] `sections/mobile-nav-drawer.liquid` — hamburger drawer (accordion submenus)
- [ ] `sections/mobile-tab-bar.liquid` — fixed bottom bar: Home/Menu/Search/Shop/Cart/Account (≤ mobile only)
- [ ] `snippets/cart-drawer.liquid` + `assets/cart-drawer.js` — `<cart-drawer>` web component, free-ship `<progress-bar>`, line items, note, totals, View cart/Check out
- [ ] `sections/footer.liquid` — GLOW IN YOUR INBOX newsletter, skin quote, footer menus, marquee, © line
- [ ] `snippets/marquee.liquid` — reusable scrolling strip (footer + home promo), reduced-motion safe

## Milestone 2 — shared components
- [ ] `snippets/product-card.liquid` — rounded image (25px), SALE(white)/SOLDOUT(black) badge, QUICK VIEW on hover, title, price+compare-at
- [ ] `snippets/price.liquid` — compare-at strike (#ddd), "From ₹X", sold-out, unit price (money filters only)
- [ ] `snippets/badge.liquid`, `snippets/quantity-input.liquid`, `snippets/accordion.liquid`, `snippets/icon.liquid` (SVG sprite)
- [ ] `assets/quick-view.js` + `snippets/quick-view-drawer.liquid` — drawer reusing product form

## Milestone 3 — home
- [ ] `templates/index.json`
- [ ] `sections/hero.liquid` — full-bleed image, outline-effect headline, Shop Now (arrow + pill)
- [ ] `sections/rich-text.liquid` — intro / section subhead
- [ ] `sections/category-grid.liquid` — "Self-Care Starts Here"
- [ ] `sections/promo-marquee.liquid` — "Up to 50% Off … Your Glow Essentials"
- [ ] `sections/featured-collection.liquid` — "HYDRATION HEROES" carousel
- [ ] `sections/feature-list.liquid` — "Reveal Smoother, Brighter Skin…" image + features
- [ ] `sections/product-grid.liquid` — "Beauty Deals You'll Love"
- [ ] `sections/featured-product.liquid` — "Floral Fresh" with swatches + add-to-cart
- [ ] `sections/promo-blocks.liquid` — lilac / sand "Self-Care" + "Nature's touch" blocks

## Milestone 4 — collection
- [ ] `templates/collection.json`
- [ ] `sections/collection-banner.liquid` — dark hero, title + description
- [ ] `sections/collection-grid.liquid` — Filter pill, Grid 4/8 toggle, product cards, pagination
- [ ] `snippets/facets.liquid` — Shopify `collection.filters` panel/drawer
- [ ] `assets/grid-toggle.js` — density switch (persist to localStorage)
- [ ] `assets/facets.js` — async filter updates + URL sync

## Milestone 5 — product
- [ ] `templates/product.json`
- [ ] `sections/main-product.liquid` — gallery (arrows 48px + thumbs), accordions (International Shipping open, Natural Beauty, Pure Ingredients), title/price/Shipping, variant pills (radio+label, selected=black 10px), qty, urgency, trust row, Add to cart + Buy it now, social share
- [ ] `assets/product-form.js` — progressive-enhancement POST to `/cart/add`, opens cart drawer
- [ ] `sections/related-products.liquid` — recommendations API

## Milestone 6 — cart
- [ ] `templates/cart.json`
- [ ] `sections/main-cart.liquid` — empty state (basket icon, "YOUR CART IS EMPTY", Continue shopping) + filled (SHOPPING BAG, line items, Order summary card with free-ship bar, special instructions, estimate shipping, subtotal, grand total, Check out)
- [ ] `assets/cart.js` — AJAX qty/remove, free-ship progress, note

## Milestone 7 — search & the rest
- [ ] `templates/search.json` + `sections/main-search.liquid` — SEARCH RESULTS, input + CLEAR, N results, Filter, Grid 4/6/8
- [ ] `assets/predictive-search.js` + `snippets/predictive-search.liquid` — overlay (term, Clear, Suggestions chips w/ highlight, Products grid)
- [ ] `templates/page.json`, `templates/page.contact.json`
- [ ] `templates/404.json`, `templates/list-collections.json`, `templates/blog.json`, `templates/article.json`
- [ ] `templates/customers/*` (login, register, account, order, addresses, reset, activate)
- [ ] `templates/password.json`, `templates/gift_card.liquid`

## Milestone 8 — QA pass
- [ ] Cross-check every screen vs screenshots (desktop + mobile)
- [ ] `shopify theme check` clean
- [ ] a11y: keyboard nav for menu/drawer/search, focus states, alt text, ARIA on `<cart-drawer>`/quick-view
- [ ] Perf: lazy-load images, deferred JS, no CLS
- [ ] All copy in locales; all colors/fonts/toggles in settings
- [ ] Summary: what matches design intent, original choices, every `TODO(confirm)`
