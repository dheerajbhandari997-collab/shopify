/* cart-drawer.js — <cart-drawer> web component with AJAX cart updates */
(function () {
  'use strict';

  const routes = (window.theme && window.theme.routes) || {};
  const a11y = (window.theme && window.theme.a11y) || {};
  const utils = (window.theme && window.theme.utils) || {};
  const SECTION_ID = 'cart-drawer';

  class CartDrawer extends HTMLElement {
    constructor() {
      super();
      this.backdrop = document.querySelector('[data-cart-backdrop]');
      this.lastTrigger = null;
      this.noteTimer = null;
    }

    connectedCallback() {
      this.addEventListener('click', this.onClick.bind(this));
      this.addEventListener('change', this.onChange.bind(this));
      this.addEventListener('input', this.onInput.bind(this));

      if (this.backdrop) this.backdrop.addEventListener('click', () => this.close());
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.classList.contains('is-open')) this.close();
      });

      document.addEventListener('cart-drawer:open', (e) => this.open(e.detail && e.detail.trigger));
      document.addEventListener('cart:added', (e) => this.onItemAdded(e));
    }

    /* ---- Open / close ------------------------------------------------------ */
    open(trigger) {
      this.lastTrigger = trigger || null;
      if (this.backdrop) {
        this.backdrop.hidden = false;
        requestAnimationFrame(() => this.backdrop.classList.add('is-open'));
      }
      this.classList.add('is-open');
      this.setAttribute('aria-hidden', 'false');
      if (utils.lockScroll) utils.lockScroll();
      if (a11y.trapFocus) a11y.trapFocus(this, this.querySelector('[data-cart-close]'));
    }

    close() {
      this.classList.remove('is-open');
      this.setAttribute('aria-hidden', 'true');
      if (this.backdrop) {
        this.backdrop.classList.remove('is-open');
        const onEnd = () => { this.backdrop.hidden = true; this.backdrop.removeEventListener('transitionend', onEnd); };
        this.backdrop.addEventListener('transitionend', onEnd);
      }
      if (utils.unlockScroll) utils.unlockScroll();
      if (a11y.removeTrapFocus) a11y.removeTrapFocus(this.lastTrigger);
    }

    /* ---- Event delegation -------------------------------------------------- */
    onClick(e) {
      if (e.target.closest('[data-cart-close]')) { this.close(); return; }

      const minus = e.target.closest('[data-qty-minus]');
      const plus = e.target.closest('[data-qty-plus]');
      if (minus || plus) {
        const wrap = e.target.closest('[data-quantity]');
        const input = wrap.querySelector('[data-qty-input]');
        const current = parseInt(input.value, 10) || 0;
        const next = plus ? current + 1 : Math.max(0, current - 1);
        this.updateLine(input.dataset.line, next);
        return;
      }

      const remove = e.target.closest('[data-cart-remove]');
      if (remove) {
        e.preventDefault();
        this.updateLine(remove.dataset.line, 0);
      }
    }

    onChange(e) {
      const input = e.target.closest('[data-qty-input]');
      if (input) this.updateLine(input.dataset.line, Math.max(0, parseInt(input.value, 10) || 0));
    }

    onInput(e) {
      const note = e.target.closest('[data-cart-note]');
      if (!note) return;
      clearTimeout(this.noteTimer);
      this.noteTimer = setTimeout(() => this.updateNote(note.value), 500);
    }

    /* ---- Cart AJAX --------------------------------------------------------- */
    setLoading(state) { this.classList.toggle('is-loading', state); }

    updateLine(line, quantity) {
      this.setLoading(true);
      fetch((routes.cart_change_url || '/cart/change') + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line: parseInt(line, 10), quantity, sections: SECTION_ID, sections_url: window.location.pathname })
      })
        .then((r) => r.json())
        .then((data) => this.render(data))
        .catch(() => {})
        .finally(() => this.setLoading(false));
    }

    updateNote(note) {
      fetch((routes.cart_update_url || '/cart/update') + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ note })
      }).catch(() => {});
    }

    onItemAdded(e) {
      const data = e.detail && e.detail.cart;
      if (data && data.sections && data.sections[SECTION_ID]) {
        this.render(data);
      } else {
        // Fall back to fetching the rendered section.
        fetch(`${window.location.pathname}?section_id=${SECTION_ID}`)
          .then((r) => r.text())
          .then((html) => this.replaceFromHTML(html));
      }
      this.open(e.detail && e.detail.trigger);
    }

    render(data) {
      if (data && data.sections && data.sections[SECTION_ID]) {
        this.replaceFromHTML(data.sections[SECTION_ID]);
      }
      if (data && typeof data.item_count === 'number') this.updateCartCount(data.item_count);
    }

    replaceFromHTML(html) {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const fresh = doc.querySelector('cart-drawer');
      if (!fresh) return;
      this.innerHTML = fresh.innerHTML;
      this.className = fresh.className;
      this.classList.add('is-open'); // preserve open state
      // refresh cart count from any rendered count node if present
    }

    updateCartCount(count) {
      document.querySelectorAll('[data-cart-count]').forEach((el) => {
        el.textContent = count;
        el.classList.toggle('is-hidden', count === 0);
      });
    }
  }

  if (!customElements.get('cart-drawer')) {
    customElements.define('cart-drawer', CartDrawer);
  }
})();
