const express = require('express');
const router = express.Router();
const { register, login, demoLogin } = require('../controllers/auth.controller');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/demo-login', demoLogin);

module.exports = router;

