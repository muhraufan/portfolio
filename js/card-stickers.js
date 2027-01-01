/* Stickers on a postcard. A card posted from the sticker pack at apps.muhraufan.com can carry stickers
   (guestbook_entries.stickers: what each one is and where it sat on the card). The drawings live with the
   pack, so they are loaded from there, and only when a card on the page has some.
   mark(list) gives the empty layer to put inside a card back; fill(root) draws every layer under root. */
(function () {
  var HOME = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)$/.test(location.hostname);
  var SRC = HOME ? 'http://' + location.hostname + ':4340/site/postcard-stickers.js' : 'https://apps.muhraufan.com/postcard-stickers.js';
  // Postage stamps (from the stamp desk that follows the sticker pack) are drawn by a second file, loaded only for a card that has some
  var STAMPS = HOME ? 'http://' + location.hostname + ':4340/packet/postcard-stamps.js' : 'https://apps.muhraufan.com/postcard-stamps.js';
  var ready = {};
  // The Kaleidoskop 2026 stamp: the pattern a visitor turned, cut round and perforated. It carries its own small picture, so nothing is loaded for it.
  var JPG = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]{200,80000}$/;
  var PERF = (function () { var n = 24, d; function at(k) { var a = k / n * Math.PI * 2; return (50 + Math.cos(a) * 48.5).toFixed(2) + ' ' + (50 + Math.sin(a) * 48.5).toFixed(2); } d = 'M' + at(0); for (var k = 0; k < n; k++) d += 'A4.1 4.1 0 0 0 ' + at(k + 0.62) + 'A48.5 48.5 0 0 1 ' + at(k + 1); return d + 'z'; })();
  function num(v, a, b, d) { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; }
  function isKal(d) { return d.k === 'kal26' && JPG.test(d.img); }
  function kal(d) {
    return '<span style="position:absolute;left:' + (num(d.x, 0, 1, .855) * 100).toFixed(1) + '%;top:' + (num(d.y, 0, 1, .235) * 100).toFixed(1) + '%;width:' + (num(d.s, .04, .4, .2) * 100).toFixed(1) + '%;aspect-ratio:1;translate:-50% -50%;rotate:' + num(d.r, -180, 180, 0).toFixed(0) + 'deg;filter:drop-shadow(0 1px 1.5px rgba(23,21,15,.32))">' +
      '<svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%"><path d="' + PERF + '" fill="#fbf8f1"/></svg>' +
      '<img src="' + d.img + '" alt="" style="position:absolute;left:11%;top:11%;width:78%;height:78%;border-radius:50%;object-fit:cover"></span>';
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function list(v) { return Array.isArray(v) ? v.filter(function (d) { return d && typeof d === 'object'; }).slice(0, 30) : []; }
  function load(src, name) {
    return ready[src] || (ready[src] = new Promise(function (res) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { res(window[name] || null); };
      s.onerror = function () { res(null); };
      document.head.appendChild(s);
    }));
  }
  function isStamp(d) { return d.k === 'stamp' || d.k === 'press' || (d.k === 'hanko' && Array.isArray(d.holes)); }   // holes: where a stamp lay under the name seal
  window.CardStickers = {
    has: function (v) { return list(v).length > 0; },
    // a sticker put where the stamp goes takes the stamp's place
    onStamp: function (v) { return list(v).some(function (d) { return d.k !== 'hanko' && d.x > 0.68 && d.y < 0.42; }); },   // a hanko print goes over the stamp, like a postmark
    mark: function (v) {
      var l = list(v);
      return l.length ? '<span class="g-stk" aria-hidden="true" data-stk="' + esc(JSON.stringify(l)) + '" style="position:absolute;inset:0;z-index:3;overflow:hidden;border-radius:inherit;pointer-events:none"></span>' : '';
    },
    fill: function (root) {
      var els = (root || document).querySelectorAll('.g-stk[data-stk]');
      els = [].filter.call(els, function (el) {                       // the Kaleidoskop stamps are drawn here; only the pack's own stickers need its drawings
        var all; try { all = JSON.parse(el.getAttribute('data-stk')); } catch (e) { return false; }
        var own = all.filter(isKal), rest = all.filter(function (d) { return d.k !== 'kal26'; });
        if (own.length) { el.innerHTML = own.slice(0, 1).map(kal).join(''); el.setAttribute('data-stk', JSON.stringify(rest)); if (!rest.length) el.removeAttribute('data-stk'); }
        return rest.length > 0;
      });
      if (!els.length) return;
      [].forEach.call(els, function (el) {
        var all; try { all = JSON.parse(el.getAttribute('data-stk')); } catch (e) { return; }
        el.removeAttribute('data-stk');
        var stamps = all.some(isStamp), old = all.some(function (d) { return d.k !== 'stamp' && d.k !== 'press'; }) || all.some(function (d) { return Array.isArray(d.on); });   // the seal's prints are drawn by the older file
        Promise.all([old ? load(SRC, 'ART') : null, stamps ? load(STAMPS, 'CardStamps') : null]).then(function (got) {
          if (!el.isConnected) return;
          if (got[1]) return got[1].fill(el, all, got[0]);
          if (got[0]) el.insertAdjacentHTML('beforeend', got[0].onCard(all));
        }).catch(function () {});
      });
    }
  };
})();
