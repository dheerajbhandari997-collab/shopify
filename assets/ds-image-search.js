/* ds-image-search.js — visual search ("search by photo")
   Captures/uploads an image, resizes to JPEG client-side (also normalizes
   webp/heic), posts to the Cloudflare Worker, renders tiered results. */
(function () {
  var root = document.querySelector('[data-ds-imgsearch]');
  if (!root) return;

  var WORKER = (root.getAttribute('data-worker') || '').replace(/\/$/, '');
  var CURRENCY = root.getAttribute('data-currency') || '₹';
  var CUSTOMER = root.getAttribute('data-customer') || '';
  if (!WORKER) return;

  // Anonymous, persistent per-browser id for analytics (not cart/checkout state).
  var VISITOR = (function () {
    try {
      var k = 'ds_imgsearch_vid', v = localStorage.getItem(k);
      if (!v) { v = 'v_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem(k, v); }
      return v;
    } catch (e) { return ''; }
  })();

  var overlay = root.querySelector('.ds-imgsearch');
  var fab = root.querySelector('.ds-imgsearch-fab');
  var input = root.querySelector('[data-ds-imgsearch-input]');
  var body = root.querySelector('[data-ds-imgsearch-body]');
  var dropZone = root.querySelector('[data-ds-imgsearch-drop]');

  function open() { overlay.setAttribute('open', ''); document.documentElement.style.overflow = 'hidden'; }
  function close() { overlay.removeAttribute('open'); document.documentElement.style.overflow = ''; reset(); }
  function reset() {
    body.innerHTML = '';
    statusEl = null;
    input.value = '';
  }

  fab.addEventListener('click', open);
  root.querySelectorAll('[data-ds-imgsearch-close]').forEach(function (el) {
    el.addEventListener('click', close);
  });
  overlay.addEventListener('click', function (e) {
    if (e.target.classList.contains('ds-imgsearch__overlay')) close();
  });

  input.addEventListener('change', function () {
    if (input.files && input.files[0]) handleFile(input.files[0]);
    input.value = ''; // allow re-selecting the same file to re-trigger
  });

  // Resize to a max edge, re-encode to JPEG (small payload + format-safe).
  function resize(file, maxEdge) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var w = img.width, h = img.height;
        var scale = Math.min(1, maxEdge / Math.max(w, h));
        var cw = Math.round(w * scale), ch = Math.round(h * scale);
        var canvas = document.createElement('canvas');
        canvas.width = cw; canvas.height = ch;
        canvas.getContext('2d').drawImage(img, 0, 0, cw, ch);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image load failed')); };
      img.src = url;
    });
  }

  function handleFile(file) {
    // Clear any previous search so new results replace the old ones.
    body.innerHTML = '';
    statusEl = null;
    Promise.all([resize(file, 768), resize(file, 160)])
      .then(function (urls) {
        var dataUrl = urls[0], thumb = urls[1]; // 768px for matching, 160px thumb for analytics
        renderStatus(dataUrl, 'Searching your catalogue…', 'Matching the photo to products');
        renderSkeleton();
        return fetch(WORKER + '/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: dataUrl, thumb: thumb, visitor_id: VISITOR, customer_id: CUSTOMER }),
        }).then(function (r) {
          if (!r.ok) throw new Error('search ' + r.status);
          return r.json();
        }).then(function (data) { renderStatus(dataUrl, statusTitle(data), ''); renderResults(data); });
      })
      .catch(function () {
        body.innerHTML = '<p class="ds-imgsearch__error">Something went wrong. Please try another photo.</p>';
      });
  }

  function statusTitle(data) {
    if (data.match === 'exact') return 'We found it! 🎯';
    if (data.match === 'similar') return 'Similar picks 💖';
    return 'No close match';
  }

  function money(price) {
    if (price === '' || price == null) return '';
    var n = parseFloat(price);
    return CURRENCY + (isNaN(n) ? price : n.toLocaleString('en-IN'));
  }

  var statusEl;
  function renderStatus(thumb, title, sub) {
    if (!statusEl) {
      statusEl = document.createElement('div');
      statusEl.className = 'ds-imgsearch__status';
      body.appendChild(statusEl);
    }
    statusEl.innerHTML =
      '<div class="ds-imgsearch__you"><img class="ds-imgsearch__thumb" src="' + thumb + '" alt=""><span>Your photo</span></div>' +
      '<div class="ds-imgsearch__statustext">' + title +
      (sub ? '<small>' + sub + '</small>' : '') + '</div>';
  }

  function renderSkeleton() {
    var sk = document.createElement('div');
    sk.className = 'ds-imgsearch__skeleton';
    sk.setAttribute('data-sk', '');
    sk.innerHTML = '<div class="ds-imgsearch__sk"></div><div class="ds-imgsearch__sk"></div><div class="ds-imgsearch__sk"></div><div class="ds-imgsearch__sk"></div>';
    body.appendChild(sk);
  }

  function card(p) {
    var img = p.imageUrl || '';
    var badge = (typeof p.score === 'number')
      ? '<span class="ds-imgsearch__match">' + Math.round(p.score * 100) + '% match</span>' : '';
    return '<a class="ds-imgsearch__card" href="/products/' + p.handle + '">' +
      '<div class="ds-imgsearch__imgwrap">' +
        '<img loading="lazy" src="' + img + '" alt="' + escapeHtml(p.title || '') + '">' + badge +
      '</div>' +
      '<div class="ds-imgsearch__card-body">' +
        '<div class="ds-imgsearch__card-title">' + escapeHtml(p.title || '') + '</div>' +
        (money(p.price) ? '<div class="ds-imgsearch__card-price">' + money(p.price) + '</div>' : '') +
      '</div></a>';
  }

  function grid(items) {
    return '<div class="ds-imgsearch__grid">' + items.map(card).join('') + '</div>';
  }

  function renderResults(data) {
    var sk = body.querySelector('[data-sk]');
    if (sk) sk.remove();

    var html = '';
    if (data.match === 'exact') {
      html += '<div class="ds-imgsearch__exact">' + card(data.product) + '</div>';
      if (data.similar && data.similar.length) {
        html += '<div class="ds-imgsearch__section-label">You might also like</div>' + grid(data.similar);
      }
    } else if (data.match === 'similar' && data.results.length) {
      html += '<div class="ds-imgsearch__section-label">Closest matches</div>' + grid(data.results);
    } else {
      html += '<p class="ds-imgsearch__empty">No close match found. Try a clearer, well-lit photo of a single product. 📸</p>';
    }
    body.insertAdjacentHTML('beforeend', html);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
})();
