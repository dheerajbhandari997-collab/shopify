/* recommendations.js — <product-recommendations> fetches the recommendations section */
(function () {
  'use strict';
  class ProductRecommendations extends HTMLElement {
    connectedCallback() {
      const url = this.dataset.url;
      if (!url || this.dataset.loaded) return;
      // Only fetch if not already server-rendered with content.
      if (this.querySelector('.product-grid')) return;

      const observer = new IntersectionObserver((entries, obs) => {
        if (!entries[0].isIntersecting) return;
        obs.disconnect();
        fetch(url)
          .then((r) => r.text())
          .then((text) => {
            const doc = new DOMParser().parseFromString(text, 'text/html');
            const fresh = doc.querySelector('product-recommendations');
            if (fresh && fresh.querySelector('.product-grid')) {
              this.innerHTML = fresh.innerHTML;
            } else {
              this.hidden = true; // no recommendations — collapse the section
            }
            this.dataset.loaded = 'true';
          })
          .catch(() => { this.hidden = true; });
      }, { rootMargin: '0px 0px 400px 0px' });
      observer.observe(this);
    }
  }
  if (!customElements.get('product-recommendations')) customElements.define('product-recommendations', ProductRecommendations);
})();
