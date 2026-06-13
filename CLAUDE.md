# CLAUDE.md — Douyin Shop Theme

Project instructions for Claude Code. Read this first, then `docs/PRD.md` (full spec) and `docs/BUILD-PLAN.md` (section/block map) before making changes.

## What this is
Mobile-first revamp of a customized **Shopify Dawn** theme for **Douyin Shop** — a curated **Asian-beauty** store (K/J/C-beauty: makeup, skincare, fragrance) for the **India** market. Goals: blazing-fast mobile, a **Y2K candy + Gen-Z kawaii** aesthetic, and an aggressive prepaid-only conversion funnel.

## Hard constraints (do not violate)
- **Platform:** Shopify Online Store 2.0, Dawn base. Keep everything **section/block-based and editable** in the customizer.
- **Payments:** Razorpay, **prepaid only (no COD)**. **No Shop Pay / Apple Pay / Google Pay** (require Shopify Payments). Use Shopify's **"Buy it now"** dynamic checkout instead — never add code assuming Shop Pay exists.
- **Reviews:** **Doran** app via its Liquid snippets (e.g. `doran-rating-widget`). Use **real per-product** rating data — never hardcode/repeat placeholder counts.
- **Shipping:** paid (Speed Post ₹80 / Delhivery ₹100), **no free shipping in v1**. Do not display "free shipping" messaging. Cart free-ship progress bar is **off but switch-ready**.
- **Currency:** INR (₹), GST-inclusive display.

## Brand tokens (define in `assets/ds-tokens.css`)
```
--candy-pink:#FF4FA3; --electric-lilac:#A66CFF; --cyber-aqua:#5CE1E6;
--pop-yellow:#FFD93D; --cream:#FFF6FB; --grape-ink:#2B1A2E;
```
- CTAs: glossy pink→lilac gradient, rounded-full, soft shadow.
- Fonts: **Fredoka** (display), **Nunito** (body) — self-hosted woff2, `font-display:swap`, Latin subset, preload hero weight.
- Radii 16–24px; soft shadows; sticker/blob accents in CSS/SVG (never raster).

## Performance rules (best-practice CWV)
- Targets: Lighthouse mobile ≥90, LCP <2.5s, INP <200ms, CLS <0.1.
- Images: Shopify `image_url` + `srcset`/`sizes`, `loading="lazy"` below fold, explicit width/height. Prefer webp. Hero is poster-first; defer video.
- JS: defer/async, no heavy libraries, minimal vanilla JS. Audit & remove legacy custom scripts.
- Keep third-party (incl. Doran reviews list) lazy/below-fold.

## Motion rules ("lots of playful motion," safely)
- Animate **only transform/opacity**. Trigger via `IntersectionObserver` (`assets/ds-motion.js`).
- Respect `prefers-reduced-motion`. Reserve space for animated/lazy elements (protect CLS).
- No JS animation libraries. Bouncy easing for the candy feel.

## File conventions
- Custom sections/snippets/assets are prefixed **`ds-`** (e.g. `sections/ds-hero-carousel.liquid`). Modified Dawn files keep their original names.
- One concern per file. Section settings/blocks defined in each section's `{% schema %}`.
- CSS: per-component files imported where used; tokens centralized in `ds-tokens.css`. No inline styles for theming.
- No `localStorage` misuse — it's fine for the wishlist (`ds-wishlist.js`); never use it for cart/checkout state.

## Key Shopify mechanisms
- Filters & predictive search → **Search & Discovery** app + metafields/tags.
- Shade swatches → `shade.swatch` metafield; skin concern → `skin.concern`; countdown → `countdown.end`.
- FBT / related / cart upsell → **Product Recommendations API**.
- Bundles → **Shopify Bundles**.
- PDP dual-mode → product `type`/tags: `makeup` / `skincare` / `fragrance`.

## Workflow / commands
- Local preview: `shopify theme dev` (Shopify CLI).
- Work in a branch; commit per phase (see BUILD-PLAN §8).
- Don't push to live/publish without explicit confirmation.

## Definition of done (per module)
Editable in customizer · on-brand (tokens/motion) · mobile-first · meets perf budget · no Shop Pay/COD/free-shipping assumptions · Doran ratings real.

## Open items to ask the owner before relevant phase (🔶)
Clean logo SVG · GST display rule · rewards app name · post-purchase upsell tool · hero SKUs/featured bundle · product tagging completeness · "Playground" tab (v1 vs later).

## Order of work
Foundation → Global → Homepage → PDP → Collection → Account/policies → Conversion+Wishlist → Performance pass. See `docs/BUILD-PLAN.md`.
