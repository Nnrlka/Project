// Particles Effect
class ParticlesEffect {
    constructor() {
        this.canvas = document.getElementById('particles');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = window.innerWidth < 768 ? 30 : 100;
        
        this.init();
        this.animate();
        this.bindEvents();
    }
    
    init() {
        this.resize();
        
        // Create particles
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                color: `rgba(99, 102, 241, ${Math.random() * 0.3 + 0.1})`
            });
        }
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update and draw particles
        this.particles.forEach(particle => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            // Bounce off walls
            if (particle.x < 0 || particle.x > this.canvas.width) particle.speedX *= -1;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.speedY *= -1;
            
            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fillStyle = particle.color;
            this.ctx.fill();
            
            // Draw connections
            this.particles.forEach(otherParticle => {
                const dx = particle.x - otherParticle.x;
                const dy = particle.y - otherParticle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    this.ctx.beginPath();
                    this.ctx.strokeStyle = `rgba(99, 102, 241, ${0.1 * (1 - distance/100)})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.moveTo(particle.x, particle.y);
                    this.ctx.lineTo(otherParticle.x, otherParticle.y);
                    this.ctx.stroke();
                }
            });
        });
        
        requestAnimationFrame(() => this.animate());
    }
    
    bindEvents() {
        window.addEventListener('resize', () => this.resize());
        
        // Interactive particles on mouse move
        window.addEventListener('mousemove', (e) => {
            this.particles.forEach(particle => {
                const dx = e.clientX - particle.x;
                const dy = e.clientY - particle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    particle.speedX += dx * 0.0001;
                    particle.speedY += dy * 0.0001;
                }
            });
        });
    }
}

// Custom Cursor
class CustomCursor {
    constructor() {
        this.cursorDot = document.querySelector('.cursor-dot');
        this.cursorOutline = document.querySelector('.cursor-outline');
        
        if (!this.cursorDot || !this.cursorOutline) return;
        
        this.mouseX = 0;
        this.mouseY = 0;
        this.cursorX = 0;
        this.cursorY = 0;
        
        this.init();
    }
    
    init() {
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
        
        this.animate();
    }
    
    animate() {
        // Smooth follow effect
        this.cursorX += (this.mouseX - this.cursorX) * 0.1;
        this.cursorY += (this.mouseY - this.cursorY) * 0.1;
        
        this.cursorDot.style.left = `${this.mouseX}px`;
        this.cursorDot.style.top = `${this.mouseY}px`;
        
        this.cursorOutline.style.left = `${this.cursorX}px`;
        this.cursorOutline.style.top = `${this.cursorY}px`;
        
        // Interactive elements
        const interactiveElements = document.querySelectorAll('a, button, .product-card, .nav-link, input, select');
        
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                this.cursorOutline.style.transform = 'translate(-50%, -50%) scale(1.5)';
                this.cursorOutline.style.borderColor = '#6366f1';
            });
            
            el.addEventListener('mouseleave', () => {
                this.cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
                this.cursorOutline.style.borderColor = '#6366f1';
            });
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// Ripple Effect
class RippleEffect {
    constructor() {
        this.buttons = document.querySelectorAll('.btn, .nav-link, .product-card');
        this.init();
    }
    
    init() {
        this.buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.createRipple(e, button);
            });
        });
    }
    
    createRipple(e, element) {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        
        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }
}

// Sound Effects
class SoundEffects {
    constructor() {
        this.hoverSound = document.getElementById('hoverSound');
        this.clickSound = document.getElementById('clickSound');
        this.notificationSound = document.getElementById('notificationSound');
        
        this.init();
    }
    
    init() {
        // Hover sounds
        const hoverElements = document.querySelectorAll('.btn, .nav-link, .product-card');
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => this.playHoverSound());
        });
        
        // Click sounds
        document.addEventListener('click', (e) => {
            if (e.target.closest('.btn, .nav-link, .product-actions button')) {
                this.playClickSound();
            }
        });
    }
    
    playHoverSound() {
        if (this.hoverSound) {
            this.hoverSound.currentTime = 0;
            this.hoverSound.volume = 0.1;
            this.hoverSound.play().catch(() => {});
        }
    }
    
    playClickSound() {
        if (this.clickSound) {
            this.clickSound.currentTime = 0;
            this.clickSound.volume = 0.2;
            this.clickSound.play().catch(() => {});
        }
    }
    
    playNotificationSound() {
        if (this.notificationSound) {
            this.notificationSound.currentTime = 0;
            this.notificationSound.volume = 0.3;
            this.notificationSound.play().catch(() => {});
        }
    }
}

// Parallax Effect
class ParallaxEffect {
    constructor() {
        this.sections = document.querySelectorAll('.product-card, .promo-banner');
        this.init();
    }
    
    init() {
        window.addEventListener('scroll', () => this.onScroll());
        this.onScroll();
    }
    
    onScroll() {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        
        this.sections.forEach((section, index) => {
            const speed = 0.5 + (index * 0.1);
            section.style.transform = `translateY(${rate * speed}px)`;
        });
    }
}

// Typewriter Effect
class TypewriterEffect {
    constructor(element, texts, options = {}) {
        this.element = element;
        this.texts = texts;
        this.options = {
            speed: 100,
            deleteSpeed: 50,
            delay: 2000,
            loop: true,
            ...options
        };
        
        this.currentTextIndex = 0;
        this.currentCharIndex = 0;
        this.isDeleting = false;
        
        this.type();
    }
    
    type() {
        const currentText = this.texts[this.currentTextIndex];
        
        if (this.isDeleting) {
            this.element.textContent = currentText.substring(0, this.currentCharIndex - 1);
            this.currentCharIndex--;
        } else {
            this.element.textContent = currentText.substring(0, this.currentCharIndex + 1);
            this.currentCharIndex++;
        }
        
        let typeSpeed = this.isDeleting ? this.options.deleteSpeed : this.options.speed;
        
        if (!this.isDeleting && this.currentCharIndex === currentText.length) {
            typeSpeed = this.options.delay;
            this.isDeleting = true;
        } else if (this.isDeleting && this.currentCharIndex === 0) {
            this.isDeleting = false;
            this.currentTextIndex = (this.currentTextIndex + 1) % this.texts.length;
        }
        
        setTimeout(() => this.type(), typeSpeed);
    }
}

// Initialize all effects
document.addEventListener('DOMContentLoaded', () => {
    // Initialize effects
    new ParticlesEffect();
    new CustomCursor();
    new RippleEffect();
    new SoundEffects();
    new ParallaxEffect();
    
    // Loading screen
    const loadingScreen = document.querySelector('.loading-screen');
    if (loadingScreen) {
        setTimeout(() => {
            loadingScreen.style.opacity = '0';
            loadingScreen.style.visibility = 'hidden';
            
            // Animate in content
            document.querySelectorAll('.stagger-item').forEach((item, index) => {
                item.style.animationDelay = `${index * 0.1}s`;
                item.classList.add('fade-in-up');
            });
        }, 2000);
    }
    
    // Initialize typewriter if exists
    const typewriterElement = document.querySelector('.typewriter');
    if (typewriterElement) {
        const texts = [
            'Найди лучшие предложения',
            'Безопасные сделки',
            'Тысячи довольных покупателей',
            'Быстрая доставка'
        ];
        
        new TypewriterEffect(typewriterElement, texts);
    }
});