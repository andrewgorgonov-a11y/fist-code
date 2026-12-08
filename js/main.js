document.addEventListener('DOMContentLoaded', () => {
  // 1. Элементы для плавного появления при скролле
  const revealSelectors = [
    '.about__brand',
    '.about__text',
    '.timeline__item',
    '.stats__item',
    '.stats__summary'
  ];

  const elements = document.querySelectorAll(revealSelectors.join(', '));

  elements.forEach((el) => {
    // Для таймлайна в CSS уже прописаны свои стили, остальным добавляем класс .reveal
    if (!el.classList.contains('timeline__item')) {
      el.classList.add('reveal');

      // Каскадная задержка для горизонтальных колонок (FIST/CS и Статистика)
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

  // 2. Анимация бегущих цифр в статистике (повторяется при повторном скролле)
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

  // Наблюдатель за появлением блоков (повторяется при прокрутке вверх/вниз)
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      } else {
        entry.target.classList.remove('is-visible');
      }
    });
  }, {
    threshold: 0.12
  });

  elements.forEach((el) => observer.observe(el));

  // Отдельный наблюдатель для цифр статистики
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
      } else if (entry.target.dataset.originalText) {
        entry.target.textContent = entry.target.dataset.originalText.replace(/[\d\s]+/, '0');
      }
    });
  }, {
    threshold: 0.25
  });

  document.querySelectorAll('.stats__number').forEach((el) => statsObserver.observe(el));
});

  // === НАСТРОЙКА ПАРАЛЛАКСА ===
  // Меняй это число:
  // 0.05 — еле заметный, 0.15 — средний, 0.30 — сильный
  // Можно поставить с минусом (например, -0.15), чтобы волны ехали в обратную сторону
  const WAVE_PARALLAX_SPEED = 1.0;

  const parallaxSections = document.querySelectorAll('.hero, .about, .timeline');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const winHeight = window.innerHeight;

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
