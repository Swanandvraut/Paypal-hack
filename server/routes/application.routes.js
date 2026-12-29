const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { applyToJob, getJobApplications, getMyApplications, updateApplicationStatus } = require('../controllers/application.controller');

// GET /api/applications/my - get my applications
router.get('/my', authenticate, getMyApplications);

// GET /api/applications/job/:jobId - get all applications for a job
router.get('/job/:jobId', authenticate, getJobApplications);

// POST /api/applications/:jobId - apply to a job
router.post('/:jobId', authenticate, applyToJob);

// PATCH /api/applications/:id/status - update application status
router.patch('/:id/status', authenticate, updateApplicationStatus);

module.exports = router;

