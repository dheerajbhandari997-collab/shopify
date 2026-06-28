/* cart.js — cart page: AJAX qty/remove, note, shipping estimate */
(function () {
  'use strict';
  const routes = (window.theme && window.theme.routes) || {};
  const section = document.querySelector('[data-cart-page]');
  if (!section) return;
  const sectionId = section.dataset.sectionId;
  let noteTimer;

  function rerender(data) {
    if (data && data.sections && data.sections[sectionId]) {
      const doc = new DOMParser().parseFromString(data.sections[sectionId], 'text/html');
      const fresh = doc.querySelector('[data-cart-page]');
      if (fresh) section.innerHTML = fresh.innerHTML;
    } else {
      fetch(`${window.location.pathname}?section_id=${sectionId}`)
        .then((r) => r.text())
        .then((html) => {
          const doc = new DOMParser().parseFromString(html, 'text/html');
          const fresh = doc.querySelector('[data-cart-page]');
          if (fresh) section.innerHTML = fresh.innerHTML;
        });
    }
    // update header counts
    if (data && typeof data.item_count === 'number') {
      document.querySelectorAll('[data-cart-count]').forEach((el) => {
        el.textContent = data.item_count;
        el.classList.toggle('is-hidden', data.item_count === 0);
      });
    }
  }

  function changeLine(line, quantity) {
    section.classList.add('is-loading');
    fetch((routes.cart_change_url || '/cart/change') + '.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ line: parseInt(line, 10), quantity, sections: sectionId, sections_url: window.location.pathname })
    })
      .then((r) => r.json())
      .then(rerender)
      .catch(() => {})
      .finally(() => section.classList.remove('is-loading'));
  }

  section.addEventListener('change', (e) => {
    const qty = e.target.closest('[data-qty-input]');
    if (qty) { changeLine(qty.dataset.line, Math.max(0, parseInt(qty.value, 10) || 0)); return; }
    const note = e.target.closest('[data-cart-note]');
    if (note) {
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => {
        fetch((routes.cart_update_url || '/cart/update') + '.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ note: note.value })
        });
      }, 500);
    }
  });

  section.addEventListener('click', (e) => {
    const remove = e.target.closest('[data-cart-remove]');
    if (remove) { e.preventDefault(); changeLine(remove.dataset.line, 0); return; }

    const estimate = e.target.closest('[data-estimate-submit]');
    if (estimate) { e.preventDefault(); estimateShipping(); }
  });

  function estimateShipping() {
    const wrap = section.querySelector('[data-shipping-estimator]');
    if (!wrap) return;
    const country = wrap.querySelector('[data-estimate-country]').value;
    const zip = wrap.querySelector('[data-estimate-zip]').value;
    const results = wrap.querySelector('[data-estimate-results]');
    results.textContent = '…';
    const params = new URLSearchParams();
    params.set('shipping_address[country]', country);
    params.set('shipping_address[zip]', zip);
    fetch(`${routes.cart_url || '/cart'}/shipping_rates.json?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        const rates = (data && data.shipping_rates) || [];
        if (!rates.length) { results.textContent = 'No rates found for this address.'; return; }
        results.innerHTML = rates
          .map((rate) => `<div class="shipping-estimator__rate"><span>${rate.name}</span><span>${window.theme.utils ? window.theme.utils.formatMoney(Math.round(parseFloat(rate.price) * 100)) : rate.price}</span></div>`)
          .join('');
      })
      .catch(() => { results.textContent = 'Unable to estimate shipping. Rates are calculated at checkout.'; });
  }
})();
