const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { submitDeliverable, getProjectDeliverables, reviewDeliverable } = require('../controllers/deliverable.controller');

// POST /api/deliverables - submit a deliverable
router.post('/', authenticate, submitDeliverable);

// GET /api/deliverables/project/:projectId - get deliverables for a project
router.get('/project/:projectId', authenticate, getProjectDeliverables);

// PATCH /api/deliverables/:id/review - client reviews a deliverable
router.patch('/:id/review', authenticate, reviewDeliverable);

module.exports = router;

