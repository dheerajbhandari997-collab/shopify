/* quick-view.js — open a compact product form in a modal (Section Rendering API) */
(function () {
  'use strict';

  const modal = document.querySelector('[data-quick-view-modal]');
  const backdrop = document.querySelector('[data-quick-view-backdrop]');
  const content = document.querySelector('[data-quick-view-content]');
  if (!modal || !content) return;

  const a11y = (window.theme && window.theme.a11y) || {};
  const utils = (window.theme && window.theme.utils) || {};
  const cache = {};
  let lastTrigger = null;

  function open(trigger) {
    lastTrigger = trigger;
    if (backdrop) {
      backdrop.hidden = false;
      requestAnimationFrame(() => backdrop.classList.add('is-open'));
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (utils.lockScroll) utils.lockScroll();
    if (a11y.trapFocus) a11y.trapFocus(modal, modal.querySelector('[data-quick-view-close]'));
  }

  function close() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (backdrop) {
      backdrop.classList.remove('is-open');
      const onEnd = () => { backdrop.hidden = true; backdrop.removeEventListener('transitionend', onEnd); };
      backdrop.addEventListener('transitionend', onEnd);
    }
    if (utils.unlockScroll) utils.unlockScroll();
    if (a11y.removeTrapFocus) a11y.removeTrapFocus(lastTrigger);
  }

  function load(url, trigger) {
    content.innerHTML = `<p class="quick-view__loading">${(window.theme && window.theme.strings && window.theme.strings.loading) || 'Loading…'}</p>`;
    open(trigger);

    const fetchUrl = `${url}${url.indexOf('?') === -1 ? '?' : '&'}section_id=quick-view`;
    const render = (html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const node = doc.querySelector('.quick-view-product');
      content.innerHTML = node ? node.outerHTML : html;
      // refocus the modal so trapping starts from a valid node
      if (a11y.trapFocus) a11y.trapFocus(modal, modal.querySelector('[data-quick-view-close]'));
    };

    if (cache[fetchUrl]) { render(cache[fetchUrl]); return; }

    fetch(fetchUrl)
      .then((r) => r.text())
      .then((html) => { cache[fetchUrl] = html; render(html); })
      .catch(() => { content.innerHTML = '<p class="quick-view__loading">Unable to load product.</p>'; });
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-quick-view]');
    if (trigger) {
      e.preventDefault();
      load(trigger.dataset.productUrl, trigger);
    }
  });

  modal.querySelector('[data-quick-view-close]')?.addEventListener('click', close);
  if (backdrop) backdrop.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
  });
  // close quick view once the item lands in the cart (cart drawer takes over)
  document.addEventListener('cart:added', () => {
    if (modal.classList.contains('is-open')) close();
  });
})();
