// Theme management
let currentTheme = localStorage.getItem('theme') || 'light';

// API Configuration
const API_BASE_URL = 'http://localhost:4000/api';

// Current user data
let currentUser = null;
let authToken = null;

// VIP data for admin dashboard
const vipData = {
    'elon-musk': {
        name: 'Elon Musk',
        position: 'CEO, Tesla & SpaceX',
        threats: 12,
        mentions: 45.2,
        hashtags: 23.8,
        trending: [
            { title: 'Tesla Model S Update', description: 'New features and improvements announced', source: 'Verified Source' },
            { title: 'SpaceX Launch Success', description: 'Successful satellite deployment mission', source: 'Official Release' }
        ],
        hashtags: [
            { tag: '#TeslaInnovation', count: '15.2K' },
            { tag: '#SpaceXLaunch', count: '8.7K' }
        ],
        mentions: [
            { content: 'Amazing innovation from Tesla team! #TeslaInnovation', time: '2 hours ago' },
            { content: 'SpaceX continues to impress with their achievements', time: '5 hours ago' }
        ]
    },
    'mark-zuckerberg': {
        name: 'Mark Zuckerberg',
        position: 'CEO, Meta',
        threats: 8,
        mentions: 32.1,
        hashtags: 18.5,
        trending: [
            { title: 'Meta AI Development', description: 'New AI research and development initiatives', source: 'Verified Source' },
            { title: 'Meta Earnings Report', description: 'Q4 financial results and projections', source: 'Official Release' }
        ],
        hashtags: [
            { tag: '#MetaAI', count: '12.3K' },
            { tag: '#FutureOfSocial', count: '9.1K' }
        ],
        mentions: [
            { content: 'Meta\'s AI advancements are incredible! #MetaAI', time: '1 hour ago' },
            { content: 'Looking forward to Meta\'s next big announcement', time: '3 hours ago' }
        ]
    },
    'sundar-pichai': {
        name: 'Sundar Pichai',
        position: 'CEO, Google',
        threats: 15,
        mentions: 28.7,
        hashtags: 16.2,
        trending: [
            { title: 'Google Cloud Expansion', description: 'New data centers and services announced', source: 'Verified Source' },
            { title: 'Google AI Research', description: 'Breakthrough in machine learning algorithms', source: 'Official Release' }
        ],
        hashtags: [
            { tag: '#GoogleCloud', count: '11.8K' },
            { tag: '#GoogleAI', count: '7.4K' }
        ],
        mentions: [
            { content: 'Google Cloud is revolutionizing the industry! #GoogleCloud', time: '4 hours ago' },
            { content: 'Google\'s AI research is pushing boundaries', time: '6 hours ago' }
        ]
    },
    'tim-cook': {
        name: 'Tim Cook',
        position: 'CEO, Apple',
        threats: 6,
        mentions: 38.9,
        hashtags: 21.3,
        trending: [
            { title: 'iPhone 16 Preview', description: 'Upcoming features and design changes', source: 'Verified Source' },
            { title: 'Apple Sustainability Goals', description: 'Environmental initiatives and progress', source: 'Official Release' }
        ],
        hashtags: [
            { tag: '#iPhone16', count: '19.6K' },
            { tag: '#AppleEco', count: '12.7K' }
        ],
        mentions: [
            { content: 'Can\'t wait for the new iPhone! #iPhone16', time: '1 day ago' },
            { content: 'Apple\'s commitment to sustainability is inspiring', time: '2 days ago' }
        ]
    }
};

// DOM elements
const loadingScreen = document.getElementById('loading-screen');
const landingPage = document.getElementById('landing-page');
const userDashboard = document.getElementById('user-dashboard');
const adminDashboard = document.getElementById('admin-dashboard');
const loginModal = document.getElementById('login-modal');
const signupModal = document.getElementById('signup-modal');
const vipDetailsModal = document.getElementById('vip-details-modal');

// Theme toggle function
function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
    
    // Update theme icons
    const themeIcons = document.querySelectorAll('#theme-icon, #theme-icon-dashboard, #theme-icon-admin');
    themeIcons.forEach(icon => {
        icon.className = currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    });
}

// Initialize theme
function initializeTheme() {
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    // Update theme icons
    const themeIcons = document.querySelectorAll('#theme-icon, #theme-icon-dashboard, #theme-icon-admin');
    themeIcons.forEach(icon => {
        icon.className = currentTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    });
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Initialize theme
    initializeTheme();
    
    // Check if user is already logged in
    const storedUser = localStorage.getItem('currentUser');
    const storedToken = localStorage.getItem('authToken');
    
    if (storedUser && storedToken) {
        currentUser = JSON.parse(storedUser);
        authToken = storedToken;
        
        // Verify token is still valid
        verifyToken().then(isValid => {
            if (isValid) {
                if (currentUser.role === 'admin') {
                    showAdminDashboard();
                } else {
                    showUserDashboard();
                }
                return;
            } else {
                // Token expired, clear storage
                clearUserSession();
            }
        });
    }
    
    // Show loading screen for 4 seconds
    setTimeout(() => {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
            if (!currentUser) {
                showLandingPage();
            }
        }, 500);
    }, 4000);

    // Setup event listeners
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Login form submission
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Signup form submission
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }

    // Dashboard navigation
    setupDashboardNavigation();
}

// Show landing page
function showLandingPage() {
    landingPage.classList.remove('hidden');
    userDashboard.classList.add('hidden');
    adminDashboard.classList.add('hidden');
}

// Show login modal
function showLoginModal() {
    loginModal.classList.remove('hidden');
}

// Show signup modal
function showSignupModal() {
    signupModal.classList.remove('hidden');
}

