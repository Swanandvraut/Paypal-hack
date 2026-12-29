/**
 * Skill2Earn AI - Auth & Navigation Manager
 */

const Auth = {
  initNavbar() {
    const navUserContainer = document.getElementById('navUserSlot');
    if (!navUserContainer) return;

    const user = API.getUser();
    let profile = null;
    try {
      profile = JSON.parse(localStorage.getItem('s2e_profile') || '{}');
    } catch {}

    if (user && user.id) {
      const isStudent = user.role === 'student';
      const dashboardUrl = isStudent ? '/student-dashboard.html' : '/client-dashboard.html';

      navUserContainer.innerHTML = `
        <div style="display:flex; align-items:center; gap:16px;">
          <a href="${dashboardUrl}" class="btn btn-secondary btn-sm">
            <span>📊</span> ${isStudent ? 'Student Dashboard' : 'Client Dashboard'}
          </a>
          <div style="display:flex; align-items:center; gap:8px;">
            <img src="${profile.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}" class="user-avatar-small" alt="Avatar" />
            <span style="font-size:0.9rem; font-weight:600; color:var(--text-main);">${profile.full_name || user.email.split('@')[0]}</span>
          </div>
          <button class="btn btn-outline btn-sm" onclick="Auth.logout()">Log Out</button>
        </div>
      `;
    } else {
      navUserContainer.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px;">
          <a href="/login.html" class="btn btn-outline btn-sm">Log In</a>
          <a href="/register.html" class="btn btn-primary btn-sm">Get Started</a>
        </div>
      `;
    }
  },

  requireAuth(requiredRole = null) {
    const user = API.getUser();
    if (!user || !user.id) {
      Toast.error('Please log in to access this page');
      window.location.href = `/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
      return false;
    }
    if (requiredRole && user.role !== requiredRole) {
      Toast.info(`Redirecting to your ${user.role} workspace`);
      window.location.href = user.role === 'student' ? '/student-dashboard.html' : '/client-dashboard.html';
      return false;
    }
    return true;
  },

  async loginAsDemo(role = 'student') {
    try {
      Toast.info(`Switching to demo ${role}...`);
      await API.demoLogin(role);
      Toast.success(`Welcome, Demo ${role === 'student' ? 'Student' : 'Client'}!`);
      setTimeout(() => {
        window.location.href = role === 'student' ? '/student-dashboard.html' : '/client-dashboard.html';
      }, 500);
    } catch (err) {
      Toast.error('Demo login error: ' + err.message);
    }
  },

  logout() {
    API.clearSession();
    Toast.info('Logged out successfully');
    setTimeout(() => {
      window.location.href = '/index.html';
    }, 400);
  }
};

window.Auth = Auth;
document.addEventListener('DOMContentLoaded', () => {
  Auth.initNavbar();
});

