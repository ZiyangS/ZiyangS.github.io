// Keep the Ohio Shift+C checker, and inspect the additional PowerPoint boxes.
const ohioCollisions = window.collisions;
window.collisions = function () {
  const issues = ohioCollisions();
  const slide = Reveal.getCurrentSlide();
  const scale = slide.getBoundingClientRect().width / 1280;
  const rect = node => node.getBoundingClientRect();
  const ink = el => {
    const r = document.createRange();
    r.selectNodeContents(el);
    return [...r.getClientRects()].filter(b => b.width && b.height);
  };
  const blocks = [...slide.querySelectorAll('.box, td, th')];
  for (const element of blocks) {
    const b = rect(element);
    const label = element.textContent.trim().slice(0,36);
    for (const r of ink(element)) {
      if (r.top < b.top - 2*scale || r.bottom > b.bottom + 2*scale ||
          r.left < b.left - 2*scale || r.right > b.right + 2*scale) {
        issues.push('Ink outside box: '+label);
        break;
      }
    }
  }
  for (const item of slide.querySelectorAll('img.object, svg.plot, table.object')) {
    const b = rect(item);
    for (const element of slide.querySelectorAll('.box')) {
      if (ink(element).some(r => r.bottom>b.top+scale && r.top<b.bottom-scale &&
                              r.right>b.left+scale && r.left<b.right-scale))
        issues.push('Figure/text: '+element.textContent.trim().slice(0,36));
    }
  }
  return issues;
};
Reveal.initialize({
  width:1280, height:720, margin:0.025, center:false, hash:true,
  overview:false, controls:false, progress:false, transition:'none',
  backgroundTransition:'none', autoSlide:0, loop:false, pdfSeparateFragments:false,
  plugins:[RevealNotes]
}).then(async () => {
  await document.fonts.ready;
  if (new URLSearchParams(location.search).has('check')) await checkSlides();
});
