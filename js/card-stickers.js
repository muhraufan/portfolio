/* Stickers on a postcard. A card posted from the sticker pack at apps.muhraufan.com can carry stickers
   (guestbook_entries.stickers: what each one is and where it sat on the card). The drawings live with the
   pack, so they are loaded from there, and only when a card on the page has some.
   mark(list) gives the empty layer to put inside a card back; fill(root) draws every layer under root. */
(function () {
  var SRC = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? 'http://localhost:4340/site/postcard-stickers.js'
    : 'https://apps.muhraufan.com/postcard-stickers.js';
  var ready = null;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function list(v) { return Array.isArray(v) ? v.filter(function (d) { return d && typeof d === 'object'; }).slice(0, 30) : []; }
  function load() {
    if (!ready) ready = new Promise(function (res) {
      var s = document.createElement('script');
      s.src = SRC; s.async = true;
      s.onload = function () { res(window.ART || null); };
      s.onerror = function () { res(null); };
      document.head.appendChild(s);
    });
    return ready;
  }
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
      if (!els.length) return;
      load().then(function (art) {
        if (!art) return;
        [].forEach.call(els, function (el) {
          if (!el.isConnected || !el.hasAttribute('data-stk')) return;
          try { el.innerHTML = art.onCard(JSON.parse(el.getAttribute('data-stk'))); } catch (e) {}
          el.removeAttribute('data-stk');
        });
      });
    }
  };
})();
