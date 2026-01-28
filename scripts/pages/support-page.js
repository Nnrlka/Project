// scripts/pages/support-page.js
class SupportPage {
  constructor() {
    this.tickets = [];
    this.faq = [];
    this.init();
  }

  init() {
    this.loadFAQ();
    this.loadTickets();
    this.setupEventListeners();
    this.initSearch();
  }

  async loadFAQ() {
    try {
      this.faq = await this.fetchFAQ();
      this.renderFAQ();
    } catch (error) {
      console.error('Ошибка загрузки FAQ:', error);
    }
  }

  async fetchFAQ() {
    return [
      {
        category: 'Покупки',
        questions: [
          {
            question: 'Как купить товар?',
            answer: 'Выберите товар, нажмите "В корзину", перейдите в корзину и оплатите заказ.',
            popular: true
          },
          {
            question: 'Сколько времени занимает доставка?',
            answer: '90% товаров доставляются мгновенно после оплаты. Некоторые услуги могут занимать до 24 часов.',
            popular: true
          },
          {
            question: 'Как вернуть товар?',
            answer: 'В течение 24 часов после покупки можно открыть спор в разделе "Мои заказы".'
          }
        ]
      },
      {
        category: 'Продажи',
        questions: [
          {
            question: 'Как стать продавцом?',
            answer: 'Зарегистрируйтесь, пройдите верификацию и начните добавлять товары через раздел "Продавать".',
            popular: true
          },
          {
            question: 'Какие комиссии?',
            answer: 'Комиссия площадки составляет 5-10% в зависимости от категории товара.'
          }
        ]
      },
      // Добавьте больше категорий
    ];
  }

