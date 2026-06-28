/* product-form.js — shared variant resolution + AJAX add-to-cart.
   Used by the product page (main-product) and quick view. */
(function () {
  'use strict';
  const routes = (window.theme && window.theme.routes) || {};
  const strings = (window.theme && window.theme.strings) || {};

  /* ---- <variant-radios>: resolve selection, update price/availability/media -- */
  class VariantRadios extends HTMLElement {
    connectedCallback() {
      try {
        this.variants = JSON.parse(this.querySelector('[data-variant-json]').textContent);
      } catch (e) {
        this.variants = [];
      }
      this.idInput = this.querySelector('[data-variant-id]');
      if (this.idInput) this.idInput.name = 'id'; // enable submission (replaces noscript select)
      this.addEventListener('change', () => this.onChange());
      this.updateState(this.currentVariant());
    }

    selectedOptions() {
      return Array.from(this.querySelectorAll('input[type="radio"]:checked')).map((r) => r.value);
    }

    currentVariant() {
      const selected = this.selectedOptions();
      if (selected.length === 0) {
        return this.variants.find((v) => v.available) || this.variants[0];
      }
      return this.variants.find((v) =>
        v.options.every((opt, i) => opt === selected[i])
      );
    }

    onChange() {
      const variant = this.currentVariant();
      // reflect selected value in each legend
      this.querySelectorAll('input[type="radio"]:checked').forEach((r) => {
        const pos = r.dataset.optionPosition;
        const label = this.querySelector(`[data-option-selected="${pos}"]`);
        if (label) label.textContent = r.value;
      });
      this.updateState(variant);
      this.dispatchEvent(new CustomEvent('variant:change', { bubbles: true, detail: { variant } }));
    }

    updateState(variant) {
      const form = this.closest('form') || document;
      if (!variant) {
        if (this.idInput) this.idInput.value = '';
        this.toggleButton(form, false, strings.unavailable || 'Unavailable');
        return;
      }
      if (this.idInput) this.idInput.value = variant.id;

      // price
      const root = this.closest('[data-product-root]') || document;
      const amount = root.querySelector('[data-price-amount]');
      if (amount && window.theme.utils) amount.textContent = window.theme.utils.formatMoney(variant.price);
      const compare = root.querySelector('[data-compare-amount]');
      if (compare && window.theme.utils) {
        if (variant.compare_at_price && variant.compare_at_price > variant.price) {
          compare.textContent = window.theme.utils.formatMoney(variant.compare_at_price);
          compare.closest('.price')?.classList.add('price--on-sale');
        } else {
          compare.closest('.price')?.classList.remove('price--on-sale');
        }
      }

      this.toggleButton(form, variant.available, variant.available ? (strings.addToCart || 'Add to cart') : (strings.soldOut || 'Sold out'));
    }

    toggleButton(scope, enabled, text) {
      const btn = scope.querySelector('[data-add-to-cart]');
      if (!btn) return;
      btn.disabled = !enabled;
      const label = btn.querySelector('[data-add-to-cart-text]') || btn;
      label.textContent = text;
    }
  }
  if (!customElements.get('variant-radios')) customElements.define('variant-radios', VariantRadios);

  /* ---- <product-form>: AJAX add to cart ----------------------------------- */
  class ProductForm extends HTMLElement {
    connectedCallback() {
      this.form = this.querySelector('form');
      if (!this.form) return;
      this.button = this.querySelector('[data-add-to-cart]');
      this.form.addEventListener('submit', (e) => this.onSubmit(e));

      // 1+1 bundle: a bundle radio sets the quantity and toggles the line property.
      const bundle = this.querySelector('[data-bundle]');
      if (bundle) {
        const qtyInput = this.querySelector('[data-qty-input]');
        const prop = this.querySelector('[data-bundle-property]');
        bundle.addEventListener('change', (e) => {
          const r = e.target.closest('input[type="radio"]');
          if (!r) return;
          if (qtyInput) {
            qtyInput.value = parseInt(r.dataset.bundleQty, 10) || 1;
            qtyInput.dispatchEvent(new Event('change', { bubbles: true }));
          }
          if (prop) prop.disabled = r.value !== 'bogo';
        });
      }
    }

    onSubmit(e) {
      e.preventDefault();
      if (this.button) { this.button.classList.add('is-loading'); this.button.disabled = true; }

      const formData = new FormData(this.form);
      formData.append('sections', 'cart-drawer');
      formData.append('sections_url', window.location.pathname);

      fetch((routes.cart_add_url || '/cart/add') + '.js', {
        method: 'POST',
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: formData
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.status) { // error (e.g. sold out)
            this.showError(data.description || data.message);
            return;
          }
          // fetch updated cart for sections + counts
          return fetch((routes.cart_url || '/cart') + '.js')
            .then((r) => r.json())
            .then((cart) => {
              document.dispatchEvent(new CustomEvent('cart:added', { detail: { cart, trigger: this.button } }));
            });
        })
        .catch(() => this.showError('Something went wrong.'))
        .finally(() => {
          if (this.button) { this.button.classList.remove('is-loading'); this.button.disabled = false; }
        });
    }

    showError(message) {
      let el = this.querySelector('[data-form-error]');
      if (!el) return;
      el.textContent = message;
      el.hidden = false;
    }
  }
  if (!customElements.get('product-form')) customElements.define('product-form', ProductForm);
})();
