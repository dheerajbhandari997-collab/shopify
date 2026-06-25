/* Auto Delhivery order tracking — reads AWB(s) from the order page and renders a
   live scan timeline. No manual input. */
(function () {
  var root = document.querySelector('[data-ds-track]');
  if (!root) return;
  var WORKER = (root.getAttribute('data-worker') || '').replace(/\/$/, '');
  var awbs = (root.getAttribute('data-awbs') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  var result = root.querySelector('[data-ds-track-result]');
  if (!WORKER || !awbs.length) { root.style.display = 'none'; return; }

  Promise.all(awbs.map(function (awb) {
    return fetch(WORKER + '/track', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ awb: awb })
    }).then(function (r) { return r.json(); })
      .then(function (d) { return d && d.ok ? d.shipments : []; })
      .catch(function () { return []; });
  })).then(function (lists) {
    var ships = [].concat.apply([], lists);
    if (!ships.length) {
      result.innerHTML = msg("Tracking updates will appear here once Delhivery scans your parcel — usually within a few hours of pickup.");
      return;
    }
    result.innerHTML = ships.map(renderShipment).join('');
  });

  function renderShipment(s) {
    var steps = (s.scans || []).map(function (sc, i) {
      return '<li class="ds-track__step' + (i === 0 ? ' is-current' : '') + '">'
        + '<span class="ds-track__dot"></span>'
        + '<div class="ds-track__step-body">'
        + '<div class="ds-track__step-top"><b>' + esc(sc.label) + '</b><span class="ds-track__time">' + fmt(sc.time) + '</span></div>'
        + (sc.location ? '<div class="ds-track__loc">' + esc(sc.location) + '</div>' : '')
        + (sc.note ? '<div class="ds-track__note">' + esc(sc.note) + '</div>' : '')
        + '</div></li>';
    }).join('');
    var route = (s.origin || s.destination) ? '<div class="ds-track__route">' + esc(s.origin) + ' &rarr; ' + esc(s.destination) + '</div>' : '';
    return '<div class="ds-track__card">'
      + '<div class="ds-track__head">'
      + '<div><div class="ds-track__status' + (s.delivered ? ' is-delivered' : '') + '">' + esc(s.status) + '</div>'
      + '<div class="ds-track__meta">' + esc(s.courier || 'Delhivery') + ' &middot; ' + esc(s.awb) + (s.eta ? ' &middot; ETA ' + fmt(s.eta) : '') + '</div></div>'
      + '<span class="ds-track__emoji">' + (s.delivered ? '✅' : '🚚') + '</span>'
      + '</div>'
      + route
      + '<ul class="ds-track__timeline">' + steps + '</ul>'
      + '</div>';
  }

  function fmt(t) {
    if (!t) return '';
    var d = new Date(t);
    return isNaN(d.getTime()) ? esc(t) : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
  function msg(m) { return '<div class="ds-track__msg">' + esc(m) + '</div>'; }
  function esc(s) { return (s == null ? '' : String(s)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
})();
