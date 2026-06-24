/* Lucky free gift — keeps a ₹0 gift in the cart whenever the trigger product is present,
   and plays a gift-box reveal when the gift is freshly unlocked. */
(function () {
  var cfg = window.dsLuckyGift;
  if (!cfg || !cfg.giftVariantId || !cfg.triggerVariantIds || !cfg.triggerVariantIds.length) return;

  var reconciling = false;
  var revealedThisLoad = false;

  function triggerPresent(cart) {
    for (var i = 0; i < cart.items.length; i++) {
      if (cfg.triggerVariantIds.indexOf(cart.items[i].variant_id) > -1 && cart.items[i].quantity > 0) return true;
    }
    return false;
  }
  function giftQty(cart) {
    for (var i = 0; i < cart.items.length; i++) {
      if (cart.items[i].variant_id === cfg.giftVariantId) return cart.items[i].quantity;
    }
    return 0;
  }

  function notifyCart() {
    try { document.dispatchEvent(new CustomEvent('cart:updated')); } catch (e) {}
    if (typeof window.dyRefreshDrawer === 'function') window.dyRefreshDrawer();
    if (typeof window.dySyncCart === 'function') window.dySyncCart();
  }

  function addGift() {
    return fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ id: cfg.giftVariantId, quantity: 1, properties: { _lucky_gift: 'true' } }] })
    }).then(function (r) { return r.json(); });
  }
  function setGiftQty(qty) {
    return fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: cfg.giftVariantId, quantity: qty })
    }).then(function (r) { return r.json(); });
  }

  // Reconcile cart so gift presence === trigger presence. allowReveal plays the
  // animation only when the gift transitions from absent -> present.
  function reconcile(allowReveal) {
    if (reconciling) return;
    reconciling = true;
    fetch('/cart.js', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (cart) {
        var want = (triggerPresent(cart) && cfg.giftAvailable) ? 1 : 0;
        var have = giftQty(cart);
        if (have === want) { reconciling = false; return; }

        var action;
        if (want === 1 && have === 0) {
          action = addGift().then(function () {
            if (allowReveal && !revealedThisLoad) { revealedThisLoad = true; openReveal(); }
          });
        } else {
          action = setGiftQty(want); // remove (0) or clamp (>1 -> 1)
        }
        action.then(function () { reconciling = false; notifyCart(); })
          .catch(function () { reconciling = false; });
      })
      .catch(function () { reconciling = false; });
  }

  /* ---------- reveal ---------- */
  function spawnConfetti(el) {
    if (!el) return;
    el.innerHTML = '';
    var colors = ['#FF4FA3', '#A66CFF', '#5CE1E6', '#FFD93D', '#FF9ECF'];
    for (var i = 0; i < 26; i++) {
      var s = document.createElement('span');
      s.style.left = (Math.random() * 100) + '%';
      s.style.background = colors[i % colors.length];
      s.style.setProperty('--delay', (Math.random() * 0.4).toFixed(2) + 's');
      s.style.setProperty('--d', (1.1 + Math.random() * 0.9).toFixed(2) + 's');
      el.appendChild(s);
    }
  }
  function openReveal() {
    var m = document.getElementById('DsLuckyGiftModal');
    if (!m) return;
    var hEl = m.querySelector('.dslg__headline'); if (hEl) hEl.textContent = cfg.headline || "You're lucky! 🎉";
    var sEl = m.querySelector('.dslg__subtext'); if (sEl) sEl.textContent = cfg.subtext || '';
    var nEl = m.querySelector('.dslg__gift-name'); if (nEl) nEl.textContent = cfg.giftName || '';
    var img = m.querySelector('.dslg__gift-img');
    if (img) {
      if (cfg.giftImage) { img.src = cfg.giftImage; img.alt = cfg.giftName || ''; img.hidden = false; }
      else { img.hidden = true; }
    }
    spawnConfetti(m.querySelector('.dslg__confetti'));
    m.classList.remove('is-unwrapped');
    m.classList.add('is-open');
    m.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { m.classList.add('is-unwrapped'); }, 480);
  }
  function closeReveal() {
    var m = document.getElementById('DsLuckyGiftModal');
    if (!m) return;
    m.classList.remove('is-open', 'is-unwrapped');
    m.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    var c = m.querySelector('.dslg__confetti'); if (c) c.innerHTML = '';
  }

  /* ---------- PDP teaser ---------- */
  function injectTeaser() {
    if (!cfg.onTriggerPdp || document.querySelector('.dslg-teaser')) return;
    var anchors = ['.product-form__buttons', '.product-form', '[id^="ProductSubmitButton-"]', '.shopify-payment-button'];
    var target = null;
    for (var i = 0; i < anchors.length; i++) { target = document.querySelector(anchors[i]); if (target) break; }
    if (!target || !target.parentNode) return;
    var d = document.createElement('div');
    d.className = 'dslg-teaser';
    d.innerHTML = '<span class="dslg-teaser__emoji">🎁</span><span class="dslg-teaser__txt">Lucky you! This comes with a <b>FREE surprise gift</b> — added automatically. 💖</span>';
    target.parentNode.insertBefore(d, target);
  }

  /* ---------- wiring ---------- */
  document.addEventListener('click', function (e) { if (e.target.closest('[data-dslg-close]')) closeReveal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeReveal(); });

  function init() {
    injectTeaser();
    reconcile(false); // initial sync, no reveal on plain page load
    document.addEventListener('cart:updated', function () { reconcile(true); });
    if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined' && PUB_SUB_EVENTS.cartUpdate) {
      subscribe(PUB_SUB_EVENTS.cartUpdate, function () { reconcile(true); });
    }
  }
  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
