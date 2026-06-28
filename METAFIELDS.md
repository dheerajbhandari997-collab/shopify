# METAFIELDS.md — metafields & custom data the theme reads

This original build reads **no custom metafields** for core behavior. All content comes
from standard Shopify objects (`product`, `collection`, `cart`, `customer`, `blog`,
`article`, `page`) and from section/theme settings. Everything editable is exposed through
the theme editor or `config/settings_schema.json`.

## Line-item properties (not metafields)

| Key | Where | Purpose |
| --- | --- | --- |
| `_freegift` | cart line item property | Display-only. When a line carries `properties._freegift` (or `final_price == 0`), the cart drawer and cart page render the red **FREEGIFT** chip. **No** functional auto-add. A Shopify Function (cart transform / automatic discount) or a gift app is where the gift would actually be added and zero-priced — see the marked comment in `snippets/cart-drawer.liquid` and `sections/main-cart.liquid`. |

## Optional metafields you may add later (not required)

These are natural extension points if you want richer PDPs. None are referenced yet, so
adding them is safe and non-breaking:

- `product.metafields.custom.short_description` (single line text) — could replace the
  truncated description line on the product page.
- `product.metafields.custom.ingredients` / `.how_to_use` (rich text) — could feed the
  product accordions instead of per-block text.

If you wire any of these up, document the namespace/key/type here.
