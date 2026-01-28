// OFFER/scripts/main.js - ГЛАВНЫЙ ФАЙЛ
console.log('✅ OFFER запущен');

// 1. КОРЗИНА - простейшая версия
window.Cart = {
    items: [],
    
    init: function() {
        // Загружаем из памяти
        try {
            const saved = localStorage.getItem('offer_cart');
            this.items = saved ? JSON.parse(saved) : [];
        } catch (e) {
            this.items = [];
        }
        this.updateCounter();
        console.log('Корзина готова');
    },
    
    add: function(id, name, price, quantity = 1) {
        // Ищем товар
        let found = false;
        for (let i = 0; i < this.items.length; i++) {
            if (this.items[i].id === id) {
                this.items[i].quantity += quantity;
                found = true;
                break;
            }
        }
        
        // Если не нашли - добавляем
        if (!found) {
            this.items.push({
                id: id,
                name: name,
                price: parseFloat(price),
                quantity: quantity
            });
        }
        
        // Сохраняем
        localStorage.setItem('offer_cart', JSON.stringify(this.items));
        this.updateCounter();
        
        // Показываем сообщение
        this.showMessage(`Добавлено: ${name}`);
        
        return this;
    },
    
    updateCounter: function() {
        const total = this.items.reduce((sum, item) => sum + item.quantity, 0);
        
        // Ищем все счетчики на странице
        const counters = document.querySelectorAll('.cart-count, .cart-badge, [data-cart]');
        counters.forEach(el => {
            if (el.tagName === 'SPAN') {
                el.textContent = total;
                el.style.display = total > 0 ? 'inline' : 'none';
            }
        });
        
        return total;
    },
    
    showMessage: function(text) {
        // Просто alert для теста
        alert(text);
    }
};

// 2. ТЕМА (светлая/темная)
function setupTheme() {
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            const html = document.documentElement;
            const isDark = html.getAttribute('data-theme') === 'dark';
            
            if (isDark) {
                html.setAttribute('data-theme', 'light');
                localStorage.setItem('offer_theme', 'light');
            } else {
                html.setAttribute('data-theme', 'dark');
                localStorage.setItem('offer_theme', 'dark');
            }
        });
    }
}

// 3. МОБИЛЬНОЕ МЕНЮ
function setupMobileMenu() {
    const toggleBtn = document.querySelector('.mobile-menu-toggle, #mobileMenuToggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    
    if (toggleBtn && mobileMenu) {
        toggleBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('active');
        });
        
        // Закрытие при клике на ссылку
        document.querySelectorAll('.mobile-menu-link').forEach(link => {
            link.addEventListener('click', function() {
                mobileMenu.classList.remove('active');
            });
        });
    }
}

// 4. КНОПКИ "В КОРЗИНУ" на главной
function setupAddToCartButtons() {
    document.addEventListener('click', function(e) {
        // Если кликнули на кнопку добавления
        const btn = e.target.closest('.add-to-cart-btn, .btn-primary[data-id]');
        if (btn) {
            e.preventDefault();
            
            // Берем данные из кнопки
            const id = btn.getAttribute('data-id') || '1';
            const name = btn.getAttribute('data-name') || 'Товар';
            const price = btn.getAttribute('data-price') || '1000';
            
            // Добавляем в корзину
            Cart.add(id, name, price);
            
            // Меняем иконку на секунду
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i>';
            btn.style.background = '#22c55e';
            
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.style.background = '';
            }, 1000);
        }
    });
}

// 5. ПОДСВЕТКА АКТИВНОЙ СТРАНИЦЫ
function highlightActivePage() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    document.querySelectorAll('.nav-link, .mobile-menu-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href && currentPage.includes(href.replace('.html', ''))) {
            link.classList.add('active');
        }
    });
}

// 6. ПОИСК (простой)
function setupSearch() {
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = this.value.trim();
                if (query) {
                    window.location.href = `market.html?search=${encodeURIComponent(query)}`;
                }
            }
        });
    }
}

// 7. ГЛАВНАЯ ИНИЦИАЛИЗАЦИЯ
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Страница загружена');
    
    // Запускаем корзину
    Cart.init();
    
    // Запускаем все функции
    setupTheme();
    setupMobileMenu();
    setupAddToCartButtons();
    highlightActivePage();
    setupSearch();
    
    // Анимации при скролле
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    });
    
    document.querySelectorAll('.scroll-animate').forEach(el => {
        observer.observe(el);
    });
    
    console.log('✅ Все системы готовы');
});

// 8. ЧАТ (если есть)
window.addEventListener('load', function() {
    const chatToggle = document.getElementById('chatToggle');
    const chatWindow = document.getElementById('chatWindow');
    
    if (chatToggle && chatWindow) {
        chatToggle.addEventListener('click', function() {
            chatWindow.classList.toggle('active');
        });
        
        const chatClose = document.getElementById('chatClose');
        if (chatClose) {
            chatClose.addEventListener('click', function() {
                chatWindow.classList.remove('active');
            });
        }
    }
});