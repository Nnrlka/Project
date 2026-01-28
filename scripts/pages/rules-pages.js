// scripts/pages/rules-page.js
class RulesPage {
  constructor() {
    this.rules = [];
    this.init();
  }

  init() {
    this.loadRules();
    this.setupNavigation();
    this.setupSearch();
    this.setupScrollSpy();
    this.initScrollAnimations();
  }

  async loadRules() {
    try {
      this.rules = await this.fetchRules();
      this.renderRules();
    } catch (error) {
      console.error('Ошибка загрузки правил:', error);
    }
  }

  async fetchRules() {
    return {
      general: {
        title: 'Общие правила',
        content: [
          {
            id: 'general-1',
            title: 'Регистрация',
            text: 'Для использования площадки необходима регистрация. Один пользователь — один аккаунт.',
            important: true
          },
          {
            id: 'general-2',
            title: 'Возрастные ограничения',
            text: 'Пользователи младше 18 лет могут использовать площадку только с согласия родителей.'
          }
        ]
      },
      buyers: {
        title: 'Для покупателей',
        content: [
          {
            id: 'buyers-1',
            title: 'Оплата товаров',
            text: 'Оплата производится через защищенную систему. Средства блокируются до подтверждения получения товара.',
            important: true
          }
        ]
      },
      sellers: {
        title: 'Для продавцов',
        content: [
          {
            id: 'sellers-1',
            title: 'Требования к товарам',
            text: 'Запрещена продажа запрещенных товаров и услуг.',
            important: true
          }
        ]
      }
    };
  }

  renderRules() {
    const container = document.querySelector('.rules-content');
    if (!container) return;

    container.innerHTML = Object.entries(this.rules).map(([key, section]) => `
      <section id="${key}" class="rule-section scroll-animate">
        <h2>${section.title}</h2>
        ${section.content.map(rule => `
          <div class="rule-item" id="${rule.id}">
            <h4>${rule.title} ${rule.important ? '<span class="rule-important">❗ Важно</span>' : ''}</h4>
            <p>${rule.text}</p>
            ${rule.note ? `<div class="rule-note">💡 ${rule.note}</div>` : ''}
          </div>
        `).join('')}
      </section>
    `).join('');

    // Добавляем систему Escrow
    this.addEscrowSection();
  }

  addEscrowSection() {
    const container = document.querySelector('.rules-content');
    if (!container) return;

    const escrowHTML = `
      <div class="escrow-explainer glass-card scroll-animate">
        <h3><i class="fas fa-lock"></i> Как работает защита сделок (Escrow)</h3>
        <p>Мы используем систему Escrow для защиты всех транзакций:</p>
        
        <div class="escrow-steps">
          <div class="escrow-step">
            <div class="step-number">1</div>
            <div class="step-content">
              <h4>Покупатель оплачивает товар</h4>
              <p>Деньги замораживаются на защищенном счете Offer</p>
            </div>
          </div>
          
          <div class="escrow-step">
            <div class="step-number">2</div>
            <div class="step-content">
              <h4>Продавец выполняет обязательства</h4>
              <p>Передает товар, услугу или выполняет работу</p>
            </div>
          </div>
          
          <div class="escrow-step">
            <div class="step-number">3</div>
            <div class="step-content">
              <h4>Покупатель подтверждает получение</h4>
              <p>Или открывает спор в течение 24 часов</p>
            </div>
          </div>
          
          <div class="escrow-step">
            <div class="step-number">4</div>
            <div class="step-content">
              <h4>Деньги переводятся продавцу</h4>
              <p>За вычетом комиссии площадки (5-10%)</p>
            </div>
          </div>
        </div>
        
        <div class="escrow-stats">
          <div class="stat">
            <div class="stat-value">99.7%</div>
            <div class="stat-label">успешных сделок</div>
          </div>
          <div class="stat">
            <div class="stat-value">24 часа</div>
            <div class="stat-label">гарантия возврата</div>
          </div>
          <div class="stat">
            <div class="stat-value">0 ₽</div>
            <div class="stat-label">скрытых комиссий</div>
          </div>
        </div>
      </div>
    `;

    container.insertAdjacentHTML('beforeend', escrowHTML);
  }

