// scripts/pages/seller-page.js
class SellerPage {
  constructor() {
    this.seller = null;
    this.products = [];
    this.reviews = [];
    this.init();
  }

  init() {
    this.loadSellerData();
    this.loadSellerProducts();
    this.loadSellerReviews();
    this.setupEventListeners();
    this.initScrollAnimations();
  }

  async loadSellerData() {
    try {
      // Получаем ID продавца из URL
      const sellerId = this.getSellerIdFromUrl();
      this.seller = await this.fetchSellerData(sellerId);
      this.updateSellerUI();
    } catch (error) {
      console.error('Ошибка загрузки данных продавца:', error);
    }
  }

  getSellerIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id') || 'default_seller';
  }

  async fetchSellerData(sellerId) {
    // Мок данные
    return {
      id: sellerId,
      name: 'GameMaster_Pro',
      rating: 4.9,
      totalSales: 1247,
      positiveReviews: 98.7,
      responseTime: 15,
      joined: '2022-05-15',
      verified: true,
      online: true,
      description: 'Профессиональный бустер с 5-летним опытом. Специализируюсь на Valorant, CS:GO и Apex Legends. Гарантирую безопасность и качество услуг.',
      badges: ['Топ продавец', 'Эксперт', 'Быстрая доставка'],
      contactInfo: {
        email: 'gamemaster@offer.market',
        discord: 'GameMaster#1234',
        telegram: '@gamemaster_pro'
      },
      stats: {
        totalOrders: 1247,
        completedOrders: 1230,
        avgRating: 4.9,
        responseRate: 99.2
      }
    };
  }

  updateSellerUI() {
    if (!this.seller) return;

    // Обновляем основную информацию
    document.querySelector('.seller-name').textContent = this.seller.name;
    document.querySelector('.seller-rating').innerHTML = `
      <i class="fas fa-star"></i> ${this.seller.rating} (${this.seller.totalSales} продаж)
    `;
    
    // Обновляем статистику
    const stats = document.querySelectorAll('.stat-value');
    if (stats[0]) stats[0].textContent = this.seller.stats.totalOrders;
    if (stats[1]) stats[1].textContent = `${this.seller.stats.responseRate}%`;
    if (stats[2]) stats[2].textContent = `${this.seller.responseTime} мин`;
    
    // Обновляем статус онлайн
    const statusEl = document.querySelector('.seller-status');
    if (statusEl) {
      statusEl.className = `seller-status ${this.seller.online ? 'online' : 'offline'}`;
      statusEl.innerHTML = this.seller.online ? 
        '<i class="fas fa-circle"></i> онлайн' : 
        '<i class="fas fa-circle"></i> офлайн';
    }
    
    // Обновляем бейджи
    const badgesContainer = document.querySelector('.seller-badges');
    if (badgesContainer && this.seller.badges) {
      badgesContainer.innerHTML = this.seller.badges
        .map(badge => `<span class="badge">${badge}</span>`)
        .join('');
    }
  }

  async loadSellerProducts() {
    try {
      this.products = await this.fetchSellerProducts();
      this.renderProducts();
    } catch (error) {
      console.error('Ошибка загрузки товаров продавца:', error);
    }
  }

  async fetchSellerProducts() {
    // Мок данные
    return Array.from({ length: 12 }, (_, i) => ({
      id: `product_${i + 1}`,
      title: `Буст до Radiant ${i + 1}`,
      price: Math.floor(Math.random() * 5000) + 1000,
      category: 'Valorant',
      rating: 4.5 + Math.random() * 0.5,
      reviews: Math.floor(Math.random() * 200),
      image: `https://images.unsplash.com/photo-${1511512578047 + i}?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80`,
      tags: ['Быстрая доставка', 'Гарантия']
    }));
  }

  renderProducts() {
    const container = document.querySelector('.products-grid');
    if (!container) return;

    container.innerHTML = this.products.map(product => `
      <div class="product-card scroll-animate">
        <img src="${product.image}" alt="${product.title}" class="product-image">
        
        <div class="product-content">
          <h3 class="product-title">${product.title}</h3>
          
          <div class="product-category">
            <i class="fas fa-tag"></i>
            ${product.category}
          </div>
          
          <div class="product-rating">
            <div class="rating-stars">
              ${'<i class="fas fa-star"></i>'.repeat(Math.floor(product.rating))}
              ${product.rating % 1 >= 0.5 ? '<i class="fas fa-star-half-alt"></i>' : ''}
            </div>
            <span class="rating-count">(${product.reviews})</span>
          </div>
          
          <div class="product-tags">
            ${product.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
          </div>
          
          <div class="product-footer">
            <div class="product-price">${product.price.toLocaleString()} ₽</div>
            <button class="btn btn-sm btn-primary" data-id="${product.id}">
              <i class="fas fa-cart-plus"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');

    this.setupProductInteractions();
  }

  async loadSellerReviews() {
    try {
      this.reviews = await this.fetchSellerReviews();
      this.renderReviews();
    } catch (error) {
      console.error('Ошибка загрузки отзывов:', error);
    }
  }

  async fetchSellerReviews() {
    // Мок данные
    return Array.from({ length: 10 }, (_, i) => ({
      id: `review_${i + 1}`,
      user: `Покупатель ${i + 1}`,
      rating: 4 + Math.floor(Math.random() * 2),
      text: 'Отличный продавец, всё быстро и качественно! Рекомендую.',
      date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      product: `Буст до Radiant ${i + 1}`
    }));
  }

  renderReviews() {
    const container = document.querySelector('.reviews-list');
    if (!container) return;

    container.innerHTML = this.reviews.map(review => `
      <div class="review-card scroll-animate">
        <div class="review-header">
          <div class="review-user">
            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(review.user)}&background=6366f1&color=fff" 
                 alt="${review.user}" class="review-avatar">
            <div>
              <h4>${review.user}</h4>
              <div class="review-date">
                ${review.date.toLocaleDateString('ru-RU')}
              </div>
            </div>
          </div>
          
          <div class="review-rating">
            ${'<i class="fas fa-star"></i>'.repeat(review.rating)}
            ${'<i class="far fa-star"></i>'.repeat(5 - review.rating)}
          </div>
        </div>
        
        <div class="review-content">
          <p>${review.text}</p>
          <div class="review-product">
            <i class="fas fa-shopping-bag"></i>
            ${review.product}
          </div>
        </div>
      </div>
    `).join('');
  }

  setupEventListeners() {
    // Подписаться на продавца
    const subscribeBtn = document.querySelector('.subscribe-btn');
    if (subscribeBtn) {
      subscribeBtn.addEventListener('click', () => {
        const isSubscribed = subscribeBtn.classList.contains('subscribed');
        
        if (isSubscribed) {
          subscribeBtn.innerHTML = '<i class="fas fa-user-plus"></i> Подписаться';
          subscribeBtn.classList.remove('subscribed');
          this.showToast('Отписались от продавца');
        } else {
          subscribeBtn.innerHTML = '<i class="fas fa-check"></i> Подписка активна';
          subscribeBtn.classList.add('subscribed');
          this.showToast('Подписались на продавца');
        }
      });
    }
    
    // Написать сообщение
    const messageBtn = document.querySelector('.message-btn');
    if (messageBtn) {
      messageBtn.addEventListener('click', () => {
        if (typeof ChatManager !== 'undefined') {
          ChatManager.openChat(this.seller.name);
        } else {
          alert('Чат будет доступен после авторизации');
        }
      });
    }
    
    // Пожаловаться
    const reportBtn = document.querySelector('.report-btn');
    if (reportBtn) {
      reportBtn.addEventListener('click', () => {
        const reason = prompt('Укажите причину жалобы:');
        if (reason) {
          this.reportSeller(reason);
        }
      });
    }
  }

  setupProductInteractions() {
    // Добавление в корзину
    document.querySelectorAll('.product-card .btn-primary').forEach(btn => {
      btn.addEventListener('click', () => {
        const productId = btn.dataset.id;
        const product = this.products.find(p => p.id === productId);
        
        if (product && typeof Cart !== 'undefined') {
          Cart.add(
            product.id,
            product.title,
            product.price,
            1,
            product.image
          );
          
          btn.innerHTML = '<i class="fas fa-check"></i>';
          btn.classList.add('btn-success');
          
          setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-cart-plus"></i>';
            btn.classList.remove('btn-success');
          }, 1000);
        }
      });
    });
    
    // Фильтрация товаров
    const filterSelect = document.querySelector('.product-filter');
    if (filterSelect) {
      filterSelect.addEventListener('change', (e) => {
        this.filterProducts(e.target.value);
      });
    }
  }

  filterProducts(filter) {
    let filtered = [...this.products];
    
    switch(filter) {
      case 'price_low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price_high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        filtered.sort((a, b) => b.reviews - a.reviews);
        break;
    }
    
    this.products = filtered;
    this.renderProducts();
  }

  reportSeller(reason) {
    // В реальности - отправка на сервер
    console.log('Жалоба на продавца:', this.seller.name, 'Причина:', reason);
    this.showToast('Жалоба отправлена модераторам', 'success');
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
  new SellerPage();
});