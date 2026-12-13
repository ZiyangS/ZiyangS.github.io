/* Flat slide overview. Esc or O opens a grid of every slide, all fragments shown, fitted to the screen.
   Click a slide (or arrows then Enter) to jump there. Esc or O closes. Replaces reveal.js's built-in overview. */
(function (root) {
  'use strict';
  var box = null, open = false, items = [], sel = 0, n = 0;

  function slides() {
    var out = [];
    Reveal.getHorizontalSlides().forEach(function (h, i) {
      var subs = h.querySelectorAll(':scope > section');
      if (subs.length) subs.forEach(function (s, v) { out.push({ s: s, h: i, v: v }); });
      else out.push({ s: h, h: i, v: 0 });
    });
    return out;
  }

  function thumb(it, k) {
    var html = it.s.innerHTML.replace(/<aside class="notes">[\s\S]*?<\/aside>/g, '');
    var ids = {};
    html.replace(/\sid="([^"]+)"/g, function (m, id) { ids[id] = id + '-ov' + k; });
    Object.keys(ids).forEach(function (id) {
      var e = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      html = html.replace(new RegExp('id="' + e + '"', 'g'), 'id="' + ids[id] + '"')
                 .replace(new RegExp('#' + e + '\\)', 'g'), '#' + ids[id] + ')')
                 .replace(new RegExp('"#' + e + '"', 'g'), '"#' + ids[id] + '"');
    });
    var t = document.createElement('div');
    t.className = 'ov-t';
    var wrap = document.createElement('div');
    wrap.className = 'ov-s';
    var sec = document.createElement('section');
    sec.className = it.s.className.replace(/\b(present|past|future|stack)\b/g, '').trim();
    if(it.s.dataset.id)sec.dataset.id=it.s.dataset.id;
    sec.innerHTML = html;
    sec.querySelectorAll('[tabindex],a').forEach(function(el){el.setAttribute('tabindex','-1')});
    wrap.appendChild(sec);
    t.appendChild(wrap);
    // live demo canvases: copy whatever they last drew, else show a label
    var src = it.s.querySelectorAll('.demo'), dst = sec.querySelectorAll('.demo');
    dst.forEach(function (d, j) {
      var c0 = src[j] && src[j].querySelector('canvas'), c1 = d.querySelector('canvas');
      d.classList.add('ov-demo');
      if (c0 && c1) { try { c1.getContext('2d').drawImage(c0, 0, 0); } catch (e) {} }
      var lab = document.createElement('div');
      lab.className = 'ov-demo-lab';
      lab.textContent = 'live demo';
      d.appendChild(lab);
    });
    var cap = document.createElement('div');
    cap.className = 'ov-cap';
    cap.textContent = it.v ? 'Backup ' + (it.h + 1) + '.' + it.v : String(it.h + 1);
    t.appendChild(cap);
    t.addEventListener('click', function () { go(it); });
    return t;
  }

  function build() {
    box = document.createElement('div');
    box.className = 'ov-grid';
    var mainG = document.createElement('div'), backG = document.createElement('div');
    mainG.className = backG.className = 'ov-g';
    var all = slides();
    items = [];
    all.forEach(function (it, k) {
      it.el = thumb(it, k);
      (it.v ? backG : mainG).appendChild(it.el);
    });
    all.filter(function (it) { return !it.v; }).concat(all.filter(function (it) { return it.v; })).forEach(function (it) { items.push(it); });
    n = all.filter(function (it) { return !it.v; }).length;
    box.appendChild(mainG);
    if (backG.children.length) {
      var h = document.createElement('div');
      h.className = 'ov-h';
      h.textContent = 'Backup';
      box.appendChild(h);
      box.appendChild(backG);
    }
    document.querySelector('.reveal').appendChild(box);
  }

  function fit() {
    var nb = items.length - n, cols = 6;
    var rows = Math.ceil(n / cols) + Math.ceil(nb / cols);
    var W = box.clientWidth - 48, H = box.clientHeight - 48 - (nb ? 34 : 0);
    var gap = 14, capH = 22;
    var tw = Math.min((W - gap * (cols - 1)) / cols, ((H - gap * (rows - 1)) / rows - capH) * 16 / 9);
    tw=Math.max(Math.min(145,(W-gap*(cols-1))/cols),tw);
    box.style.setProperty('--tw', Math.floor(tw) + 'px');
    box.style.setProperty('--k', (Math.floor(tw) / 1280).toFixed(5));
  }

  function mark() {
    items.forEach(function (it, k) { it.el.classList.toggle('ov-sel', k === sel); });
    if (items[sel]) items[sel].el.scrollIntoView({block:'nearest'});
  }

  function show() {
    if (!box) build();
    var cur = Reveal.getIndices();
    items.forEach(function (it, k) { if (it.h === cur.h && it.v === (cur.v || 0)) sel = k; });
    box.classList.add('on');
    open = true;
    fit(); mark();
  }

  function hide() { if (box) box.classList.remove('on'); open = false; }

  function go(it) { hide(); Reveal.slide(it.h, it.v); }

  root.addEventListener('keydown', function (e) {
    if(document.querySelector('.zoom-screen'))return;
    var tag = (e.target && e.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    var k = e.key;
    if (!open) {
      if (k === 'Escape' || k === 'o' || k === 'O') { e.preventDefault(); e.stopImmediatePropagation(); show(); }
      return;
    }
    e.preventDefault(); e.stopImmediatePropagation();
    if (k === 'Escape' || k === 'o' || k === 'O') hide();
    else if (k === 'Enter' || k === ' ') go(items[sel]);
    else if (k === 'ArrowRight') { sel = Math.min(items.length - 1, sel + 1); mark(); }
    else if (k === 'ArrowLeft') { sel = Math.max(0, sel - 1); mark(); }
    else if (k === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 6); mark(); }
    else if (k === 'ArrowUp') { sel = Math.max(0, sel - 6); mark(); }
  }, true);
  root.addEventListener('resize', function () { if (open) fit(); });
  root.OVERVIEW = { show: show, hide: hide };
})(this);
