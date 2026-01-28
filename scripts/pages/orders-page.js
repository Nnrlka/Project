// scripts/pages/orders-page.js
class OrdersPage {
  constructor() {
    this.orders = [];
    this.filteredOrders = [];
    this.init();
  }

  init() {
    this.loadOrders();
    this.setupFilters();
    this.setupSearch();
    this.setupEventListeners();
    this.initScrollAnimations();
  }

  async loadOrders() {
    try {
      this.orders = await this.fetchOrders();
      this.filteredOrders = [...this.orders];
      this.renderOrders();
      this.updateStats();
    } catch (error) {
      console.error('Ошибка загрузки заказов:', error);
    }
  }

  async fetchOrders() {
    // Проверяем авторизацию
    const user = JSON.parse(localStorage.getItem('offer_user'));
    if (!user) {
      this.showLoginPrompt();
      return [];
    }

    // Получаем заказы из localStorage или API
    const storedOrders = JSON.parse(localStorage.getItem('offer_orders') || '[]');
    
    if (storedOrders.length === 0) {
      // Мок данные для демонстрации
      return this.generateMockOrders();
    }

    return storedOrders;
  }

  generateMockOrders() {
    return [
      {
        id: 'ORD-' + Date.now(),
        date: new Date().toISOString(),
        status: 'processing',
        items: [
          {
            id: 'item_1',
            name: 'Буст до Radiant',
            price: 4999,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            seller: 'ProBooster'
          }
        ],
        total: 4999,
        payment: {
          method: 'card',
          status: 'paid'
        },
        delivery: {
          method: 'instant',
          estimated: 'Мгновенно'
        }
      },
      {
        id: 'ORD-' + (Date.now() - 86400000),
        date: new Date(Date.now() - 86400000).toISOString(),
        status: 'completed',
        items: [
          {
            id: 'item_2',
            name: '1M золота WoW',
            price: 2499,
            quantity: 2,
            image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            seller: 'GoldMaster'
          }
        ],
        total: 4998,
        payment: {
          method: 'qiwi',
          status: 'paid'
        },
        delivery: {
          method: 'instant',
          delivered: new Date(Date.now() - 86300000).toISOString()
        }
      },
      {
        id: 'ORD-' + (Date.now() - 172800000),
        date: new Date(Date.now() - 172800000).toISOString(),
        status: 'cancelled',
        items: [
          {
            id: 'item_3',
            name: 'Аккаунт CS2 Global Elite',
            price: 24999,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
            seller: 'CS2Pro'
          }
        ],
        total: 24999,
        payment: {
          method: 'card',
          status: 'refunded'
        },
        delivery: {
          method: 'instant',
          cancelled: true
        }
      }
    ];
  }

