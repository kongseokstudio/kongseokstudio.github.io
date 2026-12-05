(function () {
  var root = document.documentElement;

  /* ----- language -----
     Priority: ?lang=en|ko|ja in the URL > last choice (localStorage) > browser language > English */
  var LANGS = ['en', 'ko', 'ja'];
  function setLang(lang, updateUrl) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === lang));
    });
    try { localStorage.setItem('ks-lang', lang); } catch (e) {}
    if (updateUrl && window.history && history.replaceState) {
      var url = new URL(window.location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    }
  }
  var fromUrl = null;
  try { fromUrl = new URLSearchParams(window.location.search).get('lang'); } catch (e) {}
  var saved = null;
  try { saved = localStorage.getItem('ks-lang'); } catch (e) {}
  var nav = (navigator.language || '').toLowerCase().slice(0, 2);
  var initial = [fromUrl, saved, nav].filter(function (l) { return LANGS.indexOf(l) !== -1; })[0] || 'en';
  setLang(initial, false);
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set-lang'), true); });
  });

  /* ----- theme (light / dark) -----
     Initial value is set by the inline script in <head>; saved choice > system preference */
  var themeBtn = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    if (themeMeta) themeMeta.setAttribute('content', t === 'dark' ? '#1A1613' : '#FFF8EE');
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
      themeBtn.title = t === 'dark' ? 'Light mode' : 'Dark mode';
    }
  }
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.classList.add('theme-anim');
      applyTheme(next);
      try { localStorage.setItem('ks-theme', next); } catch (e) {}
      setTimeout(function () { root.classList.remove('theme-anim'); }, 350);
    });
  }
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var onSystemChange = function (e) {
      var saved = null;
      try { saved = localStorage.getItem('ks-theme'); } catch (err) {}
      if (!saved) applyTheme(e.matches ? 'dark' : 'light');
    };
    if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
    else if (mq.addListener) mq.addListener(onSystemChange);
  }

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
    b.addEventListener('click', function () {
      // per-language video (data-video-ko / -en / -ja), falling back to data-video
      var id = b.getAttribute('data-video-' + root.getAttribute('data-lang')) || b.getAttribute('data-video');
      openVideo(id, b.hasAttribute('data-short'));
    });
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