// Close modal
function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const identifier = (emailInput ? emailInput.value : '').trim();
    const password = (passwordInput ? passwordInput.value : '').trim();

    if (!identifier || !password) {
        showNotification('Please enter email/username and password', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ identifier, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Store user session
            currentUser = data.user;
            authToken = data.token;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            localStorage.setItem('authToken', authToken);
            
            // Close modal
            closeModal('login-modal');
            
            // Show success message
            showNotification('Login successful! Welcome back!', 'success');
            
            // Show appropriate dashboard
            if (currentUser.role === 'admin') {
                showAdminDashboard();
            } else {
                showUserDashboard();
                // Show the profile section by default for users
                setTimeout(() => {
                    showUserSection('user-profile');
                    // Update the active nav link
                    const navLinks = document.querySelectorAll('#user-dashboard .nav-link');
                    navLinks.forEach(link => link.classList.remove('active'));
                    const profileLink = document.querySelector('#user-dashboard .nav-link[data-section="user-profile"]');
                    if (profileLink) {
                        profileLink.classList.add('active');
                    }
                }, 100);
            }
            
        } else {
            showNotification(data.error || 'Login failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Network error. Please check your connection.', 'error');
    }
}

// Handle signup
async function handleSignup(e) {
    e.preventDefault();
    
    const username = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm').value;
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match!', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters long!', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                username, 
                email, 
                password,
                role: 'user' 
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Close signup modal
            closeModal('signup-modal');
            
            // Show success message
            showNotification('Account created successfully! Please login to continue.', 'success');
            
            // Show login modal after a short delay
            setTimeout(() => {
                showLoginModal();
            }, 1000);
            
        } else {
            showNotification(data.error || 'Signup failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Signup error:', error);
        showNotification('Network error. Please check your connection.', 'error');
    }
}

// Show user dashboard
function showUserDashboard() {
    landingPage.classList.add('hidden');
    userDashboard.classList.remove('hidden');
    adminDashboard.classList.add('hidden');
}

// Show admin dashboard
function showAdminDashboard() {
    landingPage.classList.add('hidden');
    userDashboard.classList.add('hidden');
    adminDashboard.classList.remove('hidden');
}

// Setup dashboard navigation
function setupDashboardNavigation() {
    // User dashboard navigation
    const userNavLinks = document.querySelectorAll('#user-dashboard .nav-link');
    userNavLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links
            userNavLinks.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show corresponding section
            const sectionId = this.getAttribute('data-section');
            showUserSection(sectionId);
        });
    });

    // Admin dashboard navigation
    const adminNavLinks = document.querySelectorAll('#admin-dashboard .nav-link');
    adminNavLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links
            adminNavLinks.forEach(l => l.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show corresponding section
            const sectionId = this.getAttribute('data-section');
            showAdminSection(sectionId);
            if (sectionId === 'model-analysis') {
                setupModelAnalysisUI();
            }
            if (sectionId === 'live-tweets') {
                setupLiveTweetsUI();
            }
            if (sectionId === 'threats') {
                setupThreatsUI();
            }
        });
    });
}

