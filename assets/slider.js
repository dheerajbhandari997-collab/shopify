/* slider.js — horizontal scroll-snap slider with prev/next arrows.
   Markup: <product-slider><div data-slider-track>…</div>
           <button data-slider-prev><button data-slider-next></product-slider> */
(function () {
  'use strict';
  class ProductSlider extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('[data-slider-track]');
      this.prev = this.querySelector('[data-slider-prev]');
      this.next = this.querySelector('[data-slider-next]');
      if (!this.track) return;
      if (this.prev) this.prev.addEventListener('click', () => this.scrollByCards(-1));
      if (this.next) this.next.addEventListener('click', () => this.scrollByCards(1));
      this.track.addEventListener('scroll', () => this.updateArrows(), { passive: true });
      this.updateArrows();
      window.addEventListener('resize', () => this.updateArrows());
    }
    cardWidth() {
      const first = this.track.firstElementChild;
      if (!first) return this.track.clientWidth;
      const gap = parseFloat(getComputedStyle(this.track).columnGap || getComputedStyle(this.track).gap || 0) || 0;
      return first.getBoundingClientRect().width + gap;
    }
    scrollByCards(dir) {
      this.track.scrollBy({ left: dir * this.cardWidth() * 1.0, behavior: 'smooth' });
    }
    updateArrows() {
      const max = this.track.scrollWidth - this.track.clientWidth - 2;
      if (this.prev) this.prev.disabled = this.track.scrollLeft <= 2;
      if (this.next) this.next.disabled = this.track.scrollLeft >= max;
      const overflowing = this.track.scrollWidth > this.track.clientWidth + 2;
      this.classList.toggle('product-slider--has-overflow', overflowing);
    }
  }
  if (!customElements.get('product-slider')) customElements.define('product-slider', ProductSlider);
})();
