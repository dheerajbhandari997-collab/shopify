/* mobile-nav.js — open/close the mobile navigation drawer */
(function () {
  'use strict';

  const drawer = document.querySelector('[data-mobile-nav]');
  const backdrop = document.querySelector('[data-mobile-nav-backdrop]');
  if (!drawer) return;

  const a11y = (window.theme && window.theme.a11y) || {};
  const utils = (window.theme && window.theme.utils) || {};
  let lastTrigger = null;

  function open(trigger) {
    lastTrigger = trigger || document.querySelector('[data-mobile-nav-toggle]');
    if (backdrop) {
      backdrop.hidden = false;
      requestAnimationFrame(() => backdrop.classList.add('is-open'));
    }
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (lastTrigger) lastTrigger.setAttribute('aria-expanded', 'true');
    if (utils.lockScroll) utils.lockScroll();
    if (a11y.trapFocus) a11y.trapFocus(drawer, drawer.querySelector('[data-mobile-nav-close]'));
  }

  function close() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (backdrop) {
      backdrop.classList.remove('is-open');
      const onEnd = () => { backdrop.hidden = true; backdrop.removeEventListener('transitionend', onEnd); };
      backdrop.addEventListener('transitionend', onEnd);
    }
    if (utils.unlockScroll) utils.unlockScroll();
    if (a11y.removeTrapFocus) a11y.removeTrapFocus(lastTrigger);
    const toggle = document.querySelector('[data-mobile-nav-toggle]');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  // Bind every toggle directly (header hamburger + bottom tab-bar "Menu").
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-mobile-nav-toggle]');
    if (!trigger) return;
    e.preventDefault();
    if (drawer.classList.contains('is-open')) close();
    else open(trigger);
  });
  // Back-compat: also respond to the custom event if anything dispatches it.
  document.addEventListener('mobile-nav:toggle', (e) => {
    if (drawer.classList.contains('is-open')) close();
    else open(e.detail && e.detail.trigger);
  });

  drawer.querySelector('[data-mobile-nav-close]')?.addEventListener('click', close);
  if (backdrop) backdrop.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) close();
  });
})();
