/* ============================================================
   ds-motion.js — playful scroll-in motion, safely.
   - Animates only transform/opacity (set in CSS via [data-ds-reveal]).
   - IntersectionObserver trigger; unobserves after reveal.
   - Honors prefers-reduced-motion (reveals instantly, no transition).
   - Reserves space: reveal only toggles a class, never changes layout box.
   Usage: add `data-ds-reveal` (optionally data-ds-reveal="up|scale|left|right")
   and a `data-ds-delay="120"` (ms) to any element.
   ============================================================ */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealAll() {
    document.querySelectorAll('[data-ds-reveal]').forEach(function (el) {
      el.classList.add('ds-revealed');
    });
  }

  function init() {
    var nodes = document.querySelectorAll('[data-ds-reveal]:not(.ds-revealed)');
    if (!nodes.length) return;

    if (reduce || !('IntersectionObserver' in window)) {
      revealAll();
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-ds-delay') || '0', 10);
        if (delay) {
          el.style.transitionDelay = delay + 'ms';
        }
        el.classList.add('ds-revealed');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    nodes.forEach(function (el) { io.observe(el); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-scan when Shopify section rendering / theme editor injects markup.
  document.addEventListener('shopify:section:load', init);
  // Expose for sections that hydrate content via the Section Rendering API.
  window.dsMotionRescan = init;
})();