  renderFAQ() {
    const container = document.querySelector('.faq-container');
    if (!container) return;

    container.innerHTML = this.faq.map(category => `
      <div class="faq-category scroll-animate">
        <h3>${category.category}</h3>
        <div class="faq-questions">
          ${category.questions.map(q => `
            <div class="faq-item">
              <div class="faq-question">
                <span>${q.question}</span>
                ${q.popular ? '<span class="faq-popular">🔥 Популярный</span>' : ''}
                <i class="fas fa-chevron-down"></i>
              </div>
              <div class="faq-answer">
                <p>${q.answer}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');

    this.setupFAQToggle();
  }

  setupFAQToggle() {
    document.querySelectorAll('.faq-question').forEach(question => {
      question.addEventListener('click', () => {
        const item = question.parentElement;
        const isActive = item.classList.contains('active');
        
        // Закрыть все остальные
        document.querySelectorAll('.faq-item').forEach(el => {
          el.classList.remove('active');
        });
        
        // Открыть текущий
        if (!isActive) {
          item.classList.add('active');
          question.querySelector('i').className = 'fas fa-chevron-up';
        } else {
          question.querySelector('i').className = 'fas fa-chevron-down';
        }
      });
    });
  }

  async loadTickets() {
    try {
      this.tickets = await this.fetchTickets();
      this.renderTickets();
    } catch (error) {
      console.error('Ошибка загрузки тикетов:', error);
    }
  }

  async fetchTickets() {
    // Проверяем, есть ли пользователь
    const user = JSON.parse(localStorage.getItem('offer_user'));
    if (!user) return [];

    // Мок данные
    return [
      {
        id: 'TKT-001',
        subject: 'Проблема с оплатой',
        status: 'open',
        created: '2024-01-20',
        lastMessage: 'Добрый день! У меня не проходит оплата...'
      },
      {
        id: 'TKT-002',
        subject: 'Вопрос по товару',
        status: 'closed',
        created: '2024-01-15',
        lastMessage: 'Спасибо, проблема решена!'
      }
    ];
  }

  renderTickets() {
    const container = document.querySelector('.tickets-container');
    if (!container) return;

    if (this.tickets.length === 0) {
      container.innerHTML = `
        <div class="empty-tickets">
          <i class="fas fa-comments"></i>
          <h3>У вас нет обращений в поддержку</h3>
          <p>Задайте вопрос через форму ниже</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.tickets.map(ticket => `
      <div class="ticket-card scroll-animate">
        <div class="ticket-header">
          <div>
            <h4>${ticket.subject}</h4>
            <div class="ticket-meta">
              <span class="ticket-id">${ticket.id}</span>
              <span class="ticket-date">${ticket.created}</span>
            </div>
          </div>
          <span class="ticket-status status-${ticket.status}">
            ${ticket.status === 'open' ? 'Открыт' : 'Закрыт'}
          </span>
        </div>
        
        <div class="ticket-preview">
          <p>${ticket.lastMessage}</p>
        </div>
        
        <div class="ticket-actions">
          <button class="btn btn-sm btn-outline" data-id="${ticket.id}">
            <i class="fas fa-eye"></i> Подробнее
          </button>
          ${ticket.status === 'open' ? `
            <button class="btn btn-sm btn-primary" data-id="${ticket.id}">
              <i class="fas fa-reply"></i> Ответить
            </button>
          ` : ''}
        </div>
      </div>
    `).join('');

    this.setupTicketActions();
  }

  setupTicketActions() {
    // Просмотр тикета
    document.querySelectorAll('.ticket-card .btn-outline').forEach(btn => {
      btn.addEventListener('click', () => {
        const ticketId = btn.dataset.id;
        this.openTicket(ticketId);
      });
    });
    
    // Ответ на тикет
    document.querySelectorAll('.ticket-card .btn-primary').forEach(btn => {
      btn.addEventListener('click', () => {
        const ticketId = btn.dataset.id;
        this.replyToTicket(ticketId);
      });
    });
  }

  setupEventListeners() {
    // Создание нового тикета
    const newTicketBtn = document.querySelector('.new-ticket-btn');
    if (newTicketBtn) {
      newTicketBtn.addEventListener('click', () => {
        this.openNewTicketForm();
      });
    }
    
    // Отправка формы
    const supportForm = document.querySelector('.support-form');
    if (supportForm) {
      supportForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.submitTicket();
      });
    }
  }

  initSearch() {
    const searchInput = document.querySelector('.faq-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      this.searchFAQ(query);
    });
  }

  searchFAQ(query) {
    if (!query.trim()) {
      // Показать все вопросы
      document.querySelectorAll('.faq-item').forEach(item => {
        item.style.display = 'block';
      });
      return;
    }

    document.querySelectorAll('.faq-item').forEach(item => {
      const question = item.querySelector('.faq-question span').textContent.toLowerCase();
      const answer = item.querySelector('.faq-answer p').textContent.toLowerCase();
      
      if (question.includes(query) || answer.includes(query)) {
        item.style.display = 'block';
        item.classList.add('active'); // Автоматически открыть найденный вопрос
      } else {
        item.style.display = 'none';
      }
    });
  }

  openTicket(ticketId) {
    // В реальности - загрузка полной переписки
    alert(`Открываем тикет ${ticketId}`);
  }

  replyToTicket(ticketId) {
    const message = prompt('Введите ваш ответ:');
    if (message) {
      console.log(`Ответ на тикет ${ticketId}:`, message);
      this.showToast('Ответ отправлен', 'success');
    }
  }

  openNewTicketForm() {
    const user = JSON.parse(localStorage.getItem('offer_user'));
    
    if (!user) {
      alert('Для создания обращения необходимо войти в аккаунт');
      return;
    }

    const form = `
      <div class="modal" id="newTicketModal">
        <div class="modal-content">
          <h3>Новое обращение</h3>
          
          <form id="ticketForm">
            <div class="form-group">
              <label>Тема</label>
              <input type="text" required placeholder="Опишите кратко проблему">
            </div>
            
            <div class="form-group">
              <label>Категория</label>
              <select required>
                <option value="">Выберите категорию</option>
                <option>Проблемы с оплатой</option>
                <option>Технические вопросы</option>
                <option>Вопросы по товару</option>
                <option>Жалобы на продавца</option>
              </select>
            </div>
            
            <div class="form-group">
              <label>Сообщение</label>
              <textarea rows="5" required placeholder="Подробно опишите вашу проблему..."></textarea>
            </div>
            
            <div class="form-actions">
              <button type="button" class="btn btn-outline cancel-btn">Отмена</button>
              <button type="submit" class="btn btn-primary">Отправить</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const modal = document.createElement('div');
    modal.innerHTML = form;
    document.body.appendChild(modal);

    // Закрытие модалки
    modal.querySelector('.cancel-btn').addEventListener('click', () => {
      modal.remove();
    });

    modal.querySelector('#ticketForm').addEventListener('submit', (e) => {
      e.preventDefault();
      this.submitTicketForm(modal);
    });

    // Закрытие по клику вне модалки
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  submitTicketForm(modal) {
    // В реальности - отправка на сервер
    setTimeout(() => {
      modal.remove();
      this.showToast('Обращение создано', 'success');
      this.loadTickets(); // Обновить список
    }, 1000);
  }

  submitTicket() {
    const form = document.querySelector('.support-form');
    if (!form) return;

    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    // В реальности - отправка на сервер
    setTimeout(() => {
      this.showToast('Сообщение отправлено', 'success');
      form.reset();
    }, 1000);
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
  new SupportPage();
});