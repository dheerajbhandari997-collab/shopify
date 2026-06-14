# Mochi — Setup Guide

Welcome! This guide walks you through installing and configuring the Mochi theme.
Everything below is done in the Shopify theme **Customizer** — no code required.

---

## 1. Install

1. In Shopify admin go to **Online Store → Themes**.
2. **Add theme → Upload zip file** and choose the Mochi `.zip`.
3. Once uploaded, click **Customize** (don't publish until you're happy).

> Tip: keep your current theme live while you set Mochi up on an unpublished copy.

---

## 2. Brand basics (Theme settings)

Open **Customize → Theme settings**:

- **Logo** — upload your logo; set the desired width.
- **Colors** — the candy palette lives in the colour schemes. To re-skin the
  whole theme, the core brand variables are in `assets/ds-tokens.css`
  (`--candy-pink`, `--electric-lilac`, `--cyber-aqua`, `--pop-yellow`,
  `--cream`, `--grape-ink`). Change those six and the theme follows.
- **Typography** — Mochi ships with rounded display + body fonts. Pick any
  Shopify fonts you like under Typography.
- **Favicon** — upload under Theme settings.
- **Social links** — add your profiles; the footer icons appear automatically.

---

## 3. Homepage content

Customize the **Home** template. Mochi includes these sections — add, remove,
reorder, or hide any of them:

| Section | What it does |
|---|---|
| Hero carousel | Full-width slides with image + link (add your own banners) |
| Product bundle | Pick up to 5 products; shows a set price + saving |
| Brand showcase | Logo tiles linking to brand collections |
| Category tiles | Image tiles linking to collections |
| Product carousels | Sliders pulling from a collection you choose |
| FAQ | Accordion of common questions (great for SEO) |

> The theme ships with **blank** content so it installs cleanly. Add your own
> images, products, and collections in each section.

---

## 4. Payments

The payment badges in the footer/cart **auto-detect** the payment methods you've
enabled in **Settings → Payments**. There's nothing to configure — they always
match your store and country.

---

## 5. Star ratings & reviews

Mochi reads **Shopify's standard review metafields** (`reviews.rating` /
`reviews.rating_count`), so it works with any review app that syncs them
(Judge.me, Loox, Stamped, Yotpo, Shopify's own, …).

1. Install your preferred review app.
2. In that app, enable **"sync ratings to Shopify metafields"** (wording varies).
3. Star ratings then appear automatically on product cards, carousels, search,
   and the product page — and in Google rich results.
4. To show the full review widget on the product page, add your review app's
   block to the **product template** in the Customizer.

If no review data exists, ratings simply don't render (never fake stars).

---

## 6. SEO

- Structured data (Product, Breadcrumb, Organization, FAQ) is built in.
- Set shipping/return details under **Theme settings → SEO — Merchant listings**
  (shipping rate, country, delivery days, return window). These power Google's
  merchant-listing rich results.
- Titles, meta descriptions, Open Graph, and Twitter cards are generated
  automatically; edit per-page SEO in each product/page's admin.

---

## 7. Navigation & menus

Create menus in **Online Store → Navigation**, then assign them in the header
and footer sections of the Customizer.

---

## 8. Packaging / exporting the theme

To distribute or back up the theme: **Online Store → Themes → ⋯ → Download
theme file**. Shopify emails you a `.zip` ready to share or re-upload.

---

## Credits & license

Mochi is built on Shopify's **Dawn** theme and distributed under the MIT license
(see `LICENSE.md`). You're free to use, modify, and sell it under those terms.
