const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const {
  assessSkills,
  assessSkillsPublic,
  getAssessments,
  generateRoadmap,
  matchJobs,
  generateProposal,
  copilotChat,
  getActivityLogs
} = require('../controllers/ai.controller');

// POST /api/ai/assess-public - free public skill assessment
router.post('/assess-public', aiLimiter, assessSkillsPublic);

// POST /api/ai/assess - run skill assessment for user
router.post('/assess', authenticate, aiLimiter, assessSkills);

// GET /api/ai/assessments - get past assessments
router.get('/assessments', authenticate, getAssessments);

// POST /api/ai/roadmap - generate a roadmap
router.post('/roadmap', authenticate, aiLimiter, generateRoadmap);

// POST /api/ai/match-jobs - AI job matching
router.post('/match-jobs', authenticate, aiLimiter, matchJobs);

// POST /api/ai/generate-proposal - generate a proposal
router.post('/generate-proposal', authenticate, aiLimiter, generateProposal);

// POST /api/ai/copilot - chat with AI copilot (authenticated or guest demo)
router.post('/copilot', optionalAuth, aiLimiter, copilotChat);

// GET /api/ai/activity - get activity logs
router.get('/activity', authenticate, getActivityLogs);

module.exports = router;