// Show user dashboard section
function showUserSection(sectionId) {
    const sections = document.querySelectorAll('#user-dashboard .dashboard-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

// Show admin dashboard section
function showAdminSection(sectionId) {
    const sections = document.querySelectorAll('#admin-dashboard .dashboard-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Initialize specific sections
    if (sectionId === 'ai-detector') {
        initializeAIDetector();
    } else if (sectionId === 'fake-account-detection') {
        initializeFakeAccountDetection();
    }
}

// Setup Model Analysis UI events
function setupModelAnalysisUI() {
    const analyzeBtn = document.getElementById('admin-analyze-btn');
    if (analyzeBtn && analyzeBtn.dataset.bound !== '1') {
        analyzeBtn.dataset.bound = '1';
        analyzeBtn.addEventListener('click', runModelAnalysis);
    }
}

// Live Tweets UI
function setupLiveTweetsUI() {
    const btn = document.getElementById('refresh-tweets-btn');
    if (btn && btn.dataset.bound !== '1') {
        btn.dataset.bound = '1';
        btn.addEventListener('click', refreshAnalyzedTweetsNow);
    }
    // initial load and periodic refresh
    fetchAnalyzedTweets();
    if (!window._liveTweetsInterval) {
        window._liveTweetsInterval = setInterval(fetchAnalyzedTweets, 30000);
    }
}

// Threats UI
function setupThreatsUI() {
    const btn = document.getElementById('refresh-threats-btn');
    if (btn && btn.dataset.bound !== '1') {
        btn.dataset.bound = '1';
        btn.addEventListener('click', fetchHighThreatTweets);
    }
    
    // Add threat detection controls
    setupThreatDetectionControls();
    
    // initial load and periodic refresh
    fetchHighThreatTweets();
    if (!window._threatsInterval) {
        window._threatsInterval = setInterval(fetchHighThreatTweets, 30000);
    }
}

// Setup threat detection controls
function setupThreatDetectionControls() {
    const threatsSection = document.getElementById('threats');
    if (!threatsSection) return;
    
    // Add threat detection status and controls
    const controlsHtml = `
        <div class="threat-detection-controls">
            <h3>🚨 Threat Detection System</h3>
            <div class="threat-status">
                <span id="threat-detection-status">Checking status...</span>
            </div>
            <div class="threat-controls">
                <button id="start-threat-detection" class="btn btn-success">Start Detection</button>
                <button id="stop-threat-detection" class="btn btn-danger" style="display: none;">Stop Detection</button>
                <button id="clear-threats" class="btn btn-warning">Clear All Threats</button>
            </div>
            <div class="threat-stats">
                <span id="threat-stats">Loading stats...</span>
            </div>
        </div>
    `;
    
    // Insert controls before the threats list
    const threatsList = threatsSection.querySelector('.threats-list');
    if (threatsList) {
        threatsList.insertAdjacentHTML('beforebegin', controlsHtml);
        
        // Bind event listeners
        document.getElementById('start-threat-detection').addEventListener('click', startThreatDetection);
        document.getElementById('stop-threat-detection').addEventListener('click', stopThreatDetection);
        document.getElementById('clear-threats').addEventListener('click', clearAllThreats);
        
        // Load initial status
        loadThreatDetectionStatus();
    }
}

async function runModelAnalysis() {
    if (!authToken) {
        showNotification('Please login as admin to run analysis', 'error');
        return;
    }
    const input = document.getElementById('admin-analysis-input');
    const statusEl = document.getElementById('admin-analysis-status');
    const resultsEl = document.getElementById('admin-analysis-results');
    const texts = (input.value || '')
        .split(/\r?\n/)
        .map(t => t.trim())
        .filter(Boolean);

    if (!texts.length) {
        showNotification('Please enter at least one line of text', 'error');
        return;
    }

    statusEl.textContent = 'Running analysis...';
    resultsEl.innerHTML = '';

    try {
        const response = await fetch(`${API_BASE_URL}/admin/analyze-texts`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ texts })
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }

        const results = data.results || [];
        statusEl.textContent = `Got ${results.length} result(s).`;
        resultsEl.innerHTML = results.map(renderAnalysisResult).join('');
    } catch (err) {
        console.error('Analysis error:', err);
        statusEl.textContent = '';
        showNotification(`Analysis failed: ${err.message}`, 'error');
    }
}

async function fetchAnalyzedTweets() {
    if (!authToken) {
        showNotification('Please login as admin to view live tweets', 'error');
        return;
    }
    const statusEl = document.getElementById('live-tweets-status');
    const listEl = document.getElementById('live-tweets-list');
    statusEl.textContent = 'Loading tweets...';
    try {
        const resp = await fetch(`${API_BASE_URL}/admin/analyzed-tweets`, {
            headers: { 'Authorization': `Bearer ${authToken}`, 'Cache-Control': 'no-store' },
            cache: 'no-store'
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Request failed');
        const items = data.items || [];
        statusEl.textContent = `Showing ${items.length} analyzed tweet(s)`;
        if (!items.length) {
            listEl.innerHTML = '<div class="trend-card"><h3>No tweets yet</h3><p>Click Refresh Now and check server logs for query/rate limits.</p></div>';
        } else {
            listEl.innerHTML = items.map(renderTweetCard).join('');
        }
    } catch (e) {
        console.error('Tweets fetch error:', e);
        statusEl.textContent = '';
        showNotification(`Failed to load tweets: ${e.message}`,'error');
    }
}

async function fetchHighThreatTweets() {
    if (!authToken) {
        showNotification('Please login as admin to view threats', 'error');
        return;
    }
    const statusEl = document.getElementById('threats-status');
    const listEl = document.getElementById('threats-list');
    statusEl.textContent = 'Loading threats...';
    
    try {
        // Fetch real threats from the threat detection service
        const resp = await fetch(`${API_BASE_URL}/admin/detected-threats`, {
            headers: { 'Authorization': `Bearer ${authToken}`, 'Cache-Control': 'no-store' },
            cache: 'no-store'
        });
        
        if (resp.ok) {
            const data = await resp.json();
            const threats = data.threats || [];
            
            if (threats.length === 0) {
                statusEl.textContent = 'No threats detected yet';
                listEl.innerHTML = '<div class="trend-card"><h3>No threats detected</h3><p>Start threat detection to monitor for threats in real-time.</p><button class="btn btn-primary" onclick="startThreatDetection()">Start Threat Detection</button>';
            } else {
                statusEl.textContent = `Showing ${threats.length} detected threat(s)`;
                listEl.innerHTML = threats.map(renderThreatCard).join('');
            }
        } else {
            throw new Error('Failed to fetch threats');
        }
    } catch (e) {
        console.error('Error fetching threats:', e.message);
        statusEl.textContent = 'Failed to load threats';
        listEl.innerHTML = '<div class="trend-card"><h3>Error loading threats</h3><p>Please try again or check the server status.</p>';
    }
}

async function refreshAnalyzedTweetsNow() {
    if (!authToken) return;
    const statusEl = document.getElementById('live-tweets-status');
    statusEl.textContent = 'Refreshing...';
    try {
        await fetch(`${API_BASE_URL}/admin/analyzed-tweets/refresh`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        await fetchAnalyzedTweets();
    } catch (e) {
        statusEl.textContent = '';
        showNotification('Failed to refresh tweets', 'error');
    }
}

function renderAnalysisResult(r) {
    const level = (r.threat && r.threat.level) || 'UNKNOWN';
    const reason = (r.threat && r.threat.reason) || '';
    const sentiment = r.sentiment ? `${r.sentiment.label} (${Math.round((r.sentiment.score||0)*100)}%)` : 'n/a';
    const emotions = (r.top_emotions || []).map(e => `${e.label} (${Math.round((e.score||0)*100)}%)`).join(', ');
    const badgeClass = level === 'RED' ? 'fake' : (level === 'YELLOW' ? 'warning' : 'real');
    return `
        <div class="trend-card">
            <div class="trend-header">
                <span class="trend-type">Sentiment: ${sentiment}</span>
                <span class="verdict ${badgeClass}">${level}</span>
            </div>
            <h3>${escapeHtml(r.original_text || '')}</h3>
            <p>${escapeHtml(reason)}</p>
            <div class="trend-stats">
                <span><i class="fas fa-language"></i> Cleaned: ${escapeHtml(r.cleaned_text || '')}</span>
                <span><i class="fas fa-brain"></i> Emotions: ${escapeHtml(emotions)}</span>
            </div>
        </div>
    `;
}

function renderTweetCard(item) {
    const r = item.analysis;
    const t = item.tweet || {};
    const level = (r.threat && r.threat.level) || 'UNKNOWN';
    const badgeClass = level === 'RED' ? 'fake' : (level === 'YELLOW' ? 'warning' : 'real');
    const created = t.created_at ? new Date(t.created_at).toLocaleString() : '';
    const sentiment = r.sentiment ? `${r.sentiment.label} (${Math.round((r.sentiment.score||0)*100)}%)` : 'n/a';
    return `
    <div class="trend-card">
        <div class="trend-header">
            <span class="trend-type">${sentiment}</span>
            <span class="verdict ${badgeClass}">${level}</span>
        </div>
        <h3>${escapeHtml(t.text || '')}</h3>
        <div class="trend-stats">
            <span><i class="fas fa-clock"></i> ${escapeHtml(created)}</span>
            <span><i class="fab fa-twitter"></i> ID: ${escapeHtml(t.id || '')}</span>
        </div>
    </div>`;
}

function renderThreatCard(item) {
    const r = item.analysis;
    const t = item.tweet || {};
    const level = (r.threat && r.threat.level) || 'UNKNOWN';
    const reason = (r.threat && r.threat.reason) || '';
    const created = t.created_at ? new Date(t.created_at).toLocaleString() : '';
    const sentiment = r.sentiment ? `${r.sentiment.label} (${Math.round((r.sentiment.score||0)*100)}%)` : 'n/a';
    const emotions = (r.top_emotions || []).map(e => `${e.label} (${Math.round((e.score||0)*100)}%)`).join(', ');
    return `
    <div class="trend-card">
        <div class="trend-header">
            <span class="trend-type threat">🚨 HIGH THREAT</span>
            <span class="verdict fake">${level}</span>
        </div>
        <h3>${escapeHtml(t.text || '')}</h3>
        <p><strong>Reason:</strong> ${escapeHtml(reason)}</p>
        <div class="trend-stats">
            <span><i class="fas fa-clock"></i> ${escapeHtml(created)}</span>
            <span><i class="fas fa-brain"></i> ${escapeHtml(emotions)}</span>
        </div>
    </div>`;
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Show VIP details
function showVIPDetails(vipId) {
    const vip = vipData[vipId];
    if (!vip) return;
    
    // Update modal content
    document.getElementById('vip-name').textContent = vip.name;
    document.getElementById('vip-full-name').textContent = vip.name;
    document.getElementById('vip-position').textContent = vip.position;
    document.getElementById('threat-count').textContent = vip.threats;
    document.getElementById('mention-count').textContent = vip.mentions + 'K';
    document.getElementById('hashtag-count').textContent = vip.hashtags + 'K';
    
    // Show modal
    vipDetailsModal.classList.remove('hidden');
    
    // Setup VIP modal tabs
    setupVIPModalTabs();
}

// Setup VIP modal tabs
function setupVIPModalTabs() {
    const tabBtns = document.querySelectorAll('#vip-details-modal .tab-btn');
    const tabPanes = document.querySelectorAll('#vip-details-modal .tab-pane');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remove active class from all tabs and panes
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanes.forEach(p => p.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding pane
            this.classList.add('active');
            document.getElementById(tabId + '-tab').classList.add('active');
        });
    });
}

// Logout function
function logout() {
    clearUserSession();
    showLandingPage();
    showNotification('Logged out successfully!', 'success');
}

// Clear user session
function clearUserSession() {
    currentUser = null;
    authToken = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
}

// Verify JWT token
async function verifyToken() {
    if (!authToken) return false;
    
    try {
        const response = await fetch(`${API_BASE_URL}/user/profile`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json',
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            return true;
        } else {
            return false;
        }
    } catch (error) {
        console.error('Token verification error:', error);
        return false;
    }
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#00b894' : type === 'error' ? '#ff4757' : '#00a085'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Scroll to features section
function scrollToFeatures() {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
        featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Close modals when clicking outside
window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.add('hidden');
    }
});

// Profile Functions
function loadUserProfile() {
    if (!currentUser) return;
    
    // Update profile elements
    document.getElementById('profile-username').textContent = currentUser.username;
    document.getElementById('profile-email').textContent = currentUser.email;
    document.getElementById('profile-role').textContent = currentUser.role;
    
    document.getElementById('profile-username-detail').textContent = currentUser.username;
    document.getElementById('profile-email-detail').textContent = currentUser.email;
    document.getElementById('profile-role-detail').textContent = currentUser.role;
    
    // Format dates
    const createdDate = new Date(currentUser.createdAt).toLocaleDateString();
    const lastLoginDate = currentUser.lastLogin ? new Date(currentUser.lastLogin).toLocaleDateString() : 'Never';
    
    document.getElementById('profile-created').textContent = createdDate;
    document.getElementById('profile-last-login').textContent = lastLoginDate;
}

function refreshProfile() {
    if (!authToken) {
        showNotification('Please login to refresh profile', 'error');
        return;
    }
    
    verifyToken().then(isValid => {
        if (isValid) {
            loadUserProfile();
            showNotification('Profile refreshed successfully!', 'success');
        } else {
            showNotification('Session expired. Please login again.', 'error');
            clearUserSession();
            showLandingPage();
        }
    });
}

function showEditProfile() {
    showNotification('Edit profile functionality coming soon!', 'info');
}

// Store original showUserSection function
const originalShowUserSection = showUserSection;

// Add slideInRight animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// AI Detector functionality
let currentAnalysisData = null;

// Initialize AI detector when the section is shown
function initializeAIDetector() {
    console.log('Initializing AI Detector...');
    loadDetectorStatus();
    setupImageUpload();
    
    // Force setup image upload after a short delay to ensure DOM is ready
    setTimeout(() => {
        console.log('Delayed image upload setup...');
        setupImageUpload();
    }, 500);
}

// Load detector status
async function loadDetectorStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/ai-detector-status`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load detector status');
        }

        const status = await response.json();
        displayDetectorStatus(status);
    } catch (error) {
        console.error('Error loading detector status:', error);
        displayDetectorStatus({
            detector_available: false,
            python_available: false,
            dependencies_installed: false,
            analysis_script_available: false,
            uploads_dir_available: false,
            error: error.message
        });
    }
}

// Display detector status
function displayDetectorStatus(status) {
    const statusDetails = document.getElementById('status-details');
    
    const statusItems = [
        { label: 'AI Detector Available', value: status.detector_available, type: 'boolean' },
        { label: 'Python Available', value: status.python_available, type: 'boolean' },
        { label: 'Dependencies Installed', value: status.dependencies_installed, type: 'boolean' },
        { label: 'Analysis Script Ready', value: status.analysis_script_available, type: 'boolean' },
        { label: 'Upload Directory Ready', value: status.uploads_dir_available, type: 'boolean' }
    ];

    if (status.error) {
        statusItems.push({ label: 'Error', value: status.error, type: 'error' });
    }

    statusDetails.innerHTML = statusItems.map(item => {
        let valueClass = '';
        let displayValue = '';

        if (item.type === 'boolean') {
            valueClass = item.value ? 'success' : 'error';
            displayValue = item.value ? 'Yes' : 'No';
        } else if (item.type === 'error') {
            valueClass = 'error';
            displayValue = item.value;
        } else {
            displayValue = item.value;
        }

        return `
            <div class="status-item">
                <span class="status-label">${item.label}</span>
                <span class="status-value ${valueClass}">${displayValue}</span>
            </div>
        `;
    }).join('');
}

// Setup image upload functionality
function setupImageUpload() {
    console.log('Setting up image upload...');
    const uploadArea = document.getElementById('upload-area');
    const imageInput = document.getElementById('image-input');

    if (!uploadArea || !imageInput) {
        console.error('Upload elements not found:', {
            uploadArea: !!uploadArea,
            imageInput: !!imageInput
        });
        return;
    }
    
    console.log('Upload elements found, setting up event listeners...');

    // Click to upload
    uploadArea.addEventListener('click', () => {
        imageInput.click();
    });

    // File input change
    imageInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleImageUpload(e.target.files[0]);
        }
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type.startsWith('image/')) {
            handleImageUpload(files[0]);
        } else {
            showNotification('Please select a valid image file', 'error');
        }
    });

    console.log('Image upload setup completed');
}

// Handle image upload and analysis
async function handleImageUpload(file) {
    console.log('Starting image upload for:', file.name);
    
    // Validate file
    if (!file.type.startsWith('image/')) {
        showNotification('Please select a valid image file', 'error');
        return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
        showNotification('Image file is too large. Maximum size is 10MB', 'error');
        return;
    }

    // Show loading
    showAnalysisLoading(true);
    hideAnalysisResults();

    try {
        // Create form data
        const formData = new FormData();
        formData.append('image', file);

        console.log('Sending image to server...');

        // Upload and analyze
        const response = await fetch(`${API_BASE_URL}/admin/analyze-image`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`
            },
            body: formData
        });

        console.log('Server response status:', response.status);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to analyze image');
        }

        const result = await response.json();
        console.log('Analysis result received:', result);
        
        currentAnalysisData = result.analysis;
        
        displayAnalysisResults(result);
        showNotification('Image analysis completed successfully!', 'success');

    } catch (error) {
        console.error('Error analyzing image:', error);
        showNotification(`Analysis failed: ${error.message}`, 'error');
    } finally {
        showAnalysisLoading(false);
    }
}

