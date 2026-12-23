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


// === 6. ПЛАВНАЯ ЛИНИЯ ТАЙМЛАЙНА И КОНТУРНЫЙ ГОД РЯДОМ С КАЖДЫМ ПУНКТОМ ===
const timelineList = document.querySelector('.timeline__list');
const timelineItems = document.querySelectorAll('.timeline__item');

if (timelineList && timelineItems.length > 0) {
  // Создаем линию прогресса
  const line = document.createElement('div');
  line.className = 'timeline__progress-line';
  timelineList.prepend(line);

  // Внутрь КАЖДОГО пункта добавляем его собственный контурный год справа
  timelineItems.forEach((item) => {
    const yearEl = item.querySelector('.timeline__year');
    if (yearEl) {
      const bgYear = document.createElement('span');
      bgYear.className = 'timeline__item-bg-year';
      bgYear.setAttribute('aria-hidden', 'true');
      bgYear.textContent = yearEl.textContent.trim();
      item.appendChild(bgYear);
    }
  });

  // Кэшируем крайние точки заранее, чтобы не искать их при каждом скролле
  const firstDot = timelineItems[0].querySelector('.timeline__dot');
  const lastDot = timelineItems[timelineItems.length - 1].querySelector('.timeline__dot');

  // ФУНКЦИЯ 1: Только расчет геометрии и высоты линии (без циклов!)
  function updateTimelineLine() {
    if (!firstDot || !lastDot) return;

    const listRect = timelineList.getBoundingClientRect();
    const firstRect = firstDot.getBoundingClientRect();
    const lastRect = lastDot.getBoundingClientRect();

    // Координаты строго от центра первой точки до центра последней
    const startY = (firstRect.top - listRect.top) + firstRect.height / 2;
    const endY = (lastRect.top - listRect.top) + lastRect.height / 2;
    const centerX = (firstRect.left - listRect.left) + firstRect.width / 2 - 1;
    const maxLen = Math.max(0, endY - startY);

    timelineList.style.setProperty('--line-start', `${startY}px`);
    timelineList.style.setProperty('--line-left', `${centerX}px`);

    const triggerPoint = window.innerHeight * 0.55;
    const currentLineTop = listRect.top + startY;
    const scrolled = triggerPoint - currentLineTop;
    const clampedHeight = Math.max(0, Math.min(scrolled, maxLen));

    timelineList.style.setProperty('--timeline-line-height', `${clampedHeight}px`);
  }

  // Оптимизированный слушатель для изменения высоты линии
  let timelineTicking = false;
  window.addEventListener('scroll', () => {
    if (!timelineTicking) {
      requestAnimationFrame(() => {
        updateTimelineLine();
        timelineTicking = false;
      });
      timelineTicking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateTimelineLine);
  updateTimelineLine();

  // ФУНКЦИЯ 2: Включение точек через IntersectionObserver (0% нагрузки на скролл)
  const observerOptions = {
    root: null,
    // Смещаем триггерную зону снизу ровно до уровня 55% от верха экрана (100% - 55% = 45%)
    rootMargin: '0px 0px -45% 0px',
    threshold: 0
  };

  const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      // Ищем именно точку внутри текущего айтема (или берем сам айтем)
      const dot = entry.target.querySelector('.timeline__dot') || entry.target;
      const dotRect = dot.getBoundingClientRect();
      const triggerPoint = window.innerHeight * 0.55;

      if (entry.isIntersecting) {
        // Если элемент пересёк линию 55% сверху вниз
        entry.target.classList.add('is-passed');
      } else {
        // Убираем класс только если элемент ушел обратно ВНИЗ за линию triggerPoint
        if (dotRect.top + dotRect.height / 2 > triggerPoint) {
          entry.target.classList.remove('is-passed');
        }
      }
    });
  }, observerOptions);

  // Запускаем слежение за каждым пунктом таймлайна
  timelineItems.forEach((item) => timelineObserver.observe(item));
}


const btn = document.querySelector('.hero__btn');
 