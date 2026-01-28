// scripts/pages/wallet-page.js
class WalletPage {
  constructor() {
    this.balance = 0;
    this.transactions = [];
    this.init();
  }

  init() {
    this.loadWalletData();
    this.setupEventListeners();
    this.setupCharts();
    this.initScrollAnimations();
  }

  async loadWalletData() {
    try {
      const data = await this.fetchWalletData();
      this.balance = data.balance;
      this.transactions = data.transactions;
      
      this.updateBalanceUI();
      this.renderTransactions();
      this.renderStatistics();
    } catch (error) {
      console.error('Ошибка загрузки данных кошелька:', error);
    }
  }

  async fetchWalletData() {
    // Получаем данные из localStorage или API
    const user = JSON.parse(localStorage.getItem('offer_user'));
    
    return {
      balance: localStorage.getItem('offer_wallet_balance') || 0,
      transactions: JSON.parse(localStorage.getItem('offer_transactions') || '[]'),
      statistics: {
        totalIncome: 12500,
        totalExpense: 3200,
        monthlyIncome: 2450,
        monthlyExpense: 800
      }
    };
  }

  updateBalanceUI() {
    const balanceEl = document.querySelector('.balance-amount');
    if (balanceEl) {
      balanceEl.textContent = `${parseInt(this.balance).toLocaleString()} ₽`;
    }
    
    // Обновляем в навбаре
    const navbarBalance = document.querySelector('#walletBalance');
    if (navbarBalance) {
      navbarBalance.textContent = `${parseInt(this.balance).toLocaleString()} ₽`;
    }
  }