// Display analysis results
function displayAnalysisResults(result) {
    console.log('Displaying analysis results:', result);
    
    const analysisResults = document.getElementById('analysis-results');
    const overallAssessment = document.getElementById('assessment-result');
    
    if (!analysisResults || !overallAssessment) {
        console.error('Required display elements not found');
        return;
    }
    
    // Display overall assessment
    if (result.analysis && result.analysis.overall) {
        const overall = result.analysis.overall;
        const score = Math.round((overall.overall_score || 0) * 100);
        
        let badgeClass = 'likely-real';
        let badgeText = 'LIKELY REAL IMAGE';
        
        if (overall.overall_score > 0.8) {
            badgeClass = 'high-risk';
            badgeText = 'HIGH AI PROBABILITY';
        } else if (overall.overall_score > 0.6) {
            badgeClass = 'moderate-risk';
            badgeText = 'MODERATE AI PROBABILITY';
        } else if (overall.overall_score > 0.3) {
            badgeClass = 'low-risk';
            badgeText = 'LOW AI PROBABILITY';
        }
        
        overallAssessment.innerHTML = `
            <div class="assessment-badge ${badgeClass}">${badgeText}</div>
            <div class="assessment-score">${score}%</div>
        `;
    } else {
        overallAssessment.innerHTML = `
            <div class="assessment-badge likely-real">ANALYSIS COMPLETED</div>
            <div class="assessment-score">N/A</div>
        `;
    }

    // Display detailed analysis
    displayDetailedAnalysis(result.analysis);
    
    // Show results
    analysisResults.style.display = 'block';
    
    console.log('Analysis results displayed successfully');
}