  renderOrders() {
    const container = document.querySelector('.orders-list');
    if (!container) return;

    if (this.filteredOrders.length === 0) {
      container.innerHTML = `
        <div class="empty-orders scroll-animate">
          <div class="empty-icon">
            <i class="fas fa-box-open"></i>
          </div>
          <h3>Заказов пока нет</h3>
          <p>Совершите первую покупку в маркетплейсе</p>
          <a href="market.html" class="btn btn-primary">
            <i class="fas fa-shopping-bag"></i>
            Перейти к покупкам
          </a>
        </div>
      `;
      return;
    }

    container.innerHTML = this.filteredOrders.map(order => `
      <div class="order-card scroll-animate">
        <div class="order-header">
          <div>
            <h3>Заказ #${order.id}</h3>
            <div class="order-meta">
              <span class="order-date">
                <i class="fas fa-calendar"></i>
                ${new Date(order.date).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
              <span class="order-time">
                ${new Date(order.date).toLocaleTimeString('ru-RU', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
              <span class="order-items">
                <i class="fas fa-shopping-bag"></i>
                ${order.items.length} товар${order.items.length > 1 ? 'а' : ''}
              </span>
            </div>
          </div>
          
          <div class="order-status status-${order.status}">
            ${this.getStatusText(order.status)}
          </div>
        </div>
        
        <div class="order-items-preview">
          ${order.items.slice(0, 2).map(item => `
            <div class="order-item-preview">
              <img src="${item.image}" alt="${item.name}" class="item-image">
              <div class="item-info">
                <h4>${item.name}</h4>
                <div class="item-seller">
                  <i class="fas fa-store"></i>
                  ${item.seller}
                </div>
                <div class="item-quantity">
                  ${item.quantity} × ${item.price.toLocaleString()} ₽
                </div>
              </div>
            </div>
          `).join('')}
          
          ${order.items.length > 2 ? `
            <div class="more-items">
              +${order.items.length - 2} еще
            </div>
          ` : ''}
        </div>
        
        <div class="order-footer">
          <div class="order-total">
            <span>Итого:</span>
            <strong>${order.total.toLocaleString()} ₽</strong>
          </div>
          
          <div class="order-actions">
            <button class="btn btn-sm btn-outline view-order" data-id="${order.id}">
              <i class="fas fa-eye"></i>
              Подробнее
            </button>
            
            ${order.status === 'processing' ? `
              <button class="btn btn-sm btn-primary track-order" data-id="${order.id}">
                <i class="fas fa-shipping-fast"></i>
                Отследить
              </button>
            ` : ''}
            
            ${order.status === 'completed' ? `
              <button class="btn btn-sm btn-outline review-order" data-id="${order.id}">
                <i class="fas fa-star"></i>
                Оставить отзыв
              </button>
            ` : ''}
            
            ${order.status === 'cancelled' ? `
              <button class="btn btn-sm btn-outline reorder" data-id="${order.id}">
                <i class="fas fa-redo"></i>
                Повторить
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `).join('');

    this.setupOrderActions();
  }

  getStatusText(status) {
    const statusMap = {
      'processing': 'Обрабатывается',
      'completed': 'Завершен',
      'cancelled': 'Отменен',
      'delivered': 'Доставлен',
      'pending': 'Ожидает оплаты'
    };
    return statusMap[status] || status;
  }

  updateStats() {
    const stats = this.calculateStats();
    
    // Обновляем статистику
    const statsEl = document.querySelector('.orders-stats');
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="stat-card">
          <div class="stat-value">${stats.total}</div>
          <div class="stat-label">Всего заказов</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.processing}</div>
          <div class="stat-label">В обработке</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.completed}</div>
          <div class="stat-label">Завершено</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.totalSpent.toLocaleString()} ₽</div>
          <div class="stat-label">Потрачено всего</div>
        </div>
      `;
    }
  }

  calculateStats() {
    const total = this.orders.length;
    const processing = this.orders.filter(o => o.status === 'processing').length;
    const completed = this.orders.filter(o => o.status === 'completed').length;
    const totalSpent = this.orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    
    return { total, processing, completed, totalSpent };
  }

  setupFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Обновляем активную кнопку
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Применяем фильтр
        const filter = btn.dataset.filter;
        this.filterOrders(filter);
      });
    });
  }

  filterOrders(filter) {
    switch(filter) {
      case 'all':
        this.filteredOrders = [...this.orders];
        break;
      case 'processing':
        this.filteredOrders = this.orders.filter(o => o.status === 'processing');
        break;
      case 'completed':
        this.filteredOrders = this.orders.filter(o => o.status === 'completed');
        break;
      case 'cancelled':
        this.filteredOrders = this.orders.filter(o => o.status === 'cancelled');
        break;
      case 'recent':
        this.filteredOrders = [...this.orders]
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, 5);
        break;
    }
    
    this.renderOrders();
  }

  setupSearch() {
    const searchInput = document.querySelector('.orders-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      this.searchOrders(query);
    });
  }

  searchOrders(query) {
    if (!query.trim()) {
      this.filteredOrders = [...this.orders];
      this.renderOrders();
      return;
    }

    this.filteredOrders = this.orders.filter(order => {
      // Поиск по ID заказа
      if (order.id.toLowerCase().includes(query)) {
        return true;
      }
      
      // Поиск по названию товаров
      const itemMatch = order.items.some(item => 
        item.name.toLowerCase().includes(query)
      );
      
      if (itemMatch) {
        return true;
      }
      
      // Поиск по продавцу
      const sellerMatch = order.items.some(item => 
        item.seller.toLowerCase().includes(query)
      );
      
      return sellerMatch;
    });
    
    this.renderOrders();
  }

  setupOrderActions() {
    // Просмотр деталей заказа
    document.querySelectorAll('.view-order').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.dataset.id;
        this.showOrderDetails(orderId);
      });
    });
    
    // Отслеживание заказа
    document.querySelectorAll('.track-order').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.dataset.id;
        this.trackOrder(orderId);
      });
    });
    
    // Оставить отзыв
    document.querySelectorAll('.review-order').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.dataset.id;
        this.leaveReview(orderId);
      });
    });
    
    // Повторить заказ
    document.querySelectorAll('.reorder').forEach(btn => {
      btn.addEventListener('click', () => {
        const orderId = btn.dataset.id;
        this.reorder(orderId);
      });
    });
  }

  setupEventListeners() {
    // Создать новый заказ
    const newOrderBtn = document.querySelector('.new-order-btn');
    if (newOrderBtn) {
      newOrderBtn.addEventListener('click', () => {
        window.location.href = 'market.html';
      });
    }
    
    // Экспорт заказов
    const exportBtn = document.querySelector('.export-orders');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        this.exportOrders();
      });
    }
    
    // Обновить заказы
    const refreshBtn = document.querySelector('.refresh-orders');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        this.refreshOrders();
      });
    }
  }

  showOrderDetails(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content large">
        <div class="modal-header">
          <h3>Заказ #${order.id}</h3>
          <button class="modal-close">&times;</button>
        </div>
        
        <div class="order-details">
          <div class="detail-section">
            <h4>Состояние заказа</h4>
            <div class="order-timeline">
              ${this.generateTimeline(order)}
            </div>
          </div>
          
          <div class="detail-section">
            <h4>Товары</h4>
            <div class="detail-items">
              ${order.items.map(item => `
                <div class="detail-item">
                  <img src="${item.image}" alt="${item.name}" class="item-image">
                  <div class="item-details">
                    <h5>${item.name}</h5>
                    <div class="item-meta">
                      <span class="item-seller">Продавец: ${item.seller}</span>
                      <span class="item-quantity">Кол-во: ${item.quantity}</span>
                      <span class="item-price">${item.price.toLocaleString()} ₽</span>
                    </div>
                    <div class="item-total">
                      Итого: ${(item.price * item.quantity).toLocaleString()} ₽
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
          
          <div class="detail-section">
            <h4>Информация о доставке</h4>
            <div class="delivery-info">
              <div class="info-row">
                <span>Способ доставки:</span>
                <strong>${order.delivery.method === 'instant' ? 'Мгновенная' : 'Стандартная'}</strong>
              </div>
              ${order.delivery.estimated ? `
                <div class="info-row">
                  <span>Примерное время:</span>
                  <strong>${order.delivery.estimated}</strong>
                </div>
              ` : ''}
              ${order.delivery.delivered ? `
                <div class="info-row">
                  <span>Доставлено:</span>
                  <strong>${new Date(order.delivery.delivered).toLocaleString('ru-RU')}</strong>
                </div>
              ` : ''}
            </div>
          </div>
          
          <div class="detail-section">
            <h4>Оплата</h4>
            <div class="payment-info">
              <div class="info-row">
                <span>Способ оплаты:</span>
                <strong>${this.getPaymentMethodText(order.payment.method)}</strong>
              </div>
              <div class="info-row">
                <span>Статус оплаты:</span>
                <strong class="status-${order.payment.status}">
                  ${order.payment.status === 'paid' ? 'Оплачено' : 
                    order.payment.status === 'refunded' ? 'Возвращено' : 
                    'Ожидает оплаты'}
                </strong>
              </div>
              <div class="info-row total-row">
                <span>Итого к оплате:</span>
                <strong class="total-amount">${order.total.toLocaleString()} ₽</strong>
              </div>
            </div>
          </div>
          
          <div class="detail-actions">
            <button class="btn btn-outline close-details">Закрыть</button>
            ${order.status === 'processing' ? `
              <button class="btn btn-primary contact-support" data-order="${order.id}">
                <i class="fas fa-headset"></i>
                Связаться с поддержкой
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Закрытие модалки
    modal.querySelector('.modal-close').addEventListener('click', () => {
      modal.remove();
    });
    
    modal.querySelector('.close-details').addEventListener('click', () => {
      modal.remove();
    });
    
    modal.querySelector('.contact-support')?.addEventListener('click', () => {
      const orderId = modal.querySelector('.contact-support').dataset.order;
      this.contactSupport(orderId);
      modal.remove();
    });
    
    // Закрытие по клику вне модалки
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  generateTimeline(order) {
    const timeline = [];
    
    // Создаем
    timeline.push({
      step: 'created',
      title: 'Заказ создан',
      date: order.date,
      completed: true
    });
    
    // Оплачен
    if (order.payment.status === 'paid') {
      timeline.push({
        step: 'paid',
        title: 'Оплачено',
        date: new Date(new Date(order.date).getTime() + 60000).toISOString(), // +1 минута
        completed: true
      });
    }
    
    // Обработан
    if (order.status !== 'cancelled') {
      timeline.push({
        step: 'processed',
        title: 'В обработке',
        date: new Date(new Date(order.date).getTime() + 120000).toISOString(), // +2 минуты
        completed: order.status !== 'processing'
      });
    }
    
    // Доставлен
    if (order.status === 'completed' || order.status === 'delivered') {
      timeline.push({
        step: 'delivered',
        title: 'Доставлено',
        date: order.delivery.delivered || new Date().toISOString(),
        completed: true
      });
    }
    
    // Отменен
    if (order.status === 'cancelled') {
      timeline.push({
        step: 'cancelled',
        title: 'Отменено',
        date: new Date(new Date(order.date).getTime() + 180000).toISOString(), // +3 минуты
        completed: true
      });
    }
    
    return timeline.map((step, index) => `
      <div class="timeline-step ${step.completed ? 'completed' : ''}">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div class="timeline-title">${step.title}</div>
          <div class="timeline-date">
            ${new Date(step.date).toLocaleDateString('ru-RU')} 
            ${new Date(step.date).toLocaleTimeString('ru-RU', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>
      </div>
    `).join('');
  }

  getPaymentMethodText(method) {
    const methods = {
      'card': 'Банковская карта',
      'qiwi': 'QIWI Кошелек',
      'yoomoney': 'ЮMoney',
      'crypto': 'Криптовалюта'
    };
    return methods[method] || method;
  }

  trackOrder(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;
    
    alert(`Отслеживание заказа #${orderId}\nСтатус: ${this.getStatusText(order.status)}`);
  }

  leaveReview(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Оставить отзыв</h3>
        <p>Заказ #${orderId}</p>
        
        <form class="review-form">
          <div class="form-group">
            <label>Оценка</label>
            <div class="rating-stars">
              <i class="fas fa-star" data-rating="1"></i>
              <i class="fas fa-star" data-rating="2"></i>
              <i class="fas fa-star" data-rating="3"></i>
              <i class="fas fa-star" data-rating="4"></i>
              <i class="fas fa-star" data-rating="5"></i>
            </div>
            <input type="hidden" name="rating" value="5">
          </div>
          
          <div class="form-group">
            <label>Комментарий</label>
            <textarea name="comment" 
                      rows="4" 
                      placeholder="Расскажите о вашем опыте..."></textarea>
          </div>
          
          <div class="form-actions">
            <button type="button" class="btn btn-outline cancel-review">Отмена</button>
            <button type="submit" class="btn btn-primary submit-review">Отправить отзыв</button>
          </div>
        </form>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Выбор рейтинга
    modal.querySelectorAll('.rating-stars i').forEach(star => {
      star.addEventListener('click', () => {
        const rating = parseInt(star.dataset.rating);
        
        // Обновляем звезды
        modal.querySelectorAll('.rating-stars i').forEach((s, i) => {
          if (i < rating) {
            s.className = 'fas fa-star';
          } else {
            s.className = 'far fa-star';
          }
        });
        
        // Обновляем скрытое поле
        modal.querySelector('input[name="rating"]').value = rating;
      });
    });
    
    // Отправка отзыва
    modal.querySelector('.review-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const review = Object.fromEntries(formData);
      
      // Сохраняем отзыв
      this.saveReview(orderId, review);
      modal.remove();
    });
    
    // Отмена
    modal.querySelector('.cancel-review').addEventListener('click', () => {
      modal.remove();
    });
    
    // Закрытие по клику вне модалки
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  saveReview(orderId, review) {
    // В реальности - отправка на сервер
    console.log('Отзыв для заказа', orderId, review);
    this.showToast('Отзыв отправлен!', 'success');
  }

  reorder(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;
    
    // Добавляем товары в корзину
    order.items.forEach(item => {
      if (typeof Cart !== 'undefined') {
        Cart.add(
          item.id,
          item.name,
          item.price,
          item.quantity,
          item.image
        );
      }
    });
    
    this.showToast('Товары добавлены в корзину', 'success');
    
    // Перенаправляем в корзину
    setTimeout(() => {
      window.location.href = 'cart.html';
    }, 1500);
  }

  contactSupport(orderId) {
    window.location.href = `support.html?order=${orderId}`;
  }

  exportOrders() {
    const data = {
      orders: this.orders,
      exportDate: new Date().toISOString(),
      totalOrders: this.orders.length,
      totalSpent: this.calculateStats().totalSpent
    };
    
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `offer_orders_${new Date().getTime()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    this.showToast('Заказы экспортированы', 'success');
  }

  async refreshOrders() {
    this.showLoader('Обновляем заказы...');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      await this.loadOrders();
      this.showToast('Заказы обновлены', 'success');
    } catch (error) {
      console.error('Ошибка обновления заказов:', error);
      this.showToast('Ошибка обновления', 'error');
    } finally {
      this.hideLoader();
    }
  }

  showLoginPrompt() {
    const container = document.querySelector('.orders-list');
    if (!container) return;
    
    container.innerHTML = `
      <div class="login-prompt scroll-animate">
        <div class="prompt-icon">
          <i class="fas fa-user-lock"></i>
        </div>
        <h3>Войдите в аккаунт</h3>
        <p>Для просмотра заказов необходимо авторизоваться</p>
        <div class="prompt-actions">
          <a href="login.html" class="btn btn-primary">
            <i class="fas fa-sign-in-alt"></i>
            Войти
          </a>
          <a href="register.html" class="btn btn-outline">
            <i class="fas fa-user-plus"></i>
            Зарегистрироваться
          </a>
        </div>
      </div>
    `;
  }

  showLoader(message = 'Загрузка...') {
    const loader = document.createElement('div');
    loader.className = 'loader-overlay';
    loader.innerHTML = `
      <div class="loader-content">
        <div class="spinner"></div>
        <p>${message}</p>
      </div>
    `;
    document.body.appendChild(loader);
  }

  hideLoader() {
    const loader = document.querySelector('.loader-overlay');
    if (loader) {
      loader.remove();
    }
  }

  initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.scroll-animate').forEach(el => {
      observer.observe(el);
    });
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
  new OrdersPage();
});