/* facets.js — async storefront filtering + sorting with URL sync */
(function () {
  'use strict';

  const section = document.querySelector('[data-section-id]');
  if (!section) return;
  const sectionId = section.dataset.sectionId;

  const drawer = document.querySelector('[data-facets]');
  const backdrop = document.querySelector('[data-facets-backdrop]');
  const a11y = (window.theme && window.theme.a11y) || {};
  const utils = (window.theme && window.theme.utils) || {};
  let debounce;
  let lastTrigger = null;

  /* ---- Drawer open/close --------------------------------------------------- */
  function openDrawer(trigger) {
    lastTrigger = trigger;
    if (!drawer) return;
    if (backdrop) { backdrop.hidden = false; requestAnimationFrame(() => backdrop.classList.add('is-open')); }
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (utils.lockScroll) utils.lockScroll();
    if (a11y.trapFocus) a11y.trapFocus(drawer, drawer.querySelector('[data-facets-close]'));
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (backdrop) { backdrop.classList.remove('is-open'); const e = () => { backdrop.hidden = true; backdrop.removeEventListener('transitionend', e); }; backdrop.addEventListener('transitionend', e); }
    if (utils.unlockScroll) utils.unlockScroll();
    if (a11y.removeTrapFocus) a11y.removeTrapFocus(lastTrigger);
  }

  document.querySelectorAll('[data-facets-open]').forEach((b) => b.addEventListener('click', () => openDrawer(b)));
  section.querySelector('[data-facets-close]')?.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) closeDrawer(); });

  /* ---- Build + apply URL --------------------------------------------------- */
  function currentUrl() {
    const form = section.querySelector('[data-facets-form]');
    const params = new URLSearchParams();
    if (form) {
      new FormData(form).forEach((value, key) => {
        if (value !== '' && value != null) params.append(key, value);
      });
    }
    const sort = section.querySelector('[data-sort]');
    if (sort && sort.value) params.set('sort_by', sort.value);
    const qs = params.toString();
    return `${window.location.pathname}${qs ? '?' + qs : ''}`;
  }

  function render(url, push) {
    const grid = section.querySelector('[data-grid-container]');
    if (grid) grid.classList.add('is-loading');
    fetch(`${url}${url.indexOf('?') === -1 ? '?' : '&'}section_id=${sectionId}`)
      .then((r) => r.text())
      .then((html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        swap(doc, '[data-grid-container]');
        swap(doc, '[data-products-count]');
        const freshBody = doc.querySelector('.facets__body');
        const curBody = section.querySelector('.facets__body');
        if (freshBody && curBody) curBody.innerHTML = freshBody.innerHTML;
        if (push) history.pushState({ url }, '', url);
      })
      .catch(() => {})
      .finally(() => { if (grid) grid.classList.remove('is-loading'); });
  }

  function swap(doc, selector) {
    const fresh = doc.querySelector(selector);
    const cur = section.querySelector(selector);
    if (fresh && cur) cur.innerHTML = fresh.innerHTML;
  }

  /* ---- Listeners ----------------------------------------------------------- */
  section.addEventListener('change', (e) => {
    if (e.target.closest('[data-facets-form]') || e.target.closest('[data-sort]')) {
      clearTimeout(debounce);
      debounce = setTimeout(() => render(currentUrl(), true), 250);
    }
  });

  section.addEventListener('submit', (e) => {
    if (e.target.closest('[data-facets-form]')) {
      e.preventDefault();
      render(currentUrl(), true);
      closeDrawer();
    }
  });

  section.querySelector('[data-facets-clear]')?.addEventListener('click', (e) => {
    e.preventDefault();
    const href = e.currentTarget.getAttribute('href') || window.location.pathname;
    render(href, true);
  });

  window.addEventListener('popstate', () => render(window.location.pathname + window.location.search, false));
})();