// Display detailed analysis
function displayDetailedAnalysis(analysis) {
    console.log('Displaying detailed analysis:', analysis);
    
    // Metadata analysis
    if (analysis.metadata) {
        displayAnalysisTab('metadata', analysis.metadata);
    }
    
    // Forensics analysis
    if (analysis.forensics) {
        displayAnalysisTab('forensics', analysis.forensics);
    }
    
    // Statistics analysis
    if (analysis.statistics) {
        displayAnalysisTab('statistics', analysis.statistics);
    }
    
    // If no detailed analysis available, show a message
    if (!analysis.metadata && !analysis.forensics && !analysis.statistics) {
        console.log('No detailed analysis data available');
        const tabs = ['metadata', 'forensics', 'statistics'];
        tabs.forEach(tabName => {
            const tabContent = document.getElementById(`${tabName}-results`);
            if (tabContent) {
                tabContent.innerHTML = '<p>No detailed analysis data available for this image.</p>';
            }
        });
    }
}

// Display analysis tab content
function displayAnalysisTab(tabName, data) {
    console.log(`Displaying ${tabName} tab with data:`, data);
    
    const tabContent = document.getElementById(`${tabName}-results`);
    
    if (!tabContent) {
        console.error(`Tab content element not found: ${tabName}-results`);
        return;
    }
    
    const items = [];
    
    // Add confidence score
    if (data.confidence !== undefined) {
        const confidenceClass = data.confidence > 0.7 ? 'high' : data.confidence > 0.4 ? 'medium' : 'low';
        items.push({
            label: 'Confidence Score',
            value: `<span class="analysis-confidence ${confidenceClass}">${Math.round(data.confidence * 100)}%</span>`
        });
    }
    
    // Add specific data based on tab type
    if (tabName === 'metadata') {
        items.push(
            { label: 'Has EXIF Data', value: data.has_exif ? 'Yes' : 'No' },
            { label: 'Software Indicators', value: data.software_indicators?.length || 0 },
            { label: 'Creation Tools', value: data.creation_tools?.length || 0 },
            { label: 'Suspicious Fields', value: data.suspicious_fields?.length || 0 }
        );
        
        if (data.software_indicators?.length > 0) {
            items.push({ label: 'AI Software Found', value: data.software_indicators.join(', ') });
        }
    } else if (tabName === 'forensics') {
        if (data.noise_analysis?.variance !== undefined) {
            items.push({ label: 'Noise Variance', value: data.noise_analysis.variance.toFixed(2) });
        }
        if (data.compression_artifacts?.jpeg_quality !== undefined) {
            items.push({ label: 'JPEG Quality', value: data.compression_artifacts.jpeg_quality });
        }
        if (data.frequency_analysis?.pattern_score !== undefined) {
            items.push({ label: 'Pattern Score', value: data.frequency_analysis.pattern_score.toFixed(3) });
        }
    } else if (tabName === 'statistics') {
        if (data.color_distribution?.entropy !== undefined) {
            items.push({ label: 'Color Entropy', value: data.color_distribution.entropy.toFixed(2) });
        }
        if (data.edge_density !== undefined) {
            items.push({ label: 'Edge Density', value: data.edge_density.toFixed(4) });
        }
        if (data.texture_analysis?.variance_score !== undefined) {
            items.push({ label: 'Texture Score', value: data.texture_analysis.variance_score.toFixed(3) });
        }
    }
    
    // Add error if present
    if (data.error) {
        items.push({ label: 'Error', value: data.error, type: 'error' });
    }
    
    // If no items, add a default message
    if (items.length === 0) {
        items.push({ label: 'Status', value: 'No analysis data available for this category' });
    }
    
    // Render items
    tabContent.innerHTML = items.map(item => `
        <div class="analysis-item">
            <span class="analysis-label">${item.label}</span>
            <span class="analysis-value ${item.type === 'error' ? 'error' : ''}">${item.value}</span>
        </div>
    `).join('');
    
    console.log(`${tabName} tab displayed with ${items.length} items`);
}

