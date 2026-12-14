/* Guestbook: the postcard rack.
   Data: live guestbook_entries via guestbookService. A note's place is where Raufan was last seen when it was written (TL2.stampFor).
   Every pocket is one such place (or one month, for notes from before that existed).
   The rack is a square wire spinner that fills the screen: four sides, two columns of pockets on each.
   It turns by drag, arrows or keys; a postcard lifts out, flips to its note, and goes back. A blank one is written and posted here.
   "#note-<id>" opens that postcard (the homepage deck links here that way); "?dry" posts nothing. */
(function () {
  'use strict';
  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var stage = $('#rk-stage'), shBody = $('.rk-sh-body'), where = $('#rk-where'), rack = $('#rk-rack'), countEl = $('#g-count');
  var prevBtn = $('#rk-prev'), nextBtn = $('#rk-next');
  var view = $('#rk-view'), deck = $('#rk-deck'), fly = $('#rk-fly'), tilt = $('#rk-tilt'), flipper = $('#rk-flipper'), front = $('#rk-front'), back = $('#rk-back');
  var cap = $('#rk-cap'), bar = $('#rk-bar'), newerBtn = $('#rk-newer'), olderBtn = $('#rk-older'), flipBtn = $('#rk-flip'), flipText = $('#rk-flip-t'), putBtn = $('#rk-put'), postBtn = $('#rk-post');
  var plies = [$('.rk-ply-1'), $('.rk-ply-2')];
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // the curves, named once
  var OUT = 'cubic-bezier(0.2, 0, 0, 1)';            // the site's --ease-out
  var QUICK = 'cubic-bezier(0, 0, .2, 1)';           // off at once, then easing
  var SOFT = 'cubic-bezier(.45, 0, .3, 1)';          // over the top of an arc and gently down
  var THROW = 'cubic-bezier(.3, .6, .6, 1)';         // a card leaving the hand: it is already moving
  var OPEN_MS = 560, CLOSE_MS = 420;
  function noop() {}
  var FACES = 4, COLS = 2, STEP = 90, PEEK = 9;      // at rest the rack shows one side, and a sliver of the next
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // ---------- strings (the card back's words are the homepage card's) ----------
  var T = {
    en: { from: 'From', to: 'To', toName: 'Raufan', anon: 'Anonymous', label: 'Guest card', title: 'Thank you for visiting! -Raufan', message: 'Message', signature: 'Signature',
      noMsg: 'No message', noSig: 'No signature', credit: 'Guestbook · muhraufan.com', seen: 'Last seen · ', of: ' of ',
      count: function (n) { return n + ' ' + (n === 1 ? 'note' : 'notes') + ' from visitors'; },
      pocket: function (l, n) { return l + ', ' + n + (n === 1 ? ' postcard' : ' postcards'); },
      month: function (d) { return MONTHS_LONG[d.getMonth()] + ' ' + d.getFullYear(); }, day: function (d) { return MONTHS[d.getMonth()] + ' ' + d.getDate(); },
      side: function (k, n) { return ', side ' + k + ' of ' + n; },
      stage: 'Postcard rack. Drag or use the arrow keys to turn it.', newerSide: 'Turn the rack to newer postcards', olderSide: 'Turn the rack to older postcards',
      newer: 'Newer postcard in this pocket', older: 'Older postcard in this pocket', seeFront: 'See the front', readNote: 'Read the note',
      leave: 'Leave yours here', leaveAria: 'Leave a postcard of your own', yours: 'Your postcard', yoursHint: 'write it, then post it',
      viewAria: function (n, d) { return 'Postcard from ' + n + ', ' + d; }, writeAria: 'Leave a note for Raufan',
      msgPh: 'Leave a short note', namePh: 'Your name', signHere: 'Sign here', clear: 'Clear', post: 'Post it', posting: 'Posting',
      unsent: 'That didn’t send.', unsentMore: ' Your card is still here, try again.',
      posted: 'Posted. Thank you!', postedMore: function (l) { return ' It goes in with ' + l + '.'; }, postedAria: 'Your postcard, posted',
      empty: 'Empty pockets', loading: 'Gathering the postcards…', error: "Couldn't gather the notes.", retry: 'Try again' },
    ja: { from: 'From', to: '', toName: 'ラウファン 様', anon: '名無し', label: 'Guest card', title: '来てくれてありがとう！ -Raufan', message: 'メッセージ', signature: 'サイン',
      noMsg: 'メッセージなし', noSig: 'サインなし', credit: 'Guestbook · muhraufan.com', seen: 'Last seen · ', of: ' / ',
      count: function (n) { return n + '人の来訪者から届いたカード'; },
      pocket: function (l, n) { return l + '、カード' + n + '枚'; },
      month: function (d) { return d.getFullYear() + '年' + (d.getMonth() + 1) + '月'; }, day: function (d) { return (d.getMonth() + 1) + '月' + d.getDate() + '日'; },
      side: function (k, n) { return '、' + n + '面のうち' + k + '面目'; },
      stage: 'カードのラック。ドラッグか矢印キーで回せます。', newerSide: 'ラックを回して新しいカードへ', olderSide: 'ラックを回して前のカードへ',
      newer: 'このポケットの新しいカード', older: 'このポケットの前のカード', seeFront: '表を見る', readNote: 'カードを読む',
      leave: 'あなたの一枚はここに', leaveAria: '自分のカードを残す', yours: 'あなたのカード', yoursHint: '書いたら投函してください',
      viewAria: function (n, d) { return n + 'さんからのカード、' + d; }, writeAria: 'ラウファンにカードを残す',
      msgPh: 'ひとことどうぞ', namePh: 'お名前', signHere: 'ここにサイン', clear: '消す', post: '投函する', posting: '投函中',
      unsent: '送れませんでした。', unsentMore: ' カードはそのままです。もう一度どうぞ。',
      posted: '投函しました。ありがとう！', postedMore: function (l) { return ' ' + l + 'のポケットに入ります。'; }, postedAria: 'あなたのカード、投函済み',
      empty: '空のポケット', loading: 'カードを集めています…', error: 'カードを集められませんでした。', retry: 'もう一度' }
  };
  function lang() { return html.getAttribute('data-lang') === 'ja' ? 'ja' : 'en'; }
  function t() { return T[lang()]; }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tod() { return html.getAttribute('data-tod') || 'midday'; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pmDate(d) { return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getFullYear()).slice(2); }
  function longDate(d) { return d.toLocaleDateString(lang() === 'ja' ? 'ja-JP' : 'en-US', { year: 'numeric', month: lang() === 'ja' ? 'long' : 'short', day: 'numeric' }); }
  function shortDate(d) { return t().day(d); }
  function creditOf(place) { var c = place && place.credit; return c ? (c[lang()] || c.en || '') : ''; }

  // ---------- pictures ----------
  function still(key, big) { return '/timeline/img/' + key + '-' + tod() + (big ? '-l' : '-s') + '.webp'; }
  function stampSrc(key) { return '/last-seen/stamps/' + key + '-' + tod() + '.webp'; }
  // a picture is fetched and decoded off to the side, so putting it in costs no frame
  function loaded(src) {
    var im = new Image(); im.src = src;
    return (im.decode ? im.decode() : new Promise(function (res) { im.onload = im.onerror = res; })).then(noop, noop);
  }
  // a change of light is a dissolve, as it is for the page's own colours: the old picture fades off the new one
  function dissolve(img, src) {
    img.dataset.want = src;
    return loaded(src).then(function () {
      if (img.dataset.want !== src || !img.isConnected) return;
      var face = img.closest('.rk-face');
      if (face && !face.classList.contains('is-far')) {
        var old = img.cloneNode(false); old.removeAttribute('data-key'); old.setAttribute('aria-hidden', 'true');
        img.after(old);
        old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease' }).finished.then(function () { old.remove(); }, function () { old.remove(); });
      }
      img.src = src;
    });
  }
  function refreshImages() {
    var jobs = [].map.call(rack.querySelectorAll('img[data-key]'), function (img) { img.dataset.big = ''; return dissolve(img, still(img.dataset.key, false)); });
    Promise.all(jobs).then(sharpen);
    if (V.open && !V.write) { setFront(V.note()); setBack(V.note()); }
    else if (V.open && V.g.place) {                                    // mid-writing: the words stay, the stamp and the picture follow the light
      var st = $('.g-stamp img', back), pic = $('img', front);
      if (st) st.src = stampSrc(V.g.place.key); if (pic) pic.src = still(V.g.place.key, true);
    }
  }
  // The menu, an Auto period boundary and an OS dark-mode change all write data-tod / data-theme: those attributes are the whole signal.
  var lightSerial = 0;
  new MutationObserver(function () {
    var n = ++lightSerial;
    queueMicrotask(function () { if (n === lightSerial && faces.length) refreshImages(); });
  }).observe(html, { attributes: true, attributeFilter: ['data-tod', 'data-theme'] });
  // only the side you are looking at gets the large stills, and only once the rack has stopped: nothing is swapped mid-turn
  var stillQ = [];
  function whenStill(fn) { if (raf) stillQ.push(fn); else fn(); }
  function sharpen() {
    if (!faces[cur]) return;
    [].forEach.call(faces[cur].querySelectorAll('img[data-key]'), function (img) {
      var want = tod(), src = still(img.dataset.key, true);
      if (img.dataset.big === want || img.dataset.want === src) return;
      img.dataset.want = src;
      loaded(src).then(function () { whenStill(function () { if (img.dataset.want === src && img.isConnected) { img.src = src; img.dataset.big = want; } }); });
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
  function credit(place) { return place ? t().seen + creditOf(place) : t().credit; }
  function toHTML() { var s = t(); return '<span>' + (s.to ? '<span class="g-lab">' + s.to + '</span>' : '') + '<span class="pb-toname">' + s.toName + '</span></span>'; }
  function bigBody(n) {
    var s = t(), stamped = n.place && !(window.CardStickers && CardStickers.onStamp(n.stickers)), st = stamped ? '<span class="g-stamp"><img src="' + stampSrc(n.place.key) + '" alt=""></span>' : '';
    return '<div class="pb"><div class="pb-left">' +
      '<div class="pb-head"><span class="g-lab">' + s.label + ' · ' + esc(longDate(n.date)) + '</span><span class="pb-title">' + s.title + '</span></div>' +
      '<div class="pb-msg"><span class="g-lab">' + s.message + '</span><p class="pb-text">' + (n.message ? esc(n.message) : '<span class="g-sr">' + s.noMsg + '</span>') + '</p></div>' +
      '<div class="pb-sig"><span class="g-lab">' + s.signature + '</span><span class="pb-sigbox" role="img" aria-label="' + (n.sig ? s.signature : s.noSig) + '">' + ink(n) + '</span></div>' +
      '<div class="pb-from"><span class="g-lab">' + s.from + '</span><span class="pb-name' + (n.name ? '' : ' is-anon') + '">' + esc(n.name || s.anon) + '</span></div>' +
      '</div><div class="pb-rule" aria-hidden="true"><span class="pb-credit">' + esc(credit(n.place)) + '</span></div><div class="pb-right">' +
      '<div class="pb-mark' + (stamped ? ' has-stamp' : '') + '" aria-hidden="true">' + st + postmark(n) + '</div>' +
      '<div class="pb-addr" aria-hidden="true">' + toHTML() + '</div>' +
      '</div>' + (window.CardStickers ? CardStickers.mark(n.stickers) : '') + '</div>';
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
  var groups = [], faces = [], parts = [], ups = [], shades = [], glints = [], total = 0, tiers = 3, cur = 0, apPx = 0;
  function measure() { apPx = rack.clientWidth / 2 || 1; }
  function placeAt(when) { return window.TL2 && TL2.stampFor ? TL2.stampFor(when) : null; }
  function noteFrom(e) {
    return { id: String(e.id), name: (e.name || '').trim(), message: (e.message || '').trim(), date: new Date(e.createdAt), raw: e.drawData, color: e.cardColor, pattern: e.pattern, stickers: e.stickers,
      place: placeAt(e.createdAt), sig: undefined };
  }
  function keyOf(n) { return n.place ? 'p:' + n.place.key : 'm:' + n.date.getFullYear() + '-' + n.date.getMonth(); }
  // a pocket is named for its place, or for its month when the note is older than "Last seen"
  function labelOf(g) { return g.place ? creditOf(g.place).split(' · ')[0] : t().month(g.when); }
  function build(rows) {
    var notes = rows.map(noteFrom).filter(function (n) { return n.message || n.raw || n.name || (window.CardStickers && CardStickers.has(n.stickers)); });
    notes.sort(function (a, b) { return b.date - a.date; });
    total = notes.length; groups = []; faces = []; parts = []; ups = []; shades = []; glints = [];
    var by = {};
    notes.forEach(function (n) {
      var key = keyOf(n);
      if (!by[key]) {
        by[key] = { key: key, place: n.place, when: n.date, notes: [] };
        by[key].label = labelOf(by[key]);
        groups.push(by[key]);
      }
      by[key].notes.push(n);
    });
    var pockets = [{ leave: true }].concat(groups);
    tiers = Math.max(3, Math.ceil(pockets.length / (FACES * COLS)));                 // more places than pockets: the rack grows a tier
    var per = tiers * COLS;
    while (pockets.length < FACES * per) pockets.push({ empty: true });
    document.body.style.setProperty('--tiers', tiers);

    rack.textContent = '';
    for (var s = 0; s < FACES; s++) {
      var f = document.createElement('div'); f.className = 'rk-face'; f.style.setProperty('--ry', (s * STEP) + 'deg');
      pockets.slice(s * per, (s + 1) * per).forEach(function (p) { p.side = s; f.appendChild(pocketEl(p)); });
      for (var ti = 0; ti < tiers; ti++) { var rail = document.createElement('i'); rail.className = 'rk-rail'; rail.style.setProperty('--t', ti); rail.setAttribute('aria-hidden', 'true'); f.appendChild(rail); }
      rack.appendChild(f); faces.push(f);
      // what moves on this side, kept at hand: each piece gets its own transform, so a turn restyles these and nothing else
      parts.push([].map.call(f.querySelectorAll('.rk-pocket'), function (el) {
        return { lean: $('.rk-lean', el), tag: $('.rk-tag > span', el), shade: $('.rk-shade', el), glint: $('.rk-gl > i', el), w: parseFloat(el.dataset.w) || 1, r: '', t: '' };
      }));
    }
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) {
      var u = document.createElement('i'); u.className = 'rk-up'; u.setAttribute('aria-hidden', 'true'); u.style.setProperty('--sx', c[0]); u.style.setProperty('--sz', c[1]);
      rack.appendChild(u); ups.push(u);
    });
    measure();
  }
  var WIRE = '<span class="rk-wire"></span>';
  function tag(name, n) { return '<span class="rk-tag"><span><span class="rk-name">' + esc(name) + '</span>' + (n ? '<span class="rk-n">' + n + '</span>' : '') + '</span></span>'; }
  function pocketEl(p) {
    var el;
    if (p.leave) {
      el = document.createElement('button'); el.type = 'button'; el.className = 'rk-pocket rk-leave'; el.setAttribute('aria-label', t().leaveAria);
      el.innerHTML = '<span class="rk-lean"><span class="rk-card"><i class="rk-blank-stamp"></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>' + WIRE + '</span>' + tag(t().leave);
      el.dataset.w = '.8';
      WR.pocket = el;
      el.addEventListener('click', function () { if (!dragged) openWrite(); });      // written here, on the rack: no trip to the homepage
      return el;
    }
    if (p.empty) {
      el = document.createElement('span'); el.className = 'rk-pocket is-empty'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<span class="rk-lean">' + WIRE + '</span>';
      return el;
    }
    el = document.createElement('button'); el.type = 'button'; el.className = 'rk-pocket';
    el.setAttribute('aria-label', t().pocket(p.label, p.notes.length));
    el.innerHTML = '<span class="rk-lean"><span class="rk-card rk-n' + Math.min(4, p.notes.length) + '">' + faceHTML(p, p.notes[0], false) + '<i class="rk-shade"></i><i class="rk-gl"><i></i></i></span>' + WIRE + '</span>' + tag(p.label, p.notes.length);
    el.dataset.w = (.7 + Math.random() * .5).toFixed(2);                         // no two stacks rock alike
    p.el = el;
    el.addEventListener('click', function () { if (!dragged) openView(p, 0); });
    return el;
  }

  // ---------- turning the rack ----------
  var ang = 0, vel = 0, target = 0, raf = 0, last = 0, dragged = false, drag = null, wheeling = 0;
  var sway = 0, swayV = 0, prevAng = 0;
  var RAD = Math.PI / 180;
  function rest(k) { return -k * STEP - PEEK; }
  function snap(a) { return Math.round((a + PEEK) / STEP) * STEP - PEEK; }
  function sideAt(a) { return ((Math.round(-(a + PEEK) / STEP) % FACES) + FACES) % FACES; }
  function paint() {
    rack.style.transform = 'rotateY(' + ang.toFixed(3) + 'deg)';
    var back = 'y ' + (-ang).toFixed(3) + 'deg', i;
    for (i = 0; i < ups.length; i++) ups[i].style.rotate = back;
    shBody.style.transform = 'scaleX(' + (Math.abs(Math.cos(ang * RAD)) + Math.abs(Math.sin(ang * RAD))).toFixed(3) + ')';   // a square's shadow widens as its corner comes round
    for (i = 0; i < faces.length; i++) {
      var th = (ang + i * STEP) * RAD, f = Math.cos(th), far = f < -.08;
      faces[i].classList.toggle('is-front', f > .9);
      faces[i].classList.toggle('is-far', far);
      if (far) continue;
      // a side darkens as it turns from the light, and a band of light slides over it as it passes you (off the card at either end)
      var sh = (f > 0 ? (1 - f) * .22 : .22).toFixed(2), gl = clamp(33.3 + Math.sin(th) * 866.7, -101, 168).toFixed(1);
      var newSh = shades[i] !== sh, newGl = glints[i] !== gl, ps = parts[i], near = f > .5;
      shades[i] = sh; glints[i] = gl;
      for (var k = 0; k < ps.length; k++) {
        var q = ps[k], r = (sway * q.w).toFixed(2);
        if (newSh && q.shade) q.shade.style.opacity = sh;
        if (newGl && q.glint) q.glint.style.transform = 'translateX(' + gl + '%)';
        if (q.r !== r) { q.r = r; q.lean.style.rotate = r + 'deg'; }                        // stacks lag behind a turn and rock back when it stops
        if (near && q.tag && q.t !== r) { q.t = r; q.tag.style.rotate = (sway * q.w * -1.8).toFixed(2) + 'deg'; }     // the tag hangs from the rail, so it swings the other way
      }
    }
  }
  function settle() {
    var i = sideAt(target);
    if (i === cur && settle.done) return;
    cur = i; settle.done = true;
    faces.forEach(function (c, k) { c.inert = k !== cur; c.setAttribute('aria-hidden', String(k !== cur)); });
    var gs = groups.filter(function (g) { return g.side === cur; }), range = '';
    if (gs.length) {
      var newest = gs[0].notes[0].date, lastNotes = gs[gs.length - 1].notes, oldest = lastNotes[lastNotes.length - 1].date;
      range = shortDate(oldest) === shortDate(newest) ? shortDate(newest) : shortDate(oldest) + ' – ' + shortDate(newest);
    }
    where.innerHTML = esc(range || t().empty) + '<span class="g-sr">' + esc(t().side(cur + 1, FACES)) + '</span>';
    countEl.textContent = t().count(total);
    sharpen();
  }
  // one loop moves everything: the rack on its spring, and the cards, which lag behind a turn and rock back when it stops
  function tick(t) {
    var dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
    var held = drag && drag.moved || wheeling;
    if (!held) {
      vel += (-120 * (ang - target) - 21 * vel) * dt; ang += vel * dt;       // a firm spring, a touch under critical: it lands without wobble
      if (Math.abs(ang - target) < .04 && Math.abs(vel) < .6) { ang = target; vel = 0; }
    }
    var w = (ang - prevAng) / dt; prevAng = ang;
    var lean = clamp(-w * .009, -2.6, 2.6);
    swayV += (-240 * (sway - lean) - 15 * swayV) * dt; sway += swayV * dt;
    if (!held && ang === target && Math.abs(sway) < .03 && Math.abs(swayV) < .4) {
      sway = 0; swayV = 0; raf = 0; paint();
      stillQ.splice(0).forEach(function (fn) { fn(); });               // at rest: now the sharper pictures can go in
      return;
    }
    paint(); raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf) { last = performance.now(); prevAng = ang; raf = requestAnimationFrame(tick); } }
  function spinTo(a, v) {
    var was = cur;
    target = a; if (v != null) vel = v; settle();
    if (reduce.matches) {                                              // no turning: the next side fades in, so the change still reads
      ang = target; vel = 0; sway = 0; paint();
      if (cur !== was) stage.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      return;
    }
    wake();
  }
  function turn(dir) { landAll(); spinTo(snap(target) - dir * STEP); }
  prevBtn.addEventListener('click', function () { turn(-1); });
  nextBtn.addEventListener('click', function () { turn(1); });
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); turn(1); }
  });
  // the sliver of the next side is a way to it
  stage.addEventListener('click', function (e) {
    if (dragged || e.target.closest('.rk-pocket')) return;
    var x = e.clientX - html.clientWidth / 2;
    if (x > apPx * .8 && x < apPx * 1.4) turn(1);
  });

  stage.addEventListener('pointerdown', function (e) {
    if (e.button || V.open || !faces.length) return;
    dragged = false;
    drag = { id: e.pointerId, x: e.clientX, a: ang, moved: false, lx: e.clientX, lt: e.timeStamp, v: 0, k: 180 / (Math.PI * apPx) };   // the card under your finger stays under it
  });
  stage.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 6) return;
      drag.moved = true; dragged = true; drag.x = e.clientX; dx = 0; drag.a = ang; vel = 0; landAll();
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      stage.classList.add('is-drag');
    }
    ang = drag.a + dx * drag.k;
    var dtm = e.timeStamp - drag.lt;
    if (dtm > 0) { drag.v = .7 * ((e.clientX - drag.lx) * drag.k / dtm * 1000) + .3 * drag.v; drag.lx = e.clientX; drag.lt = e.timeStamp; }
    if (reduce.matches) paint(); else wake();
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null; stage.classList.remove('is-drag');
    if (!d.moved) return;
    var v = e.timeStamp - d.lt > 80 ? 0 : d.v;                        // a pause before letting go is not a fling
    var want = snap(ang + v * .2), from = snap(d.a);
    want = clamp(want, from - STEP * 2, from + STEP * 2);
    spinTo(want, v);
    setTimeout(function () { dragged = false; }, 0);                 // the click that follows a drag is not a pick
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  // a trackpad swipe or the wheel turns it too; it finds a side when the scrolling stops
  stage.addEventListener('wheel', function (e) {
    if (V.open || !faces.length) return;
    e.preventDefault(); landAll();
    var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (e.deltaMode === 1) d *= 32;
    ang -= clamp(d, -160, 160) * 180 / (Math.PI * apPx) * .55; vel = 0;
    clearTimeout(wheeling);
    wheeling = setTimeout(function () { wheeling = 0; spinTo(snap(ang)); }, 130);
    if (reduce.matches) paint(); else wake();
  }, { passive: false });

  // ---------- reading ----------
  var V = { open: false, write: false, g: null, i: 0, turned: true, busy: false, note: function () { return V.g.notes[V.i]; } };
  var fine = matchMedia('(hover: hover) and (pointer: fine)'), coarse = matchMedia('(pointer: coarse)');
  var OVER = 34, UNDER = 62;                                          // the caption above the card, the buttons below it
  function targetRect() {
    var vw = html.clientWidth, vh = innerHeight;
    var W = Math.min(720, vw - (vw < 600 ? 24 : 120), (vh - OVER - UNDER - 32) * 4 / 3);
    W = Math.max(Math.min(240, vw - 16), W); var H = W * .75;
    var top = Math.max(OVER + 8, (vh - H - OVER - UNDER) / 2 + OVER);
    if (V.write && coarse.matches) top = Math.min(top, OVER + 20);        // writing on a phone: the card sits high, clear of the keyboard
    return { left: (vw - W) / 2, top: top, width: W, height: H };
  }
  function place(r) {
    deck.style.left = r.left + 'px'; deck.style.top = r.top + 'px'; deck.style.width = r.width + 'px'; deck.style.height = r.height + 'px';
    cap.style.top = (r.top - OVER) + 'px'; bar.style.top = (r.top + r.height + 18) + 'px';
    bar.style.width = Math.max(r.width, Math.min(html.clientWidth - 24, 340)) + 'px';
  }
  // where the card sits in its pocket, seen from where it sits when you hold it
  function pocketPose(r) {
    var c = V.g.el.querySelector('.rk-card').getBoundingClientRect();
    return { dx: c.left + c.width / 2 - (r.left + r.width / 2), dy: c.top + c.height / 2 - (r.top + r.height / 2), s: c.width / r.width, lift: c.height * .55 };
  }
  function pose(p) { return 'translate(' + p.dx.toFixed(1) + 'px,' + p.dy.toFixed(1) + 'px) scale(' + p.s.toFixed(4) + ')'; }
  function hop(p) { return '0px ' + (-p.lift).toFixed(1) + 'px'; }          // how far it rises to clear the pocket's wire
  var HELD = 'translate(0px,0px) scale(1)';
  function setFront(n) {
    front.innerHTML = V.g.place ? frontHTML(V.g.place) : tint(n);
  }
  function frontHTML(place) { return '<img src="' + still(place.key, true) + '" alt="" draggable="false"><figcaption>' + esc(creditOf(place)) + '</figcaption>'; }
  function setBack(n) {
    back.innerHTML = bigBody(n);
    if (window.CardStickers) CardStickers.fill(back);
    view.setAttribute('aria-label', t().viewAria(n.name || t().anon, longDate(n.date)));
    if (n.sig === undefined && n.raw) {
      n.sig = null;
      processSig(n.raw).then(function (s) { n.sig = s; if (V.open && V.note() === n) { var box = $('.pb-sigbox', back); if (box) box.innerHTML = ink(n); } });
    }
  }
  function syncBar() {
    flipBtn.hidden = V.write; postBtn.hidden = !V.write; fly.classList.toggle('is-write', V.write);
    if (V.write) {
      cap.innerHTML = '<b>' + t().yours + '</b> · ' + t().yoursHint;
      newerBtn.hidden = olderBtn.hidden = true; plies[0].classList.remove('is-on'); plies[1].classList.remove('is-on');
      return;
    }
    var n = V.g.notes.length;
    cap.innerHTML = '<b>' + esc(V.g.label) + '</b>' + (n > 1 ? ' · ' + (V.i + 1) + t().of + n : '');
    newerBtn.disabled = V.i === 0; olderBtn.disabled = V.i === n - 1; newerBtn.hidden = olderBtn.hidden = n < 2;
    flipText.textContent = V.turned ? t().seeFront : t().readNote;
    plies[0].classList.toggle('is-on', n > 1); plies[1].classList.toggle('is-on', n > 2);
  }
  function setTurned(on, instant) {
    V.turned = on;
    if (instant) flipper.style.transition = 'none';
    flipper.style.transform = 'rotateY(' + (on ? 180 : 0) + 'deg)';
    if (instant) { void flipper.offsetWidth; flipper.style.transition = ''; }
  }
  // short moves on the held card (the next one, a nudge, a let-go) can be cut short by the next move
  var live = [];
  function killMoves() { live.splice(0).forEach(function (a) { try { a.finish(); } catch (e) {} }); }
  function run(el, frames, ms, easing, done) {
    var a = el.animate(frames, { duration: reduce.matches ? 1 : ms, easing: easing, fill: 'both' }); live.push(a);
    a.finished.then(function () { var k = live.indexOf(a); if (k >= 0) live.splice(k, 1); a.cancel(); if (done) done(); }, function () {});
  }

  // The flight is one continuous move, to you or back, with a rise laid over it so the card clears the pocket's wire: an arc, with no stop in it.
  // While it rises you can already send it back (V.rising); only a card being posted is out of your hands (V.busy).
  function locked() { return V.busy || !!V.rising; }
  function openView(g, i) {
    if (V.open || V.busy) return;
    V.write = false; V.g = g; V.i = i;
    rise(function () { setFront(V.note()); setBack(V.note()); }, function () { fly.focus({ preventScroll: true }); });
    mark(V.note());
  }
  // the address names the postcard you hold, so it can be passed on (the homepage deck links here the same way)
  function mark(n) { try { history.replaceState(null, '', n && n.id && !/^dry-/.test(n.id) ? '#note-' + encodeURIComponent(n.id) : location.pathname + location.search); } catch (e) {} }
  function fromHash() {
    var m = /^#note-(.+)$/.exec(location.hash); if (!m || V.busy || WR.posting || (V.open && V.write)) return false;     // never over a card being written
    var id = m[1]; try { id = decodeURIComponent(id); } catch (e) {}
    for (var k = 0; k < groups.length; k++) {
      var g = groups[k], i = g.notes.map(function (n) { return n.id; }).indexOf(id);
      if (i < 0) continue;
      if (V.open) { if (V.g === g && V.i === i) return true; closeView(); }
      landAll();
      var d = (g.side - sideAt(target) + FACES) % FACES;                 // its side is already facing you: no turn to sit through
      target = ang = snap(target) - (d > 2 ? d - FACES : d) * STEP; vel = 0; sway = 0; swayV = 0; paint(); settle();
      openView(g, i);
      return true;
    }
    return false;
  }
  addEventListener('hashchange', fromHash);
  function rise(fill, done) {
    var g = V.g;
    away.filter(function (x) { return x.g.el === g.el; }).forEach(land);                 // its own card was still on the way home: it is home now
    V.open = true; V.opener = document.activeElement;
    view.hidden = false; view.classList.add('is-open'); deck.style.visibility = ''; html.classList.add('is-locked'); backdrop(true);
    var r = targetRect(); place(r); fill(); setTurned(true, true); syncBar();
    var p = pocketPose(r), anims;
    if (g.notes.length === 1) g.el.querySelector('.rk-card').classList.add('is-out');     // a pocket of one is empty while you hold its card
    requestAnimationFrame(function () { if (V.open) view.classList.add('is-in'); });
    if (reduce.matches) anims = [fly.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' })];       // no flight: it fades in where you read it
    else anims = [
      fly.animate([{ transform: pose(p) }, { transform: HELD }], { duration: OPEN_MS, easing: OUT, fill: 'both' }),
      fly.animate([{ translate: '0px 0px', easing: QUICK }, { translate: hop(p), offset: .16, easing: SOFT }, { translate: '0px 0px', offset: .62 }, { translate: '0px 0px' }], { duration: OPEN_MS, fill: 'both' }),
      flipper.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(0deg)', offset: .16, easing: OUT }, { transform: 'rotateY(180deg)' }], { duration: OPEN_MS, fill: 'both' })
    ];
    var me = V.rising = { anims: anims, t0: performance.now(), ms: reduce.matches ? 200 : OPEN_MS };
    anims[0].finished.then(function () {
      if (V.rising !== me) return;
      anims.forEach(function (a) { a.cancel(); }); V.rising = null; if (done) done();
    }, noop);
  }
  // while a card is held, the rack behind it is out of reach
  function backdrop(on) { stage.inert = on; $('.rk-top').inert = on; $('.rk-foot').inert = on; }
  // a copy of the held card, for the moves it makes after it has left your hand
  function ghostOf() {
    var g = fly.cloneNode(true); g.removeAttribute('id'); g.removeAttribute('tabindex'); g.className = 'rk-fly'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
    [].forEach.call(g.querySelectorAll('[id^="rk-"]'), function (x) { x.removeAttribute('id'); });
    var inked = fly.querySelectorAll('canvas'), blank = g.querySelectorAll('canvas');      // a copy of a canvas comes empty: the signature is drawn across
    for (var i = 0; i < inked.length; i++) if (inked[i].width && inked[i].height) blank[i].getContext('2d').drawImage(inked[i], 0, 0);
    g.style.transform = ''; g.style.pointerEvents = 'none';
    return g;
  }
  // Putting it back never makes you wait: a copy of the card flies home by itself, and the rack is yours again at once.
  // It starts from wherever the card is, so a card still rising turns round in the air.
  var away = [];
  function closeView(done) {
    if (typeof done !== 'function') done = null;
    if (!V.open || V.busy || WR.posting) return;
    var g = V.g, wrote = V.write, r = targetRect(), p = pocketPose(r), cs = getComputedStyle(fly), part = 1;
    var from = cs.transform === 'none' ? HELD : cs.transform, rise0 = cs.translate && cs.translate !== 'none' ? cs.translate : '0px 0px';
    var turn0 = V.rising || flipper.getAnimations().length ? getComputedStyle(flipper).transform : 'rotateY(' + (V.turned ? 180 : 0) + 'deg)';
    if (V.rising) { part = clamp((performance.now() - V.rising.t0) / V.rising.ms * 1.2, .5, 1); V.rising.anims.forEach(function (a) { a.cancel(); }); V.rising = null; }
    killMoves(); level();
    if (wrote) setBlankFront(p.s);                                   // an unposted card goes back as it came: blank
    var ghost = ghostOf(), gf = $('.rk-flipper', ghost), box = document.createElement('div'), ms = reduce.matches ? 180 : CLOSE_MS * part, anims;
    box.className = 'rk-deck rk-away'; box.style.cssText = deck.style.cssText; box.appendChild(ghost); view.insertBefore(box, deck);
    gf.style.transition = 'none';
    if (reduce.matches) anims = [ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' })];
    else {
      anims = [
        ghost.animate([{ transform: from }, { transform: pose(p) }], { duration: ms, easing: OUT, fill: 'both' }),
        ghost.animate([{ translate: rise0, easing: QUICK }, { translate: hop(p), offset: .58, easing: SOFT }, { translate: '0px 0px' }], { duration: ms, fill: 'both' }),
        gf.animate([{ transform: turn0, easing: OUT }, { transform: 'rotateY(0deg)', offset: .7 }, { transform: 'rotateY(0deg)' }], { duration: ms, fill: 'both' })
      ];
      var plus = wrote && $('.rk-front svg', ghost);                 // the plus comes back as the blank side comes round
      if (plus) anims.push(plus.animate([{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1, offset: .85 }, { opacity: 1 }], { duration: ms, fill: 'both' }));
    }
    var e = { g: g, box: box, anims: anims, done: done, over: false };
    away.push(e); anims[0].finished.then(function () { land(e); }, noop);
    view.classList.remove('is-in', 'is-open', 'is-sent'); html.classList.remove('is-locked'); backdrop(false);
    V.open = false; V.write = false; deck.style.visibility = 'hidden'; fly.style.transform = '';
    mark(null);
    if (V.opener && V.opener.focus) V.opener.focus({ preventScroll: true });
  }
  function land(e) {
    if (e.over) return; e.over = true;
    away.splice(away.indexOf(e), 1); e.anims.forEach(function (a) { a.cancel(); }); e.box.remove();
    e.g.el.querySelector('.rk-card').classList.remove('is-out');
    if (!V.open && !away.length) view.hidden = true;
    if (e.done) e.done();
  }
  function landAll() { away.slice().forEach(land); }                  // the rack is about to move: whatever is in the air is home
  // the pocket is a small deck: the card you hold goes off to the left, the next one rises from under it. Going back, it returns from the left.
  // v and dx come from a drag: the card leaves at the speed it was let go with, from where it was let go.
  var STACKED = 'translate(3px, 6px) rotate(1.3deg)';                  // where the next card lies in the stack (the first .rk-ply)
  function fade(el, ms) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms || 160, easing: 'ease-out' }); }
  function swap(dir, v, dx) {
    if (!V.open || locked() || V.write) return;
    var n = V.g.notes.length, j = V.i + dir;
    if (j < 0 || j >= n) return nudge(dir);
    killMoves();
    if (reduce.matches) {                                             // nothing is dealt: the next note fades in
      V.i = j; setTurned(true, true); setFront(V.note()); setBack(V.note()); syncBar(); fly.style.transform = ''; fade(fly); mark(V.note());
      return;
    }
    var goneX = -(html.clientWidth / 2 + fly.offsetWidth / 2 + 60), gone = 'translateX(' + goneX + 'px) rotate(-9deg)';
    var from = fly.style.transform || 'translateX(0px) rotate(0deg)';
    var ghost = ghostOf();
    V.i = j; setTurned(true, true); setFront(V.note()); setBack(V.note()); syncBar(); fly.style.transform = ''; mark(V.note());
    if (dir > 0) {
      var far = Math.abs(goneX - (dx || 0)), out = clamp(far / Math.max(Math.abs(v || 0), 2.4) * 1.3, 180, 320);      // never slower than the hand that threw it
      deck.appendChild(ghost);
      run(ghost, [{ transform: from }, { transform: gone }], out, THROW, function () { ghost.remove(); });
      run(fly, [{ transform: STACKED }, { transform: 'translate(0px, 0px) rotate(0deg)' }], 300, OUT);
    } else {
      deck.insertBefore(ghost, fly);
      run(ghost, [{ transform: from, opacity: 1 }, { transform: STACKED, opacity: 1, offset: .8 }, { transform: STACKED, opacity: 0 }], 300, OUT, function () { ghost.remove(); });
      run(fly, [{ transform: gone }, { transform: 'translateX(0px) rotate(0deg)' }], 360, OUT);
    }
  }
  function nudge(dir) { killMoves(); fly.style.transform = ''; run(fly, [{ transform: 'translateX(0px)' }, { transform: 'translateX(' + (dir > 0 ? -14 : 14) + 'px)' }, { transform: 'translateX(0px)' }], 280, OUT); }
  function flip() {
    if (!V.open || locked() || V.write) return;
    if (reduce.matches) { setTurned(!V.turned, true); fade(fly); } else setTurned(!V.turned);
    syncBar();
  }
  newerBtn.addEventListener('click', function () { swap(-1); });
  olderBtn.addEventListener('click', function () { swap(1); });
  flipBtn.addEventListener('click', flip);
  putBtn.addEventListener('click', function () { closeView(); });
  $('#rk-dim').addEventListener('click', function () { if (!V.write) closeView(); });      // a stray click must not throw away what you wrote

  // the held card: a tap turns it over, a sideways drag deals the next one
  var hold = null, held = false;
  fly.addEventListener('pointerdown', function (e) {
    if (e.button || !V.open || locked() || V.write) return;
    held = false; hold = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, dx: 0, lx: e.clientX, lt: e.timeStamp, v: 0 };
  });
  fly.addEventListener('pointermove', function (e) {
    if (!hold || e.pointerId !== hold.id) return;
    var dx = e.clientX - hold.x, dy = e.clientY - hold.y;
    if (!hold.moved) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { hold = null; return; }
      hold.moved = true; held = true; hold.x = e.clientX; hold.t0 = e.timeStamp; dx = 0; killMoves(); level();
      try { fly.setPointerCapture(e.pointerId); } catch (err) {}
      fly.classList.add('is-drag');
    }
    var n = V.g.notes.length, can = dx < 0 ? V.i < n - 1 : V.i > 0;
    hold.dx = can ? dx : band(dx, fly.offsetWidth * .3);              // nothing that way: it gives, less and less the further you pull
    fly.style.transform = 'translateX(' + hold.dx.toFixed(1) + 'px) rotate(' + (hold.dx / fly.offsetWidth * 7).toFixed(2) + 'deg)';
    var dtm = e.timeStamp - hold.lt;
    if (dtm > 0) { hold.v = .7 * ((e.clientX - hold.lx) / dtm) + .3 * hold.v; hold.lx = e.clientX; hold.lt = e.timeStamp; }
  });
  function letGo(e) {
    if (!hold || e.pointerId !== hold.id) return;
    var h = hold; hold = null; fly.classList.remove('is-drag');
    if (!h.moved) return;
    var n = V.g.notes.length, W = fly.offsetWidth, v = e.timeStamp - h.lt > 80 ? 0 : h.v;
    var flick = Math.abs(h.dx) > 24 && Math.abs(h.dx) / Math.max(1, e.timeStamp - h.t0) > .11;      // a short quick pull deals too; pull and wait, and it does not
    if (h.dx < 0 && V.i < n - 1 && (h.dx < -W * .16 || flick)) return swap(1, v, h.dx);
    if (h.dx > 0 && V.i > 0 && (h.dx > W * .16 || flick)) return swap(-1, v, h.dx);
    var from = fly.style.transform; fly.style.transform = '';
    run(fly, [{ transform: from }, { transform: 'translateX(0px) rotate(0deg)' }], 320, OUT);
  }
  function band(x, d) { return (x < 0 ? -1 : 1) * d * (1 - 1 / (Math.abs(x) * .55 / d + 1)); }      // a rubber band: it never reaches d
  fly.addEventListener('pointerup', letGo);
  fly.addEventListener('pointercancel', letGo);
  fly.addEventListener('click', function (e) { if (held) { held = false; return; } if (!e.target.closest('a, button')) flip(); });

  // held under a mouse, the card leans a little toward it, as paper does in a hand
  deck.addEventListener('pointermove', function (e) {
    if (!fine.matches || reduce.matches || locked() || V.write || (hold && hold.moved)) return;
    var r = deck.getBoundingClientRect(), px = clamp((e.clientX - r.left) / r.width, 0, 1) - .5, py = clamp((e.clientY - r.top) / r.height, 0, 1) - .5;
    tilt.style.transform = 'rotateX(' + (-py * 5).toFixed(2) + 'deg) rotateY(' + (px * 6).toFixed(2) + 'deg)';
  });
  function level() { tilt.style.transform = ''; }
  deck.addEventListener('pointerleave', level);

  document.addEventListener('keydown', function (e) {
    if (!V.open) return;
    if (e.key === 'Escape') { e.preventDefault(); closeView(); }
    else if (V.write) {
      if (e.key !== 'Tab') return;                                   // arrows, space and Enter belong to the writing
      var ws = [WR.msg, WR.clear, WR.name, putBtn, postBtn].filter(function (b) { return b.offsetParent && !b.disabled; });
      var wa = ws.indexOf(document.activeElement); e.preventDefault(); ws[wa < 0 ? 0 : (wa + (e.shiftKey ? -1 : 1) + ws.length) % ws.length].focus();
    }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); swap(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); swap(1); }
    else if ((e.key === ' ' || e.key === 'Enter') && e.target === fly) { e.preventDefault(); flip(); }
    else if (e.key === 'Tab') {                                      // keep the focus with the card and its buttons
      var stops = [fly, newerBtn, flipBtn, putBtn, olderBtn].filter(function (b) { return !b.hidden && !b.disabled; });
      var at = stops.indexOf(document.activeElement), to = at < 0 ? 0 : (at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length;
      e.preventDefault(); stops[to].focus();
    }
  });
  addEventListener('resize', function () { measure(); if (V.open) { place(targetRect()); if (V.write) sizeSig(); } });

  // ---------- leaving a postcard: written here, on the rack ----------
  // "?dry" runs the whole flow without writing to the real guestbook
  var DRY = /[?&]dry(=|&|$)/.test(location.search);
  var WR = { el: null, pocket: null, strokes: [], cur: null, has: false, posting: false, ctx: null };
  function inkColor() { return getComputedStyle(view).getPropertyValue('--pc-ink').trim() || '#2a2827'; }
  function paperColor() { var c = getComputedStyle(view).getPropertyValue('--pc-paper').trim(); return /^#[0-9a-f]{6}$/i.test(c) ? c : '#f3ebdd'; }
  // the blank side, as it looks in its pocket (s is how small the card is there, so the plus and the stamp box match it)
  var PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  function setBlankFront(s) { front.innerHTML = '<i class="rk-blank-stamp"></i>' + PLUS; front.classList.add('is-blank'); front.style.setProperty('--k', (1 / s).toFixed(3)); }
  function say(h) { cap.innerHTML = h; cap.animate(reduce.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: OUT }); }
  function writeForm() {
    if (WR.el) return WR.el;
    var f = document.createElement('form'); f.className = 'pb rk-write'; f.noValidate = true;
    f.innerHTML = '<div class="pb-left">' +
      '<div class="pb-head"><span class="g-lab rk-w-date"></span><span class="pb-title"></span></div>' +
      '<label class="pb-msg"><span class="g-lab"></span><textarea class="pb-text" name="message" rows="2" maxlength="60"></textarea></label>' +
      '<div class="pb-sig"><span class="g-lab"></span><span class="pb-sigbox"><canvas role="img"></canvas><span class="rk-sig-hint" aria-hidden="true"></span><button type="button" class="rk-clear"></button></span></div>' +
      '<label class="pb-from"><span class="g-lab"></span><input class="pb-name" name="name" autocomplete="name" maxlength="40" enterkeyhint="send"></label>' +
      '</div><div class="pb-rule" aria-hidden="true"><span class="pb-credit"></span></div><div class="pb-right">' +
      '<div class="pb-mark" aria-hidden="true"></div>' +
      '<div class="pb-addr" aria-hidden="true"></div></div>';
    WR.el = f; WR.msg = $('textarea', f); WR.name = $('input', f); WR.canvas = $('canvas', f); WR.clear = $('.rk-clear', f);
    WR.msg.addEventListener('input', ready); WR.name.addEventListener('input', ready);
    WR.msg.addEventListener('keydown', function (e) { if (e.key === 'Enter' && WR.msg.value.split('\n').length >= 2) e.preventDefault(); });   // the card has two lines
    f.addEventListener('submit', function (e) { e.preventDefault(); post(); });
    WR.clear.addEventListener('click', function () { WR.strokes = []; WR.has = false; f.classList.remove('has-sig'); redraw(); ready(); });
    // the signature: drawn in the card's own ink
    function pt(e) { var r = WR.canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * WR.canvas.offsetWidth, (e.clientY - r.top) / r.height * WR.canvas.offsetHeight]; }
    WR.canvas.addEventListener('pointerdown', function (e) { if (WR.posting) return; e.preventDefault(); try { WR.canvas.setPointerCapture(e.pointerId); } catch (err) {} WR.cur = [pt(e)]; WR.strokes.push(WR.cur); });
    WR.canvas.addEventListener('pointermove', function (e) { if (!WR.cur) return; WR.cur.push(pt(e)); redraw(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { WR.canvas.addEventListener(n, function () {
      if (WR.cur && WR.cur.length > 1) { WR.has = true; f.classList.add('has-sig'); } else if (WR.cur) WR.strokes.pop();
      WR.cur = null; ready();
    }); });
    return f;
  }
  // the form's words, in the language of the page, for the day and the place it is written at
  function writeWords(now, place) {
    var f = WR.el, s = t();
    f.setAttribute('aria-label', s.writeAria);
    $('.rk-w-date', f).textContent = s.label + ' · ' + longDate(now); $('.pb-title', f).textContent = s.title;
    $('.pb-msg .g-lab', f).textContent = s.message; $('.pb-sig .g-lab', f).textContent = s.signature; $('.pb-from .g-lab', f).textContent = s.from;
    WR.msg.placeholder = s.msgPh; WR.name.placeholder = s.namePh; WR.canvas.setAttribute('aria-label', s.signature);
    $('.rk-sig-hint', f).textContent = s.signHere; WR.clear.textContent = s.clear;
    $('.pb-credit', f).textContent = credit(place); $('.pb-addr', f).innerHTML = toHTML();
  }
  function strokeAll(x, w) {
    x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = inkColor();
    WR.strokes.forEach(function (s) { x.beginPath(); s.forEach(function (q, i) { i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.stroke(); });
  }
  function sizeSig() {
    var c = WR.canvas, w = c.offsetWidth, h = c.offsetHeight, d = Math.min(3, window.devicePixelRatio || 1);
    if (!w || !h) return;
    c.width = Math.round(w * d); c.height = Math.round(h * d); WR.ctx = c.getContext('2d'); WR.ctx.setTransform(d, 0, 0, d, 0, 0); redraw();
  }
  function redraw() { if (!WR.ctx) return; WR.ctx.clearRect(0, 0, WR.canvas.offsetWidth, WR.canvas.offsetHeight); strokeAll(WR.ctx, 1.8); }
  function signaturePNG() {
    if (!WR.has || !WR.strokes.length) return null;
    var c = document.createElement('canvas'), w = WR.canvas.offsetWidth, h = WR.canvas.offsetHeight;
    c.width = Math.max(1, Math.round(w * 2)); c.height = Math.max(1, Math.round(h * 2));
    var x = c.getContext('2d'); x.scale(2, 2); strokeAll(x, 1.8);
    return c.toDataURL('image/png');
  }
  function ready() {
    postBtn.disabled = WR.posting || !(WR.msg.value.trim() || WR.name.value.trim() || WR.has);
    postBtn.classList.toggle('is-busy', WR.posting);                  // the button itself shows the card is on its way
    postBtn.setAttribute('aria-label', WR.posting ? t().posting : t().post); postBtn.setAttribute('aria-busy', String(WR.posting));
  }

  // the blank card lifts out of its pocket and turns over to the side you write on
  function openWrite() {
    if (V.open || V.busy) return;
    var now = new Date(), where = placeAt(now.toISOString());
    V.write = true; V.i = 0; V.g = { el: WR.pocket, place: where, notes: [{}], label: t().yours };
    rise(function () {
      var f = writeForm();
      writeWords(now, where);
      var mk = $('.pb-mark', f); mk.classList.toggle('has-stamp', !!where);                          // the stamp is on already; the postmark comes when it is posted
      mk.innerHTML = where ? '<span class="g-stamp"><img src="' + stampSrc(where.key) + '" alt=""></span>' : '';
      setBlankFront(WR.pocket.querySelector('.rk-card').getBoundingClientRect().width / deck.offsetWidth);
      back.textContent = ''; back.appendChild(f); sizeSig();
      view.setAttribute('aria-label', t().writeAria); ready();
      if (!reduce.matches) $('svg', front).animate([{ opacity: 1 }, { opacity: 1, offset: .08 }, { opacity: 0, offset: .3 }, { opacity: 0 }], { duration: OPEN_MS, fill: 'forwards' });   // the plus stays in the pocket
    }, function () {
      front.classList.remove('is-blank');
      if (where) front.innerHTML = frontHTML(where);
      if (fine.matches) WR.msg.focus({ preventScroll: true }); else fly.focus({ preventScroll: true });
    });
  }
  function post() {
    if (!V.open || !V.write || locked() || WR.posting || postBtn.disabled) return;
    WR.posting = true; ready();
    var entry = { name: WR.name.value, message: WR.msg.value, drawData: signaturePNG(), cardColor: paperColor(), pattern: null };
    var send = DRY
      ? new Promise(function (res) { setTimeout(function () { res({ id: 'dry-' + Date.now(), name: entry.name, message: entry.message, drawData: entry.drawData, cardColor: entry.cardColor, pattern: null, createdAt: new Date().toISOString() }); }, 500); })
      : import('/components/Guestbook/guestbookService.js?v=4').then(function (m) { return m.addEntry(entry); });
    send.then(function (saved) { if (saved) posted(saved); else unsent(); }, unsent);
  }
  function unsent() { WR.posting = false; ready(); say('<b>' + t().unsent + '</b>' + t().unsentMore); }
  // posted: it gets its postmark, then goes into the pocket of the place it was written at
  function posted(saved) {
    var n = noteFrom(saved), key = keyOf(n), find = function () { return groups.filter(function (x) { return x.key === key; })[0]; }, g = find();
    WR.posting = false; V.write = false; V.busy = true; view.classList.add('is-sent');
    ROWS.unshift(saved);
    if (g) { g.notes.unshift(n); total++; WR.pocket.querySelector('.rk-card').classList.remove('is-out'); }
    else {                                                            // the first card from this place: the rack makes a pocket for it
      build(ROWS); paint(); g = find(); n = g.notes[0];
      g.el.querySelector('.rk-card').classList.add('is-out');
    }
    V.g = g; V.i = 0; V.opener = g.el;
    if (g.side !== sideAt(target)) { var d = (g.side - sideAt(target) + FACES) % FACES; spinTo(snap(target) - (d > 2 ? d - FACES : d) * STEP); }   // its pocket comes round to meet it
    settle.done = false; settle();
    // the card you wrote is the card that goes in: nothing on it moves, it only gets its postmark
    front.classList.remove('is-blank'); setFront(n); fly.classList.remove('is-write');
    WR.el.classList.add('is-posted'); WR.msg.readOnly = WR.name.readOnly = true; if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    $('.pb-mark', WR.el).insertAdjacentHTML('beforeend', postmark(n));
    view.setAttribute('aria-label', t().postedAria);
    say('<b>' + t().posted + '</b>' + (html.clientWidth < 600 ? '' : esc(t().postedMore(g.label))));      // a phone has no room for the second sentence
    var pm = $('.g-pm', back);
    if (pm && !reduce.matches) {                                      // the postmark comes down as it does on the homepage card
      pm.animate([{ opacity: 0 }, { opacity: .62 }], { duration: 90, easing: 'ease-out' });
      pm.animate([{ transform: 'rotate(-5deg) scale(1.35)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.25, 1.4, 0.5, 1)' });
    }
    setTimeout(function () {
      V.busy = false;
      closeView(function () { landed(g); });
      // the card in the air is its own copy, so the next one can start clean straight away
      WR.msg.value = ''; WR.name.value = ''; WR.msg.readOnly = WR.name.readOnly = false; WR.strokes = []; WR.has = false; WR.el.classList.remove('has-sig', 'is-posted'); redraw();
    }, reduce.matches ? 700 : 1400);
  }
  // the pocket takes it: one more in the stack, one more on the tag
  function landed(g) {
    var n = g.notes.length, card = g.el.querySelector('.rk-card'), num = g.el.querySelector('.rk-n');
    card.className = 'rk-card rk-n' + Math.min(4, n);
    g.el.setAttribute('aria-label', t().pocket(g.label, n));
    if (num && num.textContent !== String(n)) countUp(num, n);
    if (!reduce.matches) card.animate([{ translate: '0 -7px' }, { translate: '0 0' }], { duration: 320, easing: OUT });
  }
  // the count goes up as a counter does: the old figure leaves upward, the new one comes up into its place
  function countUp(el, n) {
    if (reduce.matches) { el.textContent = n; el.animate([{ opacity: 0 }, { opacity: .5 }], { duration: 200, easing: 'ease-out' }); return; }
    el.animate([{ transform: 'translateY(0)', opacity: .5 }, { transform: 'translateY(-5px)', opacity: 0 }], { duration: 120, easing: QUICK, fill: 'forwards' }).finished.then(function (a) {
      el.textContent = n; a.cancel();
      el.animate([{ transform: 'translateY(5px)', opacity: 0, filter: 'blur(2px)' }, { transform: 'translateY(0)', opacity: .5, filter: 'blur(0px)' }], { duration: 240, easing: OUT });
    }, noop);
  }
  postBtn.addEventListener('click', post);


  // ---------- language ----------
  var loaded0 = false, failed = false;
  function applyLang() {
    var L = lang(), s = t();
    [].forEach.call(document.querySelectorAll('[data-en][data-ja]'), function (el) { el.textContent = el.dataset[L]; });
    $('.g-lang').textContent = L === 'ja' ? 'EN' : 'JA'; html.lang = L;
    stage.setAttribute('aria-label', s.stage); prevBtn.setAttribute('aria-label', s.newerSide); nextBtn.setAttribute('aria-label', s.olderSide);
    newerBtn.setAttribute('aria-label', s.newer); olderBtn.setAttribute('aria-label', s.older);
    flipText.textContent = V.turned ? s.seeFront : s.readNote;
    if (failed) showError(); else if (!loaded0) where.textContent = s.loading;
    else {
      groups.forEach(function (g) {                                    // the pockets keep their cards; only their tags are rewritten
        g.label = labelOf(g); $('.rk-name', g.el).textContent = g.label; g.el.setAttribute('aria-label', s.pocket(g.label, g.notes.length));
      });
      $('.rk-name', WR.pocket).textContent = s.leave; WR.pocket.setAttribute('aria-label', s.leaveAria);
      settle.done = false; settle();
    }
    if (L === 'ja' && window.__loadNotoSansJP) window.__loadNotoSansJP();
  }
  $('.g-lang').addEventListener('click', function () {
    var to = lang() === 'ja' ? 'en' : 'ja';
    try { localStorage.setItem('lang', to); } catch (e) {}
    html.setAttribute('data-lang', to); applyLang();
  });
  function showError() {
    where.innerHTML = esc(t().error) + '<span class="g-dot" aria-hidden="true">&middot;</span><button type="button" class="g-link">' + esc(t().retry) + '</button>';
    $('button', where).addEventListener('click', function () { location.href = location.pathname + location.search; });
  }

  // ---------- go ----------
  var ROWS = [];
  applyLang();
  import('/components/Guestbook/guestbookService.js?v=4').then(function (m) { return m.getEntries(); }).then(function (rows) {
    // a name, a message, or a real signature: a stray tap in the signature box is not a postcard
    return Promise.all(rows.map(function (r) {
      if ((r.name || '').trim() || (r.message || '').trim() || (window.CardStickers && CardStickers.has(r.stickers))) return r;
      return processSig(r.drawData).then(function (s) { if (s) URL.revokeObjectURL(s.url); return s ? r : null; });
    }));
  }).then(function (rows) {
    rows = rows.filter(Boolean);
    if (DRY && /dry=fresh/.test(location.search)) {                    // test only: as if nobody had written from the current place yet
      var here = placeAt(new Date().toISOString());
      rows = rows.filter(function (r) { var p = placeAt(r.createdAt); return !(p && here && p.key === here.key); });
    }
    ROWS = rows.slice(); build(ROWS); loaded0 = true;
    prevBtn.disabled = nextBtn.disabled = false;
    if (location.hash && fromHash()) return;                           // a link to one postcard: it is already in your hand
    ang = reduce.matches ? rest(0) : rest(0) + 64; paint(); spinTo(rest(0), 0);           // it arrives with the last of a turn
  }).catch(function (err) {
    console.warn('[Guestbook] could not load notes:', err && err.message);
    failed = true; showError();
  });
})();
