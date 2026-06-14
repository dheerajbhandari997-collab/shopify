# Mochi — a Y2K candy / kawaii Shopify theme

Mochi is a fast, mobile-first Shopify (Online Store 2.0) theme with a playful
Y2K-candy / Gen-Z-kawaii aesthetic — soft pink→lilac gradients, rounded shapes,
gentle motion. Built for beauty, skincare, fashion, and lifestyle stores.

Built on Shopify's open-source **Dawn** theme (MIT licensed) and tuned for
performance, accessibility, and SEO.

## Highlights
- **Mobile-first** product, collection, cart, and search experiences
- **Candy design system** — colours, radii, shadows, gradients, and typography
  centralised in `assets/ds-tokens.css` (edit once, restyle everywhere)
- **Fly-to-cart** animation that targets whichever cart icon is on screen
- **Curated homepage sections** — hero carousel, product bundle, brand showcase,
  category tiles, product carousels, FAQ
- **Review-app agnostic** star ratings via Shopify's standard `reviews.rating`
  metafields (works with Judge.me, Loox, Stamped, Shopify's own, …)
- **SEO-ready** — Product / Breadcrumb / Organization / FAQ JSON-LD, Open Graph
  + Twitter cards, merchant-listing structured data (shipping + returns)
- **Accessible** — labelled controls, AA-contrast text, reduced-motion support
- **Performance** — deferred scripts, responsive images, self-hosted fonts
- **No third-party app required** — works out of the box; add your own apps freely

## Requirements
- A Shopify store (Online Store 2.0)
- No paid apps required. Optional: a review app that syncs Shopify's standard
  rating metafields if you want star ratings on cards.

## Quick install
1. Download the theme `.zip` (see the Packaging notes in `docs/SETUP.md`).
2. Shopify admin → **Online Store → Themes → Add theme → Upload zip file**.
3. Click **Customize** to set your logo, colours, menus, and section content.

See **[docs/SETUP.md](docs/SETUP.md)** for the full setup guide.

## What's included
```
assets/        styles, scripts, fonts, icons
config/        theme settings schema + defaults
layout/        theme.liquid, password.liquid
locales/       translations
sections/      page + homepage sections
snippets/      reusable partials
templates/     page templates (index, product, collection, cart, …)
docs/          setup guide
```

## Configuration
Everything is editable in the Shopify theme customizer — no code needed:
- **Brand colours / fonts** → Theme settings
- **Homepage content** → Customize the *Home* template (hero, bundle, brands, …)
- **Payment badges** → auto-detected from your enabled payment methods
- **SEO / merchant listings** → Theme settings → *SEO — Merchant listings*

## Credits & license
Built on [Dawn](https://github.com/Shopify/dawn) by Shopify, MIT licensed.
Mochi is distributed under the MIT license — see [LICENSE.md](LICENSE.md).
