# Open Items (🔶) — Douyin Shop redesign

Things stubbed/deferred during the autonomous build that need owner input or an
external asset. Each has a sensible stub + `TODO(ds-open)` marker in code.

| # | Item | Status / Stub | Where | Needs from owner |
|---|---|---|---|---|
| 1 | **Self-hosted fonts** (Fredoka display, Nunito body, woff2) | `ds-fonts.css` ships `@font-face` blocks pointing at `assets/fonts/*.woff2` **commented-ready**, with a robust system fallback stack active now. No external font fetch (perf/offline safe). | `assets/ds-fonts.css` | Provide Latin-subset woff2 files (Fredoka 500/600, Nunito 400/700) → drop in `assets/fonts/`, uncomment `@font-face`. |
| 2 | **Clean logo SVG** | Footer uses an uploaded SVG (`Untitled_design_…svg`); header uses shop name/logo setting. Left as-is. | `minimal-header.liquid`, `minimal-footer.liquid` | Final brand logo SVG (mono + color). |
| 3 | **Real Doran review data** | Cards/PDP now render rating **only** from `doran.prAvgRating`/`prReviewCount`. Fake-rating fallback removed. If Doran metafields are empty, the rating block is hidden (no placeholder). | `product-minimal-car2`, `minimal-product-carousel`, `main-product-minimal`, `minimal-recommendations`, `card-product` | Confirm Doran installed + metafield namespace; populate real reviews. |
| 4 | **Product tagging / metafields** | PDP dual-mode keys off `product.type`/tags `makeup`/`skincare`/`fragrance`; shade swatches off `shade.swatch`; countdown off `countdown.end`. Code degrades gracefully if absent. | `main-product-minimal.liquid` | Complete tagging + metafield population. |
| 5 | **Rewards / loyalty app** | Essential Loyalty app already embedded on `page.essential-loyalty`. Bottom-nav/menu links left to existing pages. | `page.essential-loyalty.json` | Confirm Essential Loyalty is the chosen rewards app + final program copy. |
| 6 | **Post-purchase upsell** | Out of pure-theme scope (needs checkout/app extension). Not implemented. | — | Choose post-purchase app/extension. |
| 7 | **Search & Discovery filters** | Collection facets restyled; rely on Search & Discovery app + metafields (shade/skin-concern/rating). | `main-collection-minimal`, `facets` | Confirm app installed + filter config. |
| 8 | **Dynamic checkout ("Buy it now")** | Enabled via `show_dynamic_checkout` in buy-buttons (Razorpay prepaid). No Shop Pay assumptions. | `main-product-minimal.liquid` | Confirm dynamic checkout enabled in theme settings (live). |
| 9 | **"Playground" / games tab** | `douyin-*-game` sections exist but are orphan; not wired into nav for v1. | — | Decide v1 vs later for Playground. |
| 10 | **GST display rule** | Prices shown as Shopify `money` (INR, store taxes config). No custom GST line added. | global | Confirm exact GST-inclusive display copy. |
| 11 | **In-drawer cart upsell** | ✅ **DONE.** `minimal-cart-drawer` now renders a sync-aware "Complete your routine" strip (hydrated from `/recommendations/products.json`, excludes items already in bag, quick-add `+`). Survives the drawer's `innerHTML` refresh. | `minimal-cart-drawer.liquid` | — |
| 12 | **Dedicated FBT ("frequently bought together")** | ✅ **DONE.** New `sections/ds-fbt.liquid` on the PDP — anchor product + complementary picks, per-item checkboxes, live total, single **Add selected to bag** (`/cart/add.js` items[]). | `ds-fbt.liquid` | Merchandise complementary sets in **Search & Discovery → Product relationships** (else it falls back to related). |
| 13 | **Complementary recommendation data** | PDP "You May Also Like" now has a customizer toggle **Related vs Complementary**, and the FBT block uses complementary intent. Both need product relationships configured to be meaningful. | `minimal-recommendations.liquid`, `ds-fbt.liquid` | Set up **Search & Discovery → Product relationships** (complementary products per product). |
| 14 | **FAQ content** | New SEO `ds-faq` section ships sensible default Q&As (authentic, delivery, prepaid/COD, secure, returns) with **FAQPage JSON-LD**. | `ds-faq.liquid` (homepage) | Review/expand the FAQ copy for your exact policies. |

## Hard rules being enforced (from CLAUDE.md)
- Razorpay **prepaid only** — no COD messaging anywhere.
- **No** Shop Pay / Apple Pay / Google Pay code paths. Use "Buy it now" dynamic checkout.
- **No** free-shipping messaging. Cart progress bar off but switch-ready.
- Real per-product Doran ratings only.
- Candy/kawaii tokens, transform/opacity motion, `prefers-reduced-motion` honored.
- Do **not** publish/push live or edit `config/settings_data.json` (live data).
