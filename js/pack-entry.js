/* The stamp pack on the homepage: the way in to apps.muhraufan.com.
   A plain click doesn't just follow the link. You lean in over the desk until it fills the window, and the envelope comes to
   where the apps page draws it (the same size, place and tilt), so when that page loads, nothing appears to move: the
   envelope is simply there, and its string comes off (the #open at the end of the address asks for that).
   The numbers below are the apps page's own layout, from ~/apps-shelf/packet/pack.js. */
(function () {
  var el = document.querySelector('[data-pke]'); if (!el) return;
  var local = /^(localhost|127\.0\.0\.1|192\.168\.[\d.]+)$/.test(location.hostname);
  var SITE = local ? 'http://' + location.hostname + ':4340/site-test/' : 'https://apps.muhraufan.com/';   // beside a local copy of the apps site, go to that one
  var APPS = SITE + '?from=home#open';   // from=home gives that page a way back here
  el.href = APPS;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)'), upright = matchMedia('(max-aspect-ratio: 1/1)');
  var EASE = 'cubic-bezier(0.3, 0, 0.1, 1)', MS = 620, WIDE = 1.398;   // WIDE: the picture's width for the envelope's
  var going = null;

  function clear() {
    if (!going) return;
    going.forEach(function (n) { n.remove(); }); going = null;
    el.classList.remove('is-going');
  }
  // Coming back with the Back button brings this page back as it was left: put the envelope back on its desk.
  window.addEventListener('pageshow', function (e) { if (e.persisted) clear(); });

  // Fetch the apps page, and what it shows first, as soon as the pointer or a finger shows interest, so it is there when the envelope lands.
  var warmed = null, here = null;
  function warm() {
    if (warmed) return;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = APPS.split('#')[0]; document.head.appendChild(l);
    var get = function (n) { var i = new Image(); i.src = SITE + 'art/' + n; return i; };
    warmed = [get(upright.matches ? 'desk-tall.jpg' : 'desk.jpg'), get('sealed.webp')];   // the wood and the envelope: all that page needs to look the same as this one's last picture
    here = Promise.all(warmed.map(function (i) { return new Promise(function (ok) { if (i.complete) ok(); i.onload = i.onerror = ok; }); }));
    here.then(function () { ['pack-body', 'pack-flap', 'pack-flapin', 'pack-button', 'pack-window', 'pack-slip'].forEach(function (n) { get(n + '.webp'); }); });
  }
  ['pointerenter', 'touchstart', 'focus'].forEach(function (ev) { el.addEventListener(ev, warm, { passive: true }); });

  el.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // a new tab or window is just the link
    if (reduce.matches || !el.animate) return;
    e.preventDefault();
    if (going) return;
    warm();

    var pack = el.querySelector('.pke-pack'), img = pack.querySelector('img');
    var v = window.visualViewport, seen = v && Math.abs(v.scale - 1) < 0.01;   // what is seen of the page: innerHeight can say more on a phone
    var W = document.documentElement.clientWidth, H = seen ? Math.round(v.height) : window.innerHeight, ox = seen ? v.offsetLeft : 0, oy = seen ? v.offsetTop : 0;
    var at = function (n) { var r = n.getBoundingClientRect(); return new DOMRect(r.left - ox, r.top - oy, r.width, r.height); }, card = at(el.querySelector('.pke-desk'));   // measured in the part that is seen
    // where the envelope is now: its turning point (its middle), the picture's width, and how it is held under the pointer
    var cs = getComputedStyle(pack), er = at(el);
    var w0 = pack.offsetWidth, x0 = er.left + pack.offsetLeft, y0 = er.top + pack.offsetTop;
    var k0 = parseFloat(cs.scale) || 1, r0 = cs.rotate && cs.rotate !== 'none' ? cs.rotate : '-5deg';
    // where the apps page has it; on a phone it lies above the front of a drawer
    var pw = Math.min(480, W * 0.72, (H * 0.68) / 1.46), w1 = pw * WIDE, x1 = W / 2, y1 = W <= 700 && H > W ? (H - 76) * 0.485 : H * 0.48;
    // the desk: the whole picture as that page lays it (it covers the window), and as this card shows it
    var tall = upright.matches, ratio = tall ? 2065 / 1180 : 1280 / 2240, dw = Math.max(W, H / ratio);
    var ds = parseFloat(getComputedStyle(el).getPropertyValue('--pke-span')) / dw, dx = card.left + card.width / 2 - W / 2, dy = card.top + card.height / 2 - H / 2;

    // Everything is laid out once, where it ends up, and only its transform, clip or opacity moves: nothing is laid out again on the way.
    var px = function (n) { return n.toFixed(1) + 'px'; }, make = function (tag, name) { var n = document.createElement(tag); n.className = name; return n; };
    var flood = make('div', 'pke-flood'), go = { duration: MS, easing: EASE, fill: 'forwards' };
    var wood = [new Image()]; wood[0].src = '/assets/pack/' + (tall ? 'wood-tall' : 'wood') + '.webp?v=2';
    if (warmed[0].complete && warmed[0].naturalWidth) wood.push(warmed[0].cloneNode());   // the sharp one, if it has come
    wood.forEach(function (n) {
      n.alt = ''; n.decoding = 'sync'; n.style.width = px(dw); n.style.height = px(dw * ratio); flood.appendChild(n);
      n.animate([{ transform: 'translate(' + px(dx) + ',' + px(dy) + ') scale(' + ds.toFixed(4) + ')' }, { transform: 'none' }], go);
    });
    var near = make('i', 'pke-near'), light = make('i', 'pke-light');   // the light on the card gives way to the light on the whole desk
    near.style.cssText = 'left:' + px(card.left) + ';top:' + px(card.top) + ';width:' + px(card.width) + ';height:' + px(card.height);
    flood.appendChild(near); flood.appendChild(light);
    near.animate([{ opacity: 1 }, { opacity: 0 }], { duration: MS * 0.5, easing: 'ease-out', fill: 'forwards' });
    light.animate([{ opacity: 0 }, { opacity: 1 }], go);

    var fly = make('div', 'pke-fly'), turn = make('div', 'pke-fly-turn'), shade = make('i', 'pke-fly-shade');
    fly.style.cssText = 'left:' + x1 + 'px;top:' + y1 + 'px;width:' + w1 + 'px';
    turn.appendChild(shade); turn.appendChild(img.cloneNode(false)); fly.appendChild(turn);
    var box = make('div', 'pke-go');   // the size of the window and no more: on a phone, something wider would make the page wider
    box.style.left = ox + 'px'; box.style.top = oy + 'px'; box.style.width = W + 'px'; box.style.height = H + 'px'; box.appendChild(flood); box.appendChild(fly); document.body.appendChild(box);
    going = [box];
    el.classList.add('is-going');

    flood.animate([
      { clipPath: 'inset(' + px(card.top) + ' ' + px(W - card.right) + ' ' + px(H - card.bottom) + ' ' + px(card.left) + ' round 22px)' },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)' }
    ], go);
    turn.animate([{ rotate: r0 }, { rotate: '-5deg' }], go);
    var a = fly.animate([
      { transform: 'translate(' + px(x0 - x1) + ',' + px(y0 - y1) + ') scale(' + (w0 * k0 / w1).toFixed(4) + ')' },
      { transform: 'none' }
    ], go);
    var leave = function () { location.href = APPS; };
    // It waits for those two pictures if they are still on their way, but not for long: the envelope lies there meanwhile.
    a.finished.then(function () { return Promise.race([here, new Promise(function (ok) { setTimeout(ok, 3000); })]); }).then(leave, leave);
  });
})();
