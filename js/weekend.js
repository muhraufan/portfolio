/* The Weekend Project section: draws the marker stroke and the hint arrow
   once the section is in view, and lets the visitor name the app right on
   the sticker. The way in appears once they
   pause typing, in a slot that was already there, so the page never moves. */
(function () {
  var s = document.querySelector('[data-twp]');
  if (!s) return;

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

  // placeholder and label follow the page language
  var html = document.documentElement;
  function ph() { var ja = html.getAttribute('data-lang') === 'ja'; input.placeholder = input.getAttribute(ja ? 'data-ph-ja' : 'data-ph-en'); input.setAttribute('aria-label', input.getAttribute(ja ? 'data-label-ja' : 'data-label-en')); }
  ph();
  new MutationObserver(ph).observe(html, { attributes: true, attributeFilter: ['data-lang'] });

  var names = s.querySelectorAll('.twp-cta-name'), timer = 0, settle = 0, leftAt = 0;
  function named(on) {
    if (on === s.classList.contains('is-named')) return;
    clearTimeout(settle);
    s.classList.remove('is-settled');
    if (on) {
      // a fresh arrival starts from just below; one that comes back mid-exit
      // just turns around from wherever it is
      if (Date.now() - leftAt > 200) {
        s.classList.add('is-arriving');
        void cta.offsetWidth;
      }
      s.classList.add('is-named');
      s.classList.remove('is-arriving');
      // once it has arrived, the button drops its entrance delay so presses feel immediate
      settle = setTimeout(function () { s.classList.add('is-settled'); }, 560);
    } else {
      s.classList.remove('is-named');
      leftAt = Date.now();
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
  // the shelf's "Your app" slot: glide down and hand over the pen
  // (with a mouse only; on a phone, focusing would throw up the keyboard mid-scroll)
  var jump = document.querySelector('[data-twp-jump]');
  if (jump) jump.addEventListener('click', function (e) {
    e.preventDefault();
    s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    if (!window.matchMedia('(pointer: fine)').matches) return;
    // hand over the pen when the scroll actually ends (timer as a fallback)
    var done = false;
    function pen() { if (done) return; done = true; input.focus({ preventScroll: true }); }
    if (reduce) return pen();
    if ('onscrollend' in window) window.addEventListener('scrollend', pen, { once: true });
    setTimeout(pen, 'onscrollend' in window ? 1200 : 600);
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && input.value.trim()) { clearTimeout(timer); named(true); input.blur(); }
  });
})();
