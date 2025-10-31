// Freelancer Finder - Custom JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initializeApp();
});

function initializeApp() {
    // Initialize various components
    initializeAnimations();
    initializeTooltips();
    initializeClipboard();
    initializeFormEnhancements();
    initializeThemeSupport();
    initializeA11y();
}

// Animation System
function initializeAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);

    // Observe all animatable elements
    document.querySelectorAll('.card, .btn, .profile-card, .feature-card').forEach(el => {
        observer.observe(el);
    });

    // Add stagger animation to grids
    const gridItems = document.querySelectorAll('.row .col-md-4, .row .col-lg-6, .row .col-xl-4');
    gridItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.1}s`;
    });
}

// Enhanced Tooltips
function initializeTooltips() {
    // Custom tooltip implementation
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', showTooltip);
        element.addEventListener('mouseleave', hideTooltip);
        element.addEventListener('focus', showTooltip);
        element.addEventListener('blur', hideTooltip);
    });

    function showTooltip(e) {
        const tooltip = document.createElement('div');
        tooltip.className = 'custom-tooltip';
        tooltip.textContent = e.target.dataset.tooltip;
        
        document.body.appendChild(tooltip);
        
        const rect = e.target.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
        
        setTimeout(() => tooltip.classList.add('show'), 10);
        
        e.target._tooltip = tooltip;
    }

    function hideTooltip(e) {
        const tooltip = e.target._tooltip;
        if (tooltip) {
            tooltip.classList.remove('show');
            setTimeout(() => {
                if (tooltip.parentNode) {
                    tooltip.parentNode.removeChild(tooltip);
                }
            }, 200);
            delete e.target._tooltip;
        }
    }
}

// Enhanced Clipboard Functionality
function initializeClipboard() {
    document.addEventListener('click', function(e) {
        if (e.target.closest('.copy-btn')) {
            e.preventDefault();
            const btn = e.target.closest('.copy-btn');
            const text = btn.dataset.clipboardText;
            
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(text).then(() => {
                    showCopySuccess(btn);
                }).catch(() => {
                    fallbackCopy(text, btn);
                });
            } else {
                fallbackCopy(text, btn);
            }
        }
    });

    function fallbackCopy(text, btn) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
            showCopySuccess(btn);
        } catch (err) {
            console.error('Failed to copy text: ', err);
            showCopyError(btn);
        }
        
        document.body.removeChild(textArea);
    }

    function showCopySuccess(btn) {
        const original = btn.innerHTML;
        const originalClasses = btn.className;
        
        btn.innerHTML = '<i class="fas fa-check"></i>';
        btn.className = btn.className.replace(/btn-outline-\w+/, 'btn-success');
        btn.classList.add('copying');
        
        // Add ripple effect
        createRipple(btn);
        
        setTimeout(() => {
            btn.innerHTML = original;
            btn.className = originalClasses;
            btn.classList.remove('copying');
        }, 2000);
    }

    function showCopyError(btn) {
        const original = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-times"></i>';
        btn.classList.add('btn-danger');
        
        setTimeout(() => {
            btn.innerHTML = original;
            btn.classList.remove('btn-danger');
        }, 2000);
    }

    function createRipple(button) {
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (rect.width / 2 - size / 2) + 'px';
        ripple.style.top = (rect.height / 2 - size / 2) + 'px';
        
        button.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }
}

// Form Enhancements
function initializeFormEnhancements() {
    // Auto-resize textareas
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(textarea => {
        autoResize(textarea);
        textarea.addEventListener('input', () => autoResize(textarea));
    });

    function autoResize(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = textarea.scrollHeight + 'px';
    }

    // Enhanced form validation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', debounce(validateField, 500));
        });

        function validateField(e) {
            const field = e.target;
            const value = field.value.trim();
            
            // Clear previous validation
            field.classList.remove('is-valid', 'is-invalid');
            
            if (field.hasAttribute('required') && !value) {
                field.classList.add('is-invalid');
                return false;
            }
            
            // Specific validations
            if (field.type === 'email' && value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                    field.classList.add('is-invalid');
                    return false;
                }
            }
            
            if (field.type === 'tel' && value) {
                const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
                const cleanPhone = value.replace(/[\s\-\(\)]/g, '');
                if (!phoneRegex.test(cleanPhone)) {
                    field.classList.add('is-invalid');
                    return false;
                }
            }
            
            if (value || !field.hasAttribute('required')) {
                field.classList.add('is-valid');
            }
            
            return true;
        }
    });

    // Password strength indicator
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    passwordInputs.forEach(input => {
        if (input.name === 'password') {
            input.addEventListener('input', updatePasswordStrength);
        }
    });

    function updatePasswordStrength(e) {
        const password = e.target.value;
        const strengthMeter = document.getElementById('password-strength') || createPasswordStrengthMeter(e.target);
        
        const strength = calculatePasswordStrength(password);
        updateStrengthMeter(strengthMeter, strength);
    }

    function createPasswordStrengthMeter(passwordInput) {
        const meter = document.createElement('div');
        meter.id = 'password-strength';
        meter.className = 'password-strength-meter mt-2';
        meter.innerHTML = `
            <div class="strength-bar">
                <div class="strength-fill"></div>
            </div>
            <div class="strength-text small text-muted"></div>
        `;
        passwordInput.parentNode.appendChild(meter);
        return meter;
    }

    function calculatePasswordStrength(password) {
        let score = 0;
        const checks = {
            length: password.length >= 8,
            lowercase: /[a-z]/.test(password),
            uppercase: /[A-Z]/.test(password),
            numbers: /\d/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };
        
        score = Object.values(checks).filter(Boolean).length;
        
        const levels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
        const colors = ['#dc3545', '#fd7e14', '#ffc107', '#20c997', '#198754'];
        
        return {
            score: score,
            level: levels[Math.max(0, score - 1)] || 'Very Weak',
            color: colors[Math.max(0, score - 1)] || '#dc3545',
            percentage: (score / 5) * 100
        };
    }

    function updateStrengthMeter(meter, strength) {
        const fill = meter.querySelector('.strength-fill');
        const text = meter.querySelector('.strength-text');
        
        fill.style.width = strength.percentage + '%';
        fill.style.backgroundColor = strength.color;
        text.textContent = `Password Strength: ${strength.level}`;
        text.style.color = strength.color;
    }
}

// Theme Support
function initializeThemeSupport() {
    // Detect system theme preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme) {
        applyTheme(savedTheme);
    } else if (prefersDark) {
        applyTheme('dark');
    }

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (!localStorage.getItem('theme')) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    });

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }

    // Add theme toggle button (if needed)
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            applyTheme(newTheme);
        });
    }
}

// Accessibility Enhancements
function initializeA11y() {
    // Skip link functionality
    const skipLinks = document.querySelectorAll('.skip-link');
    skipLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                target.focus();
                target.scrollIntoView();
            }
        });
    });

    // Keyboard navigation for custom elements
    document.addEventListener('keydown', (e) => {
        // Handle Enter key on clickable elements
        if (e.key === 'Enter' && e.target.matches('[role="button"]:not(button)')) {
            e.target.click();
        }
        
        // Handle Escape key for modals/dropdowns
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.modal.show');
            const activeDropdown = document.querySelector('.dropdown-menu.show');
            
            if (activeModal) {
                activeModal.querySelector('[data-bs-dismiss="modal"]')?.click();
            }
            
            if (activeDropdown) {
                activeDropdown.previousElementSibling?.click();
            }
        }
    });

    // Focus management for dynamic content
    const focusableElements = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    
    function trapFocus(container) {
        const focusable = container.querySelectorAll(focusableElements);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        
        container.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === first) {
                        e.preventDefault();
                        last.focus();
                    }
                } else {
                    if (document.activeElement === last) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            }
        });
    }

    // Apply focus trap to modals
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('shown.bs.modal', () => trapFocus(modal));
    });
}

// Utility Functions
function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func.apply(this, args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func.apply(this, args);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Performance monitoring
function initializePerformanceMonitoring() {
    // Monitor page load performance
    window.addEventListener('load', () => {
        const perfData = performance.getEntriesByType('navigation')[0];
        const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
        
        if (loadTime > 3000) {
            console.warn('Page load time is slow:', loadTime + 'ms');
        }
    });

    // Monitor large layout shifts
    if ('LayoutShift' in window) {
        new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
                if (entry.value > 0.1) {
                    console.warn('Large layout shift detected:', entry.value);
                }
            }
        }).observe({entryTypes: ['layout-shift']});
    }
}

// Error handling
window.addEventListener('error', (e) => {
    console.error('JavaScript error:', e.error);
    // Could send to error tracking service
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    // Could send to error tracking service
});

// Initialize performance monitoring in production
if (window.location.hostname !== 'localhost') {
    initializePerformanceMonitoring();
}

// Service Worker registration (for future PWA features)
if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Export functions for global access
window.FreelancerFinder = {
    debounce,
    throttle,
    initializeAnimations,
    initializeTooltips,
    initializeClipboard
};