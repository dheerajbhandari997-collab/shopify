/* ============================================================
   ds-prefetch.js — near-instant navigation (self-hosted, ~1KB).
   Prefetches an internal link's document on hover (desktop) or
   touchstart (mobile) so the next click feels instant — same idea
   as instant.page, but with no third-party request / no SRI risk,
   and event-delegated so it also covers JS-injected menu links
   (mega-menu, bottom-nav categories).

   Safe by design:
   - same-origin <a> only; skips #, mailto/tel, downloads, target=_blank
   - skips cart/checkout/account/logout (stateful) and current URL
   - skips when Save-Data is on or connection is 2g
   - each URL prefetched at most once; capped concurrency
   ============================================================ */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) { /* old browsers: bail quietly */ }

  var conn = navigator.connection;
  if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return;

  var DELAY = 65;          // ms hover before prefetch (avoids accidental passes)
  var MAX = 4;             // concurrent prefetches
  var inflight = 0;
  var done = Object.create(null);
  var origin = location.origin;
  var SKIP = /\/(cart|checkout|account|logout|orders)(\/|$|\?)/i;

  function eligible(a) {
    if (!a || a.tagName !== 'A' || !a.href) return false;
    if (a.origin !== origin) return false;
    if (a.hasAttribute('download') || a.target === '_blank') return false;
    var url = a.href.split('#')[0];
    if (url === location.href.split('#')[0]) return false;
    if (a.getAttribute('href').charAt(0) === '#') return false;
    if (SKIP.test(a.pathname)) return false;
    if (done[url]) return false;
    return url;
  }

  function prefetch(url) {
    if (done[url] || inflight >= MAX) return;
    done[url] = true;
    inflight++;
    var link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    link.as = 'document';
    link.onload = link.onerror = function () { inflight--; };
    document.head.appendChild(link);
  }

  // --- Desktop: hover intent ---
  var hoverTimer = null;
  document.addEventListener('mouseover', function (e) {
    var a = e.target.closest && e.target.closest('a');
    var url = eligible(a);
    if (!url) return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(function () { prefetch(url); }, DELAY);
    a.addEventListener('mouseleave', function () { clearTimeout(hoverTimer); }, { once: true });
  }, { passive: true, capture: true });

  // --- Mobile: prefetch the instant the finger touches down (before the click) ---
  document.addEventListener('touchstart', function (e) {
    var a = e.target.closest && e.target.closest('a');
    var url = eligible(a);
    if (url) prefetch(url);
  }, { passive: true, capture: true });
})();
