const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { getMyProjects, getProject, updateProjectStatus, leaveReview } = require('../controllers/project.controller');

// GET /api/projects - get all my projects
router.get('/', authenticate, getMyProjects);

// GET /api/projects/:id - get single project
router.get('/:id', authenticate, getProject);

// PATCH /api/projects/:id/status - update status
router.patch('/:id/status', authenticate, updateProjectStatus);

// POST /api/projects/:id/review - leave a review
router.post('/:id/review', authenticate, leaveReview);

module.exports = router;

