// ======================= //
// Tools Pro - JavaScript //
// ======================= //

// API Configuration
const API_URL = 'http://localhost:5000/api';

/**
 * Make authenticated API request with JWT token
 * @param {string} url - API endpoint URL
 * @param {object} options - Fetch options
 * @returns {Promise} Fetch response
 */
async function authenticatedFetch(url, options = {}) {
    const token = localStorage.getItem('authToken');
    
    const headers = options.headers || {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    return fetch(url, {
        ...options,
        headers
    });
}

// DOM Elements
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const contactForm = document.getElementById('contactForm');

// ======================= //
// Login Form Handler
// ======================= //

if (loginForm) {
    loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        const rememberMe = document.querySelector('input[name="remember"]').checked;

        // Basic validation
        if (!email || !password) {
            showAlert('Please fill in all fields', 'error');
            return;
        }

        if (!isValidEmail(email)) {
            showAlert('Please enter a valid email address', 'error');
            return;
        }

        if (password.length < 6) {
            showAlert('Password must be at least 6 characters', 'error');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                // Check if email verification is required
                if (data.requiresVerification) {
                    showAlert('Please verify your email first. We sent you a verification link.', 'info');
                    // Optionally redirect to a page to resend verification
                    setTimeout(() => {
                        window.location.href = `verify-email.html?email=${encodeURIComponent(email)}`;
                    }, 2000);
                    return;
                }
                showAlert(data.message || 'Login failed', 'error');
                return;
            }

            showAlert('Login successful! Welcome back.', 'success');
            
            // Store user data with JWT token
            const userData = {
                id: data.user.id,
                name: data.user.name,
                email: data.user.email,
                phone: data.user.phone
            };
            localStorage.setItem('userData', JSON.stringify(userData));
            
            // Store JWT token for API requests
            localStorage.setItem('authToken', data.user.token);
            
            if (rememberMe) {
                localStorage.setItem('userEmail', email);
            }

            // Reset form
            loginForm.reset();

            // Redirect to dashboard after 1.5 seconds
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } catch (error) {
            console.error('Login error:', error);
            showAlert('An error occurred. Please check if the server is running on http://localhost:5000', 'error');
        }
    });
}

// ======================= //
// Register Form Handler
// ======================= //

if (registerForm) {
    registerForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value.trim();
        const confirmPassword = document.getElementById('confirmPassword').value.trim();
        const phone = document.getElementById('phone').value.trim();

        // Validation
        if (!firstName || !lastName || !email || !password || !confirmPassword) {
            showAlert('Please fill in all required fields', 'error');
            return;
        }

        if (!isValidEmail(email)) {
            showAlert('Please enter a valid email address', 'error');
            return;
        }

        if (password.length < 6) {
            showAlert('Password must be at least 6 characters', 'error');
            return;
        }

        if (password !== confirmPassword) {
            showAlert('Passwords do not match', 'error');
            return;
        }

        if (phone && !isValidPhone(phone)) {
            showAlert('Please enter a valid phone number', 'error');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    firstName,
                    lastName,
                    email,
                    password,
                    confirmPassword,
                    phone: phone || null
                })
            });

            const data = await response.json();

            if (!response.ok) {
                showAlert(data.message || 'Registration failed', 'error');
                return;
            }

            showAlert('Account created! Please check your email to verify your account before logging in.', 'success');

            // Reset form
            registerForm.reset();

            // Redirect to verification page after 2 seconds
            setTimeout(() => {
                window.location.href = `verify-email.html?email=${encodeURIComponent(email)}&newUser=true`;
            }, 2000);
        } catch (error) {
            console.error('Registration error:', error);
            showAlert('An error occurred. Please check if the server is running on http://localhost:5000', 'error');
        }
    });
}

// ======================= //
// Contact Form Handler
// ======================= //

if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = this.querySelector('input[type="text"]').value.trim();
        const email = this.querySelector('input[type="email"]').value.trim();
        const message = this.querySelector('textarea').value.trim();

        // Validation
        if (!name || !email || !message) {
            showAlert('Please fill in all fields', 'error');
            return;
        }

        if (!isValidEmail(email)) {
            showAlert('Please enter a valid email address', 'error');
            return;
        }

        if (message.length < 10) {
            showAlert('Message must be at least 10 characters', 'error');
            return;
        }

        // Simulate sending message
        showAlert('Thank you for your message! We will get back to you soon.', 'success');

        // Reset form
        contactForm.reset();
    });
}

// ======================= //
// Add to Cart Handler
// ======================= //

document.querySelectorAll('.product-card .btn-secondary').forEach(button => {
    button.addEventListener('click', function () {
        const productName = this.parentElement.querySelector('h3').textContent;
        const productPrice = this.parentElement.querySelector('.price').textContent;
        
        showAlert(`${productName} (${productPrice}) added to cart!`, 'success');
        
        // Update cart count (if cart exists)
        updateCartCount();
    });
});

// ======================= //
// Google Login Handler
// ======================= //

const googleBtn = document.querySelector('.btn-google');
if (googleBtn) {
    googleBtn.addEventListener('click', function (e) {
        e.preventDefault();
        showAlert('Google login is not configured yet', 'info');
    });
}

// ======================= //
// Utility Functions
// ======================= //

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate phone format
 */
function isValidPhone(phone) {
    const phoneRegex = /^[\d\s\-()]+$/;
    return phoneRegex.test(phone) && phone.length >= 10;
}

/**
 * Show Alert Message
 */
function showAlert(message, type = 'info') {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    // Add styles
    alert.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 6px;
        font-weight: 600;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;

    // Set color based on type
    const colors = {
        success: { bg: '#4CAF50', text: '#fff' },
        error: { bg: '#f44336', text: '#fff' },
        info: { bg: '#2196F3', text: '#fff' }
    };

    const color = colors[type] || colors.info;
    alert.style.backgroundColor = color.bg;
    alert.style.color = color.text;

    // Add to body
    document.body.appendChild(alert);

    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    
    if (!document.head.querySelector('style[data-animated-alerts]')) {
        style.setAttribute('data-animated-alerts', 'true');
        document.head.appendChild(style);
    }

    // Remove after 3 seconds
    setTimeout(() => {
        alert.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

/**
 * Update cart count
 */
function updateCartCount() {
    // For future implementation with shopping cart
    console.log('Cart updated');
}

/**
 * Initialize page
 */
function initializePage() {
    // Check if user is logged in
    const userData = localStorage.getItem('userData');
    
    // Load user email if remember me was checked
    const savedEmail = localStorage.getItem('userEmail');
    if (savedEmail && document.getElementById('email')) {
        document.getElementById('email').value = savedEmail;
    }

    console.log('Page initialized');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initializePage);

// Handle page visibility
document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
        console.log('Page is now visible');
    }
});
