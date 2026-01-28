// scripts/pages/profile-page.js
class ProfilePage {
    constructor() {
        this.init();
    }

    init() {
        this.loadUserData();
        this.setupTabs();
        this.loadOrders();
        this.setupEventListeners();
    }

    async loadUserData() {
        try {
            // Симуляция загрузки данных пользователя
            const userData = {
                name: 'Алексей Иванов',
                email: 'alex@example.com',
                joinDate: '15.03.2023',
                avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80',
                stats: {
                    purchases: 47,
                    sales: 23,
                    rating: 4.8,
                    balance: 12500
                }
            };

            this.updateProfileUI(userData);
        } catch (error) {
            console.error('Ошибка загрузки данных пользователя:', error);
        }
    }

    updateProfileUI(userData) {
        // Обновляем данные на странице
        document.querySelector('.profile-name').textContent = userData.name;
        document.querySelector('.profile-email').textContent = userData.email;
        document.querySelector('.profile-avatar').src = userData.avatar;
        
        // Обновляем статистику
        const stats = document.querySelectorAll('.stat-value');
        if (stats[0]) stats[0].textContent = userData.stats.purchases;
        if (stats[1]) stats[1].textContent = userData.stats.sales;
        if (stats[2]) stats[2].textContent = userData.stats.rating;
        if (stats[3]) stats[3].textContent = userData.stats.balance.toLocaleString('ru-RU') + ' ₽';
    }

    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Убираем активный класс у всех кнопок и контента
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));

                // Добавляем активный класс текущей кнопке
                btn.classList.add('active');

                // Показываем соответствующий контент
                const tabId = btn.dataset.tab;
                const tabContent = document.getElementById(`${tabId}-tab`);
                if (tabContent) {
                    tabContent.classList.add('active');
                }
            });
        });
    }

    async loadOrders() {
        try {
            // Симуляция загрузки заказов
            const orders = [
                {
                    id: 'ORD-001',
                    product: 'Буст до Radiant',
                    seller: 'ProBooster',
                    price: '4,999 ₽',
                    date: '25.01.2024',
                    status: 'completed'
                },
                {
                    id: 'ORD-002',
                    product: '1M золота WoW',
                    seller: 'GoldMaster',
                    price: '2,499 ₽',
                    date: '24.01.2024',
                    status: 'pending'
                },
                {
                    id: 'ORD-003',
                    product: 'Аккаунт CS2 Global Elite',
                    seller: 'CS2Pro',
                    price: '24,999 ₽',
                    date: '20.01.2024',
                    status: 'cancelled'
                }
            ];

            this.renderOrders(orders);
        } catch (error) {
            console.error('Ошибка загрузки заказов:', error);
        }
    }

    renderOrders(orders) {
        const ordersList = document.querySelector('.orders-list');
        if (!ordersList) return;

        ordersList.innerHTML = orders.map(order => `
            <div class="order-item">
                <div class="order-info">
                    <div class="order-icon">
                        <i class="fas fa-box"></i>
                    </div>
                    <div>
                        <h3>${order.product}</h3>
                        <p>Продавец: ${order.seller} • ${order.date}</p>
                        <span class="order-status status-${order.status}">
                            ${this.getStatusText(order.status)}
                        </span>
                    </div>
                </div>
                <div class="order-actions">
                    <div class="order-price">${order.price}</div>
                    <div class="order-buttons">
                        <button class="btn btn-sm btn-outline" onclick="window.appRouter.navigate('/seller')">
                            <i class="fas fa-store"></i>
                        </button>
                        <button class="btn btn-sm btn-primary" onclick="window.appRouter.navigate('/checkout')">
                            <i class="fas fa-redo"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    getStatusText(status) {
        const statusMap = {
            'completed': 'Завершен',
            'pending': 'В обработке',
            'cancelled': 'Отменен'
        };
        return statusMap[status] || status;
    }

    setupEventListeners() {
        // Смена аватара
        const avatarBtn = document.querySelector('.avatar-change-btn');
        if (avatarBtn) {
            avatarBtn.addEventListener('click', () => {
                this.changeAvatar();
            });
        }

        // Выход из аккаунта
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }
    }

    changeAvatar() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    document.querySelector('.profile-avatar').src = e.target.result;
                    this.showToast('Аватар успешно обновлен!', 'success');
                };
                reader.readAsDataURL(file);
            }
        };
        
        input.click();
    }

    logout() {
        if (confirm('Вы уверены, что хотите выйти?')) {
            localStorage.removeItem('userToken');
            window.appRouter.navigate('/login');
        }
    }

    showToast(message, type = 'info') {
        // Создаем тост
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">&times;</button>
        `;

        document.body.appendChild(toast);

        // Анимация появления
        setTimeout(() => toast.classList.add('show'), 10);

        // Автоудаление
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);

        // Закрытие по клику
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        });
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new ProfilePage();
});