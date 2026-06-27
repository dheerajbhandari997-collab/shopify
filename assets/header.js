/* header.js — sticky/transparent behavior, mega-menu a11y, drawer triggers */
(function () {
  'use strict';

  const header = document.querySelector('[data-site-header]');
  if (!header) return;

  /* ---- Sticky shadow + transparent->solid on scroll ----------------------- */
  const isSticky = header.hasAttribute('data-sticky');
  const isTransparent = header.hasAttribute('data-transparent');

  if (isSticky || isTransparent) {
    const threshold = isTransparent ? 60 : 8;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        header.classList.toggle('is-stuck', window.scrollY > threshold);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- Mega-menu: hover via CSS; add click/keyboard for touch + a11y ------- */
  const parents = header.querySelectorAll('[data-has-megamenu]');
  parents.forEach((parent) => {
    const trigger = parent.querySelector('.header-nav__link');
    const panel = parent.querySelector('[data-megamenu]');
    if (!trigger || !panel) return;

    const close = () => {
      panel.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    };
    const open = () => {
      parents.forEach((p) => {
        const t = p.querySelector('.header-nav__link');
        const pnl = p.querySelector('[data-megamenu]');
        if (pnl) pnl.classList.remove('is-open');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
      panel.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    };

    // On touch / no-hover devices, first tap opens instead of navigating.
    trigger.addEventListener('click', (e) => {
      if (window.matchMedia('(hover: none)').matches) {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        if (!expanded) {
          e.preventDefault();
          open();
        }
      }
    });
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        open();
        const firstLink = panel.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    });
    parent.addEventListener('focusout', (e) => {
      if (!parent.contains(e.relatedTarget)) close();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      parents.forEach((p) => {
        const pnl = p.querySelector('[data-megamenu]');
        const t = p.querySelector('.header-nav__link');
        if (pnl) pnl.classList.remove('is-open');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
    }
  });

  /* ---- Drawer triggers: dispatch events the drawer components listen for --- */
  const mobileToggle = header.querySelector('[data-mobile-nav-toggle]');
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('mobile-nav:toggle', { detail: { trigger: mobileToggle } }));
    });
  }

  const cartToggle = header.querySelector('[data-cart-toggle]');
  if (cartToggle) {
    cartToggle.addEventListener('click', (e) => {
      const drawer = document.querySelector('cart-drawer');
      if (drawer) {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent('cart-drawer:open', { detail: { trigger: cartToggle } }));
      }
    });
  }
})();
