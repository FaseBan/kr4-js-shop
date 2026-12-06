/*
 * js/modal.js — доступное модальное окно (<dialog>) с возвратом фокуса
 * на элемент-триггер, а также быстрый просмотр товара (safe textContent).
 */
(() => {
  function initModals() {
    let lastTrigger = null;

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-modal-open]');
      if (!trigger) return;

      const modalId = trigger.dataset.modalOpen;
      const modal = document.getElementById(modalId);
      if (!modal || typeof modal.showModal !== 'function') return;

      event.preventDefault();
      lastTrigger = trigger;

      // Если передан data-product-id — заполняем модалку быстрого просмотра
      if (modalId === 'quick-view' && trigger.dataset.productId) {
        fillQuickViewModal(Number(trigger.dataset.productId));
      }

      modal.showModal();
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
  }

  function fillQuickViewModal(productId) {
    const product = window.ShopData && window.ShopData.getProductById(productId);
    if (!product) return;

    const titleEl = document.querySelector('#qv-title');
    const categoryEl = document.querySelector('#qv-category');
    const descEl = document.querySelector('#qv-description');
    const priceEl = document.querySelector('#qv-price');
    const ratingEl = document.querySelector('#qv-rating');
    const stockEl = document.querySelector('#qv-stock');
    const imgEl = document.querySelector('#qv-image');
    const addBtn = document.querySelector('#qv-add-btn');
    const detailsLink = document.querySelector('#qv-details-link');

    if (titleEl) titleEl.textContent = product.title;
    if (categoryEl) categoryEl.textContent = `${product.categoryLabel} · ${product.unit}`;
    if (descEl) descEl.textContent = product.description;
    if (priceEl) priceEl.textContent = window.ShopData.formatPrice(product.price);
    if (ratingEl) ratingEl.textContent = `★ ${product.rating.toFixed(1)}`;
    if (stockEl) {
      stockEl.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';
      stockEl.classList.toggle('qv-stock--out', !product.isAvailable);
    }
    if (imgEl) {
      imgEl.src = `images/${product.imageBase}-640.webp`;
      imgEl.alt = product.title;
    }
    if (detailsLink) {
      detailsLink.href = `product.html?id=${product.id}`;
    }
    if (addBtn) {
      addBtn.dataset.productId = String(product.id);
      addBtn.disabled = !product.isAvailable;
      addBtn.textContent = product.isAvailable ? 'В корзину' : 'Нет в наличии';
    }
  }

  window.ShopModal = {
    initModals,
    fillQuickViewModal
  };
})();
