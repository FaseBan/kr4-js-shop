/*
 * js/main.js — общая точка входа и инициализация модулей проекта:
 * мобильное меню, тёмная тема (localStorage), популярные товары на главной,
 * динамическая страница товара (?id=...), синхронизация корзины и фильтров.
 */
document.documentElement.classList.add('js-enabled');

(() => {
  const THEME_KEY = 'listok_theme_v1';

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('theme-dark', isDark);
    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Включить светлую тему' : 'Включить тёмную тему');
      btn.textContent = isDark ? '☀ Светлая' : '☾ Тёмная';
    });
  }

  function initThemeToggle() {
    let saved = 'light';
    try {
      saved = localStorage.getItem(THEME_KEY) || 'light';
    } catch (_) {}

    applyTheme(saved);

    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTheme = document.documentElement.classList.contains('theme-dark') ? 'light' : 'dark';
        applyTheme(nextTheme);
        try {
          localStorage.setItem(THEME_KEY, nextTheme);
        } catch (_) {}
      });
    });
  }

  function initMobileMenu() {
    const header = document.querySelector('.site-header');
    const menuToggle = document.querySelector('.menu-toggle');
    const siteNav = document.getElementById('site-nav');

    if (!header || !menuToggle || !siteNav) return;

    const closeMenu = (returnFocus = false) => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Открыть меню');
      siteNav.classList.remove('site-nav--open');
      header.classList.remove('site-header--menu-open');
      if (returnFocus) menuToggle.focus();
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

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
      }
    });

    document.addEventListener('click', (event) => {
      if (menuToggle.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) {
        closeMenu();
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 1024px)');
    desktopMedia.addEventListener('change', (e) => {
      if (e.matches) closeMenu();
    });
  }

  function initFilterDrawer() {
    const filterDrawer = document.querySelector('.filter-drawer');
    if (!filterDrawer) return;

    const desktopFilterMedia = window.matchMedia('(min-width: 1024px)');
    const syncFilterDrawer = (e) => {
      if (e.matches) filterDrawer.setAttribute('open', '');
      else filterDrawer.removeAttribute('open');
    };
    syncFilterDrawer(desktopFilterMedia);
    desktopFilterMedia.addEventListener('change', syncFilterDrawer);
  }

  function initHomePopularGrid() {
    const popularGrid = document.querySelector('#popular-grid');
    if (!popularGrid || !window.ShopData || !window.ShopCatalog) return;

    function renderPopular() {
      popularGrid.textContent = '';
      const popularItems = window.ShopData.products.filter((p) => p.isPopular);
      const frag = document.createDocumentFragment();
      for (const product of popularItems) {
        frag.append(
          window.ShopCatalog.createProductCard(product, {
            sizes: '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 25vw'
          })
        );
      }
      popularGrid.append(frag);
    }

    popularGrid.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-action]');
      if (!btn || !window.ShopCart) return;
      const productId = Number(btn.dataset.productId);
      if (btn.dataset.action === 'add-to-cart') {
        window.ShopCart.addToCart(productId, 1);
      } else if (btn.dataset.action === 'toggle-fav') {
        window.ShopCart.toggleFavorite(productId);
        renderPopular();
      }
    });

    renderPopular();
  }

  function initProductPage() {
    const addBtn = document.querySelector('#product-add-to-cart');
    if (!addBtn || !window.ShopData) return;

    const params = new URLSearchParams(window.location.search);
    const productId = Number(params.get('id')) || 4; // По умолчанию Те Гуань Инь (id = 4)
    const product = window.ShopData.getProductById(productId) || window.ShopData.getProductById(4);

    if (product) {
      const titleEl = document.querySelector('#product-title');
      const catEl = document.querySelector('#product-category-label');
      const descEl = document.querySelector('#product-short-desc');
      const priceEl = document.querySelector('#product-price-value');
      const crumbEl = document.querySelector('#product-breadcrumb-current');
      const quickProductInput = document.querySelector('#quick-product');

      if (titleEl) titleEl.textContent = product.title;
      if (catEl) catEl.textContent = `${product.categoryLabel} · Китай`;
      if (descEl) descEl.textContent = product.description;
      if (priceEl) priceEl.textContent = window.ShopData.formatPrice(product.price);
      if (crumbEl) crumbEl.textContent = product.title;
      if (quickProductInput) quickProductInput.value = `${product.title}, ${product.unit}`;

      addBtn.dataset.productId = String(product.id);
      if (!product.isAvailable) {
        addBtn.disabled = true;
        addBtn.classList.add('button--disabled');
        addBtn.textContent = 'Нет в наличии';
      }
    }

    addBtn.addEventListener('click', () => {
      const id = Number(addBtn.dataset.productId);
      if (window.ShopCart) {
        window.ShopCart.addToCart(id, 1);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileMenu();
    initFilterDrawer();
    if (window.ShopCart) {
      window.ShopCart.updateHeaderBadges();
      window.ShopCart.initCartPage();
    }
    if (window.ShopCatalog) {
      window.ShopCatalog.initCatalogPage();
    }
    if (window.ShopModal) {
      window.ShopModal.initModals();
    }
    if (window.ShopValidation) {
      window.ShopValidation.initAll();
    }
    initHomePopularGrid();
    initProductPage();
  });
})();
