// scripts/pages/checkout-page.js
class CheckoutPage {
  constructor() {
    this.order = {};
    this.paymentMethods = [];
    this.init();
  }

  init() {
    this.loadCartItems();
    this.loadPaymentMethods();
    this.setupValidation();
    this.setupEventListeners();
    this.updateOrderSummary();
  }

  loadCartItems() {
    try {
      const cart = JSON.parse(localStorage.getItem('offer_cart_v1')) || [];
      this.order.items = cart;
      this.renderCartItems();
    } catch (error) {
      console.error('Ошибка загрузки корзины:', error);
    }
  }

  renderCartItems() {
    const container = document.querySelector('.order-items');
    if (!container) return;

    if (!this.order.items || this.order.items.length === 0) {
      container.innerHTML = `
        <div class="empty-cart">
          <i class="fas fa-shopping-cart"></i>
          <h3>Корзина пуста</h3>
          <a href="market.html" class="btn btn-primary">Перейти в маркет</a>
        </div>
      `;
      return;
    }

    container.innerHTML = this.order.items.map(item => `
      <div class="order-item">
        <div class="item-info">
          <img src="${item.image || 'https://via.placeholder.com/50'}" 
               alt="${item.name}" class="item-image">
          <div>
            <h4>${item.name}</h4>
            <div class="item-price">${item.price.toLocaleString()} ₽ × ${item.quantity}</div>
          </div>
        </div>
        <div class="item-total">
          ${(item.price * item.quantity).toLocaleString()} ₽
        </div>
      </div>
    `).join('');
  }

  async loadPaymentMethods() {
    try {
      this.paymentMethods = await this.fetchPaymentMethods();
      this.renderPaymentMethods();
    } catch (error) {
      console.error('Ошибка загрузки способов оплаты:', error);
    }
  }

  async fetchPaymentMethods() {
    // Мок данные
    return [
      {
        id: 'card',
        name: 'Банковская карта',
        icon: 'fas fa-credit-card',
        description: 'Visa, Mastercard, МИР'
      },
      {
        id: 'qiwi',
        name: 'QIWI Кошелек',
        icon: 'fas fa-wallet',
        description: 'Мгновенная оплата'
      },
      {
        id: 'yoomoney',
        name: 'ЮMoney',
        icon: 'fas fa-money-bill-wave',
        description: 'Быстрый перевод'
      },
      {
        id: 'crypto',
        name: 'Криптовалюта',
        icon: 'fab fa-bitcoin',
        description: 'BTC, ETH, USDT'
      }
    ];
  }

  renderPaymentMethods() {
    const container = document.querySelector('.payment-methods');
    if (!container) return;

    container.innerHTML = this.paymentMethods.map(method => `
      <label class="payment-method">
        <input type="radio" name="payment" value="${method.id}" ${method.id === 'card' ? 'checked' : ''}>
        <div class="method-content">
          <i class="${method.icon}"></i>
          <div>
            <strong>${method.name}</strong>
            <small>${method.description}</small>
          </div>
          <i class="fas fa-check method-check"></i>
        </div>
      </label>
    `).join('');
  }

