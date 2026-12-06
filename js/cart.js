/*
 * js/cart.js — корзина, избранное, промокоды, расчёт суммы через reduce(),
 * сохранение состояния в localStorage и безопасные тост-уведомления (textContent).
 */
(() => {
  const CART_KEY = 'listok_cart_v1';
  const FAV_KEY = 'listok_favorites_v1';
  const PROMO_KEY = 'listok_promo_v1';

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Игнорируем ограничения приватного режима браузера
    }
  }

  function getCart() {
    const items = readStorage(CART_KEY, []);
    return Array.isArray(items) ? items : [];
  }

  function saveCart(items) {
    writeStorage(CART_KEY, items);
    updateHeaderBadges();
    document.dispatchEvent(new CustomEvent('shop:cart-updated'));
  }

  function getFavorites() {
    const ids = readStorage(FAV_KEY, []);
    return Array.isArray(ids) ? ids : [];
  }

  function saveFavorites(ids) {
    writeStorage(FAV_KEY, ids);
    updateHeaderBadges();
    document.dispatchEvent(new CustomEvent('shop:favorites-updated'));
  }

  function getActivePromo() {
    const code = readStorage(PROMO_KEY, '');
    return typeof code === 'string' ? code : '';
  }

  function setActivePromo(code) {
    writeStorage(PROMO_KEY, code);
  }

  function addToCart(productId, quantity = 1) {
    const product = window.ShopData.getProductById(productId);
    if (!product || !product.isAvailable) {
      showToast('Этот товар временно отсутствует в наличии.', 'error');
      return false;
    }

    const cart = getCart();
    const existing = cart.find((entry) => entry.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ id: product.id, quantity });
    }
    saveCart(cart);
    showToast(`«${product.title}» добавлен в корзину.`, 'success');
    return true;
  }

  function updateQuantity(productId, delta) {
    const numId = Number(productId);
    const cart = getCart();
    const nextCart = [];
    for (const item of cart) {
      if (item.id === numId) {
        const nextQty = item.quantity + delta;
        if (nextQty > 0) {
          nextCart.push({ id: item.id, quantity: nextQty });
        }
      } else {
        nextCart.push(item);
      }
    }
    saveCart(nextCart);
  }

  function removeFromCart(productId) {
    const numId = Number(productId);
    const nextCart = getCart().filter((item) => item.id !== numId);
    saveCart(nextCart);
    showToast('Товар удалён из корзины.', 'info');
  }

  function clearCart() {
    saveCart([]);
    setActivePromo('');
  }

  function toggleFavorite(productId) {
    const numId = Number(productId);
    const product = window.ShopData.getProductById(numId);
    if (!product) return false;

    const favs = getFavorites();
    const exists = favs.includes(numId);
    const nextFavs = exists ? favs.filter((id) => id !== numId) : [...favs, numId];
    saveFavorites(nextFavs);
    showToast(
      exists ? `«${product.title}» убран из избранного.` : `«${product.title}» добавлен в избранное.`,
      'info'
    );
    return !exists;
  }

  function isFavorite(productId) {
    return getFavorites().includes(Number(productId));
  }

  // Расчёт количества и суммы корзины через Array.prototype.reduce()
  function getCartTotals() {
    const cart = getCart();
    const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = cart.reduce((acc, item) => {
      const product = window.ShopData.getProductById(item.id);
      return product ? acc + product.price * item.quantity : acc;
    }, 0);

    const promoCode = getActivePromo();
    const promoInfo = promoCode ? window.ShopData.PROMO_CODES[promoCode] : null;
    const discountPercent = promoInfo ? promoInfo.percent : 0;
    const discountAmount = Math.round((subtotal * discountPercent) / 100);
    const total = Math.max(0, subtotal - discountAmount);

    return {
      totalCount,
      subtotal,
      promoCode: promoInfo ? promoCode : '',
      promoLabel: promoInfo ? promoInfo.label : '',
      discountPercent,
      discountAmount,
      total
    };
  }

  function updateHeaderBadges() {
    const { totalCount } = getCartTotals();
    document.querySelectorAll('[data-cart-count]').forEach((badge) => {
      badge.textContent = String(totalCount);
      badge.classList.toggle('badge-count--empty', totalCount === 0);
    });

    const favCount = getFavorites().length;
    document.querySelectorAll('[data-fav-count]').forEach((badge) => {
      badge.textContent = String(favCount);
    });
  }

  // Безопасные тост-уведомления (строго textContent)
  let toastTimer = null;
  function showToast(message, type = 'info') {
    let container = document.querySelector('#toast-region');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-region';
      container.classList.add('toast-region');
      container.setAttribute('role', 'status');
      container.setAttribute('aria-live', 'polite');
      document.body.append(container);
    }

    container.textContent = '';
    const toast = document.createElement('div');
    toast.classList.add('toast', `toast--${type}`);
    toast.textContent = message;
    container.append(toast);

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('toast--hidden');
    }, 3000);
  }

  // Отрисовка страницы корзины (cart.html) через createElement / textContent / append
  function renderCartPage() {
    const listContainer = document.querySelector('#cart-items');
    const summaryContainer = document.querySelector('#cart-summary');
    const emptyState = document.querySelector('#cart-empty');
    const cartLayout = document.querySelector('#cart-layout');

    if (!listContainer || !summaryContainer) return;

    const cart = getCart();
    listContainer.textContent = '';

    if (cart.length === 0) {
      if (emptyState) emptyState.classList.remove('is-hidden');
      if (cartLayout) cartLayout.classList.add('is-hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('is-hidden');
    if (cartLayout) cartLayout.classList.remove('is-hidden');

    for (const entry of cart) {
      const product = window.ShopData.getProductById(entry.id);
      if (!product) continue;

      const row = document.createElement('article');
      row.classList.add('cart-item');
      row.dataset.productId = String(product.id);

      const img = document.createElement('img');
      img.classList.add('cart-item__image');
      img.src = `images/${product.imageBase}-480.webp`;
      img.alt = product.title;
      img.width = 96;
      img.height = 66;

      const info = document.createElement('div');
      info.classList.add('cart-item__info');

      const titleLink = document.createElement('a');
      titleLink.classList.add('cart-item__title');
      titleLink.href = `product.html?id=${product.id}`;
      titleLink.textContent = product.title;

      const meta = document.createElement('p');
      meta.classList.add('cart-item__meta');
      meta.textContent = `${product.categoryLabel} · ${product.unit} · ${window.ShopData.formatPrice(product.price)}`;

      info.append(titleLink, meta);

      const qtyBox = document.createElement('div');
      qtyBox.classList.add('cart-item__qty');

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.classList.add('qty-btn');
      minusBtn.dataset.cartAction = 'decrease';
      minusBtn.dataset.productId = String(product.id);
      minusBtn.setAttribute('aria-label', `Уменьшить количество «${product.title}»`);
      minusBtn.textContent = '−';

      const qtyVal = document.createElement('span');
      qtyVal.classList.add('qty-value');
      qtyVal.textContent = String(entry.quantity);

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.classList.add('qty-btn');
      plusBtn.dataset.cartAction = 'increase';
      plusBtn.dataset.productId = String(product.id);
      plusBtn.setAttribute('aria-label', `Увеличить количество «${product.title}»`);
      plusBtn.textContent = '+';

      qtyBox.append(minusBtn, qtyVal, plusBtn);

      const lineTotal = document.createElement('p');
      lineTotal.classList.add('cart-item__total');
      lineTotal.textContent = window.ShopData.formatPrice(product.price * entry.quantity);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.classList.add('cart-item__remove');
      removeBtn.dataset.cartAction = 'remove';
      removeBtn.dataset.productId = String(product.id);
      removeBtn.setAttribute('aria-label', `Удалить «${product.title}» из корзины`);
      removeBtn.textContent = 'Удалить';

      row.append(img, info, qtyBox, lineTotal, removeBtn);
      listContainer.append(row);
    }

    // Итоговая сводка корзины
    const totals = getCartTotals();
    const countEl = document.querySelector('#cart-summary-count');
    const subtotalEl = document.querySelector('#cart-summary-subtotal');
    const discountRow = document.querySelector('#cart-discount-row');
    const discountEl = document.querySelector('#cart-summary-discount');
    const totalEl = document.querySelector('#cart-summary-total');
    const promoMsg = document.querySelector('#promo-message');

    if (countEl) countEl.textContent = `${totals.totalCount} шт.`;
    if (subtotalEl) subtotalEl.textContent = window.ShopData.formatPrice(totals.subtotal);
    if (totalEl) totalEl.textContent = window.ShopData.formatPrice(totals.total);

    if (discountRow && discountEl) {
      if (totals.discountAmount > 0) {
        discountRow.classList.remove('is-hidden');
        discountEl.textContent = `−${window.ShopData.formatPrice(totals.discountAmount)} (${totals.discountPercent}%)`;
      } else {
        discountRow.classList.add('is-hidden');
      }
    }

    if (promoMsg && totals.promoLabel) {
      promoMsg.textContent = totals.promoLabel;
      promoMsg.classList.remove('form__message--error');
      promoMsg.classList.add('form__message--success');
    }
  }

  function initCartPage() {
    const listContainer = document.querySelector('#cart-items');
    if (listContainer) {
      // Делегирование событий клика внутри списка корзины
      listContainer.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-cart-action]');
        if (!btn) return;

        const action = btn.dataset.cartAction;
        const id = Number(btn.dataset.productId);
        if (action === 'increase') updateQuantity(id, 1);
        if (action === 'decrease') updateQuantity(id, -1);
        if (action === 'remove') removeFromCart(id);
        renderCartPage();
      });
    }

    const clearBtn = document.querySelector('#cart-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        clearCart();
        showToast('Корзина очищена.', 'info');
        renderCartPage();
      });
    }

    const promoForm = document.querySelector('#promo-form');
    if (promoForm) {
      promoForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = document.querySelector('#promo-input');
        const msg = document.querySelector('#promo-message');
        if (!input || !msg) return;

        const code = input.value.trim().toUpperCase();
        if (!code) {
          setActivePromo('');
          msg.textContent = 'Промокод сброшен.';
          msg.classList.remove('form__message--error', 'form__message--success');
          renderCartPage();
          return;
        }

        const found = window.ShopData.PROMO_CODES[code];
        if (!found) {
          msg.textContent = 'Промокод не найден. Попробуйте TEA10 или LISTOK15.';
          msg.classList.remove('form__message--success');
          msg.classList.add('form__message--error');
          return;
        }

        setActivePromo(code);
        msg.textContent = found.label;
        msg.classList.remove('form__message--error');
        msg.classList.add('form__message--success');
        renderCartPage();
      });
    }

    renderCartPage();
  }

  window.ShopCart = {
    getCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getFavorites,
    toggleFavorite,
    isFavorite,
    getCartTotals,
    updateHeaderBadges,
    showToast,
    renderCartPage,
    initCartPage
  };
})();