  setupNavigation() {
    const tocLinks = document.querySelectorAll('.rules-toc a');
    
    tocLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').substring(1);
        this.scrollToSection(targetId);
      });
    });
  }

  scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return;

    const headerOffset = 80;
    const elementPosition = section.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }

  setupSearch() {
    const searchInput = document.querySelector('.rules-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      this.searchRules(query);
    });
  }

  searchRules(query) {
    if (!query.trim()) {
      // Показать все правила
      document.querySelectorAll('.rule-item, .rule-section').forEach(el => {
        el.style.display = 'block';
        el.style.opacity = '1';
      });
      return;
    }

    let foundAny = false;
    
    document.querySelectorAll('.rule-item').forEach(item => {
      const title = item.querySelector('h4').textContent.toLowerCase();
      const text = item.querySelector('p').textContent.toLowerCase();
      
      if (title.includes(query) || text.includes(query)) {
        item.style.display = 'block';
        item.style.opacity = '1';
        item.style.background = 'rgba(99, 102, 241, 0.1)';
        
        // Показать родительскую секцию
        const section = item.closest('.rule-section');
        if (section) {
          section.style.display = 'block';
          section.style.opacity = '1';
        }
        
        foundAny = true;
      } else {
        item.style.display = 'none';
        item.style.opacity = '0.5';
        item.style.background = 'none';
      }
    });

    // Подсветка результатов
    this.highlightText(query);
    
    // Показать/скрыть сообщение о результатах
    this.showSearchResults(foundAny, query);
  }

  highlightText(query) {
    // Снимаем предыдущее выделение
    document.querySelectorAll('.highlight').forEach(el => {
      el.outerHTML = el.innerHTML;
    });

    if (!query.trim()) return;

    const walker = document.createTreeWalker(
      document.querySelector('.rules-content'),
      NodeFilter.SHOW_TEXT,
      null,
      false
    );

    const nodes = [];
    let node;
    while (node = walker.nextNode()) {
      if (node.textContent.toLowerCase().includes(query)) {
        nodes.push(node);
      }
    }

    nodes.forEach(node => {
      const span = document.createElement('span');
      span.className = 'highlight';
      span.style.backgroundColor = 'rgba(255, 193, 7, 0.3)';
      span.style.padding = '2px 4px';
      span.style.borderRadius = '4px';
      
      const text = node.textContent;
      const regex = new RegExp(`(${query})`, 'gi');
      const newText = text.replace(regex, '<span class="highlight">$1</span>');
      
      const temp = document.createElement('div');
      temp.innerHTML = newText;
      
      node.parentNode.replaceChild(temp.firstChild, node);
    });
  }

  showSearchResults(found, query) {
    let resultsEl = document.querySelector('.search-results');
    
    if (!resultsEl) {
      resultsEl = document.createElement('div');
      resultsEl.className = 'search-results';
      document.querySelector('.rules-content').prepend(resultsEl);
    }

    if (!found && query.trim()) {
      resultsEl.innerHTML = `
        <div class="no-results">
          <i class="fas fa-search"></i>
          <h3>Ничего не найдено</h3>
          <p>Попробуйте изменить запрос или посмотрите другие разделы</p>
        </div>
      `;
      resultsEl.style.display = 'block';
    } else if (found) {
      const count = document.querySelectorAll('.rule-item[style*="block"]').length;
      resultsEl.innerHTML = `
        <div class="found-results">
          <i class="fas fa-check-circle"></i>
          <span>Найдено ${count} правил по запросу "${query}"</span>
        </div>
      `;
      resultsEl.style.display = 'block';
    } else {
      resultsEl.style.display = 'none';
    }
  }

  setupScrollSpy() {
    const sections = document.querySelectorAll('.rule-section');
    const tocLinks = document.querySelectorAll('.rules-toc a');
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          
          // Обновляем активную ссылку в TOC
          tocLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
          
          // Добавляем анимацию
          entry.target.classList.add('active');
        }
      });
    }, {
      threshold: 0.2,
      rootMargin: '-20% 0px -60% 0px'
    });

    sections.forEach(section => {
      observer.observe(section);
    });
  }

  initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          
          // Анимация для шагов Escrow
          if (entry.target.classList.contains('escrow-step')) {
            setTimeout(() => {
              entry.target.style.opacity = '1';
              entry.target.style.transform = 'translateY(0)';
            }, 100);
          }
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.scroll-animate, .escrow-step').forEach(el => {
      observer.observe(el);
    });
  }

  // Дополнительные функции
  setupPrint() {
    const printBtn = document.querySelector('.print-rules');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        window.print();
      });
    }
  }

  setupAgreementCheck() {
    const agreementBtn = document.querySelector('.agree-btn');
    if (agreementBtn) {
      agreementBtn.addEventListener('click', () => {
        const user = JSON.parse(localStorage.getItem('offer_user'));
        
        if (!user) {
          this.showToast('Для подтверждения необходимо войти в аккаунт', 'error');
          return;
        }

        localStorage.setItem('offer_rules_agreed', new Date().toISOString());
        this.showToast('Соглашение принято!', 'success');
        
        // Обновляем кнопку
        agreementBtn.innerHTML = '<i class="fas fa-check"></i> Принято';
        agreementBtn.disabled = true;
      });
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
  new RulesPage();
});