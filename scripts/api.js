// Mock API for OFFER marketplace
class OfferAPI {
    constructor() {
        this.baseURL = 'https://api.offer.market'; // Mock URL
        this.mockDelay = 500; // Simulate network delay
        
        // Mock data
        this.mockData = {
            products: [],
            sellers: [],
            categories: [],
            orders: [],
            users: []
        };
        
        this.initMockData();
    }
    
    initMockData() {
        // Generate mock products
        const games = ['Standoff 2', 'Brawl Stars', 'CS:GO', 'Dota 2', 'PUBG', 'Valorant', 'Fortnite', 'Minecraft'];
        const items = ['Скин', 'Аккаунт', 'Валюта', 'Предмет', 'Ключ', 'Буст', 'Ресурсы', 'Услуга'];
        const adjectives = ['Редкий', 'Эпический', 'Легендарный', 'Эксклюзивный', 'Огненный', 'Ледяной', 'Мифический', 'Божественный'];
        
        for (let i = 0; i < 50; i++) {
            const game = games[Math.floor(Math.random() * games.length)];
            const item = items[Math.floor(Math.random() * items.length)];
            const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
            
            this.mockData.products.push({
                id: `prod_${Date.now()}_${i}`,
                title: `${game} - ${adjective} ${item}`,
                description: `Эксклюзивное предложение для ${game}. Быстрая доставка, гарантия качества от проверенного продавца.`,
                price: Math.floor(Math.random() * 5000) + 500,
                originalPrice: Math.floor(Math.random() * 7000) + 1000,
                discount: Math.floor(Math.random() * 50) + 10,
                rating: (Math.random() * 0.5 + 4.5).toFixed(1),
                sellerId: `seller_${Math.floor(Math.random() * 20)}`,
                sellerName: `Seller${Math.floor(Math.random() * 1000)}`,
                game: game,
                category: game.toLowerCase().replace(' ', '_'),
                tags: ['Быстрая доставка', 'Гарантия', 'Популярный', 'Новинка'],
                images: [
                    `https://picsum.photos/seed/${Date.now() + i}/400/300`,
                    `https://picsum.photos/seed/${Date.now() + i + 1}/400/300`
                ],
                stock: Math.floor(Math.random() * 50) + 1,
                sold: Math.floor(Math.random() * 100),
                createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
                updatedAt: new Date()
            });
        }
        
        // Generate mock sellers
        for (let i = 0; i < 20; i++) {
            this.mockData.sellers.push({
                id: `seller_${i}`,
                username: `GameMaster_${i}`,
                rating: (Math.random() * 0.5 + 4.5).toFixed(1),
                totalSales: Math.floor(Math.random() * 1000) + 100,
                positiveReviews: Math.floor(Math.random() * 500) + 50,
                responseTime: Math.floor(Math.random() * 30) + 5,
                joined: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
                verified: Math.random() > 0.3,
                online: Math.random() > 0.5,
                badges: Math.random() > 0.7 ? ['Топ продавец', 'Эксперт'] : ['Проверенный']
            });
        }
        
        // Generate mock orders
        for (let i = 0; i < 15; i++) {
            this.mockData.orders.push({
                id: `order_${Date.now()}_${i}`,
                productId: this.mockData.products[i].id,
                productTitle: this.mockData.products[i].title,
                price: this.mockData.products[i].price,
                status: ['pending', 'processing', 'delivered', 'cancelled'][Math.floor(Math.random() * 4)],
                sellerId: this.mockData.products[i].sellerId,
                buyerId: 'user_current',
                createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
                deliveredAt: Math.random() > 0.5 ? new Date() : null
            });
        }
    }
    
