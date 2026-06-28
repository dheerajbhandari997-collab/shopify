/* predictive-search.js — open overlay, debounced /search/suggest.json, render results */
(function () {
  'use strict';
  const overlay = document.querySelector('[data-search-overlay]');
  const backdrop = document.querySelector('[data-search-backdrop]');
  if (!overlay) return;

  const input = overlay.querySelector('[data-search-input]');
  const results = overlay.querySelector('[data-search-results]');
  const clearBtn = overlay.querySelector('[data-search-clear]');
  const a11y = (window.theme && window.theme.a11y) || {};
  const utils = (window.theme && window.theme.utils) || {};
  const routes = (window.theme && window.theme.routes) || {};
  let debounce;
  let lastTrigger = null;

  function open(trigger) {
    lastTrigger = trigger;
    if (backdrop) { backdrop.hidden = false; requestAnimationFrame(() => backdrop.classList.add('is-open')); }
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    if (utils.lockScroll) utils.lockScroll();
    setTimeout(() => input && input.focus(), 50);
  }
  function close() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    if (backdrop) { backdrop.classList.remove('is-open'); const e = () => { backdrop.hidden = true; backdrop.removeEventListener('transitionend', e); }; backdrop.addEventListener('transitionend', e); }
    if (utils.unlockScroll) utils.unlockScroll();
    if (a11y.removeTrapFocus) a11y.removeTrapFocus(lastTrigger);
  }

  // Header/tab-bar search triggers
  document.querySelectorAll('[data-search-toggle]').forEach((t) => {
    t.addEventListener('click', (e) => { e.preventDefault(); open(t); });
  });
  overlay.querySelector('[data-search-close]')?.addEventListener('click', close);
  if (backdrop) backdrop.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay.classList.contains('is-open')) close(); });

  if (clearBtn) clearBtn.addEventListener('click', () => { input.value = ''; clearBtn.hidden = true; results.innerHTML = ''; input.focus(); });

  input.addEventListener('input', () => {
    const q = input.value.trim();
    clearBtn.hidden = q.length === 0;
    clearTimeout(debounce);
    if (q.length < 2) { results.innerHTML = ''; return; }
    debounce = setTimeout(() => search(q), 250);
  });

  function search(q) {
    // Section rendering → prices formatted by Liquid's money filter (correct INR).
    const base = routes.predictive_search_url || '/search/suggest';
    const url = `${base}?q=${encodeURIComponent(q)}&section_id=predictive-search`
      + '&resources[type]=product,query&resources[limit]=6&resources[options][unavailable_products]=last';
    results.innerHTML = `<p class="search-overlay__loading">${(window.theme && window.theme.strings && window.theme.strings.loading) || 'Loading…'}</p>`;
    fetch(url)
      .then((r) => r.text())
      .then((html) => { results.innerHTML = html; })
      .catch(() => { results.innerHTML = ''; });
  }
})();
