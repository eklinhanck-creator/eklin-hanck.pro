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
