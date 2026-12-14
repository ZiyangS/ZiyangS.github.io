// The source SVG is the finished frame. Animate only on the first visit to the cover.
(() => {
  const deck = document.querySelector('.reveal');
  const cover = deck.querySelector('.page-01');
  if (!cover || !Element.prototype.animate || !matchMedia('screen and (prefers-reduced-motion: no-preference)').matches ||
      new URLSearchParams(location.search).has('print-pdf')) return;

  function introduce(event) {
    if (event.currentSlide !== cover) return;
    deck.removeEventListener('ready', introduce);
    deck.removeEventListener('slidechanged', introduce);

    const fade = (selector, delay, from = 0) => cover.querySelector(selector).animate(
      [{opacity: from}, {opacity: 1}],
      {duration: 500, delay, easing: 'ease-in-out', fill: 'backwards'}
    );
    const sequence = [
      fade('.clinical-data', 0),
      fade('.ai-method', 375),
      fade('.medical-knowledge', 750),
      fade('.selected-node', 1225, .32),
      fade('.knowledge-link', 1675, .34)
    ];
    deck.addEventListener('slidechanged', () => sequence.forEach(animation => animation.cancel()), {once:true});
  }
  deck.addEventListener('ready', introduce);
  deck.addEventListener('slidechanged', introduce);
})();
