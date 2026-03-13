// ===== ADMIN DASHBOARD CORE JS =====
const API = '';

// Auth helpers
function getToken() { return localStorage.getItem('admin_token'); }
function setToken(t) { localStorage.setItem('admin_token', t); }
function clearToken() { localStorage.removeItem('admin_token'); }
function authHeaders() { return { 'Authorization': 'Bearer ' + getToken(), 'Content-Type': 'application/json' }; }

function requireAuth() {
    if (!getToken()) { window.location.href = '/admin/login.html'; return false; }
    return true;
}

function logout() { clearToken(); window.location.href = '/admin/login.html'; }

// API helpers
async function api(url, opts = {}) {
    const defaults = { headers: authHeaders() };
    const response = await fetch(API + url, { ...defaults, ...opts });
    if (response.status === 401) { clearToken(); window.location.href = '/admin/login.html'; return null; }
    return response.json();
}

async function apiGet(url) { return api(url); }
async function apiPost(url, data) { return api(url, { method: 'POST', body: JSON.stringify(data) }); }
async function apiPut(url, data) { return api(url, { method: 'PUT', body: JSON.stringify(data) }); }
async function apiDelete(url) { return api(url, { method: 'DELETE' }); }

// Toast notifications
function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) { container = document.createElement('div'); container.className = 'toast-container'; document.body.appendChild(container); }
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span> ${message}`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// Modal helpers
function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }

// Set active sidebar link
function setActiveNav() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.sidebar-nav a').forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === currentPage);
    });
}

// Format date
function formatDate(d) {
    if (!d) return '-';
    const date = new Date(d);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Status badge HTML
function statusBadge(status) {
    return `<span class="status-badge status-${status}">${status}</span>`;
}

// Slug generator
function slugify(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// Load dashboard stats
async function loadStats() {
    const stats = await apiGet('/api/settings/stats');
    if (!stats) return;
    const els = {
        'stat-pages': stats.pages, 'stat-posts': stats.posts, 'stat-services': stats.services,
        'stat-packages': stats.packages, 'stat-testimonials': stats.testimonials, 'stat-media': stats.media,
        'stat-forms': stats.forms, 'stat-bookings': stats.bookings, 'stat-total-bookings': stats.totalBookings,
        'stat-total-forms': stats.totalForms
    };
    Object.entries(els).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val || 0;
    });
}

// Generate sidebar HTML
function sidebarHTML(activePage) {
    return `
  <div class="sidebar-logo">
    <div class="icon">🦷</div>
    <h2>Dental CMS</h2>
    <span>Admin Dashboard</span>
  </div>
  <nav class="sidebar-nav">
    <div class="nav-section">Main</div>
    <a href="index.html"><span class="nav-icon">📊</span> Dashboard</a>
    <div class="nav-section">Content</div>
    <a href="pages.html"><span class="nav-icon">📄</span> Pages</a>
    <a href="posts.html"><span class="nav-icon">📝</span> Blog Posts</a>
    <a href="services.html"><span class="nav-icon">🦷</span> Services</a>
    <a href="packages.html"><span class="nav-icon">📦</span> Packages</a>
    <a href="testimonials.html"><span class="nav-icon">⭐</span> Testimonials</a>
    <div class="nav-section">Media</div>
    <a href="media.html"><span class="nav-icon">🖼️</span> Media Library</a>
    <div class="nav-section">Interactions</div>
    <a href="forms.html"><span class="nav-icon">📬</span> Form Submissions <span class="badge" id="forms-badge"></span></a>
    <a href="bookings.html"><span class="nav-icon">📅</span> Bookings <span class="badge" id="bookings-badge"></span></a>
    <div class="nav-section">Settings</div>
    <a href="settings.html"><span class="nav-icon">⚙️</span> Site Settings</a>
  </nav>
  <div class="sidebar-footer">
    <a href="/" target="_blank">🌐 View Site</a>
    <a href="#" onclick="logout();return false;" style="margin-top:8px;">🚪 Logout</a>
  </div>`;
}

// Init admin page
function initAdmin(pageTitle) {
    if (!requireAuth()) return false;
    // Insert sidebar
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.innerHTML = sidebarHTML();
    setActiveNav();
    loadBadges();
    return true;
}

async function loadBadges() {
    const stats = await apiGet('/api/settings/stats');
    if (!stats) return;
    const fb = document.getElementById('forms-badge');
    const bb = document.getElementById('bookings-badge');
    if (fb && stats.forms > 0) fb.textContent = stats.forms;
    if (bb && stats.bookings > 0) bb.textContent = stats.bookings;
}
