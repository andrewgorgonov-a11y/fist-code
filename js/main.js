document.addEventListener('DOMContentLoaded', () => {
  // Плавный скролл по якорным ссылкам (кнопка "Смотреть" и "Наверх")
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        event.preventDefault();
        targetEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    });
  });

  // TODO: Здесь позже будут подключены анимации (IntersectionObserver / GSAP)
});



document.addEventListener('DOMContentLoaded', () => {
  // 1. Плавное появление блоков и каскад (Stagger)
  const revealSelectors = [
    '.about__brand',
    '.about__text',
    '.timeline__list',
    '.stats__item',
    '.stats__summary'
  ];

  const elements = document.querySelectorAll(revealSelectors.join(', '));

  elements.forEach((el) => {
    // Для таймлайна у него свой градиентный эффект в CSS, остальным вешаем .reveal
    if (!el.classList.contains('timeline__list')) {
      el.classList.add('reveal');

      const parent = el.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter(child =>
          child.matches(revealSelectors.join(', '))
        );
        const index = siblings.indexOf(el);
        if (index > 0) {
          el.style.transitionDelay = `${index * 0.12}s`;
        }
      }
    }
  });

  // 2. Анимация бегущих цифр в статистике
  function animateCounter(el) {
    if (el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const rawText = el.textContent.trim();
    const match = rawText.match(/^([^\d]*)([\d\s]+)(.*)$/);
    if (!match) return;

    const prefix = match[1];
    const numStr = match[2];
    const suffix = match[3];
    const hasSpaces = /\s/.test(numStr);
    const target = parseInt(numStr.replace(/\s+/g, ''), 10);

    if (isNaN(target)) return;

    const duration = 2400;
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
        requestAnimationFrame(update);
      } else {
        el.textContent = rawText;
      }
    }

    requestAnimationFrame(update);
  }

  // Наблюдатель за появлением блоков на экране
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach((el) => observer.observe(el));

  // Отдельный наблюдатель для цифр статистики
  const statsObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      obs.unobserve(entry.target);
    });
  }, {
    threshold: 0.3
  });

  document.querySelectorAll('.stats__number').forEach((el) => statsObserver.observe(el));

  // 3. Параллакс для всех секций с волнами и главной иллюстрации
  const parallaxSections = document.querySelectorAll('.hero, .about, .timeline');
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const winHeight = window.innerHeight;

        if (scrollY < winHeight * 1.5) {
          document.documentElement.style.setProperty('--parallax-decor', `${scrollY * 0.55}px`);         //hero
        }

        parallaxSections.forEach((section) => {
          const rect = section.getBoundingClientRect();
          if (rect.top < winHeight && rect.bottom > 0) {
            const offset = rect.top * 0.2;
            section.style.setProperty('--scroll-offset', `${offset}px`);
          }
        });

        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
});
