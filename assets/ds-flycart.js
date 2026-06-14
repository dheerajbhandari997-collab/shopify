/*
 * ds-flycart.js — ONE consistent "fly to cart" animation for the whole theme.
 *
 * Problem it fixes: each section used to target a different single cart element
 * (#DyHeaderCartIcon on the PDP, #HeaderCartTarget in the header, the mobile
 * nav cart, …). On the wrong page/device that element is missing (no animation)
 * or display:none (rect = 0,0 → the bag flies to the top-left corner). The
 * count badge is also display:none until the first item, which is why it
 * misfired specifically on the first add.
 *
 * Fix: gather every known cart icon and fly to the FIRST one that is actually
 * visible on screen right now (desktop header / mobile nav / PDP nav — whichever
 * is showing). If none is visible, or the source is hidden, skip silently.
 *
 * Usage from any section after a successful add:
 *   if (window.dsFlyToCart) window.dsFlyToCart(sourceEl);   // sourceEl = the add button / product image
 */
(function () {
  // Cart ICONS only (never the count badges, which are hidden when the cart is empty).
  var TARGET_IDS = ['HeaderCartTarget', 'DyHeaderCartIcon', 'DouyinCartTrigger'];

  function isVisible(el) {
    if (!el || el.offsetParent === null) return false;
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var vw = window.innerWidth || document.documentElement.clientWidth;
    return r.width > 1 && r.height > 1 &&
           r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
  }

  function pickTarget() {
    for (var i = 0; i < TARGET_IDS.length; i++) {
      var el = document.getElementById(TARGET_IDS[i]);
      if (isVisible(el)) return el;
    }
    var extra = document.querySelectorAll('[data-cart-target]');
    for (var j = 0; j < extra.length; j++) {
      if (isVisible(extra[j])) return extra[j];
    }
    return null;
  }

  window.dsFlyToCart = function (sourceEl) {
    try {
      if (!sourceEl || !sourceEl.getBoundingClientRect) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      var s = sourceEl.getBoundingClientRect();
      if (s.width === 0 && s.height === 0) return;        // source hidden → skip
      var target = pickTarget();
      if (!target) return;                                 // no visible cart → skip (never throw to 0,0)
      var t = target.getBoundingClientRect();

      var ghost = document.createElement('div');
      ghost.className = 'dy-ghost-bag';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>';
      ghost.style.top = (s.top + s.height / 2 - 11) + 'px';
      ghost.style.left = (s.left + s.width / 2 - 11) + 'px';
      document.body.appendChild(ghost);

      // Force layout, then start the transition on a later frame so the browser
      // has committed the start position — this is what makes it smooth and
      // consistent on the very first click.
      ghost.getBoundingClientRect();
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          ghost.style.top = (t.top + t.height / 2 - 11) + 'px';
          ghost.style.left = (t.left + t.width / 2 - 11) + 'px';
          ghost.style.transform = 'scale(0.3) rotate(15deg)';
          ghost.style.opacity = '0.35';
        });
      });

      setTimeout(function () {
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
        target.classList.add('dy-cart-bump');
        setTimeout(function () { target.classList.remove('dy-cart-bump'); }, 450);
      }, 950);
    } catch (e) { /* never break add-to-cart over an animation */ }
  };
})();
