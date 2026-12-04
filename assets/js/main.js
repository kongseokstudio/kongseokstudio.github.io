(function () {
  var root = document.documentElement;

  /* ----- language ----- */
  function setLang(lang) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === lang));
    });
    try { localStorage.setItem('ks-lang', lang); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('ks-lang'); } catch (e) {}
  var browser = (navigator.language || 'ko').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en';
  setLang(saved || browser);
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set-lang')); });
  });

  /* ----- header shadow ----- */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ----- video modal ----- */
  var modal = document.getElementById('video-modal');
  var dialog = modal.querySelector('.video-dialog');
  var frame = modal.querySelector('.video-frame');
  var lastFocus = null;
  function openVideo(id, isShort) {
    lastFocus = document.activeElement;
    dialog.classList.toggle('is-short', !!isShort);
    frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
      '?autoplay=1&rel=0" title="Gameplay video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('.video-close').focus();
  }
  function closeVideo() {
    modal.hidden = true;
    frame.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('[data-video]').forEach(function (b) {
    b.addEventListener('click', function () { openVideo(b.getAttribute('data-video'), b.hasAttribute('data-short')); });
  });
  modal.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', closeVideo); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeVideo(); });

  /* ----- reveal on scroll ----- */
  var targets = document.querySelectorAll('.section-title, .about-body, .vm-card, .game-inner, .value, .contact-inner');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    targets.forEach(function (t) { t.classList.add('reveal'); io.observe(t); });
  }

  /* ----- year ----- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
