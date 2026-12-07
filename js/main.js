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