// scripts/router-debug.js
class Router {
    constructor() {
        console.log('🚀 Router constructor запущен');
        console.log('📍 Текущий URL:', window.location.href);
        console.log('📍 Текущий pathname:', window.location.pathname);
        
        this.routes = {};
        this.init();
    }

    init() {
        console.log('🔧 Инициализация роутера...');
        
        // Определяем маршруты - САМЫЕ ПРОСТЫЕ ПУТИ
        this.routes = {
            '/': 'index.html',
            '/market': 'pages/market.html',
            '/cart': 'pages/cart.html',
            '/profile': 'pages/profile.html',
            '/orders': 'pages/orders.html',
            '/login': 'pages/login.html',
            '/register': 'pages/register.html'
        };
        
        console.log('🗺️ Маршруты установлены:', this.routes);

        // Загружаем навбар
        this.loadNavbar();
        
        // Обработка кликов
        this.setupLinkHandlers();
        
        // Обработка навигации браузера
        window.addEventListener('popstate', () => {
            console.log('🔙 Popstate событие');
            this.navigate(window.location.pathname, false);
        });

        // Загружаем текущую страницу
        const currentPath = window.location.pathname;
        console.log('📌 Загружаем текущую страницу:', currentPath);
        this.navigate(currentPath, false);
    }

    async loadNavbar() {
        try {
            console.log('🔄 Пробуем загрузить navbar...');
            
            // Пробуем разные пути
            const pathsToTry = [
                'components/navbar.html',
                '../components/navbar.html',
                './components/navbar.html'
            ];
            
            for (const path of pathsToTry) {
                try {
                    console.log(`🔍 Пробуем путь: ${path}`);
                    const response = await fetch(path);
                    if (response.ok) {
                        const navHTML = await response.text();
                        const navbarElement = document.getElementById('navbar');
                        if (navbarElement) {
                            navbarElement.innerHTML = navHTML;
                            console.log('✅ Navbar успешно загружен из:', path);
                            this.setupNavbarEvents();
                            return;
                        }
                    }
                } catch (err) {
                    console.log(`❌ Не удалось загрузить navbar из ${path}:`, err.message);
                }
            }
            
            console.warn('⚠️ Не удалось загрузить navbar ни из одного пути');
            
        } catch (error) {
            console.error('❌ Ошибка загрузки navbar:', error);
        }
    }