// Show analysis tab
function showAnalysisTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update tab panels
    document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

// Show/hide analysis loading
function showAnalysisLoading(show) {
    const loading = document.getElementById('analysis-loading');
    loading.style.display = show ? 'block' : 'none';
}

// Show/hide analysis results
function hideAnalysisResults() {
    const results = document.getElementById('analysis-results');
    results.style.display = 'none';
}

// Clear analysis results
function clearAnalysis() {
    currentAnalysisData = null;
    hideAnalysisResults();
    document.getElementById('image-input').value = '';
    showNotification('Analysis cleared', 'info');
}

// Update showUserSection to handle both profile and AI detector initialization
showUserSection = function(sectionId) {
    originalShowUserSection(sectionId);
    
    if (sectionId === 'user-profile') {
        loadUserProfile();
    } else if (sectionId === 'ai-detector') {
        initializeAIDetector();
    } else if (sectionId === 'fake-account-detection') {
        initializeFakeAccountDetection();
    }
};

// Fake Account Detection Functions
let fakeAccountDetectorStatus = null;

// Initialize fake account detection
async function initializeFakeAccountDetection() {
    try {
        // Check detector status
        await checkFakeAccountDetectorStatus();
        
        // Set up event listeners
        setupFakeAccountEventListeners();
        
    } catch (error) {
        console.error('Failed to initialize fake account detection:', error);
        showNotification('Failed to initialize fake account detection', 'error');
    }
}

