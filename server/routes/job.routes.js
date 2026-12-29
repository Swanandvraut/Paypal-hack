const express = require('express');
const router = express.Router();
const { authenticate, optionalAuth } = require('../middleware/auth');
const { listJobs, getJob, createJob, updateJob, deleteJob, getMyPostedJobs } = require('../controllers/job.controller');

// GET /api/jobs/my/posted - get own posted jobs (must be before /:id)
router.get('/my/posted', authenticate, getMyPostedJobs);

// GET /api/jobs - list open jobs (public)
router.get('/', optionalAuth, listJobs);

// POST /api/jobs - create a job
router.post('/', authenticate, createJob);

// GET /api/jobs/:id - get single job
router.get('/:id', optionalAuth, getJob);

// PUT /api/jobs/:id - update job
router.put('/:id', authenticate, updateJob);

// DELETE /api/jobs/:id - delete job
router.delete('/:id', authenticate, deleteJob);

module.exports = router;

