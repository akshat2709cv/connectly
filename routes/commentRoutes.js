const express = require('express');
const commentController = require('../controllers/commentController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/api/posts/:postId/comments', requireAuth, commentController.createComment);
router.delete('/api/comments/:id', requireAuth, commentController.deleteComment);

module.exports = router;
