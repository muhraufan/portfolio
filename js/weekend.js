/* The Weekend Project section: picks the sketch variant, draws the marker
   stroke and the hint arrow once the section is in view, and (variant B) lets
   the visitor name the app right on the sticker. The way in appears once they
   pause typing, in a slot that was already there, so the page never moves. */
(function () {
  var s = document.querySelector('[data-twp]');
  if (!s) return;

  var v = (new URLSearchParams(location.search).get('twp') || '').toLowerCase();
  if (v === 'a' || v === 'b') s.setAttribute('data-variant', v);

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    s.classList.add('is-armed');
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      s.classList.add('is-seen');
      io.disconnect();
    }, { rootMargin: '0px 0px -25% 0px' });
    io.observe(s);
  }

  var input = s.querySelector('.twp-name');
  var cta = s.querySelector('.twp-cta');
  if (!input || !cta) return;

  // placeholder follows the page language
  var html = document.documentElement;
  function ph() { input.placeholder = input.getAttribute(html.getAttribute('data-lang') === 'ja' ? 'data-ph-ja' : 'data-ph-en'); }
  ph();
  new MutationObserver(ph).observe(html, { attributes: true, attributeFilter: ['data-lang'] });

  var names = s.querySelectorAll('.twp-cta-name'), timer = 0;
  function named(on) {
    if (on === s.classList.contains('is-named')) return;
    if (on) {
      s.classList.add('is-arriving');
      void cta.offsetWidth;            // start the line and button from just below
      s.classList.add('is-named');
      s.classList.remove('is-arriving');
    } else {
      s.classList.remove('is-named');
    }
    cta.inert = !on;
  }

  input.addEventListener('input', function () {
    var t = input.value.trim();
    s.classList.toggle('has-name', !!t);
    clearTimeout(timer);
    if (!t) { named(false); return; }
    names.forEach(function (b) { b.textContent = t; });
    // let them finish the word before answering
    timer = setTimeout(function () { named(true); }, s.classList.contains('is-named') ? 0 : 420);
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && input.value.trim()) { clearTimeout(timer); named(true); input.blur(); }
  });
})();
