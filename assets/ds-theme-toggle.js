/*
 * ds-theme-toggle.js — light/dark mode.
 * The initial theme is applied before paint by an inline script in theme.liquid
 * (no flash). This file only handles the click + persistence.
 */
(function () {
  var KEY = 'mochi-theme';
  window.dsToggleTheme = function () {
    var root = document.documentElement;
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
    document.dispatchEvent(new CustomEvent('theme:changed', { detail: { theme: next } }));
  };
  // Follow the OS setting until the visitor makes an explicit choice.
  try {
    if (window.matchMedia && !localStorage.getItem(KEY)) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
        if (!localStorage.getItem(KEY)) {
          document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
        }
      });
    }
  } catch (e) {}
})();
