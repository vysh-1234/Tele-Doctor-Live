// Tele Doctor Live - JavaScript Functionality

// Tab switching functionality
function showLogin() {
    document.getElementById('login-form').classList.add('active');
    document.getElementById('signup-form').classList.remove('active');

    const tabs = document.querySelectorAll('.tab-btn');
    tabs[0].classList.add('active');
    tabs[1].classList.remove('active');
}

function showSignup() {
    document.getElementById('signup-form').classList.add('active');
    document.getElementById('login-form').classList.remove('active');

    const tabs = document.querySelectorAll('.tab-btn');
    tabs[1].classList.add('active');
    tabs[0].classList.remove('active');
}

// Login form submission
document.getElementById('login-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    // Simple validation
    if (!username || !password) {
        showMessage('Please fill in all fields', 'error');
        return;
    }

    // Check if user exists and validate credentials
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.username === username);

    if (!user) {
        showMessage('Username not found. Please sign up first.', 'error');
        return;
    }

    if (user.password !== password) {
        showMessage('Incorrect password. Please try again.', 'error');
        return;
    }

    // Login successful
    showMessage('Logging in...', 'success');

    // Store current user session
    localStorage.setItem('currentUser', JSON.stringify({
        username: user.username,
        email: user.email
    }));

    // Simulate login process delay
    setTimeout(() => {
        window.location.href = 'app.html';
    }, 1000);
});

// Signup form submission
document.getElementById('signup-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const username = document.getElementById('signup-username').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm').value;

    // Validation
    if (!username || !email || !password || !confirmPassword) {
        showMessage('Please fill in all fields', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return;
    }

    // Check if email is valid
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }

    // Check if username already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const existingUser = users.find(u => u.username === username);

    if (existingUser) {
        showMessage('Username already exists. Please choose a different username.', 'error');
        return;
    }

    // Check if email already exists
    const existingEmail = users.find(u => u.email === email);

    if (existingEmail) {
        showMessage('Email already registered. Please use a different email or login.', 'error');
        return;
    }

    // Create new user
    const newUser = {
        username: username,
        email: email,
        password: password,
        createdAt: new Date().toISOString()
    };

    // Save user to localStorage
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // Show success message
    showMessage('Account created successfully! Please login.', 'success');

    // Clear the form
    document.getElementById('signup-form').reset();

    // Switch to login tab after 2 seconds
    setTimeout(() => {
        showLogin();
    }, 2000);
});

// Forgot password functionality
document.querySelector('.forgot-password').addEventListener('click', function () {
    const username = prompt('Please enter your username to reset your password:');

    if (!username) return;

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.username === username);

    if (!user) {
        alert('Username not found. Please sign up first.');
        return;
    }

    const newPassword = prompt('Enter your new password:');

    if (!newPassword || newPassword.length < 6) {
        alert('Password must be at least 6 characters long.');
        return;
    }

    // Update password
    user.password = newPassword;
    localStorage.setItem('users', JSON.stringify(users));

    alert('Password reset successful! You can now login with your new password.');
});

// Message display function
function showMessage(message, type) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.error-message, .success-message');
    existingMessages.forEach(msg => msg.remove());

    // Create new message element
    const messageEl = document.createElement('div');
    messageEl.className = type + '-message';
    messageEl.textContent = message;

    // Add to appropriate form
    if (document.getElementById('login-form').classList.contains('active')) {
        document.getElementById('login-form').appendChild(messageEl);
    } else {
        document.getElementById('signup-form').appendChild(messageEl);
    }
}

// Add some interactivity to inputs
const inputs = document.querySelectorAll('input');
inputs.forEach(input => {
    input.addEventListener('focus', function () {
        this.parentElement.classList.add('focused');
    });

    input.addEventListener('blur', function () {
        if (!this.value) {
            this.parentElement.classList.remove('focused');
        }
    });
});

// Keyboard navigation for tabs
document.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') {
        const activeTab = document.querySelector('.tab-btn.active');
        if (activeTab) {
            if (e.shiftKey) {
                showLogin();
            } else {
                showSignup();
            }
        }
    }
});

// Check if user is already logged in
document.addEventListener('DOMContentLoaded', function () {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        // User is already logged in, redirect to app
        window.location.href = 'app.html';
    }
});