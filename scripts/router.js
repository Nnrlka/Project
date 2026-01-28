// scripts/router.js
class Router {
    constructor() {
        console.log('🚀 Router инициализирован');
        this.routes = {
            '/': 'index.html',
            '/market': 'pages/market.html',
            '/cart': 'pages/cart.html',
            '/profile': 'pages/profile.html',
            '/orders': 'pages/orders.html',
            '/wallet': 'pages/wallet.html',
            '/login': 'pages/login.html',
            '/register': 'pages/register.html',
            '/deals': 'pages/deals.html',
            '/sellers': 'pages/sellers.html',
            '/support': 'pages/support.html',
            '/rules': 'pages/rules.html',
            '/tutorial': 'pages/tutorial.html',
            '/seller': 'pages/seller.html',
            '/checkout': 'pages/checkout.html',
            '/404': 'pages/404.html'
        };
        this.init();
    }

    init() {
        // Обработка кликов по ссылкам
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (!link) return;
            
            const href = link.getAttribute('href');
            
            // Игнорируем внешние ссылки и якоря
            if (!href || href.startsWith('http') || href.startsWith('#') || 
                href.startsWith('mailto:') || href.startsWith('tel:')) {
                return;
            }
            
            e.preventDefault();
            this.navigate(href);
        });

        // Обработка кнопок браузера "Назад/Вперед"
        window.addEventListener('popstate', () => {
            this.navigate(window.location.pathname, false);
        });

        // Загружаем начальную страницу
        this.navigate(window.location.pathname, false);
    }

    async navigate(path, pushState = true) {
        console.log('📍 Навигация на:', path);
        
        // Нормализуем путь
        if (!path.startsWith('/')) {
            path = '/' + path;
        }
        
        const cleanPath = path.replace('.html', '');
        const filePath = this.routes[cleanPath];
        
        if (!filePath) {
            console.error('❌ Маршрут не найден:', cleanPath);
            this.show404();
            return;
        }
        
        try {
            // Показываем загрузку
            this.showLoader();
            
            // Загружаем HTML
            const response = await fetch(filePath);
            if (!response.ok) throw new Error('Страница не найдена');
            
            const html = await response.text();
            
            // Парсим HTML
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            
            // Находим основной контент
            const newContent = doc.querySelector('main') || doc.body;
            const main = document.querySelector('main');
            
            if (main) {
                // Анимация перехода
                main.style.opacity = '0';
                
                setTimeout(() => {
                    main.innerHTML = newContent.innerHTML;
                    main.style.opacity = '1';
                    
                    // Обновляем title
                    document.title = doc.title || 'OFFER';
                    
                    // Обновляем URL
                    if (pushState) {
                        window.history.pushState({}, '', cleanPath);
                    }
                    
                    // Инициализируем скрипты для страницы
                    this.initPageScripts(cleanPath);
                    
                    // Инициализируем анимации
                    this.initScrollAnimations();
                    
                    // Скрываем loader
                    this.hideLoader();
                }, 300);
            }
            
        } catch (error) {
            console.error('❌ Ошибка загрузки:', error);
            this.show404();
            this.hideLoader();
        }
    }

    initPageScripts(path) {
        const scripts = {
            '/market': 'scripts/pages/market-page.js',
            '/cart': 'scripts/pages/cart-page.js',
            '/profile': 'scripts/pages/profile-page.js',
            '/seller': 'scripts/pages/seller-page.js',
            '/checkout': 'scripts/pages/checkout-page.js',
            '/wallet': 'scripts/pages/wallet-page.js',
            '/orders': 'scripts/pages/orders-page.js'
        };
        
        const scriptPath = scripts[path];
        if (scriptPath) {
            const script = document.createElement('script');
            script.src = scriptPath;
            script.type = 'module';
            document.body.appendChild(script);
        }
    }

    initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });
        
        document.querySelectorAll('.scroll-animate').forEach(el => {
            observer.observe(el);
        });
    }

    showLoader() {
        let loader = document.getElementById('pageLoader');
        if (!loader) {
            loader = document.createElement('div');
            loader.id = 'pageLoader';
            loader.className = 'page-loader';
            loader.innerHTML = `
                <div class="loader-content">
                    <div class="spinner"></div>
                    <p>Загрузка...</p>
                </div>
            `;
            document.body.appendChild(loader);
        }
        loader.style.display = 'flex';
    }

    hideLoader() {
        const loader = document.getElementById('pageLoader');
        if (loader) {
            loader.style.display = 'none';
        }
    }

    show404() {
        const main = document.querySelector('main');
        if (main) {
            main.innerHTML = `
                <div class="error-container">
                    <h1>404</h1>
                    <p>Страница не найдена</p>
                    <a href="/" class="btn btn-primary">На главную</a>
                </div>
            `;
        }
    }
}

// Запуск роутера
document.addEventListener('DOMContentLoaded', () => {
    window.router = new Router();
});