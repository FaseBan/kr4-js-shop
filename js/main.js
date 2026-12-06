/*
 * Минимальная логика интерфейса для КР №3:
 * 1) Доступное модальное окно (<dialog>) с возвратом фокуса на триггер.
 * 2) Мобильное меню навигации (бургер-кнопка с aria-expanded и закрытием по Esc).
 * 3) Автоматическое раскрытие панели фильтров каталога на desktop (>= 1024px).
 */
document.documentElement.classList.add('js-enabled');

document.addEventListener('DOMContentLoaded', () => {
  // 1. Модальное окно (<dialog>) с возвратом фокуса
  let lastTrigger = null;

  document.querySelectorAll('[data-modal-open]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      const modal = document.getElementById(trigger.dataset.modalOpen);
      if (modal && typeof modal.showModal === 'function') {
        event.preventDefault();
        lastTrigger = trigger;
        modal.showModal();
      }
    });
  });

  document.querySelectorAll('dialog.modal').forEach((modal) => {
    modal.querySelectorAll('[data-modal-close]').forEach((button) => {
      button.addEventListener('click', () => modal.close());
    });

    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        modal.close();
      }
    });

    modal.addEventListener('close', () => {
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    });
  });

  // 2. Мобильная навигация (бургер-меню)
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const siteNav = document.getElementById('site-nav');

  if (header && menuToggle && siteNav) {
    const closeMenu = (returnFocus = false) => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Открыть меню');
      siteNav.classList.remove('site-nav--open');
      header.classList.remove('site-header--menu-open');
      if (returnFocus) {
        menuToggle.focus();
      }
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', 'Закрыть меню');
        siteNav.classList.add('site-nav--open');
        header.classList.add('site-header--menu-open');
      }
    });

    // Закрытие меню по Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
      }
    });

    // Закрытие меню при клике вне шапки
    document.addEventListener('click', (event) => {
      if (
        menuToggle.getAttribute('aria-expanded') === 'true' &&
        !header.contains(event.target)
      ) {
        closeMenu();
      }
    });

    // Закрытие меню при переходе на desktop-ширину
    const desktopMedia = window.matchMedia('(min-width: 1024px)');
    const handleViewportChange = (e) => {
      if (e.matches) {
        closeMenu();
      }
    };
    desktopMedia.addEventListener('change', handleViewportChange);
  }

  // 3. Панель фильтров каталога: открыта на desktop, свёрнута на мобильном
  const filterDrawer = document.querySelector('.filter-drawer');
  if (filterDrawer) {
    const desktopFilterMedia = window.matchMedia('(min-width: 1024px)');
    const syncFilterDrawer = (e) => {
      if (e.matches) {
        filterDrawer.setAttribute('open', '');
      } else {
        filterDrawer.removeAttribute('open');
      }
    };
    syncFilterDrawer(desktopFilterMedia);
    desktopFilterMedia.addEventListener('change', syncFilterDrawer);
  }
});
