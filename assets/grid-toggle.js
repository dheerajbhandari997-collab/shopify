/* grid-toggle.js — switch collection/search grid density, persist to localStorage */
(function () {
  'use strict';
  const KEY = 'collection-grid-cols';

  document.querySelectorAll('[data-grid-toggle]').forEach((toggle) => {
    const grid = document.querySelector('[data-product-grid]');
    if (!grid) return;
    const buttons = Array.from(toggle.querySelectorAll('[data-grid-cols]'));

    function apply(cols) {
      grid.style.setProperty('--cols', cols);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gridCols === String(cols))));
    }

    const saved = localStorage.getItem(KEY);
    if (saved && buttons.some((b) => b.dataset.gridCols === saved)) apply(saved);

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        apply(b.dataset.gridCols);
        try { localStorage.setItem(KEY, b.dataset.gridCols); } catch (e) {}
      });
    });
  });
})();
