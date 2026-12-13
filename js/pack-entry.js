/* The sticker pack on the homepage: the way in to apps.muhraufan.com.
   A plain click doesn't just follow the link. The piece of mat grows to fill the window and the pack flies to
   where the apps page draws it (the same size, place and tilt), so when that page loads, nothing appears to
   move: the pack is simply there, and it tears itself open (the #open at the end of the address asks for that).
   The numbers below are the apps page's own layout, from ~/apps-shelf/pack/pack.js. */
(function () {
  var el = document.querySelector('[data-pke]'); if (!el) return;
  var local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  var APPS = (local ? 'http://localhost:4340/pack/' : 'https://apps.muhraufan.com/') + '?from=home#open';   // beside a local copy of the apps site, go to that one. from=home gives that page a way back here
  el.href = APPS;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(0.3, 0, 0.1, 1)', MS = 560;
  var going = null;

  function clear() {
    if (!going) return;
    going.forEach(function (n) { n.remove(); }); going = null;
    el.classList.remove('is-going');
  }
  // Coming back with the Back button brings this page back as it was left: put the pack back on its mat.
  window.addEventListener('pageshow', function (e) { if (e.persisted) clear(); });

  // Fetch the apps page as soon as the pointer or a finger shows interest, so it is there when the pack lands.
  var warmed = false;
  function warm() {
    if (warmed) return; warmed = true;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = APPS.split('#')[0]; document.head.appendChild(l);
  }
  ['pointerenter', 'touchstart', 'focus'].forEach(function (ev) { el.addEventListener(ev, warm, { passive: true }); });

  el.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // a new tab or window is just the link
    if (reduce.matches || !el.animate) return;
    e.preventDefault();
    if (going) return;

    var mat = el.querySelector('.pke-mat').getBoundingClientRect();
    var pack = el.querySelector('.pke-pack'), img = pack.querySelector('img');
    var W = document.documentElement.clientWidth, H = window.innerHeight;
    // where the pack is now: its turning point (the middle of the pack), the picture's width, and how it is held under the pointer
    var cs = getComputedStyle(pack), er = el.getBoundingClientRect();
    var w0 = pack.offsetWidth, x0 = er.left + pack.offsetLeft, y0 = er.top + pack.offsetTop;
    var k0 = parseFloat(cs.scale) || 1, r0 = cs.rotate && cs.rotate !== 'none' ? cs.rotate : '-5deg';
    // where the apps page has it
    var pw = Math.min(400, W * 0.72, (H * 0.68) / 1.46), w1 = pw * 1.4, x1 = W / 2, y1 = H * 0.48;

    // Both are laid out once, where they end up, and only their transform or clip moves: nothing is laid out again on the way.
    var flood = document.createElement('div'); flood.className = 'pke-flood';
    var fly = document.createElement('div'); fly.className = 'pke-fly';
    fly.style.cssText = 'left:' + x1 + 'px;top:' + y1 + 'px;width:' + w1 + 'px';
    var turn = document.createElement('div'); turn.className = 'pke-fly-turn';
    var shade = document.createElement('i'); shade.className = 'pke-fly-shade';
    turn.appendChild(shade); turn.appendChild(img.cloneNode(false)); fly.appendChild(turn);
    document.body.appendChild(flood); document.body.appendChild(fly);
    going = [flood, fly];
    el.classList.add('is-going');

    var px = function (n) { return n.toFixed(1) + 'px'; };
    flood.animate([
      { clipPath: 'inset(' + px(mat.top) + ' ' + px(W - mat.right) + ' ' + px(H - mat.bottom) + ' ' + px(mat.left) + ' round 22px)' },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)' }
    ], { duration: MS, easing: EASE, fill: 'forwards' });
    turn.animate([{ rotate: r0 }, { rotate: '-5deg' }], { duration: MS, easing: EASE, fill: 'forwards' });
    shade.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: MS, easing: EASE, fill: 'forwards' });
    var a = fly.animate([
      { transform: 'translate(' + px(x0 - x1) + ',' + px(y0 - y1) + ') scale(' + (w0 * k0 / w1).toFixed(4) + ')' },
      { transform: 'none' }
    ], { duration: MS, easing: EASE, fill: 'forwards' });
    var leave = function () { location.href = APPS; };
    a.finished.then(leave, leave);
  });
})();
