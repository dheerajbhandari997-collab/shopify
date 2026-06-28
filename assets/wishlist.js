/* wishlist.js — client-side wishlist using localStorage (no app required).
   Stores product handles. Hearts toggle on cards/PDP; the /pages/wishlist page
   renders saved products by fetching each product's card view (?view=card). */
(function () {
  'use strict';
  const KEY = 'douyin:wishlist';

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    updateCount(list);
  }
  function updateCount(list) {
    document.querySelectorAll('[data-wishlist-count]').forEach((el) => {
      el.textContent = list.length;
      el.classList.toggle('is-hidden', list.length === 0);
    });
  }
  function syncButtons(list) {
    document.querySelectorAll('[data-wishlist-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', list.indexOf(btn.dataset.productHandle) !== -1 ? 'true' : 'false');
    });
  }
  function toggle(handle) {
    let list = read();
    const i = list.indexOf(handle);
    if (i !== -1) list.splice(i, 1);
    else list.unshift(handle);
    write(list);
    syncButtons(list);
    if (grid) render();
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wishlist-toggle]');
    if (!btn) return;
    e.preventDefault();
    toggle(btn.dataset.productHandle);
  });

  /* ---- Wishlist page ------------------------------------------------------- */
  const grid = document.querySelector('[data-wishlist-grid]');
  const emptyEl = document.querySelector('[data-wishlist-empty]');

  function render() {
    if (!grid) return;
    const list = read();
    grid.innerHTML = '';
    if (list.length === 0) { if (emptyEl) emptyEl.hidden = false; return; }
    if (emptyEl) emptyEl.hidden = true;

    // Fetch each product's card view, preserving order via placeholder slots.
    list.forEach((handle, index) => {
      const slot = document.createElement('div');
      slot.className = 'wishlist-slot';
      slot.dataset.index = index;
      grid.appendChild(slot);
      fetch(`/products/${encodeURIComponent(handle)}?view=card`)
        .then((r) => (r.ok ? r.text() : ''))
        .then((html) => {
          if (html && html.trim()) {
            slot.innerHTML = html.trim();
          } else {
            slot.remove(); // product no longer exists — drop it
          }
          syncButtons(read());
        })
        .catch(() => slot.remove());
    });
  }

  const initial = read();
  updateCount(initial);
  syncButtons(initial);
  render();

  // keep state in sync across tabs
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { const l = read(); updateCount(l); syncButtons(l); if (grid) render(); }
  });
})();
