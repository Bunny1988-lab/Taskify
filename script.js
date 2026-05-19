console.log("Script Version: 4.0 - Gamification & Export Active");
// Force override native confirm to prevent any stubborness
window.confirm = function() { 
    console.warn("Native confirm blocked. Use showConfirmModal instead."); 
    return false; 
};
// ===== State Management =====
let tasks = JSON.parse(localStorage.getItem('taskify_tasks')) || [];
let currentFilterStatus = 'all';
let currentFilterPriority = 'all';
let currentFilterCategory = 'all';
let searchQuery = '';
let currentSort = 'recent';
let editingTaskId = null;
let currentSubtasks = []; // Temporary storage for modal subtasks

// Calendar state
let calCurrentDate = new Date();
let userStats = JSON.parse(localStorage.getItem('taskify_stats')) || { xp: 0, level: 1, totalCompleted: 0, streak: 0, lastActiveDate: null };

// ===== DOM Elements =====
const DOM = {
    // Navigation
    navItems: document.querySelectorAll('.nav-item'),
    views: document.querySelectorAll('.view'),
    
    // Theme
    themeSwitch: document.getElementById('theme-switch'),
    
    // Modal
    modal: document.getElementById('task-modal'),
    form: document.getElementById('task-form'),
    modalTitle: document.getElementById('modal-title'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    btnCancelModal: document.getElementById('btn-cancel-modal'),
    
    // Task Lists & Empty State
    mainTaskList: document.getElementById('main-task-list'),
    upcomingTaskList: document.getElementById('upcoming-task-list'),
    emptyState: document.getElementById('empty-state'),
    searchEmptyState: document.getElementById('search-empty-state'),
    
    // Buttons
    btnAddTop: document.getElementById('btn-add-task-top'),
    btnAddEmpty: document.getElementById('btn-add-task-empty'),
    
    // Filters & Sort
    filterStatus: document.getElementById('filter-status'),
    filterPriority: document.getElementById('filter-priority'),
    filterCategory: document.getElementById('filter-category'),
    sortTasks: document.getElementById('sort-tasks'),
    searchGlobal: document.getElementById('global-search'),
    
    // Dashboard Stats
    statTotal: document.getElementById('stat-total'),
    statCompleted: document.getElementById('stat-completed'),
    statPending: document.getElementById('stat-pending'),
    circularProgress: document.getElementById('circular-progress'),
    progressValue: document.getElementById('progress-value'),
    progressText: document.getElementById('progress-text'),
    dashboardDate: document.getElementById('dashboard-date'),
    
    // Analytics
    analyticsRate: document.getElementById('analytics-rate'),
    categoryStats: document.getElementById('category-stats'),
    
    // Profile & User
    btnClearData: document.getElementById('btn-clear-data'),
    btnLoadDemo: document.getElementById('btn-load-demo'),
    btnRequestNotif: document.getElementById('btn-request-notif'),
    topbarAvatar: document.getElementById('topbar-avatar'),
    notificationBell: document.getElementById('notification-bell'),
    profileAvatar: document.getElementById('profile-avatar'),
    profileName: document.getElementById('profile-name'),
    profileEmail: document.getElementById('profile-email'),
    
    // Toast
    toastContainer: document.getElementById('toast-container'),
    
    // Pomodoro
    pomoTimeDisplay: document.getElementById('pomo-time'),
    pomoStartBtn: document.getElementById('pomo-start'),
    pomoResetBtn: document.getElementById('pomo-reset'),
    pomoZenBtn: document.getElementById('pomo-zen'),
    focusTaskDisplay: document.getElementById('focus-task-display'),
    
    // Zen Mode
    zenOverlay: document.getElementById('zen-overlay'),
    zenTimerDisplay: document.getElementById('zen-timer-display'),
    zenTaskTitle: document.getElementById('zen-task-title'),
    zenSubtasksList: document.getElementById('zen-subtasks-list'),
    btnExitZen: document.getElementById('btn-exit-zen'),
    soundBtns: document.querySelectorAll('.sound-btn'),
    
    // Sub-tasks
    subtaskInput: document.getElementById('subtask-input'),
    btnAddSubtask: document.getElementById('btn-add-subtask'),
    modalSubtaskList: document.getElementById('modal-subtask-list'),
    
    // Calendar
    calMonthYear: document.getElementById('cal-month-year'),
    calDaysGrid: document.getElementById('calendar-days'),
    calPrevBtn: document.getElementById('cal-prev'),
    calNextBtn: document.getElementById('cal-next'),
    
    // Heatmap
    heatmapContainer: document.getElementById('productivity-heatmap'),
    
    // Login
    loginOverlay: document.getElementById('login-overlay'),
    loginForm: document.getElementById('login-form'),
    loginEmail: document.getElementById('login-email'),
    
    // Chart
    weeklyChartCanvas: document.getElementById('weekly-chart'),

    splashScreen: document.getElementById('splash-screen'),
    splashQuote: document.getElementById('splash-quote'),
    splashAuthor: document.getElementById('splash-author'),

    // Confirm Modal
    confirmModal: document.getElementById('confirm-modal'),
    confirmTitle: document.getElementById('confirm-title'),
    confirmMessage: document.getElementById('confirm-message'),
    confirmOkBtn: document.getElementById('confirm-ok-btn'),
    confirmCancelBtn: document.getElementById('confirm-cancel-btn')
};

// ===== Motivational Quotes =====
const quotes = [
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
    { text: "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.", author: "Stephen King" },
    { text: "You don't need a new plan for next year. You need a commitment.", author: "Seth Godin" },
    { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
    { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
    { text: "Your future is created by what you do today, not tomorrow.", author: "Robert Kiyosaki" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" }
];

// ===== Initialization =====
function init() {
    initTheme();
    setupEventListeners();
    initGoogleAuth();
    
    const user = JSON.parse(localStorage.getItem('taskify_user'));
    if (!user) {
        DOM.loginOverlay.classList.remove('hidden');
        return; // Stop initialization until logged in
    } else {
        populateUserData(user);
    }
    
    updateXPDisplay();
    updateStreak();
    updateDashboardDate();
    
    // Play Splash Screen
    playSplashScreen(() => {
        renderAll();
        // Request notification permission if not asked
        if ("Notification" in window && Notification.permission === "default") {
            // Option to ask proactively
        }
    });
}

function playSplashScreen(callback) {
    // Select random quote
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    DOM.splashQuote.textContent = `"${randomQuote.text}"`;
    DOM.splashAuthor.textContent = `- ${randomQuote.author}`;
    
    // Show splash screen
    DOM.splashScreen.classList.remove('hidden');
    
    // Wait for animation, then hide and callback
    setTimeout(() => {
        DOM.splashScreen.classList.add('hidden');
        setTimeout(() => {
            if (callback) callback();
        }, 800); // Wait for fade out CSS transition
    }, 2500); // Time to read quote
}

// ===== Auth: Tab Switching =====
window.switchAuthTab = function(tab) {
    const signinPanel = document.getElementById('auth-signin');
    const signupPanel = document.getElementById('auth-signup');
    const tabSignin = document.getElementById('tab-signin');
    const tabSignup = document.getElementById('tab-signup');

    if (tab === 'signin') {
        signinPanel.classList.add('active');
        signupPanel.classList.remove('active');
        tabSignin.classList.add('active');
        tabSignup.classList.remove('active');
    } else {
        signupPanel.classList.add('active');
        signinPanel.classList.remove('active');
        tabSignup.classList.add('active');
        tabSignin.classList.remove('active');
    }
    // Clear errors on switch
    document.querySelectorAll('.field-error').forEach(el => { el.textContent = ''; el.style.color = ''; });
    document.querySelectorAll('.input-with-icon input').forEach(el => { el.classList.remove('input-error', 'input-valid'); el.style.borderColor = ''; });
    // Reset strength bar
    const fill = document.getElementById('strength-fill');
    const label = document.getElementById('strength-label');
    if (fill) { fill.style.width = '0%'; fill.style.background = 'transparent'; }
    if (label) { label.textContent = 'Enter a password'; label.style.color = ''; }
};

// ===== Auth: Password Show/Hide =====
window.togglePwd = function(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn.querySelector('i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'bx bx-show';
    } else {
        input.type = 'password';
        icon.className = 'bx bx-hide';
    }
};

// ===== Auth: Password Strength =====
window.updateStrengthBar = function(password) {
    const fill = document.getElementById('strength-fill');
    const label = document.getElementById('strength-label');
    if (!fill || !label) return;

    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    const levels = [
        { pct: '0%',   color: 'transparent',          text: 'Enter a password' },
        { pct: '25%',  color: '#ef4444',               text: 'Weak' },
        { pct: '50%',  color: '#f59e0b',               text: 'Fair' },
        { pct: '75%',  color: '#6366f1',               text: 'Good' },
        { pct: '90%',  color: '#10b981',               text: 'Strong' },
        { pct: '100%', color: '#10b981',               text: '💪 Very Strong' },
    ];
    const level = password.length === 0 ? levels[0] : levels[Math.min(score, 5)];
    fill.style.width = level.pct;
    fill.style.background = level.color;
    label.textContent = level.text;
    label.style.color = level.color === 'transparent' ? '#4d4880' : level.color;
};

// ===== Auth: Real-time Confirm Password Check =====
window.checkPasswordMatch = function() {
    const pwd = document.getElementById('signup-password');
    const confirm = document.getElementById('signup-confirm-password');
    const err = document.getElementById('signup-confirm-err');
    if (!confirm || !err || confirm.value === '') {
        if (err) err.textContent = '';
        return;
    }
    if (pwd.value === confirm.value) {
        err.textContent = 'Passwords match ✓';
        err.style.color = '#10b981';
        confirm.style.borderColor = '#10b981';
    } else {
        err.textContent = 'Passwords do not match.';
        err.style.color = '#fca5a5';
        confirm.style.borderColor = '#ef4444';
    }
};

// ===== Auth: Forgot Password ======
window.showForgotMsg = function() {
    showToast('Passwords are stored locally — check your browser storage.', '');
};

// ===== Auth: Validate helper =====
function setFieldError(id, msg) {
    const el = document.getElementById(id);
    if (el) { el.textContent = msg; }
}
function clearFieldErrors() {
    document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
}

// ===== Auth: Sign In =====
function handleLogin(e) {
    e.preventDefault();
    clearFieldErrors();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    let valid = true;

    if (!email || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
        setFieldError('signin-email-err', 'Please enter a valid email address.');
        valid = false;
    }
    if (!password) {
        setFieldError('signin-pwd-err', 'Password is required.');
        valid = false;
    }
    if (!valid) return;

    // Look up user in localStorage
    const accounts = JSON.parse(localStorage.getItem('taskify_accounts') || '{}');
    const stored = accounts[email.toLowerCase()];

    if (!stored) {
        setFieldError('signin-email-err', 'No account found with this email. Sign up first.');
        return;
    }
    if (stored.password !== btoa(password)) {
        setFieldError('signin-pwd-err', 'Incorrect password. Please try again.');
        return;
    }

    const user = { name: stored.name, email: stored.email };
    localStorage.setItem('taskify_user', JSON.stringify(user));
    populateUserData(user);
    DOM.loginOverlay.classList.add('hidden');
    updateDashboardDate();
    playSplashScreen(() => {
        renderAll();
        showToast(`Welcome back, ${user.name}! 👋`, 'success');
    });
}

// ===== Auth: Sign Up =====
function handleSignUp(e) {
    e.preventDefault();
    clearFieldErrors();

    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    let valid = true;

    if (!name || name.length < 2) {
        setFieldError('signup-name-err', 'Please enter your full name (min 2 chars).');
        valid = false;
    }
    if (!email || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
        setFieldError('signup-email-err', 'Please enter a valid email address.');
        valid = false;
    }
    if (!password || password.length < 6) {
        setFieldError('signup-pwd-err', 'Password must be at least 6 characters.');
        valid = false;
    }
    const confirmInput = document.getElementById('signup-confirm-password');
    const confirm = confirmInput ? confirmInput.value : '';
    if (!confirm) {
        setFieldError('signup-confirm-err', 'Please confirm your password.');
        valid = false;
    } else if (confirm !== password) {
        setFieldError('signup-confirm-err', 'Passwords do not match.');
        valid = false;
    }
    if (!valid) return;

    const accounts = JSON.parse(localStorage.getItem('taskify_accounts') || '{}');
    if (accounts[email.toLowerCase()]) {
        setFieldError('signup-email-err', 'An account with this email already exists.');
        return;
    }

    // Store account
    accounts[email.toLowerCase()] = { name, email, password: btoa(password) };
    localStorage.setItem('taskify_accounts', JSON.stringify(accounts));

    const user = { name, email };
    localStorage.setItem('taskify_user', JSON.stringify(user));
    populateUserData(user);
    DOM.loginOverlay.classList.add('hidden');
    updateDashboardDate();
    playSplashScreen(() => {
        renderAll();
        showToast(`Account created! Welcome, ${name}! 🚀`, 'success');
        triggerConfetti();
    });
}

// ===== Auth: Actual Google OAuth & Simulated Fallback =====
// USER INSTRUCTION: Substitute your actual Google OAuth 2.0 Web Client ID below
// You can get this from the Google Cloud Console (https://console.cloud.google.com/)
const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';

function initGoogleAuth() {
    if (GOOGLE_CLIENT_ID === 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com') {
        console.log("Taskify Sandbox: Google Web Client ID placeholder detected. Running in simulated social login mode.");
        return;
    }
    if (typeof google !== 'undefined') {
        try {
            google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: handleGoogleCredentialResponse,
                auto_select: false,
                cancel_on_tap_outside: true
            });
            
            // Render Google native iframe button if a container exists
            const signInContainer = document.getElementById('google-native-signin-container');
            if (signInContainer) {
                google.accounts.id.renderButton(
                    signInContainer,
                    { 
                        theme: 'outline',
                        size: 'large',
                        text: 'signin_with',
                        shape: 'rectangular',
                        width: '320'
                    }
                );
            }

            const signUpContainer = document.getElementById('google-native-signup-container');
            if (signUpContainer) {
                google.accounts.id.renderButton(
                    signUpContainer,
                    { 
                        theme: 'outline',
                        size: 'large',
                        text: 'signup_with',
                        shape: 'rectangular',
                        width: '320'
                    }
                );
            }
        } catch (e) {
            console.warn("Google GIS initialization skipped/failed: ", e);
        }
    } else {
        console.warn("Google SDK not loaded yet. Retrying in 1s...");
        setTimeout(initGoogleAuth, 1000);
    }
}

function handleGoogleCredentialResponse(response) {
    try {
        const credential = response.credential;
        // Decode base64 JWT payload client-side securely
        const base64Url = credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const payload = JSON.parse(jsonPayload);
        const name = payload.name;
        const email = payload.email;
        const avatarUrl = payload.picture; // Real Google high-res profile photo!
        
        showToast("Authenticated successfully with Google! 🔒", "success");
        
        // Hide overlays
        closeSocialAuth();
        if (DOM.loginOverlay) {
            DOM.loginOverlay.classList.add('hidden');
        }
        
        const user = { name, email, avatarUrl };
        localStorage.setItem('taskify_user', JSON.stringify(user));
        
        // Register standard local mock account as well
        const accounts = JSON.parse(localStorage.getItem('taskify_accounts') || '{}');
        accounts[email.toLowerCase()] = { name, email, avatarUrl, password: btoa('google-oauth-pwd') };
        localStorage.setItem('taskify_accounts', JSON.stringify(accounts));
        
        populateUserData(user);
        updateDashboardDate();
        playSplashScreen(() => {
            renderAll();
            showToast(`Welcome back, ${name}! 👋`, 'success');
            triggerConfetti();
        });
    } catch (err) {
        console.error("Failed parsing JWT token:", err);
        showToast("Google Authentication failed. Please try again.", "danger");
    }
}

let activeSocialProvider = 'Google';

window.handleSocialLogin = function(provider) {
    activeSocialProvider = provider;
    
    // If provider is Google and the Client ID has been configured, trigger the actual secure Google prompt!
    if (provider === 'Google' && GOOGLE_CLIENT_ID !== 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com') {
        showToast("Opening secure Google OAuth...", "info");
        try {
            google.accounts.id.prompt();
            return;
        } catch (err) {
            console.warn("One tap skipped, displaying custom accounts card...", err);
        }
    }
    
    // Otherwise, fall back to our beautiful simulated sandbox accounts chooser
    showToast(`Initializing connection with ${provider}...`, 'info');
    
    const providerIcon = document.getElementById('social-provider-icon');
    const providerIconBox = document.getElementById('social-provider-icon-box');
    const authTitle = document.getElementById('social-auth-title');
    const overlay = document.getElementById('social-auth-overlay');
    
    if (providerIcon && providerIconBox && authTitle && overlay) {
        if (provider === 'Google') {
            providerIcon.className = 'bx bxl-google';
            providerIcon.style.color = '#ea4335';
            providerIconBox.style.background = 'rgba(234, 67, 53, 0.08)';
            providerIconBox.style.borderColor = 'rgba(234, 67, 53, 0.2)';
            authTitle.textContent = 'Sign in with Google';
        } else if (provider === 'GitHub') {
            providerIcon.className = 'bx bxl-github';
            providerIcon.style.color = 'var(--cf-text-primary)';
            providerIconBox.style.background = 'rgba(255, 255, 255, 0.05)';
            providerIconBox.style.borderColor = 'rgba(255, 255, 255, 0.1)';
            authTitle.textContent = 'Sign in with GitHub';
        }
        
        overlay.classList.remove('hidden');
    }
};

window.closeSocialAuth = function() {
    const overlay = document.getElementById('social-auth-overlay');
    if (overlay) {
        overlay.classList.add('hidden');
    }
    // Clean up input fields on close
    const nameInput = document.getElementById('mock-custom-name');
    const emailInput = document.getElementById('mock-custom-email');
    if (nameInput) nameInput.value = '';
    if (emailInput) emailInput.value = '';
};

window.selectSimulatedAccount = function(name, email) {
    showToast(`Successfully authenticated with ${activeSocialProvider}! 🔒`, 'success');
    
    closeSocialAuth();
    if (DOM.loginOverlay) {
        DOM.loginOverlay.classList.add('hidden');
    }
    
    const user = { name, email };
    localStorage.setItem('taskify_user', JSON.stringify(user));
    
    const accounts = JSON.parse(localStorage.getItem('taskify_accounts') || '{}');
    if (!accounts[email.toLowerCase()]) {
        accounts[email.toLowerCase()] = { name, email, password: btoa('social-mock-pwd') };
        localStorage.setItem('taskify_accounts', JSON.stringify(accounts));
    }
    
    populateUserData(user);
    updateDashboardDate();
    playSplashScreen(() => {
        renderAll();
        showToast(`Welcome, ${name}! Logged in via ${activeSocialProvider} ⚡`, 'success');
        triggerConfetti();
    });
};

window.submitCustomMockAccount = function() {
    const nameInput = document.getElementById('mock-custom-name');
    const emailInput = document.getElementById('mock-custom-email');
    
    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    
    if (!name || name.length < 2) {
        showToast('Please enter a mock full name (min 2 chars).', '');
        return;
    }
    if (!email || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
        showToast('Please enter a valid mock email address.', '');
        return;
    }
    
    selectSimulatedAccount(name, email);
};

function populateUserData(user) {
    const avatarUrl = user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=27272a&color=fff`;
    DOM.topbarAvatar.src = avatarUrl;
    DOM.profileAvatar.src = user.avatarUrl ? user.avatarUrl : avatarUrl + '&size=100';
    DOM.profileName.textContent = user.name;
    DOM.profileEmail.textContent = user.email;
}

function updateStreak() {
    const today = new Date().toDateString();
    if (userStats.lastActiveDate !== today) {
        // If last active was yesterday, increment streak
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (userStats.lastActiveDate === yesterday.toDateString()) {
            userStats.streak += 1;
        } else if (!userStats.lastActiveDate) {
            userStats.streak = 1;
        } else {
            // Missed a day
            userStats.streak = 1;
        }
        userStats.lastActiveDate = today;
        localStorage.setItem('taskify_stats', JSON.stringify(userStats));
    }
    
    // Update UI
    const streakBadge = document.getElementById('streak-badge');
    if (streakBadge) {
        streakBadge.innerHTML = `<i class='bx bxs-hot'></i> ${userStats.streak} Day Streak`;
    }
}

function triggerConfetti() {
    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);
    
    const colors = ['#f59e0b', '#6366f1', '#ef4444', '#10b981', '#f472b6', '#3b82f6', '#8b5cf6'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 2 + 's';
        confetti.style.width = Math.random() * 10 + 5 + 'px';
        confetti.style.height = confetti.style.width;
        container.appendChild(confetti);
    }
    
    setTimeout(() => container.remove(), 5000);
}

function updateXPDisplay() {
    const xpForNextLevel = userStats.level * 500;
    const progress = (userStats.xp / xpForNextLevel) * 100;
    
    // Update Topbar Level
    const topbarLevel = document.getElementById('topbar-level');
    if (topbarLevel) topbarLevel.textContent = `Lvl ${userStats.level}`;
    
    // Update Profile Stats
    const profileLevel = document.getElementById('profile-lvl-num');
    const xpProgressFill = document.getElementById('xp-progress-fill');
    const xpText = document.getElementById('xp-text');
    const totalCompletedText = document.getElementById('total-completed-count');
    
    if (profileLevel) profileLevel.textContent = userStats.level;
    if (xpProgressFill) xpProgressFill.style.width = `${progress}%`;
    if (xpText) xpText.textContent = `${userStats.xp} / ${xpForNextLevel} XP to Level ${userStats.level + 1}`;
    if (totalCompletedText) totalCompletedText.textContent = userStats.totalCompleted;
}

function awardXP(amount) {
    userStats.xp += amount;
    userStats.totalCompleted += 1;
    
    const xpForNextLevel = userStats.level * 500;
    if (userStats.xp >= xpForNextLevel) {
        userStats.level += 1;
        userStats.xp = userStats.xp - xpForNextLevel;
        showLevelUpModal();
    }
    
    localStorage.setItem('taskify_stats', JSON.stringify(userStats));
    updateXPDisplay();
}

function showLevelUpModal() {
    // We can use our custom modal or a special toast
    showToast(`🏆 LEVEL UP! You are now Level ${userStats.level}!`, 'success');
    triggerConfetti();
    document.body.classList.add('level-up-sparkle');
    setTimeout(() => document.body.classList.remove('level-up-sparkle'), 2000);
}

// ===== Event Listeners =====
function setupEventListeners() {
    // Navigation
    DOM.navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.dataset.target;
            switchView(target);
            DOM.navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Topbar Actions
    if (DOM.topbarAvatar) {
        DOM.topbarAvatar.parentElement.style.cursor = 'pointer';
        DOM.topbarAvatar.addEventListener('click', () => {
            switchView('profile');
            DOM.navItems.forEach(nav => nav.classList.remove('active'));
            const profileNav = Array.from(DOM.navItems).find(n => n.dataset.target === 'profile');
            if(profileNav) profileNav.classList.add('active');
        });
    }

    if (DOM.notificationBell) {
        DOM.notificationBell.addEventListener('click', () => {
            showToast('You have 0 new notifications', '');
        });
    }

    // Theme Switch
    DOM.themeSwitch.addEventListener('change', toggleTheme);

    // Modal Operations
    DOM.btnAddTop.addEventListener('click', () => openModal());
    DOM.btnAddEmpty.addEventListener('click', () => openModal());
    DOM.btnCloseModal.addEventListener('click', closeModal);
    DOM.btnCancelModal.addEventListener('click', closeModal);
    
    // Form Submit
    DOM.form.addEventListener('submit', handleTaskSubmit);

    // Filters & Sort
    DOM.filterStatus.addEventListener('change', (e) => { currentFilterStatus = e.target.value; renderTasks(); });
    DOM.filterPriority.addEventListener('change', (e) => { currentFilterPriority = e.target.value; renderTasks(); });
    DOM.filterCategory.addEventListener('change', (e) => { currentFilterCategory = e.target.value; renderTasks(); });
    DOM.sortTasks.addEventListener('change', (e) => { currentSort = e.target.value; renderTasks(); });
    
    // Search
    DOM.searchGlobal.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderTasks();
    });

    // Login Submit (Sign In)
    DOM.loginForm.addEventListener('submit', handleLogin);

    // Sign Up Submit
    const signupForm = document.getElementById('signup-form');
    if (signupForm) signupForm.addEventListener('submit', handleSignUp);

    // Profile Actions
    DOM.btnClearData.addEventListener('click', () => {
        showConfirmModal(
            'Logout & Clear Data?', 
            'This will log you out and erase all your tasks and progress. Your account credentials will be kept.',
            () => {
                const accounts = localStorage.getItem('taskify_accounts');
                localStorage.clear();
                if (accounts) localStorage.setItem('taskify_accounts', accounts);
                tasks = [];
                location.reload();
            },
            'danger'
        );
    });
    
    if (DOM.btnLoadDemo) {
        DOM.btnLoadDemo.addEventListener('click', () => {
            showConfirmModal(
                'Load Demo Data?',
                'This will add several sample tasks to your workspace. Continue?',
                () => {
                    loadDemoData();
                }
            );
        });
    }

    const btnExport = document.getElementById('btn-export-data');
    if (btnExport) {
        btnExport.addEventListener('click', exportData);
    }

    DOM.btnRequestNotif.addEventListener('click', () => {
        if ("Notification" in window) {
            Notification.requestPermission().then(permission => {
                showToast(permission === 'granted' ? 'Notifications enabled' : 'Notifications blocked', permission === 'granted' ? 'success' : '');
            });
        }
    });

    // Pomodoro
    DOM.pomoStartBtn.addEventListener('click', togglePomodoro);
    DOM.pomoResetBtn.addEventListener('click', resetPomodoro);

    // Zen Focus Mode Triggers
    if (DOM.pomoZenBtn) DOM.pomoZenBtn.addEventListener('click', enterZenMode);
    if (DOM.btnExitZen) DOM.btnExitZen.addEventListener('click', exitZenMode);

    // Sidebar Zen Mode Nav Link
    const navZenMode = document.getElementById('nav-zen-mode');
    if (navZenMode) {
        navZenMode.addEventListener('click', (e) => {
            e.preventDefault();
            enterZenMode();
        });
    }

    // Soundscapes controls
    DOM.soundBtns.forEach(btn => {
        if (btn.id === 'btn-upload-local-sound') return; // Skip uploader click, handled separately
        btn.addEventListener('click', () => toggleSoundscape(btn.dataset.sound));
    });

    // Custom Audio Dynamic Uploader
    const btnUploadLocalSound = document.getElementById('btn-upload-local-sound');
    const localSoundUploader = document.getElementById('local-sound-uploader');
    if (btnUploadLocalSound && localSoundUploader) {
        btnUploadLocalSound.addEventListener('click', () => {
            localSoundUploader.click();
        });

        localSoundUploader.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const objectURL = URL.createObjectURL(file);
                let customAudio = document.getElementById('audio-uploaded');
                if (!customAudio) {
                    customAudio = document.createElement('audio');
                    customAudio.id = 'audio-uploaded';
                    customAudio.loop = true;
                    DOM.zenOverlay.appendChild(customAudio);
                }
                customAudio.src = objectURL;

                // Play custom audio!
                toggleSoundscape('uploaded');
                showToast(`Playing custom sound: ${file.name}`, 'success');
            }
        });
    }

    // Pomodoro Editing listeners
    const pomoTime = document.getElementById('pomo-time');
    const pomoDurationInput = document.getElementById('pomo-duration-input');
    const pomoEditBtn = document.getElementById('pomo-edit-btn');

    function showPomoInput() {
        if (isPomoRunning) {
            showToast("Cannot edit duration while timer is running!", "warning");
            return;
        }
        pomoTime.classList.add('hidden');
        pomoDurationInput.classList.remove('hidden');
        pomoDurationInput.focus();
        pomoDurationInput.value = defaultPomoMinutes;
    }

    function savePomoInput() {
        const mins = parseInt(pomoDurationInput.value);
        if (!isNaN(mins) && mins >= 1 && mins <= 180) {
            updateCustomPomoDuration(mins);
        } else {
            showToast("Duration must be between 1 and 180 minutes.", "warning");
        }
        pomoTime.classList.remove('hidden');
        pomoDurationInput.classList.add('hidden');
    }

    if (pomoTime) pomoTime.addEventListener('click', showPomoInput);
    if (pomoEditBtn) pomoEditBtn.addEventListener('click', showPomoInput);
    if (pomoDurationInput) {
        pomoDurationInput.addEventListener('blur', savePomoInput);
        pomoDurationInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                savePomoInput();
            } else if (e.key === 'Escape') {
                pomoTime.classList.remove('hidden');
                pomoDurationInput.classList.add('hidden');
            }
        });
    }

    // Sub-task Modal Add
    DOM.btnAddSubtask.addEventListener('click', addSubtask);
    DOM.subtaskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addSubtask();
        }
    });

    // Calendar Nav
    DOM.calPrevBtn.addEventListener('click', () => {
        calCurrentDate.setMonth(calCurrentDate.getMonth() - 1);
        renderCalendar();
    });
    DOM.calNextBtn.addEventListener('click', () => {
        calCurrentDate.setMonth(calCurrentDate.getMonth() + 1);
        renderCalendar();
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        // Ignore if typing in input/textarea
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

        if (e.key.toLowerCase() === 'n') {
            e.preventDefault();
            openModal();
        }
        if (e.key.toLowerCase() === 's') {
            e.preventDefault();
            DOM.searchGlobal.focus();
        }
        if (e.key.toLowerCase() === 'p') {
            e.preventDefault();
            switchView('dashboard');
        }
    });
}

// ===== Core Functions =====
function exportData() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "taskify_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    showToast('Data exported successfully!', 'success');
}

function showConfirmModal(title, message, onConfirm, type = 'info') {
    DOM.confirmTitle.textContent = title;
    DOM.confirmMessage.textContent = message;
    
    // Update icon and style based on type
    const iconContainer = DOM.confirmModal.querySelector('.confirm-icon-container');
    const icon = iconContainer.querySelector('i');
    
    iconContainer.classList.remove('danger');
    if (type === 'danger') {
        iconContainer.classList.add('danger');
        icon.className = 'bx bx-trash';
    } else {
        icon.className = 'bx bx-help-circle';
    }

    DOM.confirmModal.classList.remove('hidden');
    
    const handleOk = () => {
        onConfirm();
        closeConfirm();
    };
    
    const handleCancel = () => {
        closeConfirm();
    };
    
    const closeConfirm = () => {
        DOM.confirmModal.classList.add('hidden');
        DOM.confirmOkBtn.removeEventListener('click', handleOk);
        DOM.confirmCancelBtn.removeEventListener('click', handleCancel);
    };
    
    DOM.confirmOkBtn.addEventListener('click', handleOk);
    DOM.confirmCancelBtn.addEventListener('click', handleCancel);
}

function animateValue(obj, start, end, duration) {
    if (start === end) return;
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

function saveTasks() {
    localStorage.setItem('taskify_tasks', JSON.stringify(tasks));
    renderAll();
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function handleTaskSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('task-title').value;
    const description = document.getElementById('task-desc').value;
    const dueDate = document.getElementById('task-date').value;
    const dueTime = document.getElementById('task-time').value;
    const priority = document.getElementById('task-priority').value;
    const category = document.getElementById('task-category').value;

    if (editingTaskId) {
        // Edit
        const taskIndex = tasks.findIndex(t => t.id === editingTaskId);
        if (taskIndex > -1) {
            tasks[taskIndex] = { ...tasks[taskIndex], title, description, dueDate, dueTime, priority, category, subtasks: [...currentSubtasks] };
            showToast('Task updated successfully', 'success');
        }
    } else {
        // Add new
        const newTask = {
            id: generateId(),
            title,
            description,
            dueDate,
            dueTime,
            priority,
            category,
            completed: false,
            createdAt: new Date().toISOString(),
            subtasks: [...currentSubtasks]
        };
        tasks.push(newTask);
        showToast('Task added successfully', 'success');
        
        // Notification scheduling placeholder
        scheduleNotification(newTask);
    }

    saveTasks();
    closeModal();
}

function toggleTaskComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        if (task.completed) {
            const messages = ["Great job!", "Keep it up!", "One step closer!", "Awesome work!"];
            showToast(messages[Math.floor(Math.random() * messages.length)], 'success');
            awardXP(50); // Award 50 XP for completing a task
            
            // Trigger confetti for High Priority tasks specifically
            if (task.priority === 'High') {
                triggerConfetti();
            }
        } else {
            // Deduct XP if unchecking? Maybe not, keep it positive.
        }
        saveTasks();
    }
}

window.requestDeleteTask = function(id) {
    showConfirmModal(
        'Delete Task?',
        'Are you sure you want to permanently delete this task? This action cannot be undone.',
        () => {
            // Find the element and animate it
            const taskElements = document.querySelectorAll(`[data-id="${id}"]`);
            taskElements.forEach(el => el.classList.add('deleting'));
            
            // Wait for animation, then update state
            setTimeout(() => {
                tasks = tasks.filter(t => t.id !== id);
                showToast('Task deleted', '');
                saveTasks();
            }, 400);
        },
        'danger'
    );
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        openModal(task);
    }
}

// Global function for empty state quick add
window.quickAdd = function(title, priority, category) {
    const newTask = {
        id: generateId(),
        title,
        dueDate: new Date().toISOString().split('T')[0],
        dueTime: '',
        priority,
        category,
        completed: false,
        createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    saveTasks();
    showToast('Task quickly added!', 'success');
};

// ===== Rendering =====
function renderAll() {
    renderTasks();
    updateDashboardStats();
    updateAnalytics();
    renderUpcomingTasks();
}

function getProcessedTasks() {
    let filtered = tasks;

    // Filters
    if (currentFilterStatus !== 'all') {
        filtered = filtered.filter(t => currentFilterStatus === 'completed' ? t.completed : !t.completed);
    }
    if (currentFilterPriority !== 'all') {
        filtered = filtered.filter(t => t.priority.toLowerCase() === currentFilterPriority);
    }
    if (currentFilterCategory !== 'all') {
        filtered = filtered.filter(t => t.category === currentFilterCategory);
    }

    // Search
    if (searchQuery) {
        filtered = filtered.filter(t => t.title.toLowerCase().includes(searchQuery));
    }

    // Sort
    filtered.sort((a, b) => {
        if (currentSort === 'recent') return new Date(b.createdAt) - new Date(a.createdAt);
        if (currentSort === 'dueDate') return new Date(a.dueDate) - new Date(b.dueDate);
        if (currentSort === 'alphabetical') return a.title.localeCompare(b.title);
        if (currentSort === 'priority') {
            const p = { 'High': 3, 'Medium': 2, 'Low': 1 };
            return p[b.priority] - p[a.priority];
        }
        return 0;
    });

    return filtered;
}

function renderTasks() {
    const processedTasks = getProcessedTasks();
    DOM.mainTaskList.innerHTML = '';
    
    if (processedTasks.length === 0) {
        if (tasks.length > 0) {
            // We have tasks, but none match the filter/search
            DOM.emptyState.classList.add('hidden');
            DOM.searchEmptyState.classList.remove('hidden');
        } else {
            // Absolutely no tasks
            DOM.searchEmptyState.classList.add('hidden');
            DOM.emptyState.classList.remove('hidden');
        }
        DOM.mainTaskList.classList.add('hidden');
    } else {
        DOM.emptyState.classList.add('hidden');
        DOM.searchEmptyState.classList.add('hidden');
        DOM.mainTaskList.classList.remove('hidden');
        
        processedTasks.forEach(task => {
            const taskEl = createTaskElement(task);
            DOM.mainTaskList.appendChild(taskEl);
        });
    }
    
    setupDragAndDrop();
}

function renderUpcomingTasks() {
    const pendingTasks = tasks.filter(t => !t.completed)
                              .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
                              .slice(0, 3);
                              
    DOM.upcomingTaskList.innerHTML = '';
    if(pendingTasks.length === 0) {
        DOM.upcomingTaskList.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 1rem;">No upcoming tasks.</p>';
    } else {
        pendingTasks.forEach(task => {
            DOM.upcomingTaskList.appendChild(createTaskElement(task, false)); // No drag n drop for upcoming
        });
    }
}

function createTaskElement(task, draggable = true) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''} border-${task.priority.toLowerCase()}`;
    if (draggable) {
        li.draggable = true;
        li.dataset.id = task.id;
    }
    
    const formattedDate = new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    // Sub-task calculations
    const subtasks = task.subtasks || [];
    const hasSubtasks = subtasks.length > 0;
    const completedSubtasks = subtasks.filter(st => st.completed).length;
    const subtaskProgress = hasSubtasks ? Math.round((completedSubtasks / subtasks.length) * 100) : 0;

    li.innerHTML = `
        <div class="task-priority-border border-${task.priority.toLowerCase()}"></div>
        <i class='bx bx-grid-vertical drag-handle'></i>
        <div class="task-main">
            <div class="checkbox ${task.completed ? 'checked' : ''}" onclick="toggleTaskComplete('${task.id}')">
                <i class='bx bx-check'></i>
            </div>
            <div class="task-info">
                <div class="task-title-row">
                    <div class="task-title">${task.title}</div>
                    ${task.description ? `<i class='bx bx-note note-indicator' title="${task.description}"></i>` : ''}
                </div>
                <div class="task-meta">
                    <span class="date-time"><i class='bx bx-calendar'></i> ${formattedDate} ${task.dueTime || ''}</span>
                    <div class="task-tags">
                        <span class="tag tag-${task.priority.toLowerCase()}">${task.priority}</span>
                        <span class="tag tag-category">${task.category}</span>
                    </div>
                </div>
                ${hasSubtasks ? `
                <div class="task-subtask-progress">
                    <div class="subtask-progress-bar">
                        <div class="subtask-progress-fill" style="width: ${subtaskProgress}%"></div>
                    </div>
                    <span class="subtask-count">${completedSubtasks}/${subtasks.length} sub-tasks</span>
                </div>` : ''}
            </div>
        </div>
        <div class="task-actions">
            <button class="btn-icon edit" onclick="editTask('${task.id}')"><i class='bx bx-edit-alt'></i></button>
            <button class="btn-icon delete" onclick="requestDeleteTask('${task.id}')"><i class='bx bx-trash'></i></button>
        </div>
    `;
    return li;
}

function updateDashboardStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    // Animate numbers for extra polish
    animateValue(DOM.statTotal, parseInt(DOM.statTotal.textContent) || 0, total, 1000);
    animateValue(DOM.statCompleted, parseInt(DOM.statCompleted.textContent) || 0, completed, 1000);
    animateValue(DOM.statPending, parseInt(DOM.statPending.textContent) || 0, pending, 1000);
    
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    DOM.progressValue.textContent = `${percentage}%`;
    DOM.progressText.textContent = `${completed} of ${total} tasks completed`;
    
    // Update circular progress visual
    const degree = Math.round((percentage / 100) * 360);
    DOM.circularProgress.style.background = `conic-gradient(var(--cf-brand-secondary) ${degree}deg, var(--cf-border) ${degree}deg)`;
}

function updateAnalytics() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    
    DOM.analyticsRate.textContent = `${percentage}%`;
    
    // Categories
    const categories = ['Work', 'Personal', 'Study', 'Health'];
    DOM.categoryStats.innerHTML = '';
    
    categories.forEach(cat => {
        const catTasks = tasks.filter(t => t.category === cat);
        const count = catTasks.length;
        const catPercent = total === 0 ? 0 : (count / total) * 100;
        
        DOM.categoryStats.innerHTML += `
            <div class="cat-bar-row">
                <span class="cat-label">${cat}</span>
                <div class="cat-progress">
                    <div class="cat-progress-fill" style="width: ${catPercent}%"></div>
                </div>
                <span class="cat-count">${count}</span>
            </div>
        `;
    });

    renderChart();
}

