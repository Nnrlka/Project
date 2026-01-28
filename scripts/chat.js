class ChatManager {
    constructor() {
        this.chatWidget = document.getElementById('chatWidget');
        this.chatOpeners = document.querySelectorAll('.btn-chat, [data-open-chat]');
        this.chatClose = document.querySelector('.chat-close');
        this.currentSeller = null;
        
        this.messages = [];
        this.isTyping = false;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.loadDummyMessages();
        
        // Auto-open chat on product hover (cool feature)
        this.setupAutoChat();
    }
    
    bindEvents() {
        // Open chat
        this.chatOpeners.forEach(opener => {
            opener.addEventListener('click', (e) => {
                e.preventDefault();
                const seller = opener.dataset.seller || 'Продавец';
                this.openChat(seller);
            });
        });
        
        // Close chat
        if (this.chatClose) {
            this.chatClose.addEventListener('click', () => this.closeChat());
        }
        
        // Send message on Enter
        const chatInput = this.chatWidget?.querySelector('input');
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                }
            });
        }
        
        const sendBtn = this.chatWidget?.querySelector('button');
        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendMessage());
        }
        
        // Close on ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeChat();
            }
        });
    }
    
    setupAutoChat() {
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            let hoverTimer;
            
            card.addEventListener('mouseenter', () => {
                const seller = card.querySelector('.seller-name')?.textContent || 'Продавец';
                hoverTimer = setTimeout(() => {
                    if (!this.chatWidget?.classList.contains('active')) {
                        this.showChatPrompt(seller, card);
                    }
                }, 2000);
            });
            
            card.addEventListener('mouseleave', () => {
                clearTimeout(hoverTimer);
                this.hideChatPrompt();
            });
        });
    }
    
    showChatPrompt(seller, card) {
        // Create floating chat prompt
        const prompt = document.createElement('div');
        prompt.className = 'chat-prompt';
        prompt.innerHTML = `
            <div class="prompt-content">
                <span>Начать чат с ${seller}?</span>
                <button class="btn-prompt-yes">Да</button>
                <button class="btn-prompt-no">Нет</button>
            </div>
        `;
        
        const rect = card.getBoundingClientRect();
        prompt.style.position = 'fixed';
        prompt.style.left = `${rect.right - 200}px`;
        prompt.style.top = `${rect.top}px`;
        prompt.style.zIndex = '1000';
        
        document.body.appendChild(prompt);
        
        // Add event listeners
        prompt.querySelector('.btn-prompt-yes').addEventListener('click', () => {
            this.openChat(seller);
            prompt.remove();
        });
        
        prompt.querySelector('.btn-prompt-no').addEventListener('click', () => {
            prompt.remove();
        });
        
        // Auto remove after 5 seconds
        setTimeout(() => prompt.remove(), 5000);
        
        this.currentPrompt = prompt;
    }
    
    hideChatPrompt() {
        if (this.currentPrompt) {
            this.currentPrompt.remove();
            this.currentPrompt = null;
        }
    }
    
    openChat(seller) {
        this.currentSeller = seller;
        
        if (this.chatWidget) {
            this.chatWidget.classList.add('active');
            
            // Update seller info
            const sellerInfo = this.chatWidget.querySelector('.chat-user strong');
            if (sellerInfo) {
                sellerInfo.textContent = seller;
            }
            
            // Animate opening
            this.chatWidget.style.transform = 'translateY(0)';
            this.chatWidget.style.opacity = '1';
            
            // Focus input
            const input = this.chatWidget.querySelector('input');
            if (input) {
                setTimeout(() => input.focus(), 300);
            }
            
            // Play sound
            this.playNotificationSound();
            
            // Mark messages as read
            this.markAsRead();
        }
    }
    
    closeChat() {
        if (this.chatWidget) {
            this.chatWidget.classList.remove('active');
            this.chatWidget.style.transform = 'translateY(20px)';
            this.chatWidget.style.opacity = '0';
        }
    }
    
    sendMessage() {
        const input = this.chatWidget?.querySelector('input');
        if (!input || !input.value.trim()) return;
        
        const message = {
            text: input.value,
            sender: 'user',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            id: Date.now()
        };
        
        this.messages.push(message);
        this.renderMessage(message);
        input.value = '';
        
        // Auto reply after delay
        setTimeout(() => this.autoReply(), 1000 + Math.random() * 2000);
    }
    
    autoReply() {
        if (this.isTyping) return;
        
        this.showTypingIndicator();
        
        const replies = [
            "Здравствуйте! Чем могу помочь?",
            "Да, товар в наличии. Доставка 5-10 минут.",
            "Можем сделать скидку 10% при покупке двух товаров.",
            "Гарантия 30 дней на все покупки.",
            "Оплата: карта, Qiwi, ЮMoney, криптовалюта.",
            "Есть вопросы по товару? Готов ответить!",
            "Спасибо за обращение! Чем еще помочь?"
        ];
        
        setTimeout(() => {
            this.hideTypingIndicator();
            
            const reply = {
                text: replies[Math.floor(Math.random() * replies.length)],
                sender: 'seller',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                id: Date.now()
            };
            
            this.messages.push(reply);
            this.renderMessage(reply);
            this.playNotificationSound();
        }, 1500 + Math.random() * 2000);
    }
    
    showTypingIndicator() {
        this.isTyping = true;
        
        const typingEl = document.createElement('div');
        typingEl.className = 'typing-indicator';
        typingEl.innerHTML = `
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
            <span>${this.currentSeller} печатает...</span>
        `;
        
        const chatBody = this.chatWidget?.querySelector('.chat-body');
        if (chatBody) {
            chatBody.appendChild(typingEl);
            chatBody.scrollTop = chatBody.scrollHeight;
        }
    }
    
    hideTypingIndicator() {
        this.isTyping = false;
        const typingEl = this.chatWidget?.querySelector('.typing-indicator');
        if (typingEl) {
            typingEl.remove();
        }
    }
    
    renderMessage(message) {
        const chatBody = this.chatWidget?.querySelector('.chat-body');
        if (!chatBody) return;
        
        const messageEl = document.createElement('div');
        messageEl.className = `chat-message ${message.sender}`;
        messageEl.innerHTML = `
            <div class="message-content">${message.text}</div>
            <div class="message-time">${message.time}</div>
        `;
        
        chatBody.appendChild(messageEl);
        chatBody.scrollTop = chatBody.scrollHeight;
        
        // Add animation
        messageEl.classList.add('slide-in-right');
    }
    
    loadDummyMessages() {
        const dummyMessages = [
            { text: "Здравствуйте! Интересует товар", sender: 'user', time: '10:30' },
            { text: "Добрый день! Да, товар в наличии", sender: 'seller', time: '10:31' },
            { text: "Какие гарантии предоставляете?", sender: 'user', time: '10:32' },
            { text: "Гарантия 30 дней и возврат средств", sender: 'seller', time: '10:33' }
        ];
        
        dummyMessages.forEach(msg => {
            this.messages.push(msg);
            this.renderMessage(msg);
        });
    }
    
    markAsRead() {
        // In real app, would mark messages as read via API
        console.log('Messages marked as read');
    }
    
    playNotificationSound() {
        const audio = new Audio('assets/sounds/notification.mp3');
        audio.volume = 0.3;
        audio.play().catch(() => {});
    }
}

// Initialize chat
document.addEventListener('DOMContentLoaded', () => {
    new ChatManager();
    
    // Quick chat shortcut (Ctrl + C)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'c' && e.ctrlKey) {
            e.preventDefault();
            const firstSeller = document.querySelector('.seller-name');
            if (firstSeller) {
                const chatManager = new ChatManager();
                chatManager.openChat(firstSeller.textContent);
            }
        }
    });
});