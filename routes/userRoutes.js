const express = require('express');
const userController = require('../controllers/userController');
const { requireAuth } = require('../middleware/authMiddleware');
const { profileFields } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/search', requireAuth, userController.search);
router.get('/profile/edit', requireAuth, userController.showEditProfile);
router.put('/profile', requireAuth, profileFields, userController.updateProfile);
router.get('/users/:username', requireAuth, userController.showProfile);
router.post('/api/users/:id/follow', requireAuth, userController.toggleFollow);

module.exports = router;
