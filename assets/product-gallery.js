/* product-gallery.js — <product-gallery> media swap, arrows, thumbnails, variant sync */
(function () {
  'use strict';
  class ProductGallery extends HTMLElement {
    connectedCallback() {
      this.slides = Array.from(this.querySelectorAll('[data-media-id].product-gallery__slide'));
      this.thumbs = Array.from(this.querySelectorAll('[data-gallery-thumbs] [data-media-id]'));
      this.prev = this.querySelector('[data-gallery-prev]');
      this.next = this.querySelector('[data-gallery-next]');

      this.thumbs.forEach((t) => t.addEventListener('click', () => this.show(t.dataset.mediaId)));
      if (this.prev) this.prev.addEventListener('click', () => this.step(-1));
      if (this.next) this.next.addEventListener('click', () => this.step(1));

      this.root = this.closest('[data-product-root]') || document;
      this.root.addEventListener('variant:change', (e) => {
        const v = e.detail && e.detail.variant;
        if (v && v.featured_media && v.featured_media.id) this.show(String(v.featured_media.id));
      });
    }

    activeIndex() {
      return this.slides.findIndex((s) => s.classList.contains('is-active'));
    }

    show(mediaId) {
      let found = false;
      this.slides.forEach((s) => {
        const match = s.dataset.mediaId === String(mediaId);
        s.classList.toggle('is-active', match);
        if (match) found = true;
      });
      this.thumbs.forEach((t) => {
        const match = t.dataset.mediaId === String(mediaId);
        t.classList.toggle('is-active', match);
        if (match) t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      });
      return found;
    }

    step(dir) {
      if (this.slides.length < 2) return;
      let i = this.activeIndex();
      i = (i + dir + this.slides.length) % this.slides.length;
      this.show(this.slides[i].dataset.mediaId);
    }
  }
  if (!customElements.get('product-gallery')) customElements.define('product-gallery', ProductGallery);
})();
