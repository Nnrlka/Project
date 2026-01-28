// ==================== ДЛЯ СТРАНИЦЫ MARKET.HTML ====================
// Этот файл делает товары на маркетплейсе "живыми"

document.addEventListener('DOMContentLoaded', function() {
    console.log('[Market] Страница маркетплейса загружена');
    
    // Ждём, пока корзина загрузится
    setTimeout(() => {
        setupMarketPage();
    }, 100);
});

function setupMarketPage() {
    // 1. НАЙТИ ВСЕ ТОВАРЫ НА СТРАНИЦЕ
    // Ищем товары по классам или структуре
    const productCards = document.querySelectorAll('.product-card, .item, .product');
    
    console.log(`[Market] Найдено товаров: ${productCards.length}`);
    
    if (productCards.length === 0) {
        console.warn('[Market] Не найдены товары! Проверь HTML-структуру.');
        return;
    }
    
    // 2. ДОБАВИТЬ КНОПКИ "В КОРЗИНУ" К КАЖДОМУ ТОВАРУ
    productCards.forEach((card, index) => {
        // Находим кнопку (может уже быть в HTML)
        let button = card.querySelector('.add-to-cart, .buy-btn, .btn-add-to-cart');
        
        // Если кнопки нет - создаём
        if (!button) {
            button = document.createElement('button');
            button.className = 'add-to-cart-btn';
            button.innerHTML = '<span>🛒</span> В корзину';
            button.style.cssText = `
                background: #3742fa;
                color: white;
                border: none;
                padding: 10px 15px;
                border-radius: 8px;
                cursor: pointer;
                font-size: 14px;
                margin-top: 10px;
                transition: all 0.3s;
                display: flex;
                align-items: center;
                gap: 8px;
            `;
            
            // Добавляем кнопку в карточку товара
            const priceElement = card.querySelector('.price, .product-price, [data-price]');
            if (priceElement) {
                priceElement.after(button);
            } else {
                card.appendChild(button);
            }
        }
        
        // 3. СОБИРАЕМ ДАННЫЕ О ТОВАРЕ
        // ID товара (создаём автоматически, если нет)
        const productId = card.dataset.id || `product_${index + 1}`;
        
        // Название товара
        const nameElement = card.querySelector('.product-name, .title, h3, h4');
        const productName = nameElement?.textContent?.trim() || `Товар ${index + 1}`;
        
        // Цена
        const priceText = card.querySelector('.price, .product-price, [data-price]')?.textContent || '0';
        const productPrice = parseFloat(priceText.replace(/[^\d.,]/g, '').replace(',', '.')) || 999;
        
        // Картинка
        const imgElement = card.querySelector('img');
        const productImage = imgElement?.src || '';
        
        // 4. НАСТРАИВАЕМ ОБРАБОТЧИК КЛИКА
        button.dataset.productId = productId;
        button.dataset.productName = productName;
        button.dataset.productPrice = productPrice;
        
        button.addEventListener('click', function() {
            const id = this.dataset.productId;
            const name = this.dataset.productName;
            const price = this.dataset.productPrice;
            
            console.log(`[Market] Добавляем товар: ${name} (${price} руб.)`);
            
            // Вызываем главную функцию из cart.js
            Cart.add(id, name, price, 1, productImage);
            
            // Меняем вид кнопки
            this.innerHTML = '<span>✓</span> В корзине';
            this.style.background = '#2ed573';
            this.disabled = true;
            
            // Через 2 секунды возвращаем обратно
            setTimeout(() => {
                this.innerHTML = '<span>🛒</span> В корзину';
                this.style.background = '#3742fa';
                this.disabled = false;
            }, 2000);
        });
        
        // 5. ЕСЛИ ТОВАР УЖЕ В КОРЗИНЕ - МЕНЯЕМ КНОПКУ
        if (Cart.hasItem(productId)) {
            button.innerHTML = '<span>✓</span> В корзине';
            button.style.background = '#2ed573';
        }
    });
    
    // 6. ДОБАВЛЯЕМ ФИЛЬТРЫ И СОРТИРОВКУ (если нужно)
    addSortingFeature();
}

function addSortingFeature() {
    // Создаём кнопки сортировки, если их нет
    const container = document.querySelector('.products-container, .market-container, .items-list');
    
    if (container && !document.querySelector('.sort-buttons')) {
        const sortDiv = document.createElement('div');
        sortDiv.className = 'sort-buttons';
        sortDiv.innerHTML = `
            <button class="sort-btn" data-sort="price-up">↑ По цене</button>
            <button class="sort-btn" data-sort="price-down">↓ По цене</button>
            <button class="sort-btn" data-sort="popular">Популярные</button>
        `;
        sortDiv.style.cssText = `
            display: flex;
            gap: 10px;
            margin: 20px 0;
            padding: 10px;
            background: #f1f2f6;
            border-radius: 10px;
        `;
        
        container.parentNode.insertBefore(sortDiv, container);
        
        // Обработчики для кнопок сортировки
        document.querySelectorAll('.sort-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                alert('Сортировка будет в следующем обновлении!');
            });
        });
    }
}