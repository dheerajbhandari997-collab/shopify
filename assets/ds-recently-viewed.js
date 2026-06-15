/* ============================================================
   ds-recently-viewed.js — track & render "Recently viewed" products.
   • Records the current product (from #ds-rv-data on the PDP) into localStorage.
   • Renders any .ds-rv-grid from that history (no network — instant), newest first.
   • Quick-add (+) button adds to cart and opens the drawer.
   • Generic tab controller drives the Bag/Recently-viewed tabs in the cart drawer
     and the cart page ([data-rv-tabs] group + [data-rv-group]/[data-rv-show] panels).
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'mochi-recently-viewed', CAP = 12;

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }

  /* ---- record current product (PDP only) ---- */
  var curHandle = null;
  var dataEl = document.getElementById('ds-rv-data');
  if (dataEl) {
    try {
      var p = JSON.parse(dataEl.textContent);
      if (p && p.handle) {
        curHandle = p.handle;
        var list = read().filter(function (x) { return x.handle !== p.handle; });
        list.unshift(p);
        write(list.slice(0, CAP));
      }
    } catch (e) {}
  }

  function money(c) {
    var cur = (window.Shopify && Shopify.currency && Shopify.currency.active) || 'INR';
    try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(c / 100); }
    catch (e) { return '₹' + Math.round(c / 100); }
  }
  function esc(s) { return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function items(excl) { excl = excl || curHandle || ''; return read().filter(function (x) { return x.handle !== excl; }); }

  function cardHTML(p) {
    var img = p.image ? '<img src="' + p.image + '" alt="" loading="lazy" width="160" height="160">' : '';
    var compare = (p.compare && p.compare > p.price) ? '<s class="ds-rv-old">' + money(p.compare) + '</s>' : '';
    var add = p.vid ? '<button type="button" class="ds-rv-add" aria-label="Add to bag" onclick="dsRvAdd(' + p.vid + ',this)">+</button>' : '';
    return '<div class="ds-rv-card">'
      + '<a class="ds-rv-thumb" href="' + p.url + '">' + img + '</a>'
      + add
      + '<a class="ds-rv-title" href="' + p.url + '">' + esc(p.title) + '</a>'
      + '<div class="ds-rv-pricerow"><span class="ds-rv-price">' + money(p.price) + '</span>' + compare + '</div>'
      + '</div>';
  }

  function renderGrid(grid) {
    var list = items(grid.getAttribute('data-rv-exclude'));
    var wrap = grid.closest('[data-rv-wrap]') || grid;
    var empty = wrap.querySelector('[data-rv-empty]');
    if (!list.length) { grid.innerHTML = ''; if (empty) empty.hidden = false; return; }
    if (empty) empty.hidden = true;
    grid.innerHTML = list.map(cardHTML).join('');
  }

  function updateCounts() {
    var n = items().length;
    document.querySelectorAll('[data-rv-count]').forEach(function (el) { el.textContent = n; });
    // Hide the whole tab bar when there's nothing recently viewed yet.
    document.querySelectorAll('[data-rv-tabbar]').forEach(function (bar) { bar.hidden = (n === 0); });
  }

  window.dsRenderRecentlyViewed = function () {
    document.querySelectorAll('.ds-rv-grid').forEach(renderGrid);
    updateCounts();
  };

  window.dsRvAdd = function (vid, btn) {
    if (btn) { btn.disabled = true; btn.textContent = '✓'; }
    fetch('/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: vid, quantity: 1 }) })
      .then(function (r) { return r.json(); })
      .then(function () {
        document.dispatchEvent(new CustomEvent('cart:updated'));
        if (typeof window.dySyncCart === 'function') window.dySyncCart();
        if (typeof window.openCartDrawer === 'function') window.openCartDrawer();
      })
      .catch(function () { if (btn) { btn.disabled = false; btn.textContent = '+'; } });
  };

  /* ---- generic tab controller ---- */
  function initTabs() {
    document.querySelectorAll('[data-rv-tabs]').forEach(function (bar) {
      if (bar.dataset.rvBound) return; bar.dataset.rvBound = '1';
      var group = bar.getAttribute('data-rv-tabs');
      var tabs = Array.prototype.slice.call(bar.querySelectorAll('.rv-tab'));
      function activate(sel) {
        tabs.forEach(function (x) {
          var on = x.getAttribute('data-tab') === sel;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        document.querySelectorAll('[data-rv-group="' + group + '"]').forEach(function (panel) {
          var show = (panel.getAttribute('data-rv-show') || '').split(/\s+/).indexOf(sel) > -1;
          panel.hidden = !show;
        });
        if (sel === 'recent') window.dsRenderRecentlyViewed();
      }
      tabs.forEach(function (t) { t.addEventListener('click', function () { activate(t.getAttribute('data-tab')); }); });
    });
  }

  function boot() { window.dsRenderRecentlyViewed(); initTabs(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
