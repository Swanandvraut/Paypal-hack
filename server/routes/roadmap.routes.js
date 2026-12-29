const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const { getMyRoadmaps, getRoadmap, generateRoadmap, createRoadmap, updateStepProgress, deleteRoadmap } = require('../controllers/roadmap.controller');

// GET /api/roadmaps - get all my roadmaps
router.get('/', authenticate, getMyRoadmaps);

// POST /api/roadmaps/generate - AI-generate a roadmap
router.post('/generate', authenticate, aiLimiter, generateRoadmap);

// POST /api/roadmaps - create manually
router.post('/', authenticate, createRoadmap);

// GET /api/roadmaps/:id - get single roadmap
router.get('/:id', authenticate, getRoadmap);

// PATCH /api/roadmaps/:id/step/:stepId - update step progress
router.patch('/:id/step/:stepId', authenticate, updateStepProgress);

// DELETE /api/roadmaps/:id - delete roadmap
router.delete('/:id', authenticate, deleteRoadmap);

module.exports = router;