// Check fake account detector status
async function checkFakeAccountDetectorStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/fake-account-detector-status`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            fakeAccountDetectorStatus = await response.json();
            updateFakeAccountStatusDisplay();
        } else {
            throw new Error('Failed to get detector status');
        }
        
    } catch (error) {
        console.error('Error checking detector status:', error);
        updateFakeAccountStatusDisplay({ status: 'error', error: error.message });
    }
}

// Update fake account status display
function updateFakeAccountStatusDisplay(status = fakeAccountDetectorStatus) {
    const statusContent = document.getElementById('fake-account-status-details');
    
    if (!status) {
        statusContent.innerHTML = '<p>Status unavailable</p>';
        return;
    }
    
    if (status.status === 'ready' && status.model_loaded) {
        statusContent.innerHTML = `
            <div class="status-success">
                <i class="fas fa-check-circle"></i>
                <span>${status.message || 'Detector ready'}</span>
            </div>
        `;
    } else {
        statusContent.innerHTML = `
            <div class="status-error">
                <i class="fas fa-exclamation-triangle"></i>
                <span>${status.error || 'Detector not ready'}</span>
            </div>
        `;
    }
}

// Setup fake account event listeners
function setupFakeAccountEventListeners() {
    // Search form submission
    const searchForm = document.querySelector('#fake-account-detection .search-controls');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            searchFakeAccounts();
        });
    }
    
    // Manual analysis form submission
    const manualForm = document.querySelector('#fake-account-detection .analysis-form');
    if (manualForm) {
        manualForm.addEventListener('submit', (e) => {
            e.preventDefault();
            analyzeManualAccount();
        });
    }
}

// Search for fake accounts
async function searchFakeAccounts() {
    const query = document.getElementById('fakeAccountQuery').value.trim();
    const maxResults = parseInt(document.getElementById('maxResults').value) || 50;
    
    if (!query) {
        showNotification('Please enter a search query', 'warning');
        return;
    }
    
    try {
        showFakeAccountLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/admin/search-fake-accounts`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ query, maxResults })
        });
        
        if (response.ok) {
            const result = await response.json();
            displayFakeAccountSearchResults(result.search);
        } else {
            const error = await response.json();
            throw new Error(error.error || 'Search failed');
        }
        
    } catch (error) {
        console.error('Search error:', error);
        showNotification(`Search failed: ${error.message}`, 'error');
    } finally {
        showFakeAccountLoading(false);
    }
}

