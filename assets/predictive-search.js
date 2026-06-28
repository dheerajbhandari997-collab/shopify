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
    const url = `${routes.predictive_search_url || '/search/suggest'}.json?q=${encodeURIComponent(q)}&resources[type]=product,query&resources[limit]=6&resources[options][unavailable_products]=last`;
    results.innerHTML = `<p class="search-overlay__loading">${(window.theme && window.theme.strings && window.theme.strings.loading) || 'Loading…'}</p>`;
    fetch(url)
      .then((r) => r.json())
      .then((data) => render(q, (data.resources && data.resources.results) || {}))
      .catch(() => { results.innerHTML = ''; });
  }

  function render(q, res) {
    const queries = res.queries || [];
    const products = res.products || [];
    let html = '';

    if (queries.length) {
      html += '<div class="search-overlay__group"><p class="search-overlay__group-title">Suggestions</p><ul class="search-suggestions" role="list">';
      html += queries.map((s) => `<li><a class="search-suggestion" href="${s.url}">${highlight(s.text, q)}</a></li>`).join('');
      html += '</ul></div>';
    }

    if (products.length) {
      html += '<div class="search-overlay__group"><p class="search-overlay__group-title">Products</p><div class="search-products">';
      html += products.map((p) => {
        const img = p.featured_image && p.featured_image.url ? `<img src="${p.featured_image.url}" alt="" width="80" height="80" loading="lazy">` : '';
        const price = priceHtml(p);
        return `<a class="search-product" href="${p.url}"><span class="search-product__media">${img}</span><span class="search-product__info"><span class="search-product__title">${p.title}</span>${price}</span></a>`;
      }).join('');
      html += '</div></div>';
    }

    if (!queries.length && !products.length) {
      html = `<p class="search-overlay__empty">${(window.theme && window.theme.strings && window.theme.strings.noResults) || 'No results found.'}</p>`;
    } else {
      html += `<a class="search-overlay__all" href="${(routes.search_url || '/search')}?q=${encodeURIComponent(q)}&type=product">View all results</a>`;
    }
    results.innerHTML = html;
  }

  function priceHtml(p) {
    const fmt = (c) => (utils.formatMoney ? utils.formatMoney(c) : c);
    if (p.compare_at_price_max && p.compare_at_price_max > p.price) {
      return `<span class="search-product__price"><span>${fmt(p.price)}</span> <s>${fmt(p.compare_at_price_max)}</s></span>`;
    }
    return `<span class="search-product__price">${fmt(p.price)}</span>`;
  }

  function highlight(text, q) {
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i === -1) return text;
    return `${text.slice(0, i)}<mark>${text.slice(i, i + q.length)}</mark>${text.slice(i + q.length)}`;
  }
})();
