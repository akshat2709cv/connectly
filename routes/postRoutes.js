const express = require('express');
const postController = require('../controllers/postController');
const { requireAuth } = require('../middleware/authMiddleware');
const { uploadPost } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/home', requireAuth, postController.home);
router.get('/explore', requireAuth, postController.explore);
router.get('/api/feed', requireAuth, postController.loadMore);
router.post('/posts', requireAuth, uploadPost.single('image'), postController.createPost);
router.get('/posts/:id', requireAuth, postController.showPost);
router.get('/posts/:id/edit', requireAuth, postController.showEdit);
router.put('/posts/:id', requireAuth, uploadPost.single('image'), postController.updatePost);
router.delete('/posts/:id', requireAuth, postController.deletePost);
router.post('/api/posts/:id/like', requireAuth, postController.toggleLike);

module.exports = router;
