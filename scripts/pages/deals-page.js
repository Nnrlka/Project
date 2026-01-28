// scripts/pages/deals-page.js
class DealsPage {
  constructor() {
    this.deals = [];
    this.init();
  }

  init() {
    this.loadDeals();
    this.setupCountdown();
    this.setupFilters();
    this.setupEventListeners();
  }

  async loadDeals() {
    try {
      // Загрузка сделок из API или localStorage
      this.deals = await this.fetchDeals();
      this.renderDeals();
    } catch (error) {
      console.error('Ошибка загрузки сделок:', error);
    }
  }

  async fetchDeals() {
    // Мок данные (в реальности - запрос к API)
    return [
      {
        id: 'deal_001',
        title: 'Буст до Radiant Valorant',
        originalPrice: 5999,
        price: 4999,
        discount: 20,
        seller: 'ProBooster',
        endTime: Date.now() + 86400000, // 24 часа
        tags: ['🔥 Горячее', '🚀 Быстро'],
        image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
      },
      // Добавьте больше сделок
    ];
  }

  renderDeals() {
    const container = document.querySelector('.deals-grid');
    if (!container) return;

    container.innerHTML = this.deals.map(deal => `
      <div class="deal-card scroll-animate">
        <div class="deal-badge">-${deal.discount}%</div>
        <div class="deal-timer" data-end="${deal.endTime}">
          <i class="fas fa-clock"></i>
          <span class="time-remaining"></span>
        </div>
        
        <img src="${deal.image}" alt="${deal.title}" class="deal-image">
        
        <div class="deal-content">
          <h3>${deal.title}</h3>
          
          <div class="deal-seller">
            <i class="fas fa-user"></i>
            ${deal.seller}
          </div>
          
          <div class="deal-price">
            <span class="original-price">${deal.originalPrice.toLocaleString()} ₽</span>
            <span class="current-price">${deal.price.toLocaleString()} ₽</span>
          </div>
          
          <div class="deal-tags">
            ${deal.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
          </div>
          
          <div class="deal-progress">
            <div class="progress-bar">
              <div class="progress" style="width: ${Math.random() * 100}%"></div>
            </div>
            <span class="progress-text">${Math.floor(Math.random() * 50) + 10} купили</span>
          </div>
          
          <button class="btn btn-primary btn-block" data-id="${deal.id}">
            <i class="fas fa-bolt"></i>
            Купить сейчас
          </button>
        </div>
      </div>
    `).join('');

    this.initDealTimers();
    this.setupAddToCart();
  }

  setupCountdown() {
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    function updateTimer() {
      const now = new Date();
      const end = new Date();
      end.setHours(23, 59, 59, 999);

      const diff = end - now;
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hoursEl) hoursEl.textContent = hours.toString().padStart(2, '0');
      if (minutesEl) minutesEl.textContent = minutes.toString().padStart(2, '0');
      if (secondsEl) secondsEl.textContent = seconds.toString().padStart(2, '0');
    }

    updateTimer();
    setInterval(updateTimer, 1000);
  }

  initDealTimers() {
    document.querySelectorAll('.deal-timer').forEach(timer => {
      const endTime = parseInt(timer.dataset.end);
      
      function updateDealTimer() {
        const now = Date.now();
        const diff = endTime - now;
        
        if (diff <= 0) {
          timer.innerHTML = '<span class="expired">Истекло</span>';
          return;
        }
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        
        timer.querySelector('.time-remaining').textContent = 
          `${hours}ч ${minutes}м`;
      }
      
      updateDealTimer();
      setInterval(updateDealTimer, 60000); // Обновлять каждую минуту
    });
  }

  setupFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    if (!filterBtns.length) return;

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const filter = btn.dataset.filter;
        this.filterDeals(filter);
      });
    });
  }

  filterDeals(filter) {
    let filtered = [...this.deals];
    
    switch(filter) {
      case 'ending':
        filtered = filtered.sort((a, b) => a.endTime - b.endTime);
        break;
      case 'discount':
        filtered = filtered.sort((a, b) => b.discount - a.discount);
        break;
      case 'popular':
        filtered = filtered.sort((a, b) => Math.random() - 0.5); // Замените на реальную популярность
        break;
    }
    
    this.deals = filtered;
    this.renderDeals();
  }

  setupAddToCart() {
    document.querySelectorAll('.deal-card .btn-primary').forEach(btn => {
      btn.addEventListener('click', async () => {
        const dealId = btn.dataset.id;
        const deal = this.deals.find(d => d.id === dealId);
        
        if (!deal) return;
        
        // Добавление в корзину
        if (typeof Cart !== 'undefined') {
          Cart.add(
            deal.id,
            deal.title,
            deal.price,
            1,
            deal.image
          );
          
          // Анимация
          btn.innerHTML = '<i class="fas fa-check"></i> Добавлено';
          btn.classList.add('btn-success');
          
          setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-bolt"></i> Купить сейчас';
            btn.classList.remove('btn-success');
          }, 2000);
        } else {
          alert(`Товар "${deal.title}" добавлен в корзину!`);
        }
      });
    });
  }

  setupEventListeners() {
    // Обработка нажатий на теги
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('tag')) {
        const tag = e.target.textContent;
        this.searchByTag(tag);
      }
    });
    
    // Обработка нажатия Enter в поиске
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.searchDeals(e.target.value);
        }
      });
    }
  }

  searchDeals(query) {
    if (!query.trim()) {
      this.renderDeals();
      return;
    }
    
    const filtered = this.deals.filter(deal => 
      deal.title.toLowerCase().includes(query.toLowerCase()) ||
      deal.seller.toLowerCase().includes(query.toLowerCase()) ||
      deal.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    );
    
    const container = document.querySelector('.deals-grid');
    if (container) {
      // Показать только отфильтрованные сделки
      document.querySelectorAll('.deal-card').forEach((card, index) => {
        card.style.display = filtered.some(d => d.id === this.deals[index].id) ? 'block' : 'none';
      });
    }
  }

  searchByTag(tag) {
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
      searchInput.value = tag;
      this.searchDeals(tag);
    }
  }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  new DealsPage();
});