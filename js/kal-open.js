/* The Kaleidoskop 2026 entry in the corner of the homepage: the way in to 2026.muhraufan.com.
   Resting, the glass turns a sixth every few seconds and the next pattern fades in, as the film does between months.
   A plain click opens the film right here, over the page, so no page is swapped for another and nothing can blink:
   the film's dark blue opens out from the glass while the glass comes to the middle, growing and turning; the film loads
   under it, starts on the very pattern the glass is showing, and the glass opens until the film has the whole window.
   The film's own button or the browser's Back closes it to the glass again, which flies home to its corner.
   The film's half is door.js in the film. A new tab, a keyboard shortcut or reduced motion get the plain link. */
(function () {
  var el = document.querySelector('[data-kal]'); if (!el) return;
  var local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  var SITE = local ? 'http://localhost:4343' : 'https://2026.muhraufan.com', FILM = SITE + (local ? '/lab/kaleidoskop-2026-c/' : '/');   // beside a local copy of the film, open that one
  el.href = FILM + '?from=home';   // from=home lets the film offer a way back here
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var glass = el.querySelector('.kal-glass'), root = document.documentElement;
  var frames = [glass.querySelector('.kal-f')];
  var at = 0, angle = 0, timer = 0, trip = null;
  var EASE = 'cubic-bezier(0.3, 0, 0.1, 1)', INOUT = 'cubic-bezier(0.77, 0, 0.175, 1)', MS = 640, REST = 3800, RIM = 0.027;

  // The film arranges its paper differently in a tall window and a wide one, so the glass has three pictures of each.
  var tall = matchMedia('(max-aspect-ratio: 19/20)');
  function pic(n) { return '/assets/kaleidoskop/' + (tall.matches ? 'tall-' : 'wide-') + n + '.webp'; }
  function dress() { frames.forEach(function (f) { if (f.parentNode.tagName !== 'PICTURE') f.src = pic(f.dataset.k); }); }   // the first one picks for itself, in the page
  dress(); tall.addEventListener('change', function () { if (!trip) dress(); });

  // The other patterns arrive after the page has loaded, and join the round once they can be drawn.
  function more() {
    [2, 3].forEach(function (n) {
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
    if (reduce.matches || document.hidden || trip) return;
    timer = setTimeout(function () { turn(); rest(); }, REST);
  }
  document.addEventListener('visibilitychange', rest);
  if (reduce.addEventListener) reduce.addEventListener('change', rest);
  var start = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 900); })(function () { more(); rest(); }, { timeout: 3000 }); };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });

  // A pointer over it turns it once straight away, and fetches the heavy things the film waits for.
  var warmed = false, lastTurn = 0;
  function warm() {
    if (warmed) return; warmed = true;
    ['lib/three.module.min.js', 'art/gouache.webp', 'art/ink.webp', 'art/apr.webp', 'art/arsip.webp', 'art/oct.webp'].forEach(function (f) {
      var l = document.createElement('link'); l.rel = 'prefetch'; l.href = FILM + f; document.head.appendChild(l);
    });
  }
  ['pointerenter', 'touchstart', 'focus'].forEach(function (ev) { el.addEventListener(ev, warm, { passive: true }); });
  el.addEventListener('pointerenter', function (e) {
    if (e.pointerType !== 'mouse' || reduce.matches || trip) return;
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

  var EL = function (c, t) { var d = document.createElement(t || 'div'); d.className = c; return d; };
  var px = function (n) { return n.toFixed(1) + 'px'; };
  function bar() { var d = EL(''); d.style.cssText = 'position:absolute;visibility:hidden;overflow:scroll;width:50px;height:50px'; document.body.appendChild(d); var w = d.offsetWidth - d.clientWidth; d.remove(); return innerWidth > root.clientWidth ? w : 0; }   // the film covers the scrollbar's place too, so its middle is not this page's

  // Everything the trip needs, laid out once at full size and then only ever scaled and moved: that is what a phone can do without dropping a frame.
  function lay(k) {
    var box = probe.getBoundingClientRect(), scr = screenBox() || { x: 0, y: 0, w: box.width, h: box.height };
    var g = { k: k, W: scr.w + bar(), H: scr.h, left: scr.x, top: scr.y, step: 'going' };
    g.d = Math.round(Math.min(Math.min(g.W, g.H) * 0.74, 620)); g.x = scr.x + g.W / 2; g.y = scr.y + g.H / 2;
    g.far = Math.hypot(g.W, g.H) / 2 + 4;
    g.flood = EL('kal-flood'); g.fly = EL('kal-fly'); g.spin = EL('kal-fly-turn'); g.ring = EL('kal-ring');
    var im = new Image(); im.alt = ''; im.decoding = 'sync'; im.src = frames[at].currentSrc || frames[at].src; g.spin.appendChild(im); g.fly.appendChild(g.spin);
    var mid = 'left:' + px(g.x) + ';top:' + px(g.y) + ';width:' + px(g.d);
    g.fly.style.cssText = mid;
    g.ring.style.cssText = mid + ';border-width:' + px(g.d * RIM) + ';box-shadow:0 0 0 ' + px(g.far - g.d / 2 + 6) + ' #24386b';
    return g;
  }
  // One move, both ways: out of the corner to the middle, or home again.
  function move(g, home, from, to) {
    var r = glass.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, s = el.offsetWidth, D = 600;
    var far = 2 * (Math.hypot(Math.max(x - g.left, g.left + g.W - x), Math.max(y - g.top, g.top + g.H - y)) + 4);
    g.flood.style.cssText = 'left:' + px(x) + ';top:' + px(y) + ';width:' + D + 'px';
    var small = 'translate(' + px(x - g.x) + ',' + px(y - g.y) + ') scale(' + ((s + 6) / g.d).toFixed(4) + ')';   // 6: the paper rim, 3px each side
    var way = function (n, a, b) { return n.animate(home ? [b, a] : [a, b], { duration: MS, easing: EASE, fill: 'both' }); };
    way(g.flood, { transform: 'scale(' + (s / D).toFixed(4) + ')' }, { transform: 'scale(' + (far / D).toFixed(4) + ')' });
    g.spin.animate([{ transform: 'rotate(' + from + 'deg)' }, { transform: 'rotate(' + to + 'deg)' }], { duration: MS, easing: EASE, fill: 'both' });
    return way(g.fly, { transform: small }, { transform: 'translate(0px,0px) scale(1)' }).finished;
  }
  function iris(g, from, to, ms) {   // the hole in the blue
    return g.ring.animate([{ transform: 'scale(' + from.toFixed(4) + ')' }, { transform: 'scale(' + to.toFixed(4) + ')' }], { duration: ms, easing: INOUT, fill: 'both' }).finished;
  }
  function wide(g) { return g.far / (g.d * (0.5 - RIM)); }   // how far the hole opens to have its rim outside the window
  function say(g, kal, more) { if (g.film && g.film.contentWindow) g.film.contentWindow.postMessage(Object.assign({ kal: kal }, more), SITE); }
  function still(on) {   // the page under the film holds still
    [].forEach.call(document.body.children, function (n) { if (!/^(SCRIPT|STYLE)$/.test(n.tagName) && !/kal-/.test(n.className)) n.inert = on; });
    root.classList.toggle('kal-open', on);
  }
  function angleOf(n) { var m = new DOMMatrix(getComputedStyle(n).transform); return (Math.atan2(m.b, m.a) * 180 / Math.PI + 360) % 360; }

  async function goIn() {
    clearTimeout(timer);
    var g = trip = lay(+frames[at].dataset.k), a = angle % 360;
    g.y0 = window.scrollY;
    try { document.domain = local ? location.hostname : 'muhraufan.com'; } catch (e) {}   // the film says the same: without it Safari holds a page inside a page to 30 frames a second
    g.film = EL('kal-film', 'iframe'); g.film.title = 'Raufan\u2019s Kaleidoskop 2026'; g.film.allow = 'autoplay; web-share; clipboard-write; fullscreen';
    g.film.style.cssText = 'left:' + px(g.left) + ';top:' + px(g.top) + ';width:' + px(g.W) + ';height:' + px(g.H);
    g.film.src = FILM + '?in=' + g.k;
    g.film.style.visibility = 'hidden';
    var flight = move(g, false, a, a + 120);
    document.body.append(g.film, g.flood, g.ring, g.fly);   // the film loads out of sight; the blue with a hole in it goes over it; the glass over the hole
    g.ring.style.visibility = 'hidden'; el.classList.add('is-going');
    angle = a; glass.style.transition = 'none'; glass.style.rotate = a + 'deg'; void glass.offsetWidth; glass.style.transition = '';   // hidden now: drop the whole turns it has made
    g.up = new Promise(function (ok) { g.isUp = ok; }); g.set = new Promise(function (ok) { g.isReady = ok; });
    await flight; if (trip !== g) return;
    g.ring.style.visibility = ''; g.film.style.visibility = '';
    still(true); fit(g);
    g.spin.getAnimations().forEach(function (n) { n.cancel(); });
    g.spin.animate([{ transform: 'rotate(' + (a + 120) + 'deg)' }, { transform: 'rotate(' + (a + 120 + 1080) + 'deg)' }], { duration: 24000, easing: 'cubic-bezier(0.06, 0, 1, 1)', fill: 'both' });
    history.pushState({ kal: 1 }, ''); g.step = 'waiting';
    g.late = setTimeout(function () { location.href = el.href; }, 20000);   // it never came: follow the plain link
    await g.set; clearTimeout(g.late); if (trip !== g || g.step !== 'waiting') return;
    g.step = 'opening';
    var now = angleOf(g.spin); g.spin.getAnimations().forEach(function (n) { n.cancel(); }); g.spin.style.transform = 'rotate(' + now + 'deg)';
    say(g, 'open', { a: now, d: g.d });
    await g.up; g.fly.style.visibility = 'hidden';   // the film shows the same picture in the hole
    await iris(g, 1, wide(g), 860);
    g.ring.style.visibility = 'hidden'; g.flood.style.visibility = 'hidden'; g.step = 'open';
    try { g.film.focus(); } catch (e) {}
    if (g.back) goHome();
  }
  async function goHome() {
    var g = trip; if (!g) return;
    if (g.step === 'going' || g.step === 'opening') { g.back = true; return; }   // let the move finish first
    if (g.step === 'leaving') return;
    clearTimeout(g.late); var waiting = g.step === 'waiting', from = waiting ? angleOf(g.spin) : 0; g.step = 'leaving';
    if (!waiting) {
      say(g, 'closing'); g.flood.style.visibility = g.ring.style.visibility = '';
      await iris(g, wide(g), 1, 640);
      var pic = await Promise.race([new Promise(function (ok) { g.isShot = ok; say(g, 'shot', { d: g.d }); }), new Promise(function (ok) { setTimeout(ok, 700); })]);
      if (pic) { var c = document.createElement('canvas'); c.width = pic.width; c.height = pic.height; c.getContext('2d').drawImage(pic, 0, 0); g.spin.replaceChildren(c); }
      g.fly.style.visibility = '';
    }
    g.spin.getAnimations().forEach(function (n) { n.cancel(); });
    still(false); if (Math.abs(window.scrollY - g.y0) > 1) window.scrollTo({ top: g.y0, behavior: 'instant' });
    await new Promise(function (ok) { requestAnimationFrame(function () { requestAnimationFrame(ok); }); });   // the glass is over the hole before the film goes
    g.film.remove(); g.ring.remove(); place();
    await move(g, true, from, from + 120);
    // home: it turns once more and its own pattern falls in, as it always does
    var c2 = g.spin.querySelector('canvas');
    if (c2) { c2.className = 'kal-f is-on'; c2.style.rotate = (from + 120 - angle) + 'deg'; glass.appendChild(c2); }
    g.flood.remove(); g.fly.remove(); trip = null; el.classList.remove('is-going'); dress();
    if (c2) { void glass.offsetWidth; angle += 60; glass.style.rotate = angle + 'deg'; c2.classList.remove('is-on'); c2.classList.add('kal-gone'); setTimeout(function () { c2.remove(); }, 700); }
    rest();
  }
  // The window changed under the film (a phone turned, a toolbar slid away).
  function fit(g) {
    var box = probe.getBoundingClientRect(), scr = screenBox() || { x: 0, y: 0, w: box.width, h: box.height };
    g.left = scr.x; g.top = scr.y; g.W = Math.max(scr.w, root.clientWidth <= scr.w ? root.clientWidth : 0); g.H = scr.h; g.x = g.left + g.W / 2; g.y = g.top + g.H / 2; g.far = Math.hypot(g.W, g.H) / 2 + 4;
    g.film.style.cssText = 'left:' + px(g.left) + ';top:' + px(g.top) + ';width:' + px(g.W) + ';height:' + px(g.H);
    [g.ring, g.fly].forEach(function (n) { n.style.left = px(g.x); n.style.top = px(g.y); });
    g.ring.style.boxShadow = '0 0 0 ' + px(g.far - g.d / 2 + 6) + ' #24386b';
  }
  var refit = function () { if (trip && trip.film.isConnected) fit(trip); };
  window.addEventListener('resize', refit); if (vv) vv.addEventListener('resize', refit);

  window.addEventListener('message', function (e) {
    var g = trip, m = e.data; if (!g || !m || e.origin !== SITE || e.source !== g.film.contentWindow) return;
    if (m.kal === 'ready') g.isReady(); else if (m.kal === 'up') g.isUp(); else if (m.kal === 'shot' && g.isShot) g.isShot(m.pic);
    else if (m.kal === 'close') { if (history.state && history.state.kal) history.back(); else goHome(); }
  });
  window.addEventListener('popstate', function (e) {
    if (trip) goHome(); else if (e.state && e.state.kal && !reduce.matches) history.replaceState(null, '');   // Forward: the film is gone, stay on the page
  });
  if (history.state && history.state.kal) history.replaceState(null, '');

  el.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // a new tab or window is just the link
    if (reduce.matches || !el.animate) return;
    e.preventDefault(); if (!trip) goIn();
  });
})();