    // Simulate network request
    async request(endpoint, options = {}) {
        await this.delay(this.mockDelay);
        
        const url = `${this.baseURL}${endpoint}`;
        
        console.log(`API Request: ${url}`, options);
        
        // Mock response based on endpoint
        return this.mockResponse(endpoint, options);
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    mockResponse(endpoint, options) {
        switch(endpoint) {
            case '/products':
                return this.getProducts(options.params);
            case '/products/search':
                return this.searchProducts(options.params?.query);
            case '/products/filter':
                return this.filterProducts(options.params);
            case '/products/{id}':
                return this.getProductById(options.params?.id);
            case '/sellers':
                return this.getSellers();
            case '/sellers/{id}':
                return this.getSellerById(options.params?.id);
            case '/sellers/{id}/products':
                return this.getSellerProducts(options.params?.id);
            case '/categories':
                return this.getCategories();
            case '/orders':
                return this.getUserOrders();
            case '/cart':
                return this.getCart();
            case '/cart/add':
                return this.addToCart(options.params);
            case '/cart/remove':
                return this.removeFromCart(options.params?.productId);
            case '/auth/login':
                return this.login(options.params);
            case '/auth/register':
                return this.register(options.params);
            case '/user/profile':
                return this.getUserProfile();
            case '/user/wallet':
                return this.getWalletBalance();
            default:
                return this.errorResponse('Endpoint not found', 404);
        }
    }
    
    // Product methods
    async getProducts(params = {}) {
        let products = [...this.mockData.products];
        
        // Apply filters
        if (params.category) {
            products = products.filter(p => p.category === params.category);
        }
        
        if (params.minPrice) {
            products = products.filter(p => p.price >= params.minPrice);
        }
        
        if (params.maxPrice) {
            products = products.filter(p => p.price <= params.maxPrice);
        }
        
        if (params.game) {
            products = products.filter(p => p.game.toLowerCase().includes(params.game.toLowerCase()));
        }
        
        // Apply sorting
        if (params.sortBy) {
            switch(params.sortBy) {
                case 'price_asc':
                    products.sort((a, b) => a.price - b.price);
                    break;
                case 'price_desc':
                    products.sort((a, b) => b.price - a.price);
                    break;
                case 'rating':
                    products.sort((a, b) => b.rating - a.rating);
                    break;
                case 'popular':
                    products.sort((a, b) => b.sold - a.sold);
                    break;
                case 'newest':
                    products.sort((a, b) => b.createdAt - a.createdAt);
                    break;
            }
        }
        
        // Pagination
        const page = params.page || 1;
        const limit = params.limit || 12;
        const start = (page - 1) * limit;
        const end = start + limit;
        
        const paginatedProducts = products.slice(start, end);
        
        return {
            success: true,
            data: {
                products: paginatedProducts,
                total: products.length,
                page,
                limit,
                pages: Math.ceil(products.length / limit)
            }
        };
    }
    
    async getProductById(id) {
        const product = this.mockData.products.find(p => p.id === id);
        
        if (!product) {
            return this.errorResponse('Product not found', 404);
        }
        
        return {
            success: true,
            data: product
        };
    }
    
    async searchProducts(query) {
        if (!query) {
            return this.getProducts();
        }
        
        const products = this.mockData.products.filter(p => 
            p.title.toLowerCase().includes(query.toLowerCase()) ||
            p.description.toLowerCase().includes(query.toLowerCase()) ||
            p.game.toLowerCase().includes(query.toLowerCase()) ||
            p.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
        );
        
        return {
            success: true,
            data: products
        };
    }
    
    async filterProducts(filters) {
        let products = [...this.mockData.products];
        
        Object.entries(filters).forEach(([key, value]) => {
            if (value && key !== 'sortBy' && key !== 'page' && key !== 'limit') {
                switch(key) {
                    case 'category':
                        products = products.filter(p => p.category === value);
                        break;
                    case 'minPrice':
                        products = products.filter(p => p.price >= value);
                        break;
                    case 'maxPrice':
                        products = products.filter(p => p.price <= value);
                        break;
                    case 'game':
                        products = products.filter(p => p.game.toLowerCase() === value.toLowerCase());
                        break;
                    case 'seller':
                        products = products.filter(p => p.sellerId === value);
                        break;
                    case 'tags':
                        products = products.filter(p => p.tags.includes(value));
                        break;
                }
            }
        });
        
        return {
            success: true,
            data: products
        };
    }
    
    // Seller methods
    async getSellers() {
        const sellers = this.mockData.sellers.sort((a, b) => b.rating - a.rating);
        
        return {
            success: true,
            data: sellers
        };
    }
    
    async getSellerById(id) {
        const seller = this.mockData.sellers.find(s => s.id === id);
        
        if (!seller) {
            return this.errorResponse('Seller not found', 404);
        }
        
        return {
            success: true,
            data: seller
        };
    }
    
    async getSellerProducts(sellerId) {
        const products = this.mockData.products.filter(p => p.sellerId === sellerId);
        
        return {
            success: true,
            data: products
        };
    }
    
    // Category methods
    async getCategories() {
        const categories = [...new Set(this.mockData.products.map(p => p.game))].map(game => ({
            id: game.toLowerCase().replace(' ', '_'),
            name: game,
            count: this.mockData.products.filter(p => p.game === game).length,
            icon: 'fa-gamepad'
        }));
        
        return {
            success: true,
            data: categories
        };
    }
    
    // Order methods
    async getUserOrders() {
        const orders = this.mockData.orders.filter(o => o.buyerId === 'user_current');
        
        return {
            success: true,
            data: orders
        };
    }
    
    // Cart methods
    async getCart() {
        const cart = JSON.parse(localStorage.getItem('offer-cart')) || [];
        
        return {
            success: true,
            data: cart
        };
    }
    
    async addToCart(productData) {
        const cart = JSON.parse(localStorage.getItem('offer-cart')) || [];
        
        const existingItem = cart.find(item => item.id === productData.id);
        
        if (existingItem) {
            existingItem.quantity += productData.quantity || 1;
        } else {
            cart.push({
                ...productData,
                quantity: productData.quantity || 1,
                addedAt: new Date()
            });
        }
        
        localStorage.setItem('offer-cart', JSON.stringify(cart));
        
        return {
            success: true,
            data: cart
        };
    }
    
    async removeFromCart(productId) {
        let cart = JSON.parse(localStorage.getItem('offer-cart')) || [];
        
        cart = cart.filter(item => item.id !== productId);
        
        localStorage.setItem('offer-cart', JSON.stringify(cart));
        
        return {
            success: true,
            data: cart
        };
    }
    
    // Auth methods
    async login(credentials) {
        await this.delay(1000);
        
        // Mock authentication
        if (credentials.email === 'user@example.com' && credentials.password === 'password123') {
            const user = {
                id: 'user_current',
                email: credentials.email,
                name: 'Demo User',
                avatar: 'https://i.pravatar.cc/150?img=1',
                balance: 15847,
                joined: new Date('2023-01-15')
            };
            
            localStorage.setItem('offer-user', JSON.stringify(user));
            localStorage.setItem('offer-token', 'mock_jwt_token');
            
            return {
                success: true,
                data: user
            };
        }
        
        return this.errorResponse('Invalid credentials', 401);
    }
    
    async register(userData) {
        await this.delay(1500);
        
        const user = {
            id: `user_${Date.now()}`,
            email: userData.email,
            name: userData.name || userData.email.split('@')[0],
            avatar: 'https://i.pravatar.cc/150',
            balance: 0,
            joined: new Date()
        };
        
        localStorage.setItem('offer-user', JSON.stringify(user));
        localStorage.setItem('offer-token', 'mock_jwt_token');
        
        return {
            success: true,
            data: user
        };
    }
    
    async getUserProfile() {
        const user = JSON.parse(localStorage.getItem('offer-user'));
        
        if (!user) {
            return this.errorResponse('Not authenticated', 401);
        }
        
        return {
            success: true,
            data: user
        };
    }
    
    async getWalletBalance() {
        const user = JSON.parse(localStorage.getItem('offer-user'));
        
        if (!user) {
            return this.errorResponse('Not authenticated', 401);
        }
        
        return {
            success: true,
            data: {
                balance: user.balance || 0,
                currency: 'RUB'
            }
        };
    }
    
    // Utility methods
    errorResponse(message, code = 500) {
        return {
            success: false,
            error: {
                code,
                message
            }
        };
    }
    
    // Helper for making requests
    async get(endpoint, params = {}) {
        return this.request(endpoint, { method: 'GET', params });
    }
    
    async post(endpoint, data = {}) {
        return this.request(endpoint, { method: 'POST', params: data });
    }
    
    async put(endpoint, data = {}) {
        return this.request(endpoint, { method: 'PUT', params: data });
    }
    
    async delete(endpoint, params = {}) {
        return this.request(endpoint, { method: 'DELETE', params });
    }
}

// Create singleton instance
const api = new OfferAPI();

// Export for use in other modules
window.OfferAPI = api;

// Also export as ES module
if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
}