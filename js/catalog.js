/*
 * js/catalog.js — динамическая генерация карточек товаров (createElement,
 * textContent, classList, append), живой поиск (input), фильтрация по
 * категории / наличию / избранному / цене (change), сортировка копии массива
 * и расширенное пустое состояние с кнопкой сброса.
 */
(() => {
  // Универсальный безопасный конструктор DOM-карточки товара (createElement + textContent)
  function createProductCard(product, options = {}) {
    const isFav = window.ShopCart ? window.ShopCart.isFavorite(product.id) : false;

    const card = document.createElement('article');
    card.classList.add('product-card');
    card.dataset.productId = String(product.id);

    if (product.badgeType === 'hit') card.classList.add('product-card--hit');
    if (product.badgeType === 'discount') card.classList.add('product-card--discount');
    if (!product.isAvailable) card.classList.add('product-card--sold-out');

    if (product.badge) {
      const badge = document.createElement('span');
      badge.classList.add('product-card__badge');
      if (product.badgeType) {
        badge.classList.add(`product-card__badge--${product.badgeType}`);
      }
      badge.textContent = product.badge;
      card.append(badge);
    }

    // Кнопка «Избранное»
    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.classList.add('product-card__fav');
    if (isFav) favBtn.classList.add('product-card__fav--active');
    favBtn.dataset.action = 'toggle-fav';
    favBtn.dataset.productId = String(product.id);
    favBtn.setAttribute('aria-pressed', String(isFav));
    favBtn.setAttribute(
      'aria-label',
      isFav ? `Убрать «${product.title}» из избранного` : `Добавить «${product.title}» в избранное`
    );
    favBtn.textContent = isFav ? '♥' : '♡';
    card.append(favBtn);

    // Адаптивное изображение через <picture>
    const imageLink = document.createElement('a');
    imageLink.classList.add('product-card__image-link');
    imageLink.href = `product.html?id=${product.id}`;
    imageLink.tabIndex = -1;
    imageLink.setAttribute('aria-hidden', 'true');

    const picture = document.createElement('picture');
    const sourceWebp = document.createElement('source');
    sourceWebp.type = 'image/webp';
    sourceWebp.srcset = `images/${product.imageBase}-480.webp 480w, images/${product.imageBase}-640.webp 640w, images/${product.imageBase}-960.webp 960w`;
    sourceWebp.sizes = options.sizes || '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw';

    const img = document.createElement('img');
    img.classList.add('product-card__image');
    img.src = `images/${product.imageBase}-640.png`;
    img.srcset = `images/${product.imageBase}-480.png 480w, images/${product.imageBase}-640.png 640w, images/${product.imageBase}-960.png 960w`;
    img.sizes = sourceWebp.sizes;
    img.alt = '';
    img.width = 320;
    img.height = 220;
    img.loading = 'lazy';

    picture.append(sourceWebp, img);
    imageLink.append(picture);
    card.append(imageLink);

    // Тело карточки
    const body = document.createElement('div');
    body.classList.add('product-card__body');

    const metaRow = document.createElement('div');
    metaRow.classList.add('product-card__meta');

    const category = document.createElement('p');
    category.classList.add('product-card__category');
    category.textContent = product.categoryLabel;

    const rating = document.createElement('span');
    rating.classList.add('product-card__rating');
    rating.setAttribute('aria-label', `Рейтинг ${product.rating} из 5`);
    rating.textContent = `★ ${product.rating.toFixed(1)}`;

    metaRow.append(category, rating);

    const title = document.createElement('h3');
    title.classList.add('product-card__title');

    const titleLink = document.createElement('a');
    titleLink.classList.add('product-card__title-link');
    titleLink.href = `product.html?id=${product.id}`;
    titleLink.textContent = product.title;
    title.append(titleLink);

    const desc = document.createElement('p');
    desc.classList.add('product-card__description');
    desc.textContent = product.description;

    // Цена
    const priceP = document.createElement('p');
    priceP.classList.add('product-card__price');

    if (product.oldPrice) {
      const oldDel = document.createElement('del');
      oldDel.classList.add('product-card__price-old');
      oldDel.textContent = window.ShopData.formatPrice(product.oldPrice);
      priceP.append(oldDel, document.createTextNode(' '));
    }

    priceP.append(document.createTextNode(`${window.ShopData.formatPrice(product.price)} `));

    const unitSpan = document.createElement('span');
    unitSpan.classList.add('product-card__unit');
    unitSpan.textContent = `/ ${product.unit}`;
    priceP.append(unitSpan);

    // Действия карточки
    const footer = document.createElement('div');
    footer.classList.add('product-card__footer', 'product-card__footer--stack');

    const actions = document.createElement('div');
    actions.classList.add('product-card__actions');

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.classList.add('button', 'button--small', 'product-card__add-btn');
    addBtn.dataset.action = 'add-to-cart';
    addBtn.dataset.productId = String(product.id);
    if (!product.isAvailable) {
      addBtn.disabled = true;
      addBtn.classList.add('button--disabled');
      addBtn.textContent = 'Нет в наличии';
    } else {
      addBtn.textContent = 'В корзину';
    }

    const quickBtn = document.createElement('button');
    quickBtn.type = 'button';
    quickBtn.classList.add('button', 'button--small', 'button--secondary');
    quickBtn.dataset.modalOpen = 'quick-view';
    quickBtn.dataset.productId = String(product.id);
    quickBtn.textContent = 'Быстрый просмотр';

    actions.append(addBtn, quickBtn);
    footer.append(priceP, actions);

    body.append(metaRow, title, desc, footer);
    card.append(body);

    return card;
  }

  function formatProductsCount(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    let word = 'товаров';
    if (mod10 === 1 && mod100 !== 11) word = 'товар';
    else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) word = 'товара';
    return `Найдено: ${count} ${word}`;
  }

  function initCatalogPage() {
    const grid = document.querySelector('#catalog-grid');
    if (!grid) return;

    const searchInput = document.querySelector('#catalog-search');
    const categorySelect = document.querySelector('#catalog-category');
    const sortSelect = document.querySelector('#catalog-sort');
    const inStockCheckbox = document.querySelector('#filter-in-stock');
    const favoritesCheckbox = document.querySelector('#filter-favorites');
    const priceFromInput = document.querySelector('#price-from');
    const priceToInput = document.querySelector('#price-to');
    const resetBtn = document.querySelector('#filter-reset');
    const countEl = document.querySelector('#catalog-count');
    const emptyEl = document.querySelector('#catalog-empty');
    const emptyResetBtn = document.querySelector('#empty-reset-btn');
    const chipsContainer = document.querySelector('#catalog-chips');

    const state = {
      search: '',
      category: 'all',
      sort: 'default',
      onlyAvailable: false,
      onlyFavorites: false,
      priceFrom: null,
      priceTo: null
    };

    // Если открыли catalog.html?category=oolong или с хэшем #oolong
    const params = new URLSearchParams(window.location.search);
    const initialCat = params.get('category') || window.location.hash.replace('#', '');
    if (['green', 'oolong', 'puer', 'red', 'white'].includes(initialCat)) {
      state.category = initialCat;
      if (categorySelect) categorySelect.value = initialCat;
    }

    function syncChips() {
      if (!chipsContainer) return;
      chipsContainer.querySelectorAll('[data-category]').forEach((chip) => {
        const isActive = chip.dataset.category === state.category;
        chip.classList.toggle('chip--active', isActive);
        chip.setAttribute('aria-pressed', String(isActive));
      });
    }

    function getFilteredProducts() {
      const query = state.search.trim().toLowerCase();

      const filtered = window.ShopData.products.filter((product) => {
        if (state.category !== 'all' && product.category !== state.category) return false;
        if (state.onlyAvailable && !product.isAvailable) return false;
        if (state.onlyFavorites && window.ShopCart && !window.ShopCart.isFavorite(product.id)) return false;
        if (state.priceFrom !== null && product.price < state.priceFrom) return false;
        if (state.priceTo !== null && product.price > state.priceTo) return false;
        if (query && !product.title.toLowerCase().includes(query)) return false;
        return true;
      });

      // Сортируем КОПИЮ массива, не мутируя исходный products
      const sorted = [...filtered];
      if (state.sort === 'price-asc') {
        sorted.sort((a, b) => a.price - b.price);
      } else if (state.sort === 'price-desc') {
        sorted.sort((a, b) => b.price - a.price);
      } else if (state.sort === 'title-asc') {
        sorted.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
      } else if (state.sort === 'rating-desc') {
        sorted.sort((a, b) => b.rating - a.rating);
      }

      return sorted;
    }

    function renderCatalog() {
      const list = getFilteredProducts();
      grid.textContent = '';

      if (countEl) {
        countEl.textContent = formatProductsCount(list.length);
      }

      syncChips();

      if (list.length === 0) {
        grid.classList.add('is-hidden');
        if (emptyEl) {
          emptyEl.classList.remove('is-hidden');
          const emptyQuery = emptyEl.querySelector('#empty-query-note');
          if (emptyQuery) {
            emptyQuery.textContent = state.search.trim()
              ? `По запросу «${state.search.trim()}» с выбранными фильтрами ничего не найдено.`
              : 'По выбранным параметрам фильтра товары не найдены.';
          }
        }
        return;
      }

      grid.classList.remove('is-hidden');
      if (emptyEl) emptyEl.classList.add('is-hidden');

      const fragment = document.createDocumentFragment();
      for (const product of list) {
        fragment.append(createProductCard(product));
      }
      grid.append(fragment);
    }

    function resetAllFilters() {
      state.search = '';
      state.category = 'all';
      state.sort = 'default';
      state.onlyAvailable = false;
      state.onlyFavorites = false;
      state.priceFrom = null;
      state.priceTo = null;

      if (searchInput) searchInput.value = '';
      if (categorySelect) categorySelect.value = 'all';
      if (sortSelect) sortSelect.value = 'default';
      if (inStockCheckbox) inStockCheckbox.checked = false;
      if (favoritesCheckbox) favoritesCheckbox.checked = false;
      if (priceFromInput) priceFromInput.value = '';
      if (priceToInput) priceToInput.value = '';

      renderCatalog();
    }

    // Событие input для живого поиска
    if (searchInput) {
      searchInput.addEventListener('input', (event) => {
        state.search = event.target.value;
        renderCatalog();
      });
    }

    // Событие change для фильтра категории и сортировки
    if (categorySelect) {
      categorySelect.addEventListener('change', (event) => {
        state.category = event.target.value;
        renderCatalog();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', (event) => {
        state.sort = event.target.value;
        renderCatalog();
      });
    }

    if (inStockCheckbox) {
      inStockCheckbox.addEventListener('change', (event) => {
        state.onlyAvailable = event.target.checked;
        renderCatalog();
      });
    }

    if (favoritesCheckbox) {
      favoritesCheckbox.addEventListener('change', (event) => {
        state.onlyFavorites = event.target.checked;
        renderCatalog();
      });
    }

    if (priceFromInput) {
      priceFromInput.addEventListener('input', (event) => {
        const val = event.target.value.trim();
        state.priceFrom = val === '' ? null : Number(val);
        renderCatalog();
      });
    }

    if (priceToInput) {
      priceToInput.addEventListener('input', (event) => {
        const val = event.target.value.trim();
        state.priceTo = val === '' ? null : Number(val);
        renderCatalog();
      });
    }

    if (chipsContainer) {
      chipsContainer.addEventListener('click', (event) => {
        const chip = event.target.closest('[data-category]');
        if (!chip) return;
        state.category = chip.dataset.category;
        if (categorySelect) categorySelect.value = state.category;
        renderCatalog();
      });
    }

    if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

    // Делегирование событий внутри контейнера карточек
    grid.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-action]');
      if (!btn || !window.ShopCart) return;

      const productId = Number(btn.dataset.productId);
      if (btn.dataset.action === 'add-to-cart') {
        window.ShopCart.addToCart(productId, 1);
      } else if (btn.dataset.action === 'toggle-fav') {
        window.ShopCart.toggleFavorite(productId);
        renderCatalog();
      }
    });

    // Обработчик кнопки «В корзину» внутри модального окна быстрого просмотра
    const qvAddBtn = document.querySelector('#qv-add-btn');
    if (qvAddBtn) {
      qvAddBtn.addEventListener('click', () => {
        const id = Number(qvAddBtn.dataset.productId);
        if (id && window.ShopCart) {
          window.ShopCart.addToCart(id, 1);
        }
      });
    }

    renderCatalog();
  }

  window.ShopCatalog = {
    createProductCard,
    initCatalogPage
  };
})();
