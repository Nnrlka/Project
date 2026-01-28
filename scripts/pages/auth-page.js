// scripts/pages/auth-page.js
class AuthPage {
    constructor() {
        this.init();
    }

    init() {
        this.setupFormValidation();
        this.setupPasswordToggle();
        this.setupPasswordStrength();
        this.setupSocialAuth();
    }

    setupFormValidation() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegistration();
            });
        }
    }

    setupPasswordToggle() {
        const toggleButtons = document.querySelectorAll('.password-toggle');
        
        toggleButtons.forEach(button => {
            button.addEventListener('click', () => {
                const input = button.parentElement.querySelector('input');
                const icon = button.querySelector('i');
                
                if (input.type === 'password') {
                    input.type = 'text';
                    icon.classList.replace('fa-eye', 'fa-eye-slash');
                } else {
                    input.type = 'password';
                    icon.classList.replace('fa-eye-slash', 'fa-eye');
                }
            });
        });
    }

    setupPasswordStrength() {
        const passwordInput = document.getElementById('password');
        if (!passwordInput) return;

        passwordInput.addEventListener('input', (e) => {
            const password = e.target.value;
            const strength = this.calculatePasswordStrength(password);
            
            this.updatePasswordStrengthUI(strength);
        });
    }

    calculatePasswordStrength(password) {
        let strength = 0;
        
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        
        return Math.min(strength, 4);
    }

    updatePasswordStrengthUI(strength) {
        const strengthBar = document.querySelector('.strength-bar');
        const strengthText = document.querySelector('.strength-text');
        
        if (!strengthBar || !strengthText) return;
        
        const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e'];
        const texts = ['очень слабая', 'слабая', 'средняя', 'сильная'];
        
        strengthBar.style.background = colors[strength - 1] || '#ef4444';
        strengthBar.style.width = `${strength * 25}%`;
        strengthText.textContent = `Сложность пароля: ${texts[strength - 1] || 'очень слабая'}`;
    }

    async handleLogin() {
        const form = document.getElementById('loginForm');
        const formData = new FormData(form);
        
        const email = formData.get('email');
        const password = formData.get('password');
        const remember = formData.get('remember');
        
        // Валидация
        if (!this.validateEmail(email)) {
            this.showError('Введите корректный email');
            return;
        }
        
        if (password.length < 6) {
            this.showError('Пароль должен содержать минимум 6 символов');
            return;
        }
        
        // Показываем loader
        this.showLoader();
        
        try {
            // Симуляция API запроса
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // В реальном приложении здесь был бы запрос к API
            const success = true; // Заменить на реальную проверку
            
            if (success) {
                // Сохраняем данные для автозаполнения
                if (remember) {
                    localStorage.setItem('rememberEmail', email);
                }
                
                // Редирект на главную
                this.showSuccess('Успешный вход!');
                setTimeout(() => {
                    window.location.href = '../index.html';
                }, 1000);
            } else {
                this.showError('Неверный email или пароль');
            }
        } catch (error) {
            console.error('Ошибка входа:', error);
            this.showError('Ошибка сервера. Попробуйте позже.');
        } finally {
            this.hideLoader();
        }
    }

    async handleRegistration() {
        const form = document.getElementById('registerForm');
        const formData = new FormData(form);
        
        const firstName = formData.get('first_name');
        const lastName = formData.get('last_name');
        const email = formData.get('email');
        const username = formData.get('username');
        const password = formData.get('password');
        const confirmPassword = formData.get('confirm_password');
        const terms = formData.get('terms');
        
        // Валидация
        const errors = [];
        
        if (!firstName || firstName.length < 2) {
            errors.push('Имя должно содержать минимум 2 символа');
        }
        
        if (!lastName || lastName.length < 2) {
            errors.push('Фамилия должна содержать минимум 2 символа');
        }
        
        if (!this.validateEmail(email)) {
            errors.push('Введите корректный email');
        }
        
        if (!username || username.length < 3) {
            errors.push('Логин должен содержать минимум 3 символа');
        }
        
        if (password.length < 6) {
            errors.push('Пароль должен содержать минимум 6 символов');
        }
        
        if (password !== confirmPassword) {
            errors.push('Пароли не совпадают');
        }
        
        if (!terms) {
            errors.push('Необходимо согласиться с правилами');
        }
        
        if (errors.length > 0) {
            this.showError(errors[0]);
            return;
        }
        
        // Показываем loader
        this.showLoader();
        
        try {
            // Симуляция API запроса
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // В реальном приложении здесь был бы запрос к API
            const success = true; // Заменить на реальную регистрацию
            
            if (success) {
                this.showSuccess('Регистрация успешна! Проверьте email для подтверждения.');
                
                // Редирект на страницу входа
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                this.showError('Пользователь с таким email уже существует');
            }
        } catch (error) {
            console.error('Ошибка регистрации:', error);
            this.showError('Ошибка сервера. Попробуйте позже.');
        } finally {
            this.hideLoader();
        }
    }

    setupSocialAuth() {
        const googleBtn = document.querySelector('.btn-social.google');
        const vkBtn = document.querySelector('.btn-social.vk');
        
        if (googleBtn) {
            googleBtn.addEventListener('click', () => {
                this.handleSocialAuth('google');
            });
        }
        
        if (vkBtn) {
            vkBtn.addEventListener('click', () => {
                this.handleSocialAuth('vk');
            });
        }
    }

    handleSocialAuth(provider) {
        this.showLoader();
        
        // Симуляция социальной авторизации
        setTimeout(() => {
            this.hideLoader();
            
            switch (provider) {
                case 'google':
                    this.showSuccess('Авторизация через Google успешна!');
                    break;
                case 'vk':
                    this.showSuccess('Авторизация через ВКонтакте успешна!');
                    break;
            }
            
            // Редирект
            setTimeout(() => {
                window.location.href = '../index.html';
            }, 1000);
        }, 1500);
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    showLoader() {
        const submitBtn = document.querySelector('button[type="submit"]');
        if (submitBtn) {
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<div class="spinner spinner-sm"></div>';
            submitBtn.disabled = true;
            submitBtn.dataset.originalText = originalText;
        }
    }

    hideLoader() {
        const submitBtn = document.querySelector('button[type="submit"]');
        if (submitBtn && submitBtn.dataset.originalText) {
            submitBtn.innerHTML = submitBtn.dataset.originalText;
            submitBtn.disabled = false;
        }
    }

    showError(message) {
        this.showToast(message, 'error');
    }

    showSuccess(message) {
        this.showToast(message, 'success');
    }

    showToast(message, type = 'info') {
        // Создаем или находим контейнер для тостов
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        
        // Создаем тост
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            </div>
            <div class="toast-content">
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">&times;</button>
        `;
        
        container.appendChild(toast);
        
        // Анимация появления
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Автоудаление
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 5000);
        
        // Закрытие по клику
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        });
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new AuthPage();
});