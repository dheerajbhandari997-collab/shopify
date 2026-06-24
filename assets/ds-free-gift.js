/* Free gift over a spend threshold.
   - Shows live progress + an unlock reveal when the cart crosses the threshold.
   - One-tap claim: adds the gift and applies the discount code (free at checkout).
   - Auto-removes the gift if the cart later drops below the threshold.
   Note: Shopify reflects *code* discounts only at checkout, so the gift's line price
   stays visible in the cart; we label it clearly as free-at-checkout. */
(function () {
  var cfg = window.dsFreeGift;
  if (!cfg || !cfg.giftVariantId || !cfg.threshold) return;

  var busy = false;
  var prevEligible = null;     // for locked -> unlocked transition
  var revealedThisLoad = false;
  var APPLIED_KEY = 'dsfg_applied';

  function money(cents) {
    return '₹' + Math.max(0, Math.round(cents / 100)).toLocaleString('en-IN');
  }
  function eligibleSubtotal(cart) {
    var t = 0;
    for (var i = 0; i < cart.items.length; i++) {
      if (cart.items[i].variant_id !== cfg.giftVariantId) t += cart.items[i].final_line_price;
    }
    return t;
  }
  function giftQty(cart) {
    for (var i = 0; i < cart.items.length; i++) {
      if (cart.items[i].variant_id === cfg.giftVariantId) return cart.items[i].quantity;
    }
    return 0;
  }
  function applied() { try { return localStorage.getItem(APPLIED_KEY) === '1'; } catch (e) { return false; } }
  function setApplied(v) { try { v ? localStorage.setItem(APPLIED_KEY, '1') : localStorage.removeItem(APPLIED_KEY); } catch (e) {} }

  function notifyCart() {
    try { document.dispatchEvent(new CustomEvent('cart:updated')); } catch (e) {}
    if (typeof window.dyRefreshDrawer === 'function') window.dyRefreshDrawer();
    if (typeof window.dySyncCart === 'function') window.dySyncCart();
  }
  function addGift() {
    return fetch('/cart/add.js', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ id: cfg.giftVariantId, quantity: 1, properties: { _free_gift: 'true' } }] })
    });
  }
  function removeGift() {
    return fetch('/cart/change.js', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: cfg.giftVariantId, quantity: 0 })
    });
  }

  /* ---- actions ---- */
  function claim() {
    setApplied(true);
    addGift().then(function () {
      window.location.href = '/discount/' + encodeURIComponent(cfg.code) + '?redirect=/cart';
    });
  }
  function applyCode() {
    setApplied(true);
    window.location.href = '/discount/' + encodeURIComponent(cfg.code) + '?redirect=/cart';
  }

  /* ---- bar markup ---- */
  function thumb() {
    return cfg.giftImage
      ? '<img class="dsfg-bar__thumb" src="' + cfg.giftImage + '" alt="" width="48" height="48">'
      : '<div class="dsfg-bar__thumb" style="display:flex;align-items:center;justify-content:center;font-size:24px">🎁</div>';
  }
  function barFor(state, data) {
    var inner;
    if (state === 'locked') {
      var pct = Math.min(100, Math.round((data.subtotal / cfg.threshold) * 100));
      inner = '<div class="dsfg-bar__text">Add <b>' + money(cfg.threshold - data.subtotal) + '</b> more to unlock a FREE ' + esc(cfg.giftName) + ' 🎁</div>' +
        '<div class="dsfg-bar__track"><div class="dsfg-bar__fill" style="width:' + pct + '%"></div></div>';
    } else if (state === 'unlocked') {
      inner = '<div class="dsfg-bar__text">🎉 <b>Free gift unlocked!</b> Claim your ' + esc(cfg.giftName) + '</div>' +
        '<div class="dsfg-bar__actions"><button type="button" class="dsfg-btn" data-dsfg-claim>Claim free gift</button>' +
        '<span class="dsfg-code" data-dsfg-copy>' + esc(cfg.code) + '</span></div>';
    } else if (state === 'free') {
      inner = '<div class="dsfg-bar__text">🎁 <b>Free gift added!</b> Code ' + esc(cfg.code) + ' applied — ₹0 at checkout ✓</div>';
    } else { // added-not-free
      inner = '<div class="dsfg-bar__text"><b>' + esc(cfg.giftName) + '</b> added — apply your code to make it FREE</div>' +
        '<div class="dsfg-bar__actions"><button type="button" class="dsfg-btn" data-dsfg-apply>Apply ' + esc(cfg.code) + '</button></div>';
    }
    return thumb() + '<div class="dsfg-bar__main">' + inner + '</div>';
  }
  function esc(s) { return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ---- mounting ---- */
  function mount(id, container, where, variant) {
    if (!container || document.getElementById(id)) return;
    var el = document.createElement('div');
    el.id = id;
    el.className = 'dsfg-bar dsfg-bar--' + variant;
    if (where === 'prepend') container.insertBefore(el, container.firstChild);
    else container.parentNode.insertBefore(el, container); // before
  }
  function ensureMounts() {
    mount('DsfgBarDrawer', document.getElementById('DyDrawerItems'), 'before', 'drawer');
    mount('DsfgBarCart', document.querySelector('#main-cart-items, .cart__items, cart-items'), 'prepend', 'cart');
    if (cfg.onPdp && cfg.showPdp) mount('DsfgBarPdp', document.querySelector('#PdpTriggers, .dy-actions'), 'before', 'pdp');
  }
  function paint(state, data) {
    ['DsfgBarDrawer', 'DsfgBarCart', 'DsfgBarPdp'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.className = 'dsfg-bar dsfg-bar--' + id.replace('DsfgBar', '').toLowerCase() +
        (state === 'unlocked' ? ' is-unlocked' : '') +
        (state === 'free' ? ' is-unlocked is-free' : '') +
        (state === 'added' ? ' is-unlocked' : '');
      el.innerHTML = barFor(state, data);
    });
  }

  /* ---- reveal modal ---- */
  function spawnConfetti(el) {
    if (!el) return; el.innerHTML = '';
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
    var m = document.getElementById('DsFreeGiftModal'); if (!m) return;
    m.querySelector('.dsfg-modal__name').textContent = cfg.giftName || '';
    m.querySelector('.dsfg-modal__sub').textContent = "We'll apply code " + cfg.code + " for you — it's free at checkout.";
    var img = m.querySelector('.dsfg-modal__img');
    if (img && cfg.giftImage) { img.src = cfg.giftImage; img.alt = cfg.giftName || ''; img.hidden = false; }
    else if (img) { img.hidden = true; }
    spawnConfetti(m.querySelector('.dsfg-modal__confetti'));
    m.classList.remove('is-unwrapped'); m.classList.add('is-open'); m.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { m.classList.add('is-unwrapped'); }, 480);
  }
  function closeReveal() {
    var m = document.getElementById('DsFreeGiftModal'); if (!m) return;
    m.classList.remove('is-open', 'is-unwrapped'); m.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    var c = m.querySelector('.dsfg-modal__confetti'); if (c) c.innerHTML = '';
  }

  /* ---- core ---- */
  function sync(allowReveal) {
    if (busy) return;
    fetch('/cart.js', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (cart) {
      var subtotal = eligibleSubtotal(cart);
      var eligible = subtotal >= cfg.threshold && cfg.giftAvailable;
      var gq = giftQty(cart);

      // safety: dropped below threshold but gift still in bag -> pull it
      if (!eligible && gq > 0) {
        busy = true;
        removeGift().then(function () { busy = false; setApplied(false); notifyCart(); });
        return;
      }

      var state, data = { subtotal: subtotal };
      if (gq > 0) state = applied() ? 'free' : 'added';
      else if (eligible) state = 'unlocked';
      else state = 'locked';

      ensureMounts();
      paint(state, data);

      if (allowReveal && prevEligible === false && eligible && gq === 0 && !revealedThisLoad) {
        revealedThisLoad = true;
        openReveal();
      }
      prevEligible = eligible;
    }).catch(function () {});
  }

  /* ---- wiring ---- */
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-dsfg-claim]')) { e.preventDefault(); claim(); }
    else if (e.target.closest('[data-dsfg-apply]')) { e.preventDefault(); applyCode(); }
    else if (e.target.closest('[data-dsfg-close]')) { closeReveal(); }
    else {
      var copy = e.target.closest('[data-dsfg-copy]');
      if (copy) {
        try { navigator.clipboard.writeText(cfg.code); } catch (err) {}
        copy.classList.add('is-copied');
        setTimeout(function () { copy.classList.remove('is-copied'); }, 1500);
      }
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeReveal(); });

  function init() {
    sync(false); // initial paint, no reveal on load
    document.addEventListener('cart:updated', function () { sync(true); });
    if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined' && PUB_SUB_EVENTS.cartUpdate) {
      subscribe(PUB_SUB_EVENTS.cartUpdate, function () { sync(true); });
    }
  }
  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
