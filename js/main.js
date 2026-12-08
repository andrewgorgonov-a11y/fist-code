document.addEventListener('DOMContentLoaded', () => {
  // === 1. ШЕЛКОВИСТЫЙ ИНЕРЦИОННЫЙ СКРОЛЛ (LENIS) ===
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.15, // Плавность инерции (чем больше, тем мягче)
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Плавный переход по якорным ссылкам (кнопка "Смотреть" -> #timeline) через Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId && targetId !== '#') {
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            e.preventDefault();
            lenis.scrollTo(targetEl, { offset: -20 });
          }
        }
      });
    });
  }

  // === 2. ЛИНИЯ ПРОГРЕССА СКРОЛЛА ВВЕРХУ ЭКРАНА ===
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  // === 3. ПЛАВНОЕ ПОЯВЛЕНИЕ БЛОКОВ И КАСКАД ===
  const revealSelectors = [
    '.about__brand',
    '.about__text',
    '.timeline__item',
    '.stats__item',
    '.stats__summary'
  ];

  const elements = document.querySelectorAll(revealSelectors.join(', '));

  elements.forEach((el) => {
    if (!el.classList.contains('timeline__item')) {
      el.classList.add('reveal');

      const parent = el.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter(child =>
          child.matches(revealSelectors.join(', '))
        );
        const index = siblings.indexOf(el);
        if (index > 0) {
          el.style.transitionDelay = `${index * 0.15}s`;
        }
      }
    }
  });

  // === 4. БЕГУЩИЕ ЦИФРЫ В СТАТИСТИКЕ ===
  function animateCounter(el) {
    if (!el.dataset.originalText) {
      el.dataset.originalText = el.textContent.trim();
    }

    const rawText = el.dataset.originalText;
    const match = rawText.match(/^([^\d]*)([\d\s]+)(.*)$/);
    if (!match) return;

    const prefix = match[1];
    const numStr = match[2];
    const suffix = match[3];
    const hasSpaces = /\s/.test(numStr);
    const target = parseInt(numStr.replace(/\s+/g, ''), 10);

    if (isNaN(target)) return;

    if (el.dataset.animId) {
      cancelAnimationFrame(Number(el.dataset.animId));
    }

    const duration = 2200;
    const startTime = performance.now();

    function update(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * ease);

      const formatted = hasSpaces
        ? current.toLocaleString('ru-RU')
        : current.toString();

      el.textContent = `${prefix}${formatted}${suffix}`;

      if (progress < 1) {
        el.dataset.animId = requestAnimationFrame(update);
      } else {
        el.textContent = rawText;
      }
    }

    el.dataset.animId = requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      } else {
        entry.target.classList.remove('is-visible');
      }
    });
  }, { threshold: 0.12 });

  elements.forEach((el) => observer.observe(el));

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
      } else if (entry.target.dataset.originalText) {
        entry.target.textContent = entry.target.dataset.originalText.replace(/[\d\s]+/, '0');
      }
    });
  }, { threshold: 0.25 });

  document.querySelectorAll('.stats__number').forEach((el) => statsObserver.observe(el));

  // === 5. ПАРАЛЛАКС И ОБНОВЛЕНИЕ ПРОГРЕССА ПРИ СКРОЛЛЕ ===
  const DECOR_PARALLAX_SPEED = 0.60; // Скорость уезда шапочки вниз
  const WAVE_PARALLAX_SPEED = 0.32;  // Скорость фоновых волн

  const parallaxSections = document.querySelectorAll('.hero, .about, .timeline');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const winHeight = window.innerHeight;
        const docHeight = document.documentElement.scrollHeight - winHeight;


        // Двигаем шапочку вниз при скролле первого экрана
        if (scrollY < winHeight * 1.5) {
          document.documentElement.style.setProperty('--parallax-decor', `${scrollY * DECOR_PARALLAX_SPEED}px`);
        }

        // Двигаем фоновые волны
        parallaxSections.forEach((section) => {
          const rect = section.getBoundingClientRect();
          if (rect.top < winHeight && rect.bottom > 0) {
            const offset = rect.top * WAVE_PARALLAX_SPEED;
            section.style.setProperty('--scroll-offset', `${offset}px`);
          }
        });

        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
});
