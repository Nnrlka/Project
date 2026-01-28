// scripts/pages/tutorial-page.js
class TutorialPage {
  constructor() {
    this.steps = [];
    this.faq = [];
    this.init();
  }

  init() {
    this.loadTutorialData();
    this.setupProgressTracker();
    this.setupVideoPlayer();
    this.setupFAQ();
    this.setupEventListeners();
    this.initScrollAnimations();
  }

  async loadTutorialData() {
    try {
      const data = await this.fetchTutorialData();
      this.steps = data.steps;
      this.faq = data.faq;
      
      this.renderSteps();
      this.renderFAQ();
    } catch (error) {
      console.error('Ошибка загрузки туториала:', error);
    }
  }

  async fetchTutorialData() {
    return {
      steps: [
        {
          id: 'step-1',
          title: 'Подготовка к продажам',
          subtitle: 'Настройте аккаунт для успешных продаж',
          icon: 'fas fa-user-check',
          content: `
            <div class="step-content">
              <h4>Что нужно сделать:</h4>
              <ul>
                <li>✅ Подтвердите email и телефон</li>
                <li>✅ Настройте двухфакторную аутентификацию</li>
                <li>✅ Заполните профиль продавца</li>
                <li>✅ Подготовьте портфолио (скриншоты, видео)</li>
              </ul>
              
              <div class="tip">
                <i class="fas fa-lightbulb"></i>
                <strong>Совет:</strong> Добавьте реальное фото в профиль — это повышает доверие на 40%
              </div>
            </div>
          `,
          video: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          stats: {
            time: '5 минут',
            importance: 'Высокая'
          }
        },
        // Добавьте больше шагов
      ],
      faq: [
        {
          question: 'Сколько комиссия?',
          answer: 'Комиссия зависит от категории: 5% для услуг, 8% для товаров, 10% для аккаунтов.'
        }
      ]
    };
  }

