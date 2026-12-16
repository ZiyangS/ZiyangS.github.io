// Shared fragments for the four main pages. Course materials are standalone.
async function fragment(file) {
  const res = await fetch(file);
  if (!res.ok) throw new Error(file + ' ' + res.status);
  return res.text();
}

// Browsers disallow fetch() for local files. Keep the same navigation when
// the site is opened from Finder. Hosted pages use navbar.html and footer.html.
const fromDisk = location.protocol === 'file:';
function localNav() {
  const links = [
    ['Home','index.html'], ['News','index.html#news'], ['Awards','index.html#awards'],
    ['Publications','publications.html'], ['Teaching','teaching.html'],
    ['Services','services.html'], ['Funding','funding/'], ['CV','ZiyangSong_CV/ZiyangSong_CV.pdf']
  ];
  const items = links.map(([label,url]) => '<li><a href="'+url+'">'+label+'</a></li>').join('');
  return '<nav class="site-nav" aria-label="Main"><div class="wrap nav-inner">' +
    '<a class="brand" href="index.html">Ziyang Song</a>' +
    '<button type="button" class="menu-toggle" aria-controls="nav-links" aria-expanded="false">Menu</button>' +
    '<ul id="nav-links">' + items + '</ul></div></nav>';
}
async function initNavigation() {
  const target = document.getElementById('navbar');
  target.innerHTML = fromDisk ? localNav() : await fragment('navbar.html').catch(localNav);
  const menu = target.querySelector('.menu-toggle');
  const list = target.querySelector('#nav-links');
  const page = location.pathname.split('/').pop() || 'index.html';
  function updateCurrent() {
    const anchor = ['#news', '#awards'].includes(location.hash) ? location.hash : '';
    for (const link of list.querySelectorAll('a')) {
      if (link.getAttribute('href') === page + anchor) link.setAttribute('aria-current', anchor ? 'location' : 'page');
      else link.removeAttribute('aria-current');
    }
  }
  function toggle(open) { menu.setAttribute('aria-expanded', String(open)); }
  menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
  list.addEventListener('click', () => toggle(false));
  target.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      toggle(false);
      menu.focus();
    }
  });
  window.addEventListener('hashchange', updateCurrent);
  updateCurrent();
}
initNavigation().catch(console.error);
const footer = document.getElementById('myFooter');
if (fromDisk) {
  footer.innerHTML = '<footer class="site-footer">Written by Ziyang Song and ChatGPT together <span>♥</span></footer>';
} else {
  fragment('footer.html').then(html => { footer.innerHTML = html; }).catch(console.error);
}
const contact = document.getElementById('email-placeholder');
const address = ['ziyangs', 'ohio.edu'].join('@');
contact.href = 'mailto:' + address;
contact.textContent = address;
const bio = document.getElementById('bio-content');
if (bio && !fromDisk) {
  fragment('files/bio.txt').then(text => {
    bio.textContent = text.trim();
    if (['#news', '#awards'].includes(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }).catch(console.error);
}
