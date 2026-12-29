/* Comportements de la page d'accueil : langue (FR/EN), menu, apparition au défilement,
   préselection du motif de contact et demande de CV. Pas de dépendance. */
(function () {
  'use strict';
  var html = document.documentElement;
  var FIELD_LABELS = {
    en: { 'f-name': 'Name', 'f-email': 'Professional email', 'f-message': 'Message', 'f-subject': 'Reason for contact' },
    fr: { 'f-name': 'Nom', 'f-email': 'Email professionnel', 'f-message': 'Message', 'f-subject': 'Motif de contact' }
  };

  function apply(lang) {
    html.lang = lang;
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      var on = b.getAttribute('data-set-lang') === lang;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('active', on);
    });
    // textes alternatifs et libellés ARIA dans la langue choisie
    document.querySelectorAll('img[data-alt-en]').forEach(function (img) {
      img.alt = lang === 'fr' ? (img.dataset.altFr || img.dataset.altEn) : img.dataset.altEn;
    });
    document.querySelectorAll('[data-aria-en]').forEach(function (el) {
      el.setAttribute('aria-label', lang === 'fr' ? el.dataset.ariaFr : el.dataset.ariaEn);
    });
    // options de liste (un seul texte par option)
    document.querySelectorAll('option[data-en][data-fr]').forEach(function (o) {
      o.textContent = lang === 'fr' ? o.dataset.fr : o.dataset.en;
    });
    Object.keys(FIELD_LABELS[lang]).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.setAttribute('aria-label', FIELD_LABELS[lang][id]);
    });
    try { localStorage.setItem('language', lang); } catch (e) {}
  }

  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { apply(b.getAttribute('data-set-lang')); });
  });
  apply(html.lang === 'fr' ? 'fr' : 'en');

  // Menu mobile
  var menu = document.querySelector('.menubutton');
  var nav = document.getElementById('nav');
  function closeMenu() {
    if (!menu || !nav) return;
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.textContent = '☰';
  }
  if (menu && nav) {
    menu.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
      menu.textContent = open ? '×' : '☰';
    });
    nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  // Apparition au défilement
  var targets = document.querySelectorAll('.fade-in-up');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -100px 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('visible'); });
  }

  // Motif de contact présélectionné par les boutons « Proposer une intervention », etc.
  var subject = document.getElementById('f-subject');
  var message = document.getElementById('f-message');
  function preselect(value) {
    if (!subject) return;
    for (var i = 0; i < subject.options.length; i++) {
      if (subject.options[i].value === value) { subject.value = value; break; }
    }
  }
  document.querySelectorAll('a[data-subject]').forEach(function (a) {
    a.addEventListener('click', function () { preselect(a.getAttribute('data-subject')); });
  });

  // Demande de CV : motif + message pré-remplis
  document.querySelectorAll('[data-cv-request]').forEach(function (a) {
    a.addEventListener('click', function () {
      preselect('opportunite');
      if (message && message.value.trim() === '') {
        message.value = html.lang === 'fr'
          ? 'Bonjour, je souhaiterais recevoir votre CV.'
          : 'Hello, I would like to request your CV.';
      }
    });
  });
})();

/* Vidéos YouTube : le lecteur ne se charge qu'au clic (aucune requête vers YouTube avant),
   redirections des anciennes ancres, titre de page selon la langue. */
(function () {
  'use strict';
  var html = document.documentElement;

  // 1) Lecture au clic (youtube-nocookie), une seule vidéo à la fois
  var current = null;
  function restore() {
    if (!current) return;
    current.frame.replaceWith(current.button);
    current = null;
  }
  document.querySelectorAll('.video-card[data-yt] .video-play').forEach(function (btn) {
    btn.addEventListener('click', function () {
      restore();
      var card = btn.closest('.video-card');
      var box = document.createElement('div');
      box.className = 'video-thumb video-playing';
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + card.dataset.yt + '?autoplay=1&rel=0&playsinline=1';
      f.title = html.lang === 'fr' ? btn.dataset.titleFr : btn.dataset.titleEn;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.setAttribute('allowfullscreen', '');
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      box.appendChild(f);
      btn.replaceWith(box);
      current = { frame: box, button: btn };
    });
  });

  // 2) Anciennes ancres de l'accueil devenues des pages
  var MOVED = { '#gallery': 'in-the-field.html', '#press': 'press.html', '#videos': '#publications' };
  function redirect() {
    var target = MOVED[location.hash];
    if (!target) return;
    var onHome = /\/(index\.html)?$/.test(location.pathname);
    if (!onHome) return;
    if (target.charAt(0) === '#') location.hash = target; else location.replace(target);
  }
  redirect();
  window.addEventListener('hashchange', redirect);

  // 3) Titre de l'onglet selon la langue (pages secondaires)
  function titleFor(lang) {
    var d = html.dataset;
    if (d.titleEn && d.titleFr) document.title = lang === 'fr' ? d.titleFr : d.titleEn;
  }
  titleFor(html.lang);
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { titleFor(b.getAttribute('data-set-lang')); });
  });
})();
