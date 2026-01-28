// ==================== ГЛАВНЫЙ МОДУЛЬ КОРЗИНЫ ====================
// Этот файл управляет всей корзиной. Он один для всего сайта.

const Cart = {
    // Настройки
    STORAGE_KEY: 'offer_cart_v1',
    
    // Товары в корзине
    items: [],
    
    // ИНИЦИАЛИЗАЦИЯ - запускается автоматически
    init() {
        this.loadFromStorage();
        this.updateCartCounterEverywhere();
        console.log('[Cart] Система корзины готова');
        return this;
    },
    
    // ЗАГРУЗИТЬ из памяти браузера
    loadFromStorage() {
        try {
            const saved = localStorage.getItem(this.STORAGE_KEY);
            this.items = saved ? JSON.parse(saved) : [];
        } catch (e) {
            this.items = [];
            console.error('[Cart] Ошибка загрузки корзины:', e);
        }
        return this.items;
    },
    
    // СОХРАНИТЬ в память браузера
    saveToStorage() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items));
            this.updateCartCounterEverywhere();
        } catch (e) {
            console.error('[Cart] Ошибка сохранения корзины:', e);
        }
        return this;
    },
    
    // ДОБАВИТЬ ТОВАР (основная функция)
    add(productId, productName, price, quantity = 1, image = '') {
        // Проверяем, есть ли уже такой товар
        const existingIndex = this.items.findIndex(item => item.id === productId);
        
        if (existingIndex >= 0) {
            // Увеличиваем количество
            this.items[existingIndex].quantity += quantity;
        } else {
            // Добавляем новый товар
            this.items.push({
                id: productId,
                name: productName,
                price: parseFloat(price),
                quantity: quantity,
                image: image,
                addedAt: new Date().toISOString()
            });
        }
        
        this.saveToStorage();
        
        // Показываем уведомление
        this.showNotification(`Добавлено: ${productName}`);
        
        return this;
    },
    
    // УДАЛИТЬ ТОВАР
    remove(productId, quantity = 1) {
        const itemIndex = this.items.findIndex(item => item.id === productId);
        
        if (itemIndex >= 0) {
            if (this.items[itemIndex].quantity <= quantity) {
                // Удаляем полностью
                this.items.splice(itemIndex, 1);
            } else {
                // Уменьшаем количество
                this.items[itemIndex].quantity -= quantity;
            }
            this.saveToStorage();
        }
        return this;
    },
    
    // ПОЛНОСТЬЮ ОЧИСТИТЬ
    clear() {
        this.items = [];
        this.saveToStorage();
        this.showNotification('Корзина очищена');
        return this;
    },
    
    // ПОЛУЧИТЬ ВСЕ ТОВАРЫ
    getAll() {
        return [...this.items]; // Возвращаем копию
    },
    
    // ПОЛУЧИТЬ ОБЩЕЕ КОЛИЧЕСТВО
    getTotalCount() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    },
    
    // ПОЛУЧИТЬ ОБЩУЮ СТОИМОСТЬ
    getTotalPrice() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    
    // ПРОВЕРИТЬ, ЕСТЬ ЛИ ТОВАР В КОРЗИНЕ
    hasItem(productId) {
        return this.items.some(item => item.id === productId);
    },
    
    // ОБНОВИТЬ СЧЁТЧИК ВО ВСЕХ МЕСТАХ
    updateCartCounterEverywhere() {
        const total = this.getTotalCount();
        
        // 1. В шапке сайта (ищем все элементы счётчика)
        const counters = document.querySelectorAll('.cart-counter, [data-cart-counter]');
        counters.forEach(el => {
            el.textContent = total;
            el.style.display = total > 0 ? 'inline-block' : 'none';
        });
        
        // 2. В заголовке страницы
        document.title = total > 0 ? 
            `(${total}) OFFER - Маркетплейс` : 
            'OFFER - Маркетплейс';
            
        // 3. Отправляем событие для других скриптов
        document.dispatchEvent(new CustomEvent('cart:updated', {
            detail: { items: this.items, total: total }
        }));
    },
    
    // ПОКАЗАТЬ УВЕДОМЛЕНИЕ
    showNotification(message) {
        // Создаём уведомление
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.innerHTML = `
            <span>✓ ${message}</span>
            <a href="cart.html">Перейти в корзину</a>
        `;
        
        // Стили
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #2ed573;
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            gap: 15px;
            z-index: 9999;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            animation: slideIn 0.3s ease;
        `;
        
        // Добавляем на страницу
        document.body.appendChild(notification);
        
        // Удаляем через 3 секунды
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
};

// Автоматически запускаем при загрузке
Cart.init();

// Делаем глобально доступным
window.Cart = Cart;

// Стили для анимации уведомления
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    .cart-counter {
        background: #ff4757;
        color: white;
        border-radius: 50%;
        min-width: 20px;
        height: 20px;
        font-size: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0 5px;
        margin-left: 5px;
        vertical-align: top;
    }
`;
document.head.appendChild(style);

console.log('[Cart] Модуль корзины загружен');