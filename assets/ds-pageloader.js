/* ============================================================
   ds-pageloader.js — thin top progress bar on page navigation.
   Pairs with ds-prefetch.js: prefetch makes the next page load
   fast, this gives instant visual feedback that something is
   happening. Candy gradient, ~1KB, no dependencies.
   ============================================================ */
(function () {
  'use strict';
  var bar = document.createElement('div');
  bar.id = 'ds-progress';
  bar.setAttribute('aria-hidden', 'true');
  bar.style.cssText =
    'position:fixed;top:0;left:0;height:3px;width:0;z-index:2147483647;' +
    'background:linear-gradient(90deg,#FF4FA3,#A66CFF,#5CE1E6);' +
    'box-shadow:0 0 10px rgba(255,79,163,.55);opacity:0;border-radius:0 3px 3px 0;' +
    'transition:width .2s ease,opacity .3s ease;pointer-events:none;';

  function mount() { if (document.body && !document.body.contains(bar)) document.body.appendChild(bar); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  var timer = null, progress = 0, active = false;

  function start() {
    if (active) return;
    mount();
    active = true; progress = 10;
    bar.style.opacity = '1'; bar.style.width = '10%';
    timer = setInterval(function () {
      progress += (92 - progress) * 0.12;          // ease toward 92%, never reaching 100
      bar.style.width = progress.toFixed(1) + '%';
    }, 240);
  }

  function done() {
    clearInterval(timer);
    if (!active && progress === 0) return;
    active = false; bar.style.width = '100%';
    setTimeout(function () {
      bar.style.opacity = '0';
      setTimeout(function () { bar.style.width = '0'; progress = 0; }, 300);
    }, 150);
  }

  // Start on real internal navigations
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a || !a.href) return;
    if (a.origin !== location.origin) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (a.getAttribute('href').charAt(0) === '#') return;
    if (a.href.split('#')[0] === location.href.split('#')[0]) return; // same page
    start();
  }, true);

  // Start on form submit (search etc.)
  document.addEventListener('submit', function (e) { if (!e.defaultPrevented) start(); }, true);

  // Finish when the (new) page is shown — also handles bfcache restores
  window.addEventListener('pageshow', done);
  window.addEventListener('load', done);
})();
