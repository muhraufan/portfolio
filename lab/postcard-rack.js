/* Postcard rack prototype.
   Every pocket is one place Raufan was last seen (or one month, for notes from before that existed).
   The rack turns by drag, arrows or keys; a postcard lifts out, flips to its note, and goes back. */
(function () {
  'use strict';
  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var stage = $('#rk-stage'), world = $('#rk-world'), where = $('#rk-where'), rack = $('#rk-rack'), sub = $('#rk-sub'), hint = $('#rk-hint');
  var prevBtn = $('#rk-prev'), nextBtn = $('#rk-next');
  var view = $('#rk-view'), fly = $('#rk-fly'), front = $('#rk-front'), back = $('#rk-back');
  var posEl = $('#rk-pos'), newerBtn = $('#rk-newer'), olderBtn = $('#rk-older'), flipBtn = $('#rk-flip'), putBtn = $('#rk-put');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var OUT = 'cubic-bezier(0.2, 0, 0, 1)';
  var TIERS = 4;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tod() { return html.getAttribute('data-tod') || 'midday'; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pmDate(d) { return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getFullYear()).slice(2); }
  function longDate(d) { return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }
  function shortDate(d) { return MONTHS[d.getMonth()] + ' ' + d.getDate(); }

  // ---------- lights ----------
  var lightBtns = [].slice.call(document.querySelectorAll('[data-light]'));
  function syncLights() { lightBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.light === tod())); }); }
  lightBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      html.setAttribute('data-tod', b.dataset.light); html.setAttribute('data-theme', b.dataset.light === 'night' ? 'dark' : 'light');
      syncLights(); refreshImages();
    });
  });
  syncLights();

  // ---------- pictures ----------
  function still(key, big) { return '/timeline/img/' + key + '-' + tod() + (big ? '-l' : '-s') + '.webp'; }
  function stampSrc(key) { return '/last-seen/stamps/' + key + '-' + tod() + '.webp'; }
  function refreshImages() {
    [].forEach.call(rack.querySelectorAll('img[data-key]'), function (img) { img.dataset.big = ''; img.src = still(img.dataset.key, false); });
    sharpen();
    if (V.open) { setFront(V.note()); setBack(V.note()); }
  }
  // only the side you are looking at gets the large stills
  function sharpen() {
    if (!sides[cur]) return;
    [].forEach.call(rack.querySelectorAll('.rk-col:not([inert]) img[data-key]'), function (img) {
      if (img.dataset.big === tod()) return;
      var want = tod(), big = new Image();
      big.onload = function () { if (tod() === want) { img.src = big.src; img.dataset.big = want; } };
      big.src = still(img.dataset.key, true);
    });
  }

  // patterns of the older cards, drawn in one ink
  function pattern(key, ink) {
    var c = encodeURIComponent(ink), svg = null;
    if (key === 'dot-grid') svg = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"><circle cx="6" cy="6" r="1.1" fill="' + c + '"/></svg>';
    else if (key === 'ruled') svg = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="11"><path d="M0 10.5h12" stroke="' + c + '"/></svg>';
    else if (key === 'dash-scatter') svg = '<svg xmlns="http://www.w3.org/2000/svg" width="34" height="26" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round"><path d="M4 6l6-3M20 4l5 4M10 17l-5 4M24 19l6-2M15 11l4 1"/></svg>';
    else if (key === 'batik-kawung') svg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="' + c + '" stroke-width="1.2"><ellipse cx="12" cy="6" rx="3.4" ry="5.2"/><ellipse cx="12" cy="18" rx="3.4" ry="5.2"/><ellipse cx="6" cy="12" rx="5.2" ry="3.4"/><ellipse cx="18" cy="12" rx="5.2" ry="3.4"/></svg>';
    else if (key === 'batik-parang') svg = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" stroke="' + c + '" stroke-width="1.4" stroke-linecap="round"><path d="M-2 22c6-2 6-8 12-10s6-8 12-10 6-4 8-5M-2 36c6-2 6-8 12-10s6-8 12-10 6-4 8-5M-2 8c4-1 5-5 8-8"/></svg>';
    return svg ? 'url("data:image/svg+xml,' + svg.replace(/"/g, "'").replace(/</g, '%3C').replace(/>/g, '%3E').replace(/#/g, '%23') + '")' : 'none';
  }
  function isDark(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return false;
    var v = parseInt(m[1], 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 < 140;
  }
  function tint(n) {
    var col = /^#[0-9a-f]{6}$/i.test(n.color || '') ? n.color : '#E8541A', ink = isDark(col) ? '#ffffff' : '#2a2318';
    return '<span class="rk-tint" style="--tint:' + col + ';--pat:' + pattern(n.pattern, ink).replace(/"/g, '&quot;') + '"></span>';
  }
  function faceHTML(g, n, big) {
    if (g.place) return '<img data-key="' + esc(g.place.key) + '" src="' + still(g.place.key, big) + '" alt="" draggable="false" decoding="async">';
    return tint(n);
  }

  // ---------- the card back (same markup as the Guestbook's opened note) ----------
  var RING = 'M 95 40 m -24 0 a 24 24 0 1 1 48 0 a 24 24 0 1 1 -48 0', uid = 0;
  function postmark(n) {
    var id = 'rkpm' + (++uid), ring = n.place ? n.place.ring : 'MUHRAUFAN.COM · GUESTBOOK · ';
    return '<svg class="g-pm" viewBox="0 0 150 80" aria-hidden="true"><defs><path id="' + id + '" d="' + RING + '"/></defs>' +
      '<g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="95" cy="40" r="31"/><circle cx="95" cy="40" r="18.5" stroke-width="1"/>' +
      '<path class="pm-waves" d="M2 27c8-4 16 4 24 0s16-4 24 0 12 3 14 2M2 40c8-4 16 4 24 0s16-4 24 0 10 3 13 2M2 53c8-4 16 4 24 0s16-4 24 0 12 3 14 2" stroke-width="1.6" stroke-linecap="round"/>' +
      '</g><text font-size="6.6" fill="currentColor"><textPath href="#' + id + '" startOffset="0" textLength="148" lengthAdjust="spacing">' + esc(ring) + '</textPath></text>' +
      '<text x="95" y="43" text-anchor="middle" font-size="9" letter-spacing=".5" fill="currentColor">' + pmDate(n.date) + '</text></svg>';
  }
  function ink(n) { return n.sig ? '<i class="g-ink" style="--sig:url(&quot;' + n.sig.url + '&quot;);--ar:' + n.sig.ar.toFixed(3) + ';--fw:' + n.sig.fw.toFixed(3) + '"></i>' : ''; }
  function credit(n) { return n.place ? 'Last seen · ' + (n.place.credit && n.place.credit.en || '') : 'Guestbook · muhraufan.com'; }
  function bigBody(n) {
    var st = n.place ? '<span class="g-stamp"><img src="' + stampSrc(n.place.key) + '" alt=""></span>' : '';
    return '<div class="pb"><div class="pb-left">' +
      '<div class="pb-head"><span class="g-lab">Guest card · ' + esc(longDate(n.date)) + '</span><span class="pb-title">Thank you for visiting! -Raufan</span></div>' +
      '<div class="pb-msg"><span class="g-lab">Message</span><p class="pb-text">' + (n.message ? esc(n.message) : '<span class="g-sr">No message</span>') + '</p></div>' +
      '<div class="pb-sig"><span class="g-lab">Signature</span><span class="pb-sigbox" role="img" aria-label="' + (n.sig ? 'Signature' : 'No signature') + '">' + ink(n) + '</span></div>' +
      '<div class="pb-from"><span class="g-lab">From</span><span class="pb-name' + (n.name ? '' : ' is-anon') + '">' + esc(n.name || 'Anonymous') + '</span></div>' +
      '</div><div class="pb-rule" aria-hidden="true"><span class="pb-credit">' + esc(credit(n)) + '</span></div><div class="pb-right">' +
      '<div class="pb-mark' + (n.place ? ' has-stamp' : '') + '" aria-hidden="true">' + st + postmark(n) + '</div>' +
      '<div class="pb-addr" aria-hidden="true"><span><span class="g-lab">To</span><span class="pb-toname">Raufan</span></span></div>' +
      '</div></div>';
  }
  // signatures: crop to the strokes, keep only the alpha, let CSS ink it (as the Guestbook does)
  function processSig(src) {
    return new Promise(function (res) {
      if (!src || src.indexOf('data:image') !== 0) return res(null);
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight; if (!w || !h) return res(null);
        var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0); var a = x.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1, n = 0;
        for (var y = 0; y < h; y++) for (var i = 0; i < w; i++) { if (a[(y * w + i) * 4 + 3] > 24) { n++; if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
        if (n < 60 || (x1 - x0 < 14 && y1 - y0 < 14)) return res(null);
        var pad = 3; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
        var cw = x1 - x0 + 1, ch = y1 - y0 + 1, o = document.createElement('canvas'); o.width = cw; o.height = ch;
        var ox = o.getContext('2d'), od = ox.createImageData(cw, ch), b = od.data;
        for (var yy = 0; yy < ch; yy++) for (var xx = 0; xx < cw; xx++) { var s = ((yy + y0) * w + xx + x0) * 4, q = (yy * cw + xx) * 4; b[q] = b[q + 1] = b[q + 2] = 0; b[q + 3] = a[s + 3]; }
        ox.putImageData(od, 0, 0);
        o.toBlob(function (bl) { res(bl ? { url: URL.createObjectURL(bl), ar: cw / ch, fw: Math.min(1, cw / w * 1.12) } : null); }, 'image/png');
      };
      img.onerror = function () { res(null); };
      img.src = src;
    });
  }

  // ---------- data → pockets ----------
  var groups = [], sides = [], total = 0, nSides = 6, step = 60, cur = 0;
  function apothem() { return stage.querySelector('.rk-world').clientWidth / 2 / Math.tan(Math.PI / nSides) + 8; }
  function build(rows) {
    var notes = rows.map(function (e) {
      return { id: String(e.id), name: (e.name || '').trim(), message: (e.message || '').trim(), date: new Date(e.createdAt), raw: e.drawData, color: e.cardColor, pattern: e.pattern,
        place: window.TL2 && TL2.stampFor ? TL2.stampFor(e.createdAt) : null, sig: undefined };
    }).filter(function (n) { return n.message || n.raw || n.name; });
    notes.sort(function (a, b) { return b.date - a.date; });
    total = notes.length;
    var by = {};
    notes.forEach(function (n) {
      var key = n.place ? 'p:' + n.place.key : 'm:' + n.date.getFullYear() + '-' + n.date.getMonth();
      if (!by[key]) {
        by[key] = { key: key, place: n.place, notes: [],
          label: n.place ? String(n.place.credit && n.place.credit.en || '').split(' · ')[0] : MONTHS_LONG[n.date.getMonth()] + ' ' + n.date.getFullYear() };
        groups.push(by[key]);
      }
      by[key].notes.push(n);
    });
    var pockets = [{ leave: true }].concat(groups);
    nSides = Math.max(6, Math.ceil(pockets.length / TIERS)); step = 360 / nSides;
    while (pockets.length < nSides * TIERS) pockets.push({ empty: true });

    apPx = apothem(); world.style.setProperty('--ap', apPx.toFixed(2) + 'px');
    rack.textContent = '';
    for (var s = 0; s < nSides; s++) {
      var col = document.createElement('div'); col.className = 'rk-col'; col.style.setProperty('--ry', (s * step) + 'deg');
      pockets.slice(s * TIERS, (s + 1) * TIERS).forEach(function (p) { p.side = s; col.appendChild(pocketEl(p)); });
      rack.appendChild(col); sides.push(col);
    }
    sub.textContent = total + ' postcards, left by people who stopped by';
  }
  var WIRE = '<span class="rk-wire"></span><span class="rk-arm rk-arm-l"></span><span class="rk-arm rk-arm-r"></span>';
  // a pocket that is not facing you turns the rack to itself first
  function face(p) { var want = -(p.side + .5) * step; spinTo(want + Math.round((target - want) / 360) * 360); hint.hidden = true; }
  function pocketEl(p) {
    var el;
    if (p.leave) {
      el = document.createElement('a'); el.className = 'rk-pocket rk-leave'; el.href = '/?guestcard=open'; el.setAttribute('aria-label', 'Leave a postcard of your own');
      el.innerHTML = '<span class="rk-lean"><span class="rk-card rk-c1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>' + WIRE + '<span class="rk-tag"><span class="rk-name">Leave yours here</span></span></span>';
      el.addEventListener('click', function (e) { if (dragged) { e.preventDefault(); return; } if (!shown(p.side)) { e.preventDefault(); face(p); } });
      return el;
    }
    if (p.empty) {
      el = document.createElement('span'); el.className = 'rk-pocket is-empty'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<span class="rk-lean">' + WIRE + '</span>';
      return el;
    }
    el = document.createElement('button'); el.type = 'button'; el.className = 'rk-pocket';
    el.setAttribute('aria-label', p.label + ', ' + p.notes.length + (p.notes.length === 1 ? ' postcard' : ' postcards'));
    var layers = Math.min(4, p.notes.length), h = '';
    for (var i = layers; i >= 1; i--) h += '<span class="rk-card rk-c' + i + '">' + faceHTML(p, p.notes[i - 1], false) + '</span>';
    el.innerHTML = '<span class="rk-lean">' + h + WIRE + '<span class="rk-tag"><span class="rk-name">' + esc(p.label) + '</span><span class="rk-n">' + p.notes.length + '</span></span></span>';
    p.el = el;
    el.addEventListener('click', function () { if (dragged) return; if (!shown(p.side)) face(p); else openView(p, 0); });
    return el;
  }

  // ---------- turning the rack ----------
  var apPx = 0, ang = 0, vel = 0, target = 0, raf = 0, last = 0, dragged = false;
  function paint() {
    rack.style.transform = 'rotateY(' + ang.toFixed(3) + 'deg)';
    for (var i = 0; i < sides.length; i++) {
      var f = Math.cos((ang + i * step) * Math.PI / 180);
      sides[i].style.setProperty('--shade', clamp((1 - f) * .2, 0, .38).toFixed(3));
      sides[i].classList.toggle('is-away', f < .4);
    }
  }
  function sideAt(a) { return ((Math.round(-a / step - .5) % nSides) + nSides) % nSides; }          // the left one of the two columns facing you
  function snap(a) { return (Math.round(a / step - .5) + .5) * step; }
  function shown(k) { return k === cur || k === (cur + 1) % nSides; }
  function settle() {
    var i = sideAt(target);
    if (i === cur && settle.done) return;
    cur = i; settle.done = true;
    sides.forEach(function (c, k) { var on = shown(k); c.inert = !on; c.setAttribute('aria-hidden', String(!on)); });
    var gs = groups.filter(function (g) { return shown(g.side); }).sort(function (a, b) { return b.notes[0].date - a.notes[0].date; }), range = '';
    if (gs.length) {
      var newest = gs[0].notes[0].date, last = gs[gs.length - 1].notes, oldest = last[last.length - 1].date;
      range = shortDate(oldest) === shortDate(newest) ? shortDate(newest) : shortDate(oldest) + ' – ' + shortDate(newest);
    }
    where.textContent = range || 'Empty pockets';
    sharpen();
  }
  function tick(t) {
    var dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
    var acc = -120 * (ang - target) - 21 * vel;       // a firm spring, a touch under critical: it lands without wobble
    vel += acc * dt; ang += vel * dt;
    if (Math.abs(ang - target) < .04 && Math.abs(vel) < .6) { ang = target; vel = 0; raf = 0; paint(); return; }
    paint(); raf = requestAnimationFrame(tick);
  }
  function spinTo(a, v) {
    target = a; if (v != null) vel = v; settle();
    if (reduce.matches) { ang = target; vel = 0; paint(); return; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function turn(dir) { spinTo(snap(target) - dir * step * 2); hint.hidden = true; }                     // two fresh columns each time
  prevBtn.addEventListener('click', function () { turn(-1); });
  nextBtn.addEventListener('click', function () { turn(1); });
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); turn(1); }
  });

  var drag = null;
  stage.addEventListener('pointerdown', function (e) {
    if (e.button || V.open || !sides.length) return;
    dragged = false;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: ang, moved: false, lx: e.clientX, lt: e.timeStamp, v: 0, k: 180 / (Math.PI * apPx) };   // the card under your finger stays under it
  });
  stage.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
      drag.moved = true; dragged = true; drag.x = e.clientX; dx = 0; drag.a = ang;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      stage.classList.add('is-drag'); hint.hidden = true;
    }
    ang = drag.a + dx * drag.k;
    var dtm = e.timeStamp - drag.lt;
    if (dtm > 0) { drag.v = .7 * ((e.clientX - drag.lx) * drag.k / dtm * 1000) + .3 * drag.v; drag.lx = e.clientX; drag.lt = e.timeStamp; }
    paint();
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null; stage.classList.remove('is-drag');
    if (!d.moved) return;
    var v = e.timeStamp - d.lt > 80 ? 0 : d.v;                        // a pause before letting go is not a fling
    var want = snap(ang + v * .16), from = snap(d.a);
    want = clamp(want, from - step * 3, from + step * 3);
    spinTo(want, v);
    setTimeout(function () { dragged = false; }, 0);                 // the click that follows a drag is not a pick
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  // ---------- reading ----------
  var V = { open: false, g: null, i: 0, turned: true, busy: false, note: function () { return V.g.notes[V.i]; } };
  function targetRect() {
    var vw = html.clientWidth, vh = innerHeight, phone = vw < 600, capH = 44;
    var W = phone ? vw - 32 : Math.min(760, vw - 96, (vh - capH * 2 - 64) * 4 / 3);
    W = Math.max(Math.min(260, vw - 16), W); var H = W * .75;
    return { left: (vw - W) / 2, top: Math.max(capH + 8, (vh - H) / 2), width: W, height: H };
  }
  function place(r) {
    fly.style.left = r.left + 'px'; fly.style.top = r.top + 'px'; fly.style.width = r.width + 'px'; fly.style.height = r.height + 'px';
    $('.rk-cap', view).style.top = (r.top - 40) + 'px'; $('.rk-under', view).style.top = (r.top + r.height + 18) + 'px';
  }
  function fromPocket(r) {
    var top = V.g.el.querySelector('.rk-c1').getBoundingClientRect();
    var dx = top.left + top.width / 2 - (r.left + r.width / 2), dy = top.top + top.height / 2 - (r.top + r.height / 2);
    return 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + (top.width / r.width).toFixed(4) + ') rotateY(0deg)';
  }
  function setFront(n) {
    front.innerHTML = V.g.place
      ? '<img src="' + still(V.g.place.key, true) + '" alt=""><figcaption>' + esc(V.g.place.credit && V.g.place.credit.en || '') + '</figcaption>'
      : tint(n);
  }
  function setBack(n) {
    back.innerHTML = bigBody(n);
    view.setAttribute('aria-label', 'Postcard from ' + (n.name || 'Anonymous') + ', ' + longDate(n.date));
    if (n.sig === undefined && n.raw) {
      n.sig = null;
      processSig(n.raw).then(function (s) { n.sig = s; if (V.open && V.note() === n) { var box = $('.pb-sigbox', back); if (box) box.innerHTML = ink(n); } });
    }
  }
  function syncCap() {
    var n = V.g.notes.length;
    posEl.textContent = (V.i + 1) + ' of ' + n + ' · ' + V.g.label;
    newerBtn.disabled = V.i === 0; olderBtn.disabled = V.i === n - 1;
    newerBtn.hidden = olderBtn.hidden = n < 2;
    [].forEach.call(view.querySelectorAll('.rk-cap .g-dot'), function (d) { d.hidden = n < 2; });
    flipBtn.textContent = V.turned ? 'See the front' : 'Read the note';
  }
  var REST = 'translate(0px,0px) scale(1) rotateY(180deg)';
  function openView(g, i) {
    if (V.open || V.busy) return;
    V.open = true; V.busy = true; V.g = g; V.i = i; V.turned = true; V.opener = document.activeElement;
    view.hidden = false; html.classList.add('is-locked');
    var r = targetRect(); place(r); setFront(V.note()); setBack(V.note()); syncCap();
    fly.classList.remove('is-turning');
    var start = fromPocket(r);
    g.el.querySelector('.rk-c1').classList.add('is-out');            // the pocket shows the next card while this one is out
    requestAnimationFrame(function () { view.classList.add('is-in'); });
    var a = fly.animate([{ transform: start }, { transform: REST }], { duration: reduce.matches ? 1 : 620, easing: OUT, fill: 'both' });
    a.finished.then(function () { fly.style.transform = 'rotateY(180deg)'; a.cancel(); V.busy = false; fly.focus({ preventScroll: true }); }, function () {});
  }
  function closeView() {
    if (!V.open || V.busy) return;
    V.busy = true; view.classList.remove('is-in'); fly.classList.remove('is-turning');
    var r = targetRect(), now = 'translate(0px,0px) scale(1) rotateY(' + (V.turned ? 180 : 0) + 'deg)';
    var a = fly.animate([{ transform: now }, { transform: fromPocket(r) }], { duration: reduce.matches ? 1 : 460, easing: OUT, fill: 'both' });
    a.finished.then(function () {
      V.g.el.querySelector('.rk-c1').classList.remove('is-out');
      view.hidden = true; a.cancel(); fly.style.transform = ''; html.classList.remove('is-locked');
      V.open = false; V.busy = false;
      if (V.opener && V.opener.focus) V.opener.focus({ preventScroll: true });
    }, function () {});
  }
  function go(dir) {
    if (!V.open || V.busy) return;
    var j = V.i + dir; if (j < 0 || j >= V.g.notes.length) return;
    V.busy = true; fly.classList.remove('is-turning');
    var away = dir > 0 ? -1 : 1, dur = reduce.matches ? 1 : 150;
    var out = fly.animate([{ transform: 'translateX(0px) rotateY(180deg)', opacity: 1 }, { transform: 'translateX(' + (away * 36) + 'px) rotateY(180deg)', opacity: 0 }], { duration: dur, easing: 'ease-in', fill: 'both' });
    out.finished.then(function () {
      V.i = j; V.turned = true; fly.style.transform = 'rotateY(180deg)';
      setFront(V.note()); setBack(V.note()); syncCap();
      var inn = fly.animate([{ transform: 'translateX(' + (-away * 36) + 'px) rotateY(180deg)', opacity: 0 }, { transform: 'translateX(0px) rotateY(180deg)', opacity: 1 }], { duration: reduce.matches ? 1 : 240, easing: OUT, fill: 'both' });
      out.cancel();
      inn.finished.then(function () { inn.cancel(); V.busy = false; }, function () {});
    }, function () {});
  }
  function flip() {
    if (!V.open || V.busy) return;
    V.turned = !V.turned; fly.classList.add('is-turning');
    fly.style.transform = 'rotateY(' + (V.turned ? 180 : 0) + 'deg)'; syncCap();
  }
  newerBtn.addEventListener('click', function () { go(-1); });
  olderBtn.addEventListener('click', function () { go(1); });
  flipBtn.addEventListener('click', flip);
  putBtn.addEventListener('click', closeView);
  $('.rk-dim', view).addEventListener('click', closeView);
  document.addEventListener('keydown', function (e) {
    if (!V.open) return;
    if (e.key === 'Escape') { e.preventDefault(); closeView(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === ' ' && e.target === fly) { e.preventDefault(); flip(); }
  });
  // swipe the open card sideways for the next one in the pocket
  var sw = null;
  fly.addEventListener('pointerdown', function (e) { sw = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  fly.addEventListener('pointerup', function (e) {
    if (!sw || sw.id !== e.pointerId) return;
    var dx = e.clientX - sw.x, dy = e.clientY - sw.y; sw = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  });
  addEventListener('resize', function () {
    if (V.open) place(targetRect());
    if (sides.length) { apPx = apothem(); world.style.setProperty('--ap', apPx.toFixed(2) + 'px'); }
  });

  // ---------- go ----------
  import('/components/Guestbook/guestbookService.js?v=3').then(function (m) { return m.getEntries(); }).then(function (rows) {
    build(rows);
    prevBtn.disabled = nextBtn.disabled = false;
    ang = reduce.matches ? -step / 2 : 60; paint(); spinTo(-step / 2, 0);           // it arrives with the last of a turn
  }).catch(function () {
    sub.textContent = 'The postcards didn’t load. Reload to try again.';
  });
})();
