/* announcement-bar.js — rotate messages, reduced-motion safe */
(function () {
  'use strict';
  const bars = document.querySelectorAll('[data-rotate]');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  bars.forEach((bar) => {
    const items = Array.from(bar.querySelectorAll('.announcement-bar__item'));
    if (items.length < 2) return;
    const speed = parseInt(bar.getAttribute('data-speed'), 10) || 5000;
    let index = 0;
    setInterval(() => {
      items[index].hidden = true;
      index = (index + 1) % items.length;
      items[index].hidden = false;
    }, speed);
  });
})();
