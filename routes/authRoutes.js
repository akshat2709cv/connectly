const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { redirectIfAuth } = require('../middleware/authMiddleware');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many attempts. Please try again later.'
});

router.get('/', redirectIfAuth, authController.showLanding);
router.get('/register', redirectIfAuth, authController.showRegister);
router.post('/register', redirectIfAuth, authLimiter, authController.register);
router.get('/login', redirectIfAuth, authController.showLogin);
router.post('/login', redirectIfAuth, authLimiter, authController.login);
router.post('/logout', authController.logout);

module.exports = router;