// Analyze manual account
async function analyzeManualAccount() {
    const username = document.getElementById('manualUsername').value.trim();
    const name = document.getElementById('manualName').value.trim();
    const description = document.getElementById('manualDescription').value.trim();
    
    if (!username || !description) {
        showNotification('Username and description are required', 'warning');
        return;
    }
    
    try {
        showFakeAccountLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/admin/analyze-twitter-account`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, name, description })
        });
        
        if (response.ok) {
            const result = await response.json();
            displayFakeAccountAnalysisResults([result.analysis]);
        } else {
            const error = await response.json();
            throw new Error(error.error || 'Analysis failed');
        }
        
    } catch (error) {
        console.error('Analysis error:', error);
        showNotification(`Analysis failed: ${error.message}`, 'error');
    } finally {
        showFakeAccountLoading(false);
    }
}

// Display fake account search results
function displayFakeAccountSearchResults(searchData) {
    if (!searchData.success) {
        showNotification(`Search failed: ${searchData.error}`, 'error');
        return;
    }
    
    if (searchData.total_found === 0) {
        showNotification('No suspicious accounts found', 'info');
        return;
    }
    
    // Display the analysis results
    displayFakeAccountAnalysisResults(searchData.analysis_results);
    
    showNotification(`Found ${searchData.total_found} suspicious accounts`, 'success');
}

// Display fake account analysis results
function displayFakeAccountAnalysisResults(results) {
    const resultsContainer = document.getElementById('fake-account-results-content');
    const resultsSection = document.getElementById('fake-account-results');
    
    if (!results || results.length === 0) {
        resultsContainer.innerHTML = '<p>No analysis results to display</p>';
        resultsSection.style.display = 'block';
        return;
    }
    
    const resultsHTML = results.map(result => {
        if (!result.success) {
            return `
                <div class="account-analysis-item error">
                    <div class="account-header">
                        <span class="account-username">Analysis Failed</span>
                    </div>
                    <p>Error: ${result.error}</p>
                </div>
            `;
        }
        
        const analysis = result.analysis;
        const riskClass = getRiskClass(analysis.overall_risk_score);
        const riskText = getRiskText(analysis.overall_risk_score);
        
        return `
            <div class="account-analysis-item">
                <div class="account-header">
                    <span class="account-username">@${analysis.username || 'unknown'}</span>
                    <span class="account-risk ${riskClass}">${riskText}</span>
                </div>
                
                <div class="account-details">
                    <div class="account-detail-item">
                        <span class="account-detail-label">Display Name</span>
                        <span class="account-detail-value">${analysis.account_name || 'N/A'}</span>
                    </div>
                    <div class="account-detail-item">
                        <span class="account-detail-label">Risk Score</span>
                        <span class="account-detail-value">${(analysis.overall_risk_score * 100).toFixed(1)}%</span>
                    </div>
                    <div class="account-detail-item">
                        <span class="account-detail-label">ML Prediction</span>
                        <span class="account-detail-value">${analysis.ml_prediction}</span>
                    </div>
                    <div class="account-detail-item">
                        <span class="account-detail-label">ML Confidence</span>
                        <span class="account-detail-value">${(analysis.ml_confidence * 100).toFixed(1)}%</span>
                    </div>
                </div>
                
                ${analysis.account_name ? `
                    <div class="account-description">
                        <p><strong>Description:</strong> ${analysis.account_name}</p>
                    </div>
                ` : ''}
                
                <div class="analysis-metrics">
                    <div class="metric-item">
                        <div class="metric-value">${(analysis.real_probability * 100).toFixed(1)}%</div>
                        <div class="metric-label">Real Probability</div>
                    </div>
                    <div class="metric-item">
                        <div class="metric-value">${(analysis.fake_probability * 100).toFixed(1)}%</div>
                        <div class="metric-label">Fake Probability</div>
                    </div>
                    <div class="metric-item">
                        <div class="metric-value">${(analysis.pattern_risk_score * 100).toFixed(1)}%</div>
                        <div class="metric-label">Pattern Risk</div>
                    </div>
                </div>
                
                ${analysis.recommendations && analysis.recommendations.length > 0 ? `
                    <div class="recommendations">
                        <h5>Recommendations:</h5>
                        <ul>
                            ${analysis.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
    
    resultsContainer.innerHTML = resultsHTML;
    resultsSection.style.display = 'block';
}

// Get risk class for styling
function getRiskClass(riskScore) {
    if (riskScore > 0.7) return 'high';
    if (riskScore > 0.4) return 'medium';
    return 'low';
}

// Get risk text
function getRiskText(riskScore) {
    if (riskScore > 0.7) return 'HIGH RISK';
    if (riskScore > 0.4) return 'MEDIUM RISK';
    return 'LOW RISK';
}

// Show/hide fake account loading
function showFakeAccountLoading(show) {
    const loading = document.getElementById('fake-account-loading');
    if (loading) {
        loading.style.display = show ? 'block' : 'none';
    }
}

// Clear fake account results
function clearFakeAccountResults() {
    const resultsSection = document.getElementById('fake-account-results');
    const resultsContent = document.getElementById('fake-account-results-content');
    
    if (resultsSection) resultsSection.style.display = 'none';
    if (resultsContent) resultsContent.innerHTML = '';
    
    // Clear form inputs
    const inputs = ['fakeAccountQuery', 'maxResults', 'manualUsername', 'manualName', 'manualDescription'];
    inputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.value = '';
    });
    
    showNotification('Results cleared', 'info');
}

// ========================================
// THREAT DETECTION FUNCTIONS
// ========================================

// Load threat detection status
async function loadThreatDetectionStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/threat-detection-status`, {
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const status = await response.json();
            updateThreatDetectionUI(status);
        } else {
            throw new Error('Failed to load threat detection status');
        }
    } catch (error) {
        console.error('Error loading threat detection status:', error);
        updateThreatDetectionUI({ active: false, error: error.message });
    }
}

// Update threat detection UI
function updateThreatDetectionUI(status) {
    const statusEl = document.getElementById('threat-detection-status');
    const startBtn = document.getElementById('start-threat-detection');
    const stopBtn = document.getElementById('stop-threat-detection');
    const statsEl = document.getElementById('threat-stats');
    
    if (statusEl) {
        if (status.error) {
            statusEl.textContent = `❌ Error: ${status.error}`;
            statusEl.className = 'threat-status error';
        } else if (status.active) {
            statusEl.textContent = '🟢 Active - Monitoring for threats';
            statusEl.className = 'threat-status active';
        } else {
            statusEl.textContent = '🔴 Inactive - Not monitoring';
            statusEl.className = 'threat-status inactive';
        }
    }
    
    if (startBtn && stopBtn) {
        if (status.active) {
            startBtn.style.display = 'none';
            stopBtn.style.display = 'inline-block';
        } else {
            startBtn.style.display = 'inline-block';
            stopBtn.style.display = 'none';
        }
    }
    
    if (statsEl) {
        statsEl.innerHTML = `
            <strong>Total Threats:</strong> ${status.total_threats || 0} | 
            <strong>High Level:</strong> ${status.high_level_threats || 0} | 
            <strong>Medium Level:</strong> ${status.medium_level_threats || 0}
        `;
    }
}

// Start threat detection
async function startThreatDetection() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/start-threat-detection`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            showNotification('Threat detection started successfully!', 'success');
            loadThreatDetectionStatus();
            // Refresh threats after starting
            setTimeout(fetchHighThreatTweets, 2000);
        } else {
            const error = await response.json();
            throw new Error(error.error || 'Failed to start threat detection');
        }
    } catch (error) {
        console.error('Error starting threat detection:', error);
        showNotification(`Failed to start threat detection: ${error.message}`, 'error');
    }
}

// Stop threat detection
async function stopThreatDetection() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/stop-threat-detection`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            showNotification('Threat detection stopped successfully!', 'success');
            loadThreatDetectionStatus();
        } else {
            const error = await response.json();
            throw new Error(error.error || 'Failed to stop threat detection');
        }
    } catch (error) {
        console.error('Error stopping threat detection:', error);
        showNotification(`Failed to stop threat detection: ${error.message}`, 'error');
    }
}

// Clear all threats
async function clearAllThreats() {
    if (!confirm('Are you sure you want to clear all detected threats?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/clear-threats`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            showNotification('All threats cleared successfully!', 'success');
            fetchHighThreatTweets(); // Refresh the display
            loadThreatDetectionStatus(); // Refresh status
        } else {
            const error = await response.json();
            throw new Error(error.error || 'Failed to clear threats');
        }
    } catch (error) {
        console.error('Error clearing threats:', error);
        showNotification(`Failed to clear threats: ${error.message}`, 'error');
    }
}