/* ============================================================
   ds-wishlist.js — single wishlist engine for the whole theme.
   Replaces the per-section inline localStorage/toggle scripts.

   - Storage: localStorage key 'douyin_wishlist' = JSON array of product handles.
     (Key kept for backward-compat with existing sections.)
   - Public API: window.DSWishlist.{ list, has, add, remove, toggle, count }
   - Back-compat: window.toggleDouyinHeart(button, handle) still works.
   - Emits 'ds:wishlist:change' on document with { detail: { handles, count } }.
   - Syncs every [data-product-handle] heart's .is-active state.
   - Updates any count badge: [data-ds-wishlist-count], #DouyinWishlistCount.
   - localStorage is used ONLY for wishlist (allowed); never for cart/checkout.
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'douyin_wishlist';

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
    catch (e) { return []; }
  }
  function write(arr) {
    try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch (e) {}
  }

  var API = {
    list: function () { return read(); },
    count: function () { return read().length; },
    has: function (handle) { return read().indexOf(handle) !== -1; },
    add: function (handle) {
      var a = read();
      if (a.indexOf(handle) === -1) { a.push(handle); write(a); emit(a); }
      return a;
    },
    remove: function (handle) {
      var a = read().filter(function (h) { return h !== handle; });
      write(a); emit(a); return a;
    },
    toggle: function (handle) {
      return API.has(handle) ? API.remove(handle) : API.add(handle);
    }
  };

  function emit(handles) {
    syncHearts(handles);
    syncBadges(handles.length);
    document.dispatchEvent(new CustomEvent('ds:wishlist:change', {
      detail: { handles: handles, count: handles.length }
    }));
  }

  function syncHearts(handles) {
    document.querySelectorAll('[data-product-handle]').forEach(function (btn) {
      if (!btn.classList.contains('douyin-heart-toggle') &&
          !btn.hasAttribute('data-ds-heart')) return;
      var on = handles.indexOf(btn.getAttribute('data-product-handle')) !== -1;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function syncBadges(n) {
    document.querySelectorAll('[data-ds-wishlist-count], #DouyinWishlistCount').forEach(function (el) {
      el.textContent = n;
      el.toggleAttribute('hidden', n === 0);
      el.classList.toggle('is-empty', n === 0);
    });
  }

  // Back-compat global used by existing section markup.
  window.toggleDouyinHeart = function (button, handle) {
    var list = API.toggle(handle);
    if (button) button.classList.toggle('is-active', list.indexOf(handle) !== -1);
  };

  window.DSWishlist = API;

  function boot() {
    var handles = read();
    syncHearts(handles);
    syncBadges(handles.length);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else { boot(); }
  // Late badges (e.g. the mobile bottom-nav) are injected on window load — re-sync then too.
  window.addEventListener('load', boot);
  document.addEventListener('shopify:section:load', boot);
  window.dsWishlistRescan = boot;
})();
