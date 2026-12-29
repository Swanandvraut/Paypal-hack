/**
 * Skill2Earn AI - Unified Client API Service
 */

const API_BASE = '/api';

// Toast Notification Manager
const Toast = {
  container: null,
  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },
  show(message, type = 'info', duration = 3500) {
    this.init();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
    toast.innerHTML = `<span style="font-weight:bold;">${icon}</span> <span>${message}</span>`;
    
    this.container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },
  success(msg) { this.show(msg, 'success'); },
  error(msg) { this.show(msg, 'error', 4500); },
  info(msg) { this.show(msg, 'info'); }
};

// API Client
const API = {
  getToken() {
    return localStorage.getItem('s2e_token') || sessionStorage.getItem('s2e_token');
  },
  
  getUser() {
    try {
      const data = localStorage.getItem('s2e_user') || sessionStorage.getItem('s2e_user');
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setSession(token, user, profile) {
    localStorage.setItem('s2e_token', token);
    localStorage.setItem('s2e_user', JSON.stringify(user));
    if (profile) localStorage.setItem('s2e_profile', JSON.stringify(profile));
  },

  clearSession() {
    localStorage.removeItem('s2e_token');
    localStorage.removeItem('s2e_user');
    localStorage.removeItem('s2e_profile');
  },

  async request(endpoint, options = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    const token = this.getToken();

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const res = await fetch(url, {
        ...options,
        headers
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || data.message || `Request failed with status ${res.status}`);
      }

      return data;
    } catch (err) {
      console.error(`API Error [${endpoint}]:`, err.message);
      throw err;
    }
  },

  // Auth
  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    this.setSession(res.data.token, res.data.user, res.data.profile);
    return res.data;
  },

  async register(payload) {
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    this.setSession(res.data.token, res.data.user, res.data.profile);
    return res.data;
  },

  async demoLogin(role = 'student') {
    const res = await this.request('/auth/demo-login', {
      method: 'POST',
      body: JSON.stringify({ role })
    });
    this.setSession(res.data.token, res.data.user, res.data.profile);
    return res.data;
  },

  // Profile
  async getProfile() {
    const res = await this.request('/profile');
    return res.data;
  },

  async updateProfile(updates) {
    const res = await this.request('/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  },

  // Jobs
  async getJobs(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await this.request(`/jobs${query ? '?' + query : ''}`);
    return res.data;
  },

  async getJob(id) {
    const res = await this.request(`/jobs/${id}`);
    return res.data;
  },

  async createJob(payload) {
    const res = await this.request('/jobs', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return res.data;
  },

  // Applications
  async applyToJob(jobId, payload) {
    const res = await this.request(`/applications/${jobId}`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return res.data;
  },

  async getMyApplications() {
    const res = await this.request('/applications/my');
    return res.data;
  },

  async getJobApplications(jobId) {
    const res = await this.request(`/applications/job/${jobId}`);
    return res.data;
  },

  async updateApplicationStatus(id, status) {
    const res = await this.request(`/applications/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
    return res.data;
  },

  // Projects & Deliverables
  async getMyProjects() {
    const res = await this.request('/projects/my');
    return res.data;
  },

  async getProject(id) {
    const res = await this.request(`/projects/${id}`);
    return res.data;
  },

  async submitDeliverable(projectId, payload) {
    const res = await this.request(`/deliverables/project/${projectId}`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return res.data;
  },

  async reviewDeliverable(deliverableId, status, feedback) {
    const res = await this.request(`/deliverables/${deliverableId}/review`, {
      method: 'PUT',
      body: JSON.stringify({ status, client_feedback: feedback })
    });
    return res.data;
  },

  // Payments (PayPal)
  async createPayPalOrder(projectId) {
    const res = await this.request('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ project_id: projectId })
    });
    return res.data;
  },

  async capturePayPalOrder(orderId, projectId) {
    const res = await this.request('/payments/capture-order', {
      method: 'POST',
      body: JSON.stringify({ order_id: orderId, project_id: projectId })
    });
    return res.data;
  },

  // Roadmaps
  async getMyRoadmap() {
    const res = await this.request('/roadmaps/my');
    return res.data;
  },

  async toggleRoadmapStep(roadmapId, stepId, completed) {
    const res = await this.request(`/roadmaps/${roadmapId}/step/${stepId}`, {
      method: 'PUT',
      body: JSON.stringify({ completed })
    });
    return res.data;
  },

  // AI Services
  async assessSkillsPublic(payload) {
    const res = await this.request('/ai/assess-public', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return res.data;
  },

  async assessSkills(payload = {}) {
    const res = await this.request('/ai/assess', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    return res.data;
  },

  async matchJobs() {
    const res = await this.request('/ai/match-jobs', {
      method: 'POST'
    });
    return res.data;
  },

  async generateProposal(jobId, tone = 'professional') {
    const res = await this.request('/ai/generate-proposal', {
      method: 'POST',
      body: JSON.stringify({ job_id: jobId, tone })
    });
    return res.data;
  },

  async chatCopilot(messages) {
    const res = await this.request('/ai/copilot', {
      method: 'POST',
      body: JSON.stringify({ messages })
    });
    return res.data;
  }
};

window.API = API;
window.Toast = Toast;

