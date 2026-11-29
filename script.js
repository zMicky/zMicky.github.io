(function () {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile navigation toggle
  const navToggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('site-nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.querySelector('span').textContent = open ? 'close' : 'menu';
  }
  navToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));

  // 2. Smooth scrolling (header offset handled by scroll-padding-top in CSS)
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      setMenu(false);
    });
  });

  // 3. Light/dark theme with saved preference
  const themeBtn = document.getElementById('theme-toggle');
  function applyTheme(t) {
    root.dataset.theme = t;
    themeBtn.querySelector('span').textContent = t === 'dark' ? 'light_mode' : 'dark_mode';
  }
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  applyTheme(saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // 4. Project filter
  const filters = document.querySelectorAll('.filter');
  const cards = document.querySelectorAll('.card');
  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      const f = btn.dataset.filter;
      cards.forEach((c) => {
        const show = f === 'all' || c.dataset.category === f;
        c.classList.toggle('hidden', !show);
        if (show) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
      });
    });
  });

  // 5. Scroll animations: reveal elements, draw the commit line, highlight active nav link
  const reveals = document.querySelectorAll('.reveal');
  reveals.forEach((el, i) => el.style.setProperty('--d', (i % 4) * 0.08 + 's'));
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));

    const spark = document.querySelector('.spark');
    const sio = new IntersectionObserver((en) => {
      if (en[0].isIntersecting) { spark.classList.add('in'); countUp(); sio.disconnect(); }
    }, { threshold: 0.4 });
    sio.observe(spark);
  } else {
    reveals.forEach((el) => el.classList.add('in'));
    document.querySelector('.spark').classList.add('in');
  }

  function countUp() {
    const el = document.getElementById('commit-count');
    const end = Number(el.dataset.count);
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / 1500, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }

  const links = document.querySelectorAll('.site-nav a');
  if ('IntersectionObserver' in window) {
    const nio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach((s) => nio.observe(s));
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();