  renderTransactions() {
    const container = document.querySelector('.transactions-list');
    if (!container) return;

    if (this.transactions.length === 0) {
      container.innerHTML = `
        <div class="empty-transactions">
          <i class="fas fa-exchange-alt"></i>
          <h3>Нет операций</h3>
          <p>Здесь будут отображаться ваши транзакции</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.transactions.map(transaction => `
      <div class="transaction-item scroll-animate ${transaction.type}">
        <div class="transaction-icon">
          <i class="fas fa-${this.getTransactionIcon(transaction)}"></i>
        </div>
        
        <div class="transaction-info">
          <div class="transaction-title">${transaction.title}</div>
          <div class="transaction-details">
            <span class="transaction-date">${transaction.date}</span>
            ${transaction.orderId ? `
              <span class="transaction-order">Заказ #${transaction.orderId}</span>
            ` : ''}
            ${transaction.status ? `
              <span class="transaction-status status-${transaction.status}">
                ${transaction.status === 'completed' ? '✅ Завершено' : 
                  transaction.status === 'pending' ? '⏳ Ожидание' : 
                  '❌ Отменено'}
              </span>
            ` : ''}
          </div>
        </div>
        
        <div class="transaction-amount ${transaction.type}">
          ${transaction.type === 'income' ? '+' : '-'}${transaction.amount.toLocaleString()} ₽
        </div>
        
        ${transaction.receipt ? `
          <button class="btn-receipt" data-receipt="${transaction.receipt}">
            <i class="fas fa-receipt"></i>
          </button>
        ` : ''}
      </div>
    `).join('');

    this.setupTransactionActions();
  }

  getTransactionIcon(transaction) {
    const icons = {
      income: {
        default: 'arrow-down',
        sale: 'shopping-bag',
        refund: 'undo',
        bonus: 'gift'
      },
      expense: {
        default: 'arrow-up',
        purchase: 'shopping-cart',
        withdrawal: 'external-link-alt',
        fee: 'percentage'
      }
    };

    return icons[transaction.type]?.[transaction.subtype] || icons[transaction.type]?.default || 'exchange-alt';
  }

  renderStatistics() {
    const stats = this.calculateStatistics();
    
    // Обновляем статистику
    document.querySelectorAll('.stat-card .stat-value').forEach((el, index) => {
      const values = [
        stats.totalIncome.toLocaleString() + ' ₽',
        stats.totalExpense.toLocaleString() + ' ₽',
        stats.monthlyIncome.toLocaleString() + ' ₽',
        `${stats.profitPercentage}%`
      ];
      
      if (values[index]) {
        el.textContent = values[index];
      }
    });
  }

  calculateStatistics() {
    const income = this.transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = this.transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyIncome = this.transactions
      .filter(t => t.type === 'income' && this.isThisMonth(t.date))
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthlyExpense = this.transactions
      .filter(t => t.type === 'expense' && this.isThisMonth(t.date))
      .reduce((sum, t) => sum + t.amount, 0);
    
    const profitPercentage = expense > 0 ? Math.round((income - expense) / expense * 100) : 100;
    
    return {
      totalIncome: income,
      totalExpense: expense,
      monthlyIncome,
      monthlyExpense,
      profitPercentage
    };
  }

  isThisMonth(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }

  setupEventListeners() {
    // Пополнение кошелька
    const depositBtn = document.querySelector('.deposit-btn');
    if (depositBtn) {
      depositBtn.addEventListener('click', () => {
        this.showDepositModal();
      });
    }
    
    // Вывод средств
    const withdrawBtn = document.querySelector('.withdraw-btn');
    if (withdrawBtn) {
      withdrawBtn.addEventListener('click', () => {
        this.showWithdrawModal();
      });
    }
    
    // Фильтрация транзакций
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const filter = btn.dataset.filter;
        this.filterTransactions(filter);
      });
    });
    
    // Экспорт транзакций
    const exportBtn = document.querySelector('.export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        this.exportTransactions();
      });
    }
    
    // Форма поиска
    const searchInput = document.querySelector('.transactions-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchTransactions(e.target.value);
      });
    }
  }

  setupCharts() {
    // Инициализация графиков (используем Chart.js если подключен)
    if (typeof Chart !== 'undefined') {
      this.initBalanceChart();
      this.initIncomeChart();
    }
  }

  initBalanceChart() {
    const ctx = document.getElementById('balanceChart');
    if (!ctx) return;
    
    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'],
        datasets: [{
          label: 'Баланс',
          data: [5000, 7000, 8500, 10500, 12500, 15847],
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        }
      }
    });
  }

  initIncomeChart() {
    const ctx = document.getElementById('incomeChart');
    if (!ctx) return;
    
    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Продажи', 'Возвраты', 'Бонусы', 'Пополнения'],
        datasets: [{
          data: [65, 15, 10, 10],
          backgroundColor: [
            '#6366f1',
            '#8b5cf6',
            '#d946ef',
            '#ec4899'
          ]
        }]
      }
    });
  }

  filterTransactions(filter) {
    let filtered = [...this.transactions];
    
    switch(filter) {
      case 'income':
        filtered = filtered.filter(t => t.type === 'income');
        break;
      case 'expense':
        filtered = filtered.filter(t => t.type === 'expense');
        break;
      case 'month':
        filtered = filtered.filter(t => this.isThisMonth(t.date));
        break;
      case 'year':
        const year = new Date().getFullYear();
        filtered = filtered.filter(t => new Date(t.date).getFullYear() === year);
        break;
    }
    
    this.transactions = filtered;
    this.renderTransactions();
  }

  searchTransactions(query) {
    if (!query.trim()) {
      // Показать все транзакции
      document.querySelectorAll('.transaction-item').forEach(item => {
        item.style.display = 'flex';
      });
      return;
    }
    
    document.querySelectorAll('.transaction-item').forEach(item => {
      const title = item.querySelector('.transaction-title').textContent.toLowerCase();
      const matches = title.includes(query.toLowerCase());
      
      item.style.display = matches ? 'flex' : 'none';
    });
  }

  setupTransactionActions() {
    // Просмотр чека
    document.querySelectorAll('.btn-receipt').forEach(btn => {
      btn.addEventListener('click', () => {
        const receiptId = btn.dataset.receipt;
        this.showReceipt(receiptId);
      });
    });
    
    // Копирование номера транзакции
    document.querySelectorAll('.transaction-order').forEach(el => {
      el.addEventListener('click', () => {
        const orderId = el.textContent.replace('Заказ #', '');
        navigator.clipboard.writeText(orderId);
        this.showToast('Номер заказа скопирован', 'success');
      });
    });
  }

  showDepositModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Пополнение кошелька</h3>
        
        <div class="deposit-methods">
          <div class="method-card active" data-method="card">
            <i class="fas fa-credit-card"></i>
            <span>Банковская карта</span>
          </div>
          <div class="method-card" data-method="qiwi">
            <i class="fas fa-wallet"></i>
            <span>QIWI</span>
          </div>
          <div class="method-card" data-method="yoomoney">
            <i class="fas fa-money-bill-wave"></i>
            <span>ЮMoney</span>
          </div>
          <div class="method-card" data-method="crypto">
            <i class="fab fa-bitcoin"></i>
            <span>Криптовалюта</span>
          </div>
        </div>
        
        <div class="amount-selector">
          <h4>Сумма пополнения</h4>
          <div class="amount-buttons">
            <button class="amount-btn" data-amount="100">100 ₽</button>
            <button class="amount-btn" data-amount="500">500 ₽</button>
            <button class="amount-btn" data-amount="1000">1 000 ₽</button>
            <button class="amount-btn" data-amount="5000">5 000 ₽</button>
          </div>
          
          <div class="custom-amount">
            <input type="number" 
                   min="100" 
                   max="50000" 
                   placeholder="Другая сумма" 
                   class="custom-amount-input">
            <span>₽</span>
          </div>
        </div>
        
        <div class="modal-actions">
          <button class="btn btn-outline cancel-btn">Отмена</button>
          <button class="btn btn-primary confirm-deposit">Пополнить</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Выбор метода оплаты
    modal.querySelectorAll('.method-card').forEach(card => {
      card.addEventListener('click', () => {
        modal.querySelectorAll('.method-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
      });
    });
    
    // Выбор суммы
    modal.querySelectorAll('.amount-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        modal.querySelectorAll('.amount-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
    
    // Подтверждение
    modal.querySelector('.confirm-deposit').addEventListener('click', () => {
      const method = modal.querySelector('.method-card.active').dataset.method;
      const amountBtn = modal.querySelector('.amount-btn.active');
      const customInput = modal.querySelector('.custom-amount-input');
      
      let amount = 0;
      
      if (amountBtn) {
        amount = parseInt(amountBtn.dataset.amount);
      } else if (customInput && customInput.value) {
        amount = parseInt(customInput.value);
      }
      
      if (amount < 100) {
        this.showToast('Минимальная сумма пополнения: 100 ₽', 'error');
        return;
      }
      
      this.processDeposit(amount, method);
      modal.remove();
    });
    
    // Отмена
    modal.querySelector('.cancel-btn').addEventListener('click', () => {
      modal.remove();
    });
    
    // Закрытие по клику вне модалки
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  showWithdrawModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Вывод средств</h3>
        
        <div class="withdraw-info">
          <div class="available-balance">
            <span>Доступно для вывода:</span>
            <strong>${parseInt(this.balance).toLocaleString()} ₽</strong>
          </div>
          
          <div class="min-withdraw">
            <i class="fas fa-info-circle"></i>
            <span>Минимальная сумма вывода: 500 ₽</span>
          </div>
        </div>
        
        <div class="withdraw-form">
          <div class="form-group">
            <label>Сумма вывода</label>
            <input type="number" 
                   min="500" 
                   max="${this.balance}" 
                   value="500"
                   class="withdraw-amount">
            <span>₽</span>
          </div>
          
          <div class="form-group">
            <label>Способ получения</label>
            <select class="withdraw-method">
              <option value="card">Банковская карта</option>
              <option value="qiwi">QIWI Кошелек</option>
              <option value="yoomoney">ЮMoney</option>
            </select>
          </div>
          
          <div class="form-group" id="card-details" style="display: block;">
            <label>Номер карты</label>
            <input type="text" 
                   placeholder="0000 0000 0000 0000"
                   class="card-number">
          </div>
          
          <div class="withdraw-fee">
            <span>Комиссия:</span>
            <span id="withdrawFee">50 ₽</span>
          </div>
          
          <div class="withdraw-total">
            <span>Итого к получению:</span>
            <strong id="withdrawTotal">450 ₽</strong>
          </div>
        </div>
        
        <div class="modal-actions">
          <button class="btn btn-outline cancel-btn">Отмена</button>
          <button class="btn btn-primary confirm-withdraw">Вывести</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Расчет комиссии
    const amountInput = modal.querySelector('.withdraw-amount');
    const feeEl = modal.querySelector('#withdrawFee');
    const totalEl = modal.querySelector('#withdrawTotal');
    
    function calculateWithdraw() {
      const amount = parseInt(amountInput.value) || 0;
      const fee = Math.max(50, amount * 0.03); // Комиссия 3% но не менее 50₽
      const total = amount - fee;
      
      feeEl.textContent = fee.toLocaleString() + ' ₽';
      totalEl.textContent = total.toLocaleString() + ' ₽';
    }
    
    amountInput.addEventListener('input', calculateWithdraw);
    calculateWithdraw(); // Инициализация
    
    // Изменение метода вывода
    const methodSelect = modal.querySelector('.withdraw-method');
    methodSelect.addEventListener('change', (e) => {
      const method = e.target.value;
      const cardDetails = modal.querySelector('#card-details');
      
      if (method === 'card') {
        cardDetails.style.display = 'block';
      } else {
        cardDetails.style.display = 'none';
      }
    });
    
    // Подтверждение вывода
    modal.querySelector('.confirm-withdraw').addEventListener('click', () => {
      const amount = parseInt(amountInput.value) || 0;
      const method = methodSelect.value;
      
      if (amount < 500) {
        this.showToast('Минимальная сумма вывода: 500 ₽', 'error');
        return;
      }
      
      if (amount > this.balance) {
        this.showToast('Недостаточно средств', 'error');
        return;
      }
      
      this.processWithdraw(amount, method);
      modal.remove();
    });
    
    // Отмена
    modal.querySelector('.cancel-btn').addEventListener('click', () => {
      modal.remove();
    });
    
    // Закрытие по клику вне модалки
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  async processDeposit(amount, method) {
    // Симуляция пополнения
    this.showLoader('Обрабатываем платеж...');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Обновляем баланс
      this.balance = parseInt(this.balance) + amount;
      localStorage.setItem('offer_wallet_balance', this.balance);
      
      // Добавляем транзакцию
      const transaction = {
        id: 'DEP_' + Date.now(),
        type: 'income',
        subtype: 'deposit',
        title: `Пополнение ${method}`,
        amount: amount,
        date: new Date().toISOString(),
        status: 'completed'
      };
      
      this.transactions.unshift(transaction);
      localStorage.setItem('offer_transactions', JSON.stringify(this.transactions));
      
      // Обновляем UI
      this.updateBalanceUI();
      this.renderTransactions();
      this.renderStatistics();
      
      this.showToast(`Кошелек пополнен на ${amount.toLocaleString()} ₽`, 'success');
      
    } catch (error) {
      console.error('Ошибка пополнения:', error);
      this.showToast('Ошибка при пополнении', 'error');
    } finally {
      this.hideLoader();
    }
  }

  async processWithdraw(amount, method) {
    this.showLoader('Обрабатываем вывод...');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const fee = Math.max(50, amount * 0.03);
      const total = amount - fee;
      
      // Обновляем баланс
      this.balance = parseInt(this.balance) - amount;
      localStorage.setItem('offer_wallet_balance', this.balance);
      
      // Добавляем транзакцию
      const transaction = {
        id: 'WTH_' + Date.now(),
        type: 'expense',
        subtype: 'withdrawal',
        title: `Вывод средств (${method})`,
        amount: amount,
        fee: fee,
        net: total,
        date: new Date().toISOString(),
        status: 'pending'
      };
      
      this.transactions.unshift(transaction);
      localStorage.setItem('offer_transactions', JSON.stringify(this.transactions));
      
      // Обновляем UI
      this.updateBalanceUI();
      this.renderTransactions();
      this.renderStatistics();
      
      this.showToast(`Заявка на вывод ${amount.toLocaleString()} ₽ принята`, 'success');
      
    } catch (error) {
      console.error('Ошибка вывода:', error);
      this.showToast('Ошибка при выводе средств', 'error');
    } finally {
      this.hideLoader();
    }
  }

  showReceipt(receiptId) {
    // В реальности - открытие чека
    alert(`Чек ${receiptId}`);
  }

  exportTransactions() {
    const data = {
      balance: this.balance,
      transactions: this.transactions,
      exportDate: new Date().toISOString()
    };
    
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `offer_transactions_${new Date().getTime()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    this.showToast('Транзакции экспортированы', 'success');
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
  new WalletPage();
});