  setupValidation() {
    const form = document.getElementById('checkoutForm');
    if (!form) return;

    // Валидация email
    const emailInput = form.querySelector('input[type="email"]');
    if (emailInput) {
      emailInput.addEventListener('blur', () => {
        this.validateEmail(emailInput);
      });
    }

    // Валидация телефона
    const phoneInput = form.querySelector('input[type="tel"]');
    if (phoneInput) {
      phoneInput.addEventListener('blur', () => {
        this.validatePhone(phoneInput);
      });
    }

    // Форматирование номера телефона
    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        this.formatPhoneNumber(e.target);
      });
    }
  }

  validateEmail(input) {
    const email = input.value;
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!regex.test(email)) {
      this.showError(input, 'Введите корректный email');
      return false;
    }
    
    this.clearError(input);
    return true;
  }

  validatePhone(input) {
    const phone = input.value.replace(/\D/g, '');
    
    if (phone.length < 11) {
      this.showError(input, 'Введите корректный номер телефона');
      return false;
    }
    
    this.clearError(input);
    return true;
  }

  formatPhoneNumber(input) {
    let value = input.value.replace(/\D/g, '');
    
    if (value.length > 0) {
      value = value.substring(0, 11);
      
      let formatted = '';
      if (value.length > 0) {
        formatted = '+7 ';
      }
      if (value.length > 1) {
        formatted += '(' + value.substring(1, 4);
      }
      if (value.length >= 4) {
        formatted += ') ' + value.substring(4, 7);
      }
      if (value.length >= 7) {
        formatted += '-' + value.substring(7, 9);
      }
      if (value.length >= 9) {
        formatted += '-' + value.substring(9, 11);
      }
      
      input.value = formatted;
    }
  }

  showError(input, message) {
    const formGroup = input.closest('.form-group');
    if (!formGroup) return;
    
    let errorEl = formGroup.querySelector('.error-message');
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'error-message';
      formGroup.appendChild(errorEl);
    }
    
    errorEl.textContent = message;
    input.classList.add('error');
  }

  clearError(input) {
    const formGroup = input.closest('.form-group');
    if (!formGroup) return;
    
    const errorEl = formGroup.querySelector('.error-message');
    if (errorEl) {
      errorEl.remove();
    }
    
    input.classList.remove('error');
  }

  setupEventListeners() {
    // Переключение шагов
    const nextBtns = document.querySelectorAll('.next-step');
    const prevBtns = document.querySelectorAll('.prev-step');
    
    nextBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.nextStep();
      });
    });
    
    prevBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.prevStep();
      });
    });
    
    // Выбор способа доставки
    document.querySelectorAll('.delivery-option input').forEach(input => {
      input.addEventListener('change', () => {
        this.updateDeliveryPrice();
      });
    });
    
    // Выбор способа оплаты
    document.querySelectorAll('.payment-method input').forEach(input => {
      input.addEventListener('change', () => {
        this.updatePaymentMethod();
      });
    });
    
    // Применение промокода
    const promoBtn = document.querySelector('.apply-promo');
    if (promoBtn) {
      promoBtn.addEventListener('click', () => {
        this.applyPromoCode();
      });
    }
    
    // Подтверждение заказа
    const confirmBtn = document.querySelector('.confirm-order');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.confirmOrder();
      });
    }
  }

  nextStep() {
    const currentStep = document.querySelector('.step.active');
    const nextStep = currentStep.nextElementSibling;
    
    if (nextStep && nextStep.classList.contains('step')) {
      currentStep.classList.remove('active');
      nextStep.classList.add('active');
      
      // Прокрутка к следующему шагу
      nextStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  prevStep() {
    const currentStep = document.querySelector('.step.active');
    const prevStep = currentStep.previousElementSibling;
    
    if (prevStep && prevStep.classList.contains('step')) {
      currentStep.classList.remove('active');
      prevStep.classList.add('active');
    }
  }

  updateDeliveryPrice() {
    const selectedOption = document.querySelector('.delivery-option input:checked');
    if (!selectedOption) return;
    
    const optionContent = selectedOption.closest('.delivery-option');
    const priceEl = optionContent.querySelector('.option-price');
    
    // Обновляем итоговую сумму
    this.updateOrderSummary();
  }

  updatePaymentMethod() {
    const selectedMethod = document.querySelector('.payment-method input:checked');
    if (!selectedMethod) return;
    
    // Показать дополнительные поля для выбранного метода
    const methodId = selectedMethod.value;
    this.showPaymentDetails(methodId);
  }

  showPaymentDetails(methodId) {
    const detailsContainer = document.querySelector('.payment-details');
    if (!detailsContainer) return;
    
    let detailsHTML = '';
    
    switch(methodId) {
      case 'card':
        detailsHTML = `
          <div class="payment-fields">
            <input type="text" placeholder="Номер карты" class="card-number">
            <div class="card-info">
              <input type="text" placeholder="MM/YY" class="card-expiry">
              <input type="text" placeholder="CVC" class="card-cvc">
            </div>
          </div>
        `;
        break;
      case 'qiwi':
        detailsHTML = `
          <div class="payment-fields">
            <input type="text" placeholder="Номер QIWI кошелька" class="wallet-number">
          </div>
        `;
        break;
      // Добавьте другие методы
    }
    
    detailsContainer.innerHTML = detailsHTML;
  }

  applyPromoCode() {
    const promoInput = document.querySelector('.promo-code');
    if (!promoInput) return;
    
    const code = promoInput.value.trim();
    
    if (!code) {
      this.showToast('Введите промокод', 'error');
      return;
    }
    
    // В реальности - проверка промокода на сервере
    const validPromoCodes = {
      'OFFER10': 10,
      'WELCOME20': 20,
      'SALE30': 30
    };
    
    if (validPromoCodes[code]) {
      this.order.discount = validPromoCodes[code];
      this.updateOrderSummary();
      this.showToast(`Промокод применен! Скидка ${this.order.discount}%`, 'success');
    } else {
      this.showToast('Неверный промокод', 'error');
    }
  }

  updateOrderSummary() {
    if (!this.order.items) return;
    
    const subtotal = this.order.items.reduce((sum, item) => 
      sum + (item.price * item.quantity), 0
    );
    
    const discount = this.order.discount || 0;
    const discountAmount = subtotal * (discount / 100);
    const delivery = 0; // Бесплатная доставка
    const total = subtotal - discountAmount + delivery;
    
    // Обновляем UI
    document.querySelector('.subtotal').textContent = subtotal.toLocaleString() + ' ₽';
    document.querySelector('.discount').textContent = `-${discountAmount.toLocaleString()} ₽`;
    document.querySelector('.delivery-cost').textContent = delivery === 0 ? 'Бесплатно' : delivery.toLocaleString() + ' ₽';
    document.querySelector('.total-price').textContent = total.toLocaleString() + ' ₽';
    
    // Сохраняем в order
    this.order.subtotal = subtotal;
    this.order.discountAmount = discountAmount;
    this.order.delivery = delivery;
    this.order.total = total;
  }

  async confirmOrder() {
    // Валидация формы
    const form = document.getElementById('checkoutForm');
    if (!form.checkValidity()) {
      this.showToast('Заполните все обязательные поля', 'error');
      return;
    }
    
    // Сбор данных заказа
    const formData = new FormData(form);
    const orderData = {
      ...this.order,
      customerInfo: Object.fromEntries(formData),
      date: new Date().toISOString(),
      status: 'pending',
      orderId: 'ORD-' + Date.now()
    };
    
    // Показываем лоадер
    this.showLoader();
    
    try {
      // В реальности - отправка на сервер
      await this.processOrder(orderData);
      
      // Очистка корзины
      localStorage.removeItem('offer_cart_v1');
      
      // Перенаправление на страницу успеха
      setTimeout(() => {
        window.location.href = 'orders.html?success=true';
      }, 1000);
      
    } catch (error) {
      console.error('Ошибка оформления заказа:', error);
      this.showToast('Ошибка оформления заказа', 'error');
    } finally {
      this.hideLoader();
    }
  }

  async processOrder(orderData) {
    // Симуляция обработки заказа
    return new Promise((resolve) => {
      setTimeout(() => {
        // Сохраняем заказ в localStorage
        const orders = JSON.parse(localStorage.getItem('offer_orders') || '[]');
        orders.push(orderData);
        localStorage.setItem('offer_orders', JSON.stringify(orders));
        
        resolve(orderData);
      }, 1500);
    });
  }

  showLoader() {
    const loader = document.createElement('div');
    loader.className = 'order-loader';
    loader.innerHTML = `
      <div class="loader-content">
        <div class="spinner"></div>
        <p>Оформляем заказ...</p>
      </div>
    `;
    document.body.appendChild(loader);
  }

  hideLoader() {
    const loader = document.querySelector('.order-loader');
    if (loader) {
      loader.remove();
    }
  }

  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-content">
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close">&times;</button>
    `;

    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);

    toast.querySelector('.toast-close').addEventListener('click', () => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    });
  }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  new CheckoutPage();
});