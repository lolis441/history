// Authentication Functions

// Store users in localStorage (in a real app, this would be on a server)
function initializeUsers() {
    if (!localStorage.getItem('users')) {
        // Create demo users for testing
        const demoUsers = {
            'user@example.com': {
                email: 'user@example.com',
                password: 'password123', // In real app, this would be hashed
                fullName: 'Demo User'
            },
            'student@rwanda.com': {
                email: 'student@rwanda.com',
                password: 'learn123',
                fullName: 'Rwanda Student'
            }
        };
        localStorage.setItem('users', JSON.stringify(demoUsers));
    }
}

// Get current logged in user
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser'));
}

// Set current logged in user
function setCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    updateAuthUI();
    // Reload user's progress
    if (typeof reloadUserProgress === 'function') {
        reloadUserProgress();
    }
}

// Update authentication UI
function updateAuthUI() {
    const currentUser = getCurrentUser();
    const signInBtn = document.getElementById('signInBtn');
    const signOutBtn = document.getElementById('signOutBtn');
    const userName = document.getElementById('userName');

    if (currentUser) {
        signInBtn.classList.add('hidden');
        signOutBtn.classList.remove('hidden');
        userName.textContent = `Welcome, ${currentUser.fullName}!`;
    } else {
        signInBtn.classList.remove('hidden');
        signOutBtn.classList.add('hidden');
        userName.textContent = '';
    }
}

// Modal functions
function openSignInModal() {
    document.getElementById('signInModal').classList.remove('hidden');
}

function closeSignInModal() {
    document.getElementById('signInModal').classList.add('hidden');
    document.getElementById('signInForm').reset();
}

function openSignUpModal() {
    document.getElementById('signUpModal').classList.remove('hidden');
}

function closeSignUpModal() {
    document.getElementById('signUpModal').classList.add('hidden');
    document.getElementById('signUpForm').reset();
}

function switchToSignUp(e) {
    e.preventDefault();
    closeSignInModal();
    openSignUpModal();
}

function switchToSignIn(e) {
    e.preventDefault();
    closeSignUpModal();
    openSignInModal();
}

// Handle Sign In
function handleSignIn(event) {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // Validate
    if (!email || !password) {
        alert('Please fill in all fields');
        return;
    }

    // Get users from storage
    const users = JSON.parse(localStorage.getItem('users')) || {};

    // Check if user exists and password is correct
    if (users[email] && users[email].password === password) {
        const user = {
            email: users[email].email,
            fullName: users[email].fullName
        };

        setCurrentUser(user);
        
        if (rememberMe) {
            localStorage.setItem('rememberUser', JSON.stringify(user));
        }

        closeSignInModal();
        alert(`Welcome back, ${user.fullName}!`);
    } else {
        alert('Invalid email or password. Try: user@example.com / password123');
    }
}

// Handle Sign Up
function handleSignUp(event) {
    event.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validate
    if (!fullName || !email || !password || !confirmPassword) {
        alert('Please fill in all fields');
        return;
    }

    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }

    // Get users from storage
    let users = JSON.parse(localStorage.getItem('users')) || {};

    // Check if user already exists
    if (users[email]) {
        alert('Email already registered. Please sign in instead.');
        return;
    }

    // Create new user
    users[email] = {
        email: email,
        password: password,
        fullName: fullName
    };

    // Save users and log in the new user
    localStorage.setItem('users', JSON.stringify(users));

    const user = {
        email: email,
        fullName: fullName
    };

    setCurrentUser(user);
    closeSignUpModal();
    alert(`Account created successfully! Welcome, ${fullName}!`);
}

// Sign Out
function signOut() {
    if (confirm('Are you sure you want to sign out?')) {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('rememberUser');
        updateAuthUI();
        // Reload user's progress
        if (typeof reloadUserProgress === 'function') {
            reloadUserProgress();
        }
        alert('You have been signed out.');
        // Optionally redirect to lesson menu
        goBackToMenu();
    }
}

// Check for remembered user on page load
function checkRememberedUser() {
    const rememberedUser = JSON.parse(localStorage.getItem('rememberUser'));
    if (rememberedUser && !getCurrentUser()) {
        setCurrentUser(rememberedUser);
    }
}

// Close modals when clicking outside
document.addEventListener('click', function(event) {
    const signInModal = document.getElementById('signInModal');
    const signUpModal = document.getElementById('signUpModal');

    if (event.target === signInModal) {
        closeSignInModal();
    }
    if (event.target === signUpModal) {
        closeSignUpModal();
    }
});

// Initialize on page load
window.addEventListener('load', function() {
    initializeUsers();
    checkRememberedUser();
    updateAuthUI();
});
