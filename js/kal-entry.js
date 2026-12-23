/* The Kaleidoskop 2026 entry in the corner of the homepage: the way in to 2026.muhraufan.com.
   Resting, the glass turns a sixth every few seconds and the next pattern fades in, as the film does between months.
   A plain click doesn't just follow the link: the film's dark blue opens out from the glass to the whole window while
   the glass comes to the middle, growing and turning. The film's page starts with the very same glass (which pattern, how
   far turned, where and how big are passed after the # in the address) and opens out of it. On the way back the film
   closes to that glass again, and this page takes it home to its corner.
   A new tab, a keyboard shortcut or reduced motion get the plain link. */
(function () {
  var el = document.querySelector('[data-kal]'); if (!el) return;
  var local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  var FILM = (local ? 'http://localhost:4343/lab/kaleidoskop-2026-c/' : 'https://2026.muhraufan.com/') + '?from=home';   // beside a local copy of the film, go to that one. from=home lets the film offer a way back here
  el.href = FILM;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var glass = el.querySelector('.kal-glass');
  var frames = [el.querySelector('.kal-f')];
  var root = document.documentElement, pic = function (n) { return '/assets/kaleidoskop/k' + n + '.webp'; };
  var store = { get: function () { try { return JSON.parse(sessionStorage.getItem('kal-away')); } catch (e) { return null; } },
    set: function (v) { try { v ? sessionStorage.setItem('kal-away', JSON.stringify(v)) : sessionStorage.removeItem('kal-away'); } catch (e) {} } };
  // The page was thrown away while they were at the film, so it is loading again under the cover from the <head>: start on the pattern they left with.
  var away = root.classList.contains('kal-back') ? store.get() : null;
  if (away) { frames[0].src = pic(away.k); frames[0].dataset.k = away.k; }
  var SRC = [1, 2, 3].filter(function (n) { return n !== (away ? away.k : 1); });
  var at = 0, angle = 0, timer = 0, going = null;
  var EASE = 'cubic-bezier(0.3, 0, 0.1, 1)', MS = 640, REST = 3800;

  // The other patterns arrive after the page has loaded, and join the round once they can be drawn.
  function more() {
    SRC.forEach(function (n) {
      var im = new Image(); im.className = 'kal-f'; im.alt = ''; im.width = im.height = 560; im.decoding = 'async'; im.dataset.k = n; im.src = pic(n);
      var ok = function () { glass.appendChild(im); frames.push(im); };
      if (im.decode) im.decode().then(ok, function () {}); else im.onload = ok;
    });
  }
  function show(i) {
    if (i === at) return;
    frames.forEach(function (f, k) { f.classList.toggle('was-on', k === at); f.classList.toggle('is-on', k === i); });
    at = i;
  }
  function turn() {
    angle += 60; glass.style.rotate = angle + 'deg';
    if (frames.length > 1) show((at + 1) % frames.length);
  }
  function rest() {
    clearTimeout(timer);
    if (reduce.matches || document.hidden || going) return;
    timer = setTimeout(function () { turn(); rest(); }, REST);
  }
  document.addEventListener('visibilitychange', rest);
  if (reduce.addEventListener) reduce.addEventListener('change', rest);
  var start = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 900); })(function () { more(); rest(); }, { timeout: 3000 }); };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });

  // A pointer over it turns it once straight away, and fetches the film's page so it is there when the glass lands.
  var warmed = false, lastTurn = 0;
  function warm() {
    if (warmed) return; warmed = true;
    ['', 'lib/three.module.min.js', 'art/gouache.webp', 'art/ink.webp', 'art/apr.webp', 'art/arsip.webp', 'art/oct.webp'].forEach(function (f) {   // the page, and the heavy things it waits for
      var l = document.createElement('link'); l.rel = 'prefetch'; l.href = f ? FILM.split('?')[0] + f : FILM; document.head.appendChild(l);
    });
  }
  ['pointerenter', 'touchstart', 'focus'].forEach(function (ev) { el.addEventListener(ev, warm, { passive: true }); });
  el.addEventListener('pointerenter', function (e) {
    if (e.pointerType !== 'mouse' || reduce.matches || going) return;
    var now = performance.now(); if (now - lastTurn < 700) return; lastTurn = now;
    turn(); rest();
  });

  // Where it sits. Two things can move it from its corner:
  // - on a phone the page can be a little wider than the screen, and the browser then hangs fixed things in a box
  //   bigger than the screen (Chrome does when anything pokes out sideways). The corner that counts is the screen's;
  // - on a narrow window the footer's own controls sit where this floats, so the footer pushes it up as it scrolls in.
  var footer = document.querySelector('.m-footer'), vv = window.visualViewport, queued = false, dx = 0, dy = 0;
  var probe = document.createElement('i'); probe.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none'; el.before(probe);
  function screenBox() {   // the part of the page on screen, in the coordinates getBoundingClientRect uses
    var one = !vv || Math.abs(vv.scale - 1) < 0.01;   // pinched in, the screen is no longer the frame to hang it in
    return one && vv ? { x: vv.offsetLeft, y: vv.offsetTop, w: vv.width, h: vv.height } : null;
  }
  function place() {
    queued = false;
    var box = probe.getBoundingClientRect(), scr = screenBox();
    if (scr) { dx = Math.max(0, box.width - scr.w); dy = Math.max(0, box.height - scr.h); }
    var up = dy;
    if (footer) {
      var f = footer.getBoundingClientRect(), cs = getComputedStyle(el);
      var left = box.width - dx - (parseFloat(cs.right) || 0) - el.offsetWidth - 18;   // 18: the strips reach past the glass
      var floor = scr ? scr.y + scr.h : box.height;
      if (f.top < floor && f.bottom > 0 && f.right > left) up = Math.max(dy, box.height - f.top + 6);
    }
    el.style.setProperty('--kal-x', (-dx).toFixed(1) + 'px'); el.style.setProperty('--kal-y', (-up).toFixed(1) + 'px');
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(place); } }
  window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask);
  if (vv) vv.addEventListener('resize', ask);
  if (window.ResizeObserver) new ResizeObserver(ask).observe(probe);   // the box fixed things hang in changed, with no scroll or resize to say so
  window.addEventListener('load', ask, { once: true });
  ask();

  var EL = function (c) { var d = document.createElement('div'); d.className = c; return d; };
  var px = function (n) { return n.toFixed(1) + 'px'; };
  function bar() { var d = EL(''); d.style.cssText = 'position:absolute;visibility:hidden;overflow:scroll;width:50px;height:50px'; document.body.appendChild(d); var w = d.offsetWidth - d.clientWidth; d.remove(); return w; }   // the film has no scrollbar, so its middle is not this page's

  // The blue and the glass, laid out once where they rest: over the whole window, and in the middle of it.
  function lay(k) {
    var box = probe.getBoundingClientRect(), scr = screenBox() || { x: 0, y: 0, w: box.width, h: box.height };
    var W = scr.w + bar(), H = scr.h, d = Math.round(Math.min(Math.min(W, H) * 0.74, 620));
    var g = { x: Math.round(scr.x + W / 2), y: Math.round(scr.y + H / 2), d: d, box: box, scr: scr, flood: EL('kal-flood'), fly: EL('kal-fly'), spin: EL('kal-fly-turn') };
    var im = new Image(); im.alt = ''; im.decoding = 'sync'; im.src = pic(k); g.spin.appendChild(im); g.fly.appendChild(g.spin);
    g.fly.style.cssText = 'left:' + px(g.x) + ';top:' + px(g.y) + ';width:' + px(d);
    return g;
  }
  // One move, both ways: out of the corner to the middle, or home again.
  function move(g, home, from, to) {
    var r = glass.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var far = Math.hypot(Math.max(x, g.box.width - x), Math.max(y, g.box.height - y)) + 2, at = ' at ' + px(x) + ' ' + px(y) + ')';
    // 6: the paper rim, 3px each side
    var small = 'translate(' + px(x - g.x) + ',' + px(y - g.y) + ') scale(' + ((el.offsetWidth + 6) / g.d).toFixed(4) + ')';
    var way = function (n, a, b) { return n.animate(home ? [b, a] : [a, b], { duration: MS, easing: EASE, fill: 'both' }); };
    way(g.flood, { clipPath: 'circle(' + px(el.offsetWidth / 2) + at }, { clipPath: 'circle(' + px(far) + at });
    g.spin.animate([{ rotate: from + 'deg' }, { rotate: to + 'deg' }], { duration: MS, easing: EASE, fill: 'both' });
    return way(g.fly, { transform: small }, { transform: 'none' });
  }
  function clear() {
    if (!going) return;
    going.flood.remove(); going.fly.remove(); going = null;
    el.classList.remove('is-going'); rest();
  }
  function comeHome() {
    store.set(null);
    if (reduce.matches) return clear();
    var g = going;
    requestAnimationFrame(function () { requestAnimationFrame(function () {   // let the page draw itself once under the blue first
      if (going !== g) return;
      move(g, true, g.turned, angle).finished.then(clear, clear);
    }); });
  }
  // Coming back brings this page back as it was left, with the glass in the middle, which is where the film leaves it.
  window.addEventListener('pageshow', function (e) { if (e.persisted && going) comeHome(); });
  if (away) {
    angle = away.a; glass.style.transition = 'none'; glass.style.rotate = angle + 'deg';
    going = lay(away.k); going.turned = away.a + 120; going.spin.style.rotate = going.turned + 'deg';
    el.style.animation = 'none'; el.classList.add('is-going');
    document.body.appendChild(going.flood); document.body.appendChild(going.fly);
    root.classList.remove('kal-back');
    var once = function () { if (!once.done) { once.done = true; glass.style.transition = ''; comeHome(); } };
    if (document.readyState === 'complete') once(); else { window.addEventListener('load', once, { once: true }); setTimeout(once, 1600); }
  }

  el.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // a new tab or window is just the link
    if (reduce.matches || !el.animate) return;
    e.preventDefault();
    if (going) return;
    clearTimeout(timer);
    var k = +frames[at].dataset.k, g = going = lay(k), a = angle % 360;
    g.turned = a + 120;
    var trip = move(g, false, a, g.turned);
    document.body.appendChild(g.flood); document.body.appendChild(g.fly);
    el.classList.add('is-going');
    angle = a; glass.style.transition = 'none'; glass.style.rotate = a + 'deg'; void glass.offsetWidth; glass.style.transition = '';   // hidden now: drop the whole turns it has made
    store.set({ k: k, a: a });
    var leave = function () { location.href = FILM + '#glass=' + [k, g.turned, g.x - Math.round(g.scr.x), g.y - Math.round(g.scr.y), g.d].join(','); };
    trip.finished.then(leave, leave);
  });
})();