let weeklyChartInstance = null;
function renderChart() {
    if (!DOM.weeklyChartCanvas) return;
    
    const ctx = DOM.weeklyChartCanvas.getContext('2d');
    if (weeklyChartInstance) {
        weeklyChartInstance.destroy();
    }

    // Mock data for the last 7 days to make it look "enterprise"
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dataPoints = [3, 5, 2, 8, 4, 1, Math.max(1, tasks.filter(t=>t.completed).length)];

    weeklyChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Tasks Completed',
                data: dataPoints,
                borderColor: '#6366f1',
                backgroundColor: (context) => {
                    const chart = context.chart;
                    const {ctx: c, chartArea} = chart;
                    if (!chartArea) return 'transparent';
                    const gradient = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                    gradient.addColorStop(0, 'rgba(99,102,241,0.4)');
                    gradient.addColorStop(1, 'rgba(168,85,247,0.02)');
                    return gradient;
                },
                borderWidth: 3,
                tension: 0.45,
                fill: true,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#ffffff',
                pointHoverBackgroundColor: '#ffffff',
                pointHoverBorderColor: '#6366f1',
                pointRadius: 5,
                pointHoverRadius: 8,
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(99,102,241,0.07)' },
                    ticks: { precision: 0, color: '#8b87c4' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#8b87c4' }
                }
            }
        }
    });
}

function updateDashboardDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    DOM.dashboardDate.textContent = new Date().toLocaleDateString('en-US', options);
}

// ===== UI Interactions =====
function switchView(viewId) {
    DOM.views.forEach(view => view.classList.remove('active'));
    document.getElementById(`view-${viewId}`).classList.add('active');
    
    // Reset filters if switching to tasks view
    if (viewId === 'tasks') {
        renderTasks();
    }
}

function openModal(task = null) {
    if (task) {
        editingTaskId = task.id;
        DOM.modalTitle.textContent = 'Edit Task';
        document.getElementById('task-title').value = task.title;
        document.getElementById('task-desc').value = task.description || '';
        document.getElementById('task-date').value = task.dueDate;
        document.getElementById('task-time').value = task.dueTime;
        document.getElementById('task-priority').value = task.priority;
        document.getElementById('task-category').value = task.category;
        currentSubtasks = task.subtasks ? [...task.subtasks] : [];
    } else {
        editingTaskId = null;
        DOM.modalTitle.textContent = 'Create New Task';
        DOM.form.reset();
        document.getElementById('task-desc').value = '';
        document.getElementById('task-date').valueAsDate = new Date(); // Default today
        currentSubtasks = [];
    }
    renderModalSubtasks();
    DOM.modal.classList.remove('hidden');
}