  renderSteps() {
    const container = document.querySelector('.tutorial-steps');
    if (!container) return;

    container.innerHTML = this.steps.map((step, index) => `
      <div class="step-card scroll-animate" id="${step.id}">
        <div class="step-header">
          <div class="step-number">${(index + 1).toString().padStart(2, '0')}</div>
          <div>
            <h3>${step.title}</h3>
            <p class="step-subtitle">${step.subtitle}</p>
          </div>
          <i class="${step.icon} step-icon"></i>
        </div>
        
        <div class="step-body">
          ${step.content}
          
          ${step.video ? `
            <div class="step-video">
              <div class="video-wrapper">
                <iframe src="${step.video}" 
                        frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowfullscreen>
                </iframe>
              </div>
            </div>
          ` : ''}
          
          <div class="step-stats">
            <div class="stat">
              <i class="fas fa-clock"></i>
              <span>Время: ${step.stats.time}</span>
            </div>
            <div class="stat">
              <i class="fas fa-star"></i>
              <span>Важность: ${step.stats.importance}</span>
            </div>
          </div>
          
          <div class="step-actions">
            ${index > 0 ? `
              <button class="btn btn-outline prev-step" data-target="${this.steps[index - 1].id}">
                <i class="fas fa-arrow-left"></i> Назад
              </button>
            ` : ''}
            
            <button class="btn btn-primary complete-step" data-step="${step.id}">
              <i class="fas fa-check"></i> Шаг выполнен
            </button>
            
            ${index < this.steps.length - 1 ? `
              <button class="btn btn-outline next-step" data-target="${this.steps[index + 1].id}">
                Далее <i class="fas fa-arrow-right"></i>
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `).join('');

    this.setupStepActions();
  }

  setupStepActions() {
    // Кнопки навигации
    document.querySelectorAll('.prev-step, .next-step').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.target;
        this.scrollToStep(targetId);
      });
    });
    
    // Отметка выполнения шага
    document.querySelectorAll('.complete-step').forEach(btn => {
      btn.addEventListener('click', () => {
        const stepId = btn.dataset.step;
        this.completeStep(stepId);
      });
    });
  }

  scrollToStep(stepId) {
    const step = document.getElementById(stepId);
    if (!step) return;

    const headerOffset = 80;
    const elementPosition = step.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }

  completeStep(stepId) {
    const btn = document.querySelector(`.complete-step[data-step="${stepId}"]`);
    if (!btn) return;
    
    // Сохраняем прогресс
    const progress = JSON.parse(localStorage.getItem('tutorial_progress') || '{}');
    progress[stepId] = new Date().toISOString();
    localStorage.setItem('tutorial_progress', JSON.stringify(progress));
    
    // Обновляем кнопку
    btn.innerHTML = '<i class="fas fa-check-double"></i> Выполнено';
    btn.classList.remove('btn-primary');
    btn.classList.add('btn-success');
    btn.disabled = true;
    
    // Обновляем трекер прогресса
    this.updateProgressTracker();
    
    this.showToast('Шг выполнен!', 'success');
  }

  setupProgressTracker() {
    const progressBar = document.querySelector('.progress-bar');
    const progressText = document.querySelector('.progress-text');
    
    if (!progressBar || !progressText) return;
    
    this.updateProgressTracker();
    
    // Обновляем прогресс при скролле
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.updateProgressTracker();
        }
      });
    });
    
    observer.observe(progressBar);
  }

  updateProgressTracker() {
    const progress = JSON.parse(localStorage.getItem('tutorial_progress') || '{}');
    const completed = Object.keys(progress).length;
    const total = this.steps.length;
    const percentage = Math.round((completed / total) * 100);
    
    const progressBar = document.querySelector('.progress-fill');
    const progressText = document.querySelector('.progress-text');
    
    if (progressBar) {
      progressBar.style.width = `${percentage}%`;
    }
    
    if (progressText) {
      progressText.textContent = `Прогресс: ${completed}/${total} шагов (${percentage}%)`;
    }
    
    // Показываем достижения
    if (percentage === 100) {
      this.showAchievement();
    }
  }

  setupVideoPlayer() {
    const videoContainers = document.querySelectorAll('.video-wrapper');
    
    videoContainers.forEach(container => {
      const iframe = container.querySelector('iframe');
      if (!iframe) return;
      
      // Ленивая загрузка видео
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const src = iframe.dataset.src;
            if (src) {
              iframe.src = src;
            }
            observer.unobserve(entry.target);
          }
        });
      });
      
      observer.observe(container);
    });
  }

  renderFAQ() {
    const container = document.querySelector('.faq-list');
    if (!container) return;

    container.innerHTML = this.faq.map((item, index) => `
      <div class="faq-item scroll-animate" style="animation-delay: ${index * 0.1}s">
        <div class="faq-question">
          <span>${item.question}</span>
          <i class="fas fa-chevron-down"></i>
        </div>
        <div class="faq-answer">
          <p>${item.answer}</p>
        </div>
      </div>
    `).join('');

    this.setupFAQToggle();
  }

  setupFAQToggle() {
    document.querySelectorAll('.faq-question').forEach(question => {
      question.addEventListener('click', () => {
        const item = question.parentElement;
        item.classList.toggle('active');
        
        const icon = question.querySelector('i');
        if (item.classList.contains('active')) {
          icon.className = 'fas fa-chevron-up';
        } else {
          icon.className = 'fas fa-chevron-down';
        }
      });
    });
  }

  setupEventListeners() {
    // Кнопка "Начать продавать"
    const startBtn = document.querySelector('.start-selling-btn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.startSelling();
      });
    }
    
    // Кнопка скачивания PDF
    const downloadBtn = document.querySelector('.download-guide');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        this.downloadGuide();
      });
    }
    
    // Форма вопросов
    const questionForm = document.querySelector('.question-form');
    if (questionForm) {
      questionForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.submitQuestion();
      });
    }
  }

  startSelling() {
    const user = JSON.parse(localStorage.getItem('offer_user'));
    
    if (!user) {
      this.showModal('Для начала продаж необходимо войти в аккаунт', [
        {
          text: 'Войти',
          action: () => window.location.href = 'login.html',
          className: 'btn-primary'
        },
        {
          text: 'Зарегистрироваться',
          action: () => window.location.href = 'register.html',
          className: 'btn-outline'
        }
      ]);
      return;
    }
    
    // Проверяем прогресс туториала
    const progress = JSON.parse(localStorage.getItem('tutorial_progress') || '{}');
    const completed = Object.keys(progress).length;
    const total = this.steps.length;
    
    if (completed < total * 0.5) { // Менее 50% выполнено
      this.showModal(`Рекомендуем завершить туториал (${completed}/${total} шагов)`, [
        {
          text: 'Продолжить туториал',
          action: () => this.scrollToStep(this.steps[completed].id),
          className: 'btn-primary'
        },
        {
          text: 'Начать продавать',
          action: () => window.location.href = 'market.html?action=sell',
          className: 'btn-outline'
        }
      ]);
    } else {
      window.location.href = 'market.html?action=sell';
    }
  }

  downloadGuide() {
    // Создаем PDF контент
    const guideContent = `
      # Руководство продавца OFFER
      
      ## Шаги для успешных продаж:
      
      ${this.steps.map((step, index) => `
        ### Шаг ${index + 1}: ${step.title}
        ${step.subtitle}
        
        ${step.content.replace(/<[^>]*>/g, '')}
      `).join('\n\n')}
      
      ## FAQ
      ${this.faq.map(item => `
        ### ${item.question}
        ${item.answer}
      `).join('\n\n')}
      
      ---
      © ${new Date().getFullYear()} OFFER Marketplace
    `;
    
    // В реальности здесь был бы запрос к серверу для генерации PDF
    const blob = new Blob([guideContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `offer_seller_guide_${new Date().getTime()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    this.showToast('Руководство скачивается...', 'success');
  }

  submitQuestion() {
    const form = document.querySelector('.question-form');
    if (!form) return;
    
    const formData = new FormData(form);
    const question = formData.get('question');
    
    if (!question.trim()) {
      this.showToast('Введите вопрос', 'error');
      return;
    }
    
    // В реальности - отправка на сервер
    setTimeout(() => {
      form.reset();
      this.showToast('Вопрос отправлен! Мы ответим в течение 24 часов.', 'success');
    }, 1000);
  }

  showAchievement() {
    const achievement = document.createElement('div');
    achievement.className = 'achievement-notification';
    achievement.innerHTML = `
      <div class="achievement-content">
        <div class="achievement-icon">
          <i class="fas fa-trophy"></i>
        </div>
        <div>
          <h3>🎉 Поздравляем!</h3>
          <p>Вы завершили все шаги туториала</p>
        </div>
        <button class="achievement-close">&times;</button>
      </div>
    `;
    
    document.body.appendChild(achievement);
    
    // Анимация появления
    setTimeout(() => {
      achievement.classList.add('show');
    }, 1000);
    
    // Закрытие
    achievement.querySelector('.achievement-close').addEventListener('click', () => {
      achievement.classList.remove('show');
      setTimeout(() => achievement.remove(), 300);
    });
    
    // Авто-закрытие через 10 секунд
    setTimeout(() => {
      if (achievement.parentNode) {
        achievement.classList.remove('show');
        setTimeout(() => achievement.remove(), 300);
      }
    }, 10000);
  }

  showModal(message, buttons = []) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-message">${message}</div>
        <div class="modal-buttons">
          ${buttons.map(btn => `
            <button class="btn ${btn.className}" data-action="${btn.text}">
              ${btn.text}
            </button>
          `).join('')}
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Обработка кнопок
    modal.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const button = buttons.find(b => b.text === btn.dataset.action);
        if (button && button.action) {
          button.action();
        }
        modal.remove();
      });
    });
    
    // Закрытие по клику вне модалки
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          
          // Дополнительные анимации для шагов
          if (entry.target.classList.contains('step-card')) {
            setTimeout(() => {
              entry.target.style.opacity = '1';
              entry.target.style.transform = 'translateY(0)';
            }, entry.target.dataset.index * 100);
          }
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.scroll-animate').forEach((el, index) => {
      el.dataset.index = index;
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
  new TutorialPage();
});