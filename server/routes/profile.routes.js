const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { getMyProfile, getPublicProfile, updateProfile, getMyStats } = require('../controllers/profile.controller');

// GET /api/profile/stats - must come before /:username
router.get('/stats', authenticate, getMyStats);

// GET /api/profile - get own profile
router.get('/', authenticate, getMyProfile);

// PUT /api/profile - update own profile
router.put('/', authenticate, updateProfile);

// GET /api/profile/:username - public profile
router.get('/:username', getPublicProfile);

module.exports = router;

