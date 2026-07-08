const express = require('express');
const notificationController = require('../controllers/notificationController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/notifications', requireAuth, notificationController.index);
router.patch('/api/notifications/:id/read', requireAuth, notificationController.markRead);
router.patch('/api/notifications/read-all', requireAuth, notificationController.markAllRead);

module.exports = router;
