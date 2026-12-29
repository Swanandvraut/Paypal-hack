const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { getNotifications, markAsRead, markAllAsRead, deleteNotification } = require('../controllers/notification.controller');

// GET /api/notifications
router.get('/', authenticate, getNotifications);

// PATCH /api/notifications/read-all - must come before /:id
router.patch('/read-all', authenticate, markAllAsRead);

// PATCH /api/notifications/:id/read
router.patch('/:id/read', authenticate, markAsRead);

// DELETE /api/notifications/:id
router.delete('/:id', authenticate, deleteNotification);

module.exports = router;

