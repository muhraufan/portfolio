// Building: a year of GitHub contributions. Point at a day, or slide a finger across, and the line below says what it was.
(function () {
  var root = document.querySelector('[data-building]');
  if (!root) return;
  var grid = root.querySelector('.bld-days'), text = root.querySelector('.bld-text');
  var data = null, on = null, DAY = 864e5;
  var ja = function () { return document.documentElement.getAttribute('data-lang') === 'ja'; };

  function say() {
    if (!data) return;
    var all = ja() ? 'この1年で' + data.total + '件のコントリビューション' : data.total + ' contributions in the last year';
    grid.setAttribute('aria-label', all);
    if (!on) { text.textContent = all; return; }
    var i = +on.dataset.i, n = data.counts[i];
    var date = new Intl.DateTimeFormat(ja() ? 'ja' : 'en-GB', { day: 'numeric', month: ja() ? 'numeric' : 'short', timeZone: 'UTC' }).format(new Date(Date.parse(data.start) + i * DAY));
    text.textContent = ja() ? date + '：' + n + '件' : (n || 'No') + (n === 1 ? ' contribution' : ' contributions') + ' on ' + date;
  }
  function point(cell) {
    if (cell === on) return;
    if (on) on.classList.remove('is-on');
    on = cell;
    if (on) on.classList.add('is-on');
    say();
  }
  function at(e) {
    var el = document.elementFromPoint(e.clientX, e.clientY);
    point(el && el.parentNode === grid && el.dataset.i ? el : null);
  }

  // The note points at the first busy week of the run that's still going: back from the newest week until six weeks or more with nothing,
  // so an early burst with a long gap after it doesn't count. That week moves left as the year goes by, and once there's no room for the words, the note goes.
  function note(lead, weeks) {
    var hint = root.querySelector('.bld-hint'), sums = [], small = matchMedia('(max-width: 600px)');
    data.counts.forEach(function (n, i) { var w = Math.floor((i + lead) / 7); sums[w] = (sums[w] || 0) + n; });
    var first = -1;
    for (var w = sums.length - 1, empty = 0; w >= 0 && empty < 6; w--) { empty = sums[w] ? 0 : empty + 1; if (sums[w] >= 10) first = w; }
    function place() {
      var shown = small.matches ? Math.min(27, weeks) : weeks, x = (first - (weeks - shown) + 0.5) / shown;
      hint.hidden = first < 0 || x * grid.offsetWidth < 172;
      hint.style.setProperty('--at', x * 100 + '%');
      root.classList.toggle('has-hint', !hint.hidden);
    }
    place();
    addEventListener('resize', place);
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.classList.add('is-armed');
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { root.classList.add('is-seen'); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(grid);
  }

  fetch('/assets/github.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (d) {
    data = d;
    var lead = new Date(d.start).getUTCDay(), cells = lead + d.counts.length, weeks = Math.ceil(cells / 7), frag = document.createDocumentFragment();
    for (var k = 0; k < weeks * 7; k++) {
      var c = document.createElement('i'), i = k - lead;
      if (i < 0 || i >= d.counts.length) c.className = 'is-out';
      else { c.dataset.i = i; c.dataset.l = d.levels[i]; }
      if (Math.floor(k / 7) < weeks - 27) c.classList.add('is-old');
      frag.appendChild(c);
    }
    grid.appendChild(frag);
    note(lead, weeks);
    say();
    grid.addEventListener('pointermove', at);
    grid.addEventListener('pointerdown', at);
    grid.addEventListener('pointerleave', function () { point(null); });
    grid.addEventListener('pointercancel', function () { point(null); });
    new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  }).catch(function () { root.hidden = true; });
})();
