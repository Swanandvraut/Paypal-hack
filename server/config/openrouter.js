const axios = require('axios');

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

const createOpenRouterClient = () => {
  if (!process.env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY === 'your_openrouter_api_key') {
    console.warn('⚠️  OPENROUTER_API_KEY not configured. AI features will return demo responses.');
  }

  return axios.create({
    baseURL: OPENROUTER_BASE_URL,
    headers: {
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'http://localhost:3000',
      'X-Title': process.env.OPENROUTER_SITE_NAME || 'Skill2Earn AI',
      'Content-Type': 'application/json'
    },
    timeout: 60000
  });
};

const getModel = () => process.env.OPENROUTER_MODEL || 'anthropic/claude-3.5-haiku';

module.exports = { createOpenRouterClient, getModel };