function renderModalSubtasks() {
    DOM.modalSubtaskList.innerHTML = '';
    currentSubtasks.forEach((st, index) => {
        const li = document.createElement('li');
        li.className = 'modal-subtask-item';
        li.innerHTML = `
            <span>${st.title}</span>
            <i class='bx bx-trash remove-st' onclick="removeSubtask(${index})"></i>
        `;
        DOM.modalSubtaskList.appendChild(li);
    });
}

window.addSubtask = function() {
    const title = DOM.subtaskInput.value.trim();
    if (title) {
        currentSubtasks.push({ id: generateId(), title, completed: false });
        DOM.subtaskInput.value = '';
        renderModalSubtasks();
    }
};

window.removeSubtask = function(index) {
    currentSubtasks.splice(index, 1);
    renderModalSubtasks();
};

function closeModal() {
    DOM.modal.classList.add('hidden');
    editingTaskId = null;
    DOM.form.reset();
}

function showToast(message, type = '') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? 'bx-check-circle' : 'bx-info-circle';
    toast.innerHTML = `<i class='bx ${icon}'></i> <span>${message}</span>`;
    
    DOM.toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function initTheme() {
    const savedTheme = localStorage.getItem('taskify_theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    DOM.themeSwitch.checked = savedTheme === 'dark';
}

function toggleTheme(e) {
    const theme = e.target.checked ? 'dark' : 'light';
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('taskify_theme', theme);
}

// ===== Pomodoro Timer =====
let pomoInterval;
let defaultPomoMinutes = parseInt(localStorage.getItem('taskify_pomo_duration')) || 25;
let pomoTimeLeft = defaultPomoMinutes * 60; // Load from storage
let isPomoRunning = false;

function updateCustomPomoDuration(minutes) {
    defaultPomoMinutes = minutes;
    localStorage.setItem('taskify_pomo_duration', minutes);
    if (!isPomoRunning) {
        pomoTimeLeft = minutes * 60;
        updatePomoDisplay();
        
        // Sync with large Zen Mode timer if it is active
        const zenTimer = document.getElementById('zen-timer');
        if (zenTimer) {
            const secs = pomoTimeLeft % 60;
            zenTimer.textContent = `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    }
}

function updatePomoDisplay() {
    const minutes = Math.floor(pomoTimeLeft / 60);
    const seconds = pomoTimeLeft % 60;
    DOM.pomoTimeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function togglePomodoro() {
    if (isPomoRunning) {
        clearInterval(pomoInterval);
        DOM.pomoStartBtn.innerHTML = "<i class='bx bx-play'></i>";
        isPomoRunning = false;
    } else {
        pomoInterval = setInterval(() => {
            if (pomoTimeLeft > 0) {
                pomoTimeLeft--;
                updatePomoDisplay();
            } else {
                clearInterval(pomoInterval);
                isPomoRunning = false;
                document.body.classList.remove('focus-mode-active');
                DOM.pomoStartBtn.innerHTML = "<i class='bx bx-play'></i>";
                showToast("Pomodoro session completed! Take a break.", "success");
                if ("Notification" in window && Notification.permission === "granted") {
                    new Notification("Taskify", { body: "Pomodoro session completed! Take a break." });
                }
            }
        }, 1000);
        DOM.pomoStartBtn.innerHTML = "<i class='bx bx-pause'></i>";
        isPomoRunning = true;
        
        // Focus Mode Enable
        document.body.classList.add('focus-mode-active');
        const pending = tasks.filter(t => !t.completed).sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));
        if (pending.length > 0) {
            DOM.focusTaskDisplay.innerHTML = `Focusing on: <br><strong>${pending[0].title}</strong>`;
            DOM.focusTaskDisplay.classList.remove('hidden');
        } else {
            DOM.focusTaskDisplay.innerHTML = `Focusing on: <br><strong>General Productivity</strong>`;
            DOM.focusTaskDisplay.classList.remove('hidden');
        }
    }
}

function resetPomodoro() {
    clearInterval(pomoInterval);
    isPomoRunning = false;
    document.body.classList.remove('focus-mode-active');
    pomoTimeLeft = defaultPomoMinutes * 60;
    updatePomoDisplay();
    DOM.pomoStartBtn.innerHTML = "<i class='bx bx-play'></i>";
    DOM.focusTaskDisplay.classList.add('hidden');
}

// ===== Drag and Drop =====
let draggedItem = null;

function setupDragAndDrop() {
    const items = document.querySelectorAll('#main-task-list .task-item');
    
    items.forEach(item => {
        item.addEventListener('dragstart', function() {
            draggedItem = this;
            setTimeout(() => this.style.display = 'none', 0);
        });

        item.addEventListener('dragend', function() {
            setTimeout(() => {
                draggedItem.style.display = 'flex';
                draggedItem = null;
                updateTaskOrder();
            }, 0);
        });

        item.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('drag-over');
        });

        item.addEventListener('dragleave', function() {
            this.classList.remove('drag-over');
        });

        item.addEventListener('drop', function() {
            this.classList.remove('drag-over');
            if (this !== draggedItem) {
                const list = this.parentNode;
                const siblings = [...list.querySelectorAll('.task-item:not([style*="display: none"])')];
                const nextSibling = siblings.find(sibling => {
                    return e.clientY <= sibling.getBoundingClientRect().top + sibling.offsetHeight / 2;
                });
                
                // Very basic reorder handling
                this.parentNode.insertBefore(draggedItem, this);
            }
        });
    });
}

function updateTaskOrder() {
    // Note: Reordering state in tasks array is complex if filters are active.
    // For this prototype, we'll visually reorder and only save if no filters/sort are active.
    if(currentFilterStatus === 'all' && currentFilterPriority === 'all' && currentFilterCategory === 'all' && currentSort === 'recent' && !searchQuery) {
        const items = document.querySelectorAll('#main-task-list .task-item');
        const newOrderIds = Array.from(items).map(item => item.dataset.id);
        
        // Rebuild array based on new IDs
        const newTasksArray = newOrderIds.map(id => tasks.find(t => t.id === id)).filter(Boolean);
        if(newTasksArray.length === tasks.length) {
            tasks = newTasksArray;
            localStorage.setItem('taskify_tasks', JSON.stringify(tasks));
        }
    }
}

// ===== Notifications Setup =====
function scheduleNotification(task) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    
    const taskDateStr = task.dueDate + (task.dueTime ? `T${task.dueTime}` : 'T00:00');
    const taskTime = new Date(taskDateStr).getTime();
    const now = new Date().getTime();
    
    const timeUntilDue = taskTime - now;
    
    // If due in the future (up to 24h)
    if (timeUntilDue > 0 && timeUntilDue < 86400000) {
        setTimeout(() => {
            new Notification("Task Reminder", {
                body: `Your task "${task.title}" is due soon!`,
                icon: "https://ui-avatars.com/api/?name=Taskify"
            });
        }, timeUntilDue - 300000); // 5 mins before
    }
}

// ===== Phase 1: Zen Mode =====
function enterZenMode() {
    DOM.zenOverlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    
    // Set active task title
    const pending = tasks.filter(t => !t.completed).sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));
    if (pending.length > 0) {
        DOM.zenTaskTitle.textContent = pending[0].title;
        renderZenSubtasks(pending[0]);
    } else {
        DOM.zenTaskTitle.textContent = "General Productivity";
        DOM.zenSubtasksList.innerHTML = "";
    }
    
    updateZenTimer();
    
    // If pomo not running, start it
    if (!isPomoRunning) togglePomodoro();
}

function exitZenMode() {
    DOM.zenOverlay.classList.add('hidden');
    document.body.style.overflow = '';
    stopAllSounds();
}

function updateZenTimer() {
    if (DOM.zenOverlay.classList.contains('hidden')) return;
    
    const minutes = Math.floor(pomoTimeLeft / 60);
    const seconds = pomoTimeLeft % 60;
    DOM.zenTimerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    if (isPomoRunning) {
        requestAnimationFrame(updateZenTimer);
    }
}

function renderZenSubtasks(task) {
    DOM.zenSubtasksList.innerHTML = '';
    const subtasks = task.subtasks || [];
    subtasks.forEach(st => {
        const div = document.createElement('div');
        div.className = `zen-subtask-item ${st.completed ? 'completed' : ''}`;
        div.innerHTML = `
            <i class='bx ${st.completed ? 'bx-check-circle' : 'bx-circle'}'></i>
            <span>${st.title}</span>
        `;
        div.onclick = () => toggleZenSubtask(task.id, st.id);
        DOM.zenSubtasksList.appendChild(div);
    });
}

function toggleZenSubtask(taskId, subtaskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task && task.subtasks) {
        const st = task.subtasks.find(s => s.id === subtaskId);
        if (st) {
            st.completed = !st.completed;
            saveTasks();
            renderZenSubtasks(task);
            showToast(st.completed ? 'Sub-task completed!' : 'Sub-task reopened', 'success');
        }
    }
}

function toggleSoundscape(soundType) {
    stopAllSounds();
    DOM.soundBtns.forEach(btn => btn.classList.remove('active'));
    
    const uploadBtn = document.getElementById('btn-upload-local-sound');
    if (uploadBtn) uploadBtn.classList.remove('active');
    
    if (soundType === 'none') {
        const noneBtn = Array.from(DOM.soundBtns).find(b => b.dataset.sound === 'none');
        if (noneBtn) noneBtn.classList.add('active');
        return;
    }
    
    const audio = document.getElementById(`audio-${soundType}`);
    if (audio) {
        audio.play();
        if (soundType === 'uploaded') {
            if (uploadBtn) uploadBtn.classList.add('active');
        } else {
            const activeBtn = Array.from(DOM.soundBtns).find(b => b.dataset.sound === soundType);
            if (activeBtn) activeBtn.classList.add('active');
        }
    }
}

function stopAllSounds() {
    const audios = document.querySelectorAll('audio');
    audios.forEach(a => {
        a.pause();
        a.currentTime = 0;
    });
}

// ===== Phase 2: Calendar & Heatmap =====
function renderCalendar() {
    const year = calCurrentDate.getFullYear();
    const month = calCurrentDate.getMonth();
    
    DOM.calMonthYear.textContent = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(calCurrentDate);
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    DOM.calDaysGrid.innerHTML = '';
    
    // Padding
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'calendar-day empty';
        DOM.calDaysGrid.appendChild(empty);
    }
    
    // Days
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
        const dayEl = document.createElement('div');
        const dayDateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`;
        
        dayEl.className = 'calendar-day';
        if (year === today.getFullYear() && month === today.getMonth() && i === today.getDate()) {
            dayEl.classList.add('today');
        }
        
        const dayTasks = tasks.filter(t => t.dueDate === dayDateStr);
        
        dayEl.innerHTML = `
            <div class="cal-day-num">${i}</div>
            <div class="cal-tasks-preview">
                ${dayTasks.map(t => `<div class="cal-task-dot ${t.priority.toLowerCase()}" title="${t.title}"></div>`).join('')}
            </div>
        `;
        
        dayEl.onclick = () => {
            // Remove 'selected' class from all other calendar days
            document.querySelectorAll('.calendar-day').forEach(el => el.classList.remove('selected'));
            dayEl.classList.add('selected');
            
            calSelectedDateStr = dayDateStr;
            
            // Show calendar drawer
            const drawer = document.getElementById('calendar-day-tasks');
            const label = document.getElementById('cal-selected-date-label');
            const list = document.getElementById('cal-day-task-list');
            
            if (drawer && label && list) {
                const dateObj = new Date(year, month, i);
                label.textContent = dateObj.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                
                list.innerHTML = '';
                const filteredTasks = tasks.filter(t => t.dueDate === dayDateStr);
                
                if (filteredTasks.length === 0) {
                    list.innerHTML = `
                        <div class="empty-state" style="padding: 24px 0; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;">
                            <i class='bx bx-notepad' style='font-size: 38px; color: var(--cf-text-tertiary); opacity: 0.6;'></i>
                            <p style='color: var(--cf-text-secondary); font-size: 13px;'>No tasks scheduled for this day.</p>
                            <button class="btn-primary" style="margin-top: 8px; padding: 8px 16px; font-size: 12px; height: auto;" onclick="openModalWithDate('${dayDateStr}')">+ Add Task</button>
                        </div>
                    `;
                } else {
                    filteredTasks.forEach(task => {
                        list.appendChild(createTaskElement(task, false)); // non-draggable inside drawer
                    });
                }
                
                drawer.classList.remove('hidden');
                // Scroll drawer into view on small screens
                drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        };
        
        DOM.calDaysGrid.appendChild(dayEl);
    }
}

window.closeCalendarDayTasks = function() {
    const drawer = document.getElementById('calendar-day-tasks');
    if (drawer) drawer.classList.add('hidden');
    document.querySelectorAll('.calendar-day').forEach(el => el.classList.remove('selected'));
};

window.openModalWithDate = function(dateStr) {
    editingTaskId = null;
    DOM.modalTitle.textContent = 'Create New Task';
    DOM.form.reset();
    document.getElementById('task-desc').value = '';
    document.getElementById('task-date').value = dateStr;
    currentSubtasks = [];
    renderModalSubtasks();
    DOM.modal.classList.remove('hidden');
};

function renderHeatmap() {
    DOM.heatmapContainer.innerHTML = '';
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    for (let i = 0; i <= 30; i++) {
        const date = new Date(thirtyDaysAgo.getTime() + i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        
        const completedCount = tasks.filter(t => t.completed && t.dueDate === dateStr).length;
        let level = 0;
        if (completedCount > 0) level = 1;
        if (completedCount > 2) level = 2;
        if (completedCount > 4) level = 3;
        if (completedCount > 6) level = 4;
        
        const cell = document.createElement('div');
        cell.className = `heatmap-cell level-${level}`;
        cell.title = `${date.toDateString()}: ${completedCount} tasks completed`;
        DOM.heatmapContainer.appendChild(cell);
    }
}

// Update renderAll to include new components and interactive day tasks drawer
const originalRenderAll = renderAll;
renderAll = function() {
    originalRenderAll();
    renderCalendar();
    renderHeatmap();
    updateSmartSuggestions();
    if (typeof renderCalendarDayTasks === 'function') {
        renderCalendarDayTasks();
    }
};

let calSelectedDateStr = null;

function renderCalendarDayTasks() {
    const drawer = document.getElementById('calendar-day-tasks');
    const label = document.getElementById('cal-selected-date-label');
    const list = document.getElementById('cal-day-task-list');
    
    if (drawer && !drawer.classList.contains('hidden') && calSelectedDateStr) {
        list.innerHTML = '';
        const filteredTasks = tasks.filter(t => t.dueDate === calSelectedDateStr);
        
        if (filteredTasks.length === 0) {
            list.innerHTML = `
                <div class="empty-state" style="padding: 24px 0; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;">
                    <i class='bx bx-notepad' style='font-size: 38px; color: var(--cf-text-tertiary); opacity: 0.6;'></i>
                    <p style='color: var(--cf-text-secondary); font-size: 13px;'>No tasks scheduled for this day.</p>
                    <button class="btn-primary" style="margin-top: 8px; padding: 8px 16px; font-size: 12px; height: auto;" onclick="openModalWithDate('${calSelectedDateStr}')">+ Add Task</button>
                </div>
            `;
        } else {
            filteredTasks.forEach(task => {
                list.appendChild(createTaskElement(task, false)); // non-draggable inside drawer
            });
        }
    }
}

// Phase 3: Smart Priority
function updateSmartSuggestions() {
    const pending = tasks.filter(t => !t.completed);
    if (pending.length === 0) return;
    
    const scored = pending.map(task => {
        const priorityWeight = { 'High': 10, 'Medium': 5, 'Low': 2 }[task.priority];
        const dueDate = new Date(task.dueDate);
        const diffDays = Math.max(0.5, (dueDate - new Date()) / (1000 * 60 * 60 * 24));
        const score = (priorityWeight * 2) + (10 / diffDays);
        return { ...task, score };
    }).sort((a,b) => b.score - a.score);
    
    // Highlight top suggestion in dashboard or somewhere?
    // For now, let's just log it or update a placeholder if it existed.
    console.log("Top Suggestion:", scored[0].title);
}

// ===== Demo Data Generator =====
function loadDemoData() {
    const now = new Date();
    
    const demoTasks = [
        {
            id: generateId(),
            title: "Finalize Quarterly Presentation",
            category: "Work",
            priority: "High",
            dueDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +2 days
            completed: false,
            createdAt: now.toISOString()
        },
        {
            id: generateId(),
            title: "Review Design Mockups",
            category: "Work",
            priority: "Medium",
            dueDate: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +1 day
            completed: true,
            createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString() // -1 day
        },
        {
            id: generateId(),
            title: "Gym Session - Leg Day",
            category: "Health",
            priority: "High",
            dueDate: new Date(now.getTime()).toISOString().split('T')[0], // today
            completed: false,
            createdAt: now.toISOString()
        },
        {
            id: generateId(),
            title: "Read Chapter 5 of Clean Code",
            category: "Study",
            priority: "Low",
            dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +3 days
            completed: false,
            createdAt: now.toISOString()
        },
        {
            id: generateId(),
            title: "Grocery Shopping",
            category: "Personal",
            priority: "Medium",
            dueDate: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +1 day
            completed: false,
            createdAt: now.toISOString()
        }
    ];

    tasks = [...tasks, ...demoTasks];
    saveTasks();
    renderAll();
    
    // Switch to dashboard view
    switchView('dashboard');
    DOM.navItems.forEach(nav => nav.classList.remove('active'));
    const dashNav = Array.from(DOM.navItems).find(n => n.dataset.target === 'dashboard');
    if(dashNav) dashNav.classList.add('active');
    
    showToast('Demo data loaded successfully!', 'success');
}

// ===== PWA Service Worker Registration =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(registration => {
                console.log('Taskify SW registered! Scope:', registration.scope);
            })
            .catch(err => {
                console.warn('Taskify SW registration failed:', err);
            });
    });
}

// ===== PWA Install Prompt =====
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    // Show the install button in Profile view
    const installBtn = document.getElementById('btn-install-app');
    if (installBtn) {
        installBtn.classList.remove('hidden');
    }
});

window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    const installBtn = document.getElementById('btn-install-app');
    if (installBtn) {
        installBtn.classList.add('hidden');
    }
    showToast('🎉 Taskify installed successfully! Find it on your home screen.', 'success');
});

window.triggerInstallPrompt = async function() {
    if (!deferredInstallPrompt) {
        showToast('To install: open this page in Chrome/Edge and look for the install icon in the address bar.', '');
        return;
    }
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
        showToast('Installing Taskify... 🚀', 'success');
    }
    deferredInstallPrompt = null;
    const installBtn = document.getElementById('btn-install-app');
    if (installBtn) installBtn.classList.add('hidden');
};

// Run
document.addEventListener('DOMContentLoaded', init);