    setupNavbarEvents() {
        console.log('🔧 Настройка событий navbar...');
        
        // Тема
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const isDark = document.body.classList.contains('dark-theme');
                document.body.classList.toggle('dark-theme', !isDark);
                localStorage.setItem('theme', !isDark ? 'dark' : 'light');
            });
            
            const savedTheme = localStorage.getItem('theme') || 'dark';
            document.body.classList.toggle('dark-theme', savedTheme === 'dark');
        }
        
        // Мобильное меню
        const mobileToggle = document.querySelector('.mobile-menu-toggle');
        const mobileMenu = document.querySelector('.mobile-menu');
        if (mobileToggle && mobileMenu) {
            mobileToggle.addEventListener('click', () => {
                mobileMenu.classList.toggle('active');
            });
        }
    }

    setupLinkHandlers() {
        console.log('🔗 Настройка обработчиков ссылок...');
        
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (!link) return;
            
            const href = link.getAttribute('href');
            console.log('🖱️ Клик по ссылке:', href);
            
            // Игнорируем внешние ссылки
            if (!href || 
                href.startsWith('http') || 
                href.startsWith('#') ||
                href.startsWith('mailto:') ||
                href.startsWith('tel:')) {
                return;
            }
            
            e.preventDefault();
            console.log('🔄 Перехватываем навигацию на:', href);
            this.navigate(href);
        });
    }

    async navigate(path, pushState = true) {
        console.log('\n================ НАВИГАЦИЯ ================');
        console.log('📂 Запрошенный путь:', path);
        
        // Нормализуем путь
        if (!path.startsWith('/')) {
            path = '/' + path;
        }
        
        // Убираем .html если есть
        const cleanPath = path.replace('.html', '');
        console.log('📂 Очищенный путь:', cleanPath);
        
        // Получаем файл из маршрутов
        let filePath = this.routes[cleanPath];
        console.log('🗺️ Маршрут из this.routes:', filePath);
        
        if (!filePath && cleanPath !== '/') {
            filePath = `pages${cleanPath}.html`;
            console.log('🔧 Сгенерированный путь:', filePath);
        }
        
        console.log('📄 Будем искать файл:', filePath);
        
        try {
            console.log('⏳ Отправляем fetch запрос...');
            const response = await fetch(filePath);
            console.log('📊 Статус ответа:', response.status, response.statusText);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const html = await response.text();
            console.log('✅ HTML получен, длина:', html.length, 'символов');
            
            // Парсим HTML
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            
            // Находим основной контент
            let newContent = doc.querySelector('main');
            if (!newContent) {
                newContent = doc.body;
                console.log('⚠️ Не найден <main>, используем <body>');
            }
            
            // Заменяем контент
            const oldContent = document.querySelector('main') || document.body;
            console.log('🔄 Заменяем контент...');
            
            // Простая замена без анимации
            oldContent.innerHTML = newContent.innerHTML;
            
            // Обновляем title
            const newTitle = doc.title || 'OFFER';
            document.title = newTitle;
            console.log('📝 Title установлен:', newTitle);
            
            // Обновляем URL
            if (pushState && cleanPath !== window.location.pathname) {
                window.history.pushState({}, '', cleanPath);
                console.log('📌 History обновлен:', cleanPath);
            }
            
            // Загружаем скрипты для страницы
            this.loadPageScripts(cleanPath);
            
            // Обновляем активные ссылки
            this.updateActiveLinks(cleanPath);
            
            // Перезагружаем navbar (на случай если он был в контенте)
            if (cleanPath !== '/') {
                this.loadNavbar();
            }
            
            console.log('🎉 Навигация завершена успешно!');
            console.log('==========================================\n');
            
        } catch (error) {
            console.error('❌ ОШИБКА НАВИГАЦИИ:', error);
            console.error('🔍 Подробности:', {
                path: cleanPath,
                filePath: filePath,
                error: error.message
            });
            
            // Показываем ошибку
            const main = document.querySelector('main') || document.body;
            main.innerHTML = `
                <div class="error-container" style="padding: 50px; text-align: center;">
                    <h1 style="color: #ef4444;">⚠️ Ошибка загрузки</h1>
                    <p>Не удалось загрузить страницу: ${cleanPath}</p>
                    <p><small>${error.message}</small></p>
                    <p>Попробуйте проверить:</p>
                    <ul style="text-align: left; display: inline-block;">
                        <li>Существует ли файл <code>${filePath}</code>?</li>
                        <li>Правильная ли структура папок?</li>
                        <li>Нет ли ошибок в консоли разработчика?</li>
                    </ul>
                    <br>
                    <a href="/" class="btn" style="display: inline-block; padding: 10px 20px; background: #7c3aed; color: white; text-decoration: none; border-radius: 8px;">
                        На главную
                    </a>
                </div>
            `;
            
            console.log('==========================================\n');
        }
    }

    loadPageScripts(path) {
        console.log('📜 Загрузка скриптов для страницы:', path);
        
        const scripts = {
            '/market': 'scripts/pages/market-page.js',
            '/cart': 'scripts/pages/cart-page.js',
            '/profile': 'scripts/pages/profile-page.js'
        };
        
        const scriptPath = scripts[path];
        if (scriptPath) {
            console.log('📜 Найден скрипт:', scriptPath);
            
            // Удаляем старый скрипт
            const oldScript = document.querySelector(`script[src="${scriptPath}"]`);
            if (oldScript) {
                oldScript.remove();
                console.log('🗑️ Старый скрипт удален');
            }
            
            // Загружаем новый
            const script = document.createElement('script');
            script.src = scriptPath;
            script.onload = () => console.log('✅ Скрипт загружен:', scriptPath);
            script.onerror = (e) => console.error('❌ Ошибка загрузки скрипта:', scriptPath, e);
            document.body.appendChild(script);
        } else {
            console.log('📜 Скрипт для этой страницы не указан');
        }
    }

    updateActiveLinks(currentPath) {
        console.log('🔗 Обновление активных ссылок для:', currentPath);
        
        const links = document.querySelectorAll('.nav-link, .mobile-menu-link');
        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPath) {
                link.classList.add('active');
                console.log('✅ Активная ссылка:', href);
            } else {
                link.classList.remove('active');
            }
        });
    }
}

// Запускаем когда страница загрузится
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('📄 DOM загружен, запускаем роутер...');
        window.appRouter = new Router();
    });
} else {
    console.log('📄 DOM уже загружен, запускаем роутер сразу...');
    window.appRouter = new Router();
}