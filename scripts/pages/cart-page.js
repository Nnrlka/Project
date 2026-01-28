// ==================== ДЛЯ СТРАНИЦЫ CART.HTML ====================
// Этот файл показывает товары в корзине и позволяет управлять ими

document.addEventListener('DOMContentLoaded', function() {
    console.log('[Cart Page] Страница корзины загружена');
    
    // Ждём загрузки модуля Cart
    setTimeout(() => {
        renderCartPage();
        setupCartPageEvents();
    }, 100);
});

// ОТОБРАЗИТЬ СОДЕРЖИМОЕ КОРЗИНЫ
function renderCartPage() {
    const container = document.querySelector('.cart-items, .cart-container, .items-list');
    const emptyElement = document.querySelector('.cart-empty, .empty-cart');
    const totalElement = document.querySelector('.cart-total, .total-price, .sum');
    
    if (!container) {
        console.error('[Cart Page] Не найден контейнер для товаров!');
        return;
    }
    
    const items = Cart.getAll();
    
    // Если корзина пуста
    if (items.length === 0) {
        if (emptyElement) {
            emptyElement.style.display = 'block';
        } else {
            container.innerHTML = `
                <div class="cart-empty-message">
                    <h3>🛒 Корзина пуста</h3>
                    <p>Добавьте товары с главной страницы</p>
                    <a href="market.html" class="btn-market">Перейти к покупкам</a>
                </div>
            `;
        }
        
        if (totalElement) {
            totalElement.textContent = '0 ₽';
        }
        return;
    }
    
    // Если есть товары - скрываем сообщение "пусто"
    if (emptyElement) {
        emptyElement.style.display = 'none';
    }
    
    // ГЕНЕРИРУЕМ HTML ДЛЯ КАЖДОГО ТОВАРА
    let html = '';
    let totalPrice = 0;
    
    items.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;
        
        html += `
            <div class="cart-item" data-id="${item.id}" data-index="${index}">
                <div class="cart-item-image">
                    <img src="${item.image || '/assets/placeholder.jpg'}" 
                         alt="${item.name}"
                         onerror="this.src='data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"%23f1f2f6\"/><text x=\"50\" y=\"50\" font-size=\"14\" text-anchor=\"middle\" dy=\".3em\" fill=\"%23999\">Нет фото</text></svg>'">
                </div>
                
                <div class="cart-item-info">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <p class="cart-item-price">${item.price.toLocaleString()} ₽ × ${item.quantity} шт.</p>
                </div>
                
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button class="btn-quantity minus" data-id="${item.id}">−</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="btn-quantity plus" data-id="${item.id}">+</button>
                    </div>
                    
                    <div class="cart-item-total">
                        <strong>${itemTotal.toLocaleString()} ₽</strong>
                    </div>
                    
                    <button class="btn-remove" data-id="${item.id}" title="Удалить">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    });
    
    // Добавляем итог
    html += `
        <div class="cart-summary">
            <div class="summary-row">
                <span>Товаров:</span>
                <span>${items.reduce((sum, item) => sum + item.quantity, 0)} шт.</span>
            </div>
            <div class="summary-row total">
                <strong>Итого к оплате:</strong>
                <strong class="total-price">${totalPrice.toLocaleString()} ₽</strong>
            </div>
            <div class="summary-actions">
                <button class="btn-clear-cart" id="clearCart">Очистить корзину</button>
                <a href="checkout.html" class="btn-checkout">Оформить заказ</a>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Обновляем общую сумму где бы она ни была
    if (totalElement) {
        totalElement.textContent = totalPrice.toLocaleString() + ' ₽';
    }
    
    console.log(`[Cart Page] Отображено товаров: ${items.length}`);
}

// НАСТРОИТЬ СОБЫТИЯ НА СТРАНИЦЕ КОРЗИНЫ
function setupCartPageEvents() {
    // Обработчик для уменьшения количества
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('minus')) {
            const productId = e.target.dataset.id;
            Cart.remove(productId, 1);
            renderCartPage(); // Перерисовываем
        }
        
        if (e.target.classList.contains('plus')) {
            const productId = e.target.dataset.id;
            const item = Cart.getAll().find(item => item.id === productId);
            if (item) {
                Cart.add(productId, item.name, item.price, 1, item.image);
                renderCartPage();
            }
        }
        
        if (e.target.classList.contains('btn-remove')) {
            const productId = e.target.dataset.id;
            const item = Cart.getAll().find(item => item.id === productId);
            if (item) {
                Cart.remove(productId, item.quantity); // Удаляем все штуки
                renderCartPage();
            }
        }
        
        if (e.target.id === 'clearCart' || e.target.classList.contains('btn-clear-cart')) {
            if (confirm('Очистить всю корзину?')) {
                Cart.clear();
                renderCartPage();
            }
        }
    });
    
    // Слушаем обновления корзины с других страниц
    document.addEventListener('cart:updated', function() {
        console.log('[Cart Page] Корзина обновлена, перерисовываем...');
        renderCartPage();
    });
}

// Добавляем стили для корзины
const cartStyles = document.createElement('style');
cartStyles.textContent = `
    .cart-item {
        display: flex;
        align-items: center;
        padding: 15px;
        border: 1px solid #e0e0e0;
        border-radius: 10px;
        margin-bottom: 15px;
        background: white;
        gap: 20px;
    }
    .cart-item-image {
        width: 80px;
        height: 80px;
        border-radius: 8px;
        overflow: hidden;
        flex-shrink: 0;
    }
    .cart-item-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    .cart-item-info {
        flex-grow: 1;
    }
    .cart-item-title {
        margin: 0 0 5px 0;
        font-size: 16px;
    }
    .cart-item-price {
        margin: 0;
        color: #666;
        font-size: 14px;
    }
    .cart-item-controls {
        display: flex;
        align-items: center;
        gap: 20px;
    }
    .quantity-controls {
        display: flex;
        align-items: center;
        gap: 10px;
        background: #f8f9fa;
        padding: 5px 10px;
        border-radius: 20px;
    }
    .btn-quantity {
        background: none;
        border: none;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 16px;
        font-weight: bold;
    }
    .btn-quantity:hover {
        background: #e9ecef;
    }
    .cart-item-total {
        min-width: 100px;
        text-align: right;
        font-size: 18px;
    }
    .btn-remove {
        background: none;
        border: none;
        cursor: pointer;
        font-size: 18px;
        opacity: 0.6;
        padding: 5px;
    }
    .btn-remove:hover {
        opacity: 1;
        color: #ff4757;
    }
    .cart-summary {
        margin-top: 30px;
        padding: 20px;
        background: #f8f9fa;
        border-radius: 10px;
    }
    .summary-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
        padding-bottom: 10px;
        border-bottom: 1px solid #dee2e6;
    }
    .summary-row.total {
        border-bottom: 2px solid #495057;
        font-size: 18px;
    }
    .summary-actions {
        display: flex;
        gap: 15px;
        margin-top: 20px;
    }
    .btn-clear-cart {
        background: #ff6b81;
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 8px;
        cursor: pointer;
    }
    .btn-checkout {
        background: #3742fa;
        color: white;
        padding: 12px 30px;
        border-radius: 8px;
        text-decoration: none;
        flex-grow: 1;
        text-align: center;
    }
    .cart-empty-message {
        text-align: center;
        padding: 50px 20px;
    }
    .btn-market {
        display: inline-block;
        background: #3742fa;
        color: white;
        padding: 12px 25px;
        border-radius: 8px;
        text-decoration: none;
        margin-top: 20px;
    }
`;
document.head.appendChild(cartStyles);