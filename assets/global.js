/* global.js — shared utilities for the Douyin Shop theme (vanilla ES6, no deps) */
(function () {
  'use strict';

  /* ---- Focus management ---------------------------------------------------- */
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), summary';

  let trapState = null;

  function trapFocus(container, elementToFocus) {
    const focusable = Array.from(container.querySelectorAll(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    removeTrapFocus();

    function onKeydown(event) {
      if (event.code !== 'Tab' && event.key !== 'Tab') return;
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    trapState = { container, onKeydown };
    document.addEventListener('keydown', onKeydown);
    (elementToFocus || first || container).focus();
  }

  function removeTrapFocus(elementToFocus) {
    if (trapState) {
      document.removeEventListener('keydown', trapState.onKeydown);
      trapState = null;
    }
    if (elementToFocus && typeof elementToFocus.focus === 'function') {
      elementToFocus.focus();
    }
  }

  /* ---- Body scroll lock ---------------------------------------------------- */
  let lockCount = 0;
  function lockScroll() {
    if (lockCount === 0) document.documentElement.classList.add('scroll-locked');
    lockCount += 1;
  }
  function unlockScroll() {
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) document.documentElement.classList.remove('scroll-locked');
  }

  /* ---- Money formatting (fallback to Shopify-rendered HTML where possible) -- */
  function formatMoney(cents) {
    const format = (window.theme && window.theme.moneyFormat) || '₹{{amount}}';
    const value = (cents / 100).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    const valueNoDecimals = Math.round(cents / 100).toLocaleString('en-IN');
    return format
      .replace(/\{\{\s*amount\s*\}\}/g, value)
      .replace(/\{\{\s*amount_no_decimals\s*\}\}/g, valueNoDecimals)
      .replace(/\{\{\s*amount_with_comma_separator\s*\}\}/g, value)
      .replace(/\{\{\s*amount_no_decimals_with_comma_separator\s*\}\}/g, valueNoDecimals);
  }

  /* ---- Esc helper ---------------------------------------------------------- */
  function onEscape(handler) {
    function listener(event) {
      if (event.key === 'Escape' || event.code === 'Escape') handler(event);
    }
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }

  /* ---- Disclosure: accessible accordion using native <details> -------------- */
  /* Native <details>/<summary> already provide most behavior; we only add a
     small custom element so the carets/animation hook in. */
  class DisclosureToggle extends HTMLElement {
    connectedCallback() {
      this.summary = this.querySelector('summary');
      if (!this.summary) return;
      this.details = this.querySelector('details');
    }
  }
  if (!customElements.get('disclosure-toggle')) {
    customElements.define('disclosure-toggle', DisclosureToggle);
  }

  /* ---- Quantity stepper ---------------------------------------------------- */
  /* Shared by the cart drawer, cart page, product page and quick view.
     Buttons mutate the input (clamped to min/max) and dispatch a bubbling
     'change' so any host (e.g. cart-drawer) can react. */
  class QuantityInput extends HTMLElement {
    connectedCallback() {
      this.input = this.querySelector('[data-qty-input]');
      if (!this.input) return;
      this.minus = this.querySelector('[data-qty-minus]');
      this.plus = this.querySelector('[data-qty-plus]');
      this.addEventListener('click', (e) => {
        if (e.target.closest('[data-qty-minus]')) this.step(-1);
        if (e.target.closest('[data-qty-plus]')) this.step(1);
      });
      this.input.addEventListener('change', () => this.clamp());
    }

    get min() { return parseInt(this.input.getAttribute('min'), 10) || 0; }
    get max() {
      const m = this.input.getAttribute('max');
      return m ? parseInt(m, 10) : null;
    }

    clamp() {
      let v = parseInt(this.input.value, 10);
      if (isNaN(v)) v = this.min;
      if (v < this.min) v = this.min;
      if (this.max !== null && v > this.max) v = this.max;
      this.input.value = v;
    }

    step(delta) {
      const v = (parseInt(this.input.value, 10) || 0) + delta;
      this.input.value = v;
      this.clamp();
      this.input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  if (!customElements.get('quantity-input')) {
    customElements.define('quantity-input', QuantityInput);
  }

  /* ---- Public namespace ---------------------------------------------------- */
  window.theme = window.theme || {};
  window.theme.a11y = { trapFocus, removeTrapFocus, onEscape };
  window.theme.utils = { lockScroll, unlockScroll, formatMoney };

  /* Dispatch a ready event so section scripts can hook in deterministically. */
  document.dispatchEvent(new CustomEvent('theme:loaded'));
})();
