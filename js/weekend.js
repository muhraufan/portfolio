/* The Weekend Project section: picks the sketch variant, draws the marker
   stroke once the section is in view, and (variant B) writes the visitor's
   app name onto the sticker. */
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

  var input = s.querySelector('.twp-field input');
  var untitled = s.querySelector('.twp-untitled');
  var typed = s.querySelector('.twp-typed');
  var cta = s.querySelector('.twp-cta');
  if (input && untitled && typed) {
    input.addEventListener('input', function () {
      var t = input.value.trim();
      typed.textContent = t;
      typed.hidden = !t;
      untitled.hidden = !!t;
      s.querySelectorAll('.twp-cta-name').forEach(function (b) { b.textContent = t; });
      s.classList.toggle('has-name', !!t);
      if (cta) cta.inert = !t;
    });
  }
})();
