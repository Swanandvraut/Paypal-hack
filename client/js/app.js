// Skill2Earn AI - Frontend App

const API_BASE = '/api';

// Utility: fetch wrapper
async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('s2e_token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

// Check server health on load
async function checkHealth() {
  try {
    const { data } = await apiFetch('/health');
    console.log('✅ Server health:', data);
    const features = data.features || {};
    if (!features.supabase) console.warn('⚠️  Supabase not configured');
    if (!features.openrouter) console.warn('⚠️  OpenRouter not configured — AI features will use demo responses');
    if (!features.paypal) console.warn('⚠️  PayPal not configured — payments will use demo mode');
  } catch (e) {
    console.error('❌ Server health check failed:', e.message);
  }
}

// Button event listeners
document.addEventListener('DOMContentLoaded', () => {
  checkHealth();

  const getStartedBtn = document.getElementById('getStartedBtn');
  const startAssessmentBtn = document.getElementById('startAssessmentBtn');
  const browsJobsBtn = document.getElementById('browsJobsBtn');
  const seeAllJobsBtn = document.getElementById('seeAllJobsBtn');

  if (getStartedBtn) {
    getStartedBtn.addEventListener('click', () => {
      alert('👋 Welcome to Skill2Earn AI!\n\nTo get started:\n1. Set up your Supabase project\n2. Add your API keys to .env\n3. Connect your frontend to the authentication system\n\nThe API server is running. Check /api/health for status.');
    });
  }

  if (startAssessmentBtn) {
    startAssessmentBtn.addEventListener('click', () => {
      alert('🧠 Skill Assessment\n\nThis feature requires authentication.\n\nEndpoint: POST /api/ai/assess\nRequires: Bearer token (Supabase JWT)\n\nOnce authenticated, the AI will analyze your skills and provide a personalized assessment.');
    });
  }

  if (browsJobsBtn) {
    browsJobsBtn.addEventListener('click', () => {
      document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (seeAllJobsBtn) {
    seeAllJobsBtn.addEventListener('click', async () => {
      const { ok, data } = await apiFetch('/jobs?limit=10');
      if (ok && data.data?.jobs?.length > 0) {
        alert(`Found ${data.data.jobs.length} open jobs!\n\n${data.data.jobs.map(j => `• ${j.title} — $${j.budget}`).join('\n')}`);
      } else {
        alert('No jobs found yet.\n\nAdd jobs via POST /api/jobs after authenticating as a client.\n\nOr uncomment the seed data in supabase/seed.sql');
      }
    });
  }

  // Animate job cards on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.job-card, .feature-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    observer.observe(card);
  });
});

