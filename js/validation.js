/*
 * js/validation.js — клиентская валидация форм на order.html, contacts.html
 * и в модальном окне быстрого заказа.
 * Все сообщения об ошибках и успехе выводятся в DOM через textContent.
 */
(() => {
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function isValidPhone(raw) {
    const digits = raw.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
  }

  function getOrCreateErrorEl(fieldEl) {
    const wrapper = fieldEl.closest('.form__field') || fieldEl.closest('.form__consent') || fieldEl.parentElement;
    if (!wrapper) return null;

    let errorEl = wrapper.querySelector('.form__error');
    if (!errorEl) {
      errorEl = document.createElement('span');
      errorEl.classList.add('form__error');
      errorEl.setAttribute('role', 'alert');
      wrapper.append(errorEl);
    }
    return errorEl;
  }

  function setFieldError(fieldEl, message) {
    const errorEl = getOrCreateErrorEl(fieldEl);
    if (message) {
      fieldEl.classList.add('form__input--error');
      fieldEl.setAttribute('aria-invalid', 'true');
      if (errorEl) errorEl.textContent = message;
    } else {
      fieldEl.classList.remove('form__input--error');
      fieldEl.removeAttribute('aria-invalid');
      if (errorEl) errorEl.textContent = '';
    }
  }

  function clearFormErrors(form) {
    form.querySelectorAll('.form__input--error').forEach((el) => {
      el.classList.remove('form__input--error');
      el.removeAttribute('aria-invalid');
    });
    form.querySelectorAll('.form__error').forEach((el) => {
      el.textContent = '';
    });
  }

  function showFormStatus(statusBox, text, type) {
    if (!statusBox) return;
    statusBox.textContent = text;
    statusBox.classList.remove('is-hidden', 'form-status--error', 'form-status--success');
    statusBox.classList.add(type === 'error' ? 'form-status--error' : 'form-status--success');
  }

  function validateOrderForm(form) {
    const errors = [];
    const nameEl = form.querySelector('#order-name');
    const emailEl = form.querySelector('#order-email');
    const phoneEl = form.querySelector('#order-phone');
    const productEl = form.querySelector('#order-product');
    const qtyEl = form.querySelector('#order-quantity');
    const consentEl = form.querySelector('input[name="consent"]');

    if (nameEl) {
      const val = nameEl.value.trim();
      if (val.length < 2) {
        const msg = 'Укажите имя и фамилию (минимум 2 символа).';
        setFieldError(nameEl, msg);
        errors.push({ el: nameEl, msg });
      } else {
        setFieldError(nameEl, '');
      }
    }

    if (emailEl) {
      const val = emailEl.value.trim();
      if (!val || !EMAIL_RE.test(val)) {
        const msg = 'Введите корректный e-mail, например name@example.ru.';
        setFieldError(emailEl, msg);
        errors.push({ el: emailEl, msg });
      } else {
        setFieldError(emailEl, '');
      }
    }

    if (phoneEl) {
      const val = phoneEl.value.trim();
      if (!val || !isValidPhone(val)) {
        const msg = 'Введите корректный номер телефона (от 10 цифр).';
        setFieldError(phoneEl, msg);
        errors.push({ el: phoneEl, msg });
      } else {
        setFieldError(phoneEl, '');
      }
    }

    if (productEl) {
      if (!productEl.value) {
        const msg = 'Выберите сорт чая из списка.';
        setFieldError(productEl, msg);
        errors.push({ el: productEl, msg });
      } else {
        setFieldError(productEl, '');
      }
    }

    if (qtyEl) {
      const qty = Number(qtyEl.value);
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
        const msg = 'Укажите целое количество от 1 до 20.';
        setFieldError(qtyEl, msg);
        errors.push({ el: qtyEl, msg });
      } else {
        setFieldError(qtyEl, '');
      }
    }

    if (consentEl) {
      if (!consentEl.checked) {
        const msg = 'Необходимо согласие на обработку персональных данных.';
        setFieldError(consentEl, msg);
        errors.push({ el: consentEl, msg });
      } else {
        setFieldError(consentEl, '');
      }
    }

    return errors;
  }

  function validateContactForm(form) {
    const errors = [];
    const nameEl = form.querySelector('#feedback-name');
    const emailEl = form.querySelector('#feedback-email');
    const phoneEl = form.querySelector('#feedback-phone');
    const messageEl = form.querySelector('#feedback-message');
    const consentEl = form.querySelector('input[name="consent"]');

    if (nameEl) {
      if (nameEl.value.trim().length < 2) {
        const msg = 'Введите имя (минимум 2 символа).';
        setFieldError(nameEl, msg);
        errors.push({ el: nameEl, msg });
      } else {
        setFieldError(nameEl, '');
      }
    }

    if (emailEl) {
      const val = emailEl.value.trim();
      if (!val || !EMAIL_RE.test(val)) {
        const msg = 'Введите корректный e-mail.';
        setFieldError(emailEl, msg);
        errors.push({ el: emailEl, msg });
      } else {
        setFieldError(emailEl, '');
      }
    }

    if (phoneEl && phoneEl.value.trim() !== '') {
      if (!isValidPhone(phoneEl.value.trim())) {
        const msg = 'Телефон должен содержать не менее 10 цифр.';
        setFieldError(phoneEl, msg);
        errors.push({ el: phoneEl, msg });
      } else {
        setFieldError(phoneEl, '');
      }
    } else if (phoneEl) {
      setFieldError(phoneEl, '');
    }

    if (messageEl) {
      if (messageEl.value.trim().length < 5) {
        const msg = 'Напишите сообщение (минимум 5 символов).';
        setFieldError(messageEl, msg);
        errors.push({ el: messageEl, msg });
      } else {
        setFieldError(messageEl, '');
      }
    }

    if (consentEl) {
      if (!consentEl.checked) {
        const msg = 'Подтвердите согласие на обработку данных.';
        setFieldError(consentEl, msg);
        errors.push({ el: consentEl, msg });
      } else {
        setFieldError(consentEl, '');
      }
    }

    return errors;
  }

  function initOrderForm() {
    const form = document.querySelector('#order-form');
    if (!form) return;

    form.setAttribute('novalidate', '');
    const statusBox = document.querySelector('#order-form-status');
    const cartNotice = document.querySelector('#order-cart-summary');

    // Отобразить сводку текущей корзины, если в ней есть товары
    if (cartNotice && window.ShopCart) {
      const totals = window.ShopCart.getCartTotals();
      if (totals.totalCount > 0) {
        cartNotice.textContent = `В вашей корзине ${totals.totalCount} шт. на сумму ${window.ShopData.formatPrice(totals.total)}. После отправки заявки корзина будет очищена.`;
        cartNotice.classList.remove('is-hidden');
      }
    }

    // Снятие подсветки ошибки при вводе
    form.addEventListener('input', (event) => {
      if (event.target.matches('input, select, textarea')) {
        setFieldError(event.target, '');
      }
    });

    form.addEventListener('change', (event) => {
      if (event.target.matches('input[type="checkbox"], select')) {
        setFieldError(event.target, '');
      }
    });

    form.addEventListener('reset', () => {
      clearFormErrors(form);
      if (statusBox) statusBox.classList.add('is-hidden');
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const errors = validateOrderForm(form);

      if (errors.length > 0) {
        showFormStatus(
          statusBox,
          `Пожалуйста, исправьте ошибки в форме (${errors.length}). Проверьте выделенные поля.`,
          'error'
        );
        errors[0].el.focus();
        return;
      }

      const customerName = form.querySelector('#order-name').value.trim();
      const orderNum = `LST-${Math.floor(1000 + Math.random() * 9000)}`;
      showFormStatus(
        statusBox,
        `Заявка № ${orderNum} успешно подготовлена! Спасибо, ${customerName}. Менеджер свяжется с вами в течение часа.`,
        'success'
      );

      form.reset();
      clearFormErrors(form);
      if (window.ShopCart) {
        window.ShopCart.clearCart();
        if (cartNotice) cartNotice.classList.add('is-hidden');
        window.ShopCart.showToast(`Заявка № ${orderNum} оформлена!`, 'success');
      }
    });
  }

  function initContactForm() {
    const form = document.querySelector('#contact-form');
    if (!form) return;

    form.setAttribute('novalidate', '');
    const statusBox = document.querySelector('#contact-form-status');

    form.addEventListener('input', (event) => {
      if (event.target.matches('input, textarea')) {
        setFieldError(event.target, '');
      }
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const errors = validateContactForm(form);

      if (errors.length > 0) {
        showFormStatus(
          statusBox,
          `Проверьте заполнение формы: найдено ошибок — ${errors.length}.`,
          'error'
        );
        errors[0].el.focus();
        return;
      }

      const senderName = form.querySelector('#feedback-name').value.trim();
      showFormStatus(
        statusBox,
        `Сообщение отправлено! ${senderName}, мы ответим на указанный e-mail в течение рабочего дня.`,
        'success'
      );
      form.reset();
      clearFormErrors(form);
    });
  }

  function initQuickOrderModalForm() {
    const form = document.querySelector('#quick-order-form');
    if (!form) return;

    form.setAttribute('novalidate', '');
    const statusBox = document.querySelector('#quick-order-status');

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameEl = form.querySelector('#quick-name');
      const phoneEl = form.querySelector('#quick-phone');
      const consentEl = form.querySelector('input[name="consent"]');
      let hasError = false;

      if (!nameEl || nameEl.value.trim().length < 2) {
        if (nameEl) setFieldError(nameEl, 'Введите имя (минимум 2 символа).');
        hasError = true;
      } else {
        setFieldError(nameEl, '');
      }

      if (!phoneEl || !isValidPhone(phoneEl.value.trim())) {
        if (phoneEl) setFieldError(phoneEl, 'Введите корректный телефон (от 10 цифр).');
        hasError = true;
      } else {
        setFieldError(phoneEl, '');
      }

      if (!consentEl || !consentEl.checked) {
        if (consentEl) setFieldError(consentEl, 'Подтвердите согласие.');
        hasError = true;
      } else {
        setFieldError(consentEl, '');
      }

      if (hasError) {
        showFormStatus(statusBox, 'Заполните обязательные поля корректно.', 'error');
        return;
      }

      showFormStatus(
        statusBox,
        `Заявка на обратный звонок принята для ${nameEl.value.trim()}!`,
        'success'
      );
      form.reset();
      clearFormErrors(form);
    });
  }

  window.ShopValidation = {
    initAll() {
      initOrderForm();
      initContactForm();
      initQuickOrderModalForm();
    }
  };
})();
