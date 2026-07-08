const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { cleanText } = require('../utils/sanitize');
const { timeAgo } = require('../utils/time');

exports.createComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId).populate('author', 'fullName username');
    if (!post) return res.status(404).json({ ok: false, message: 'Post not found.' });
    const content = cleanText(req.body.content);
    if (!content || content.length > 240) {
      return res.status(400).json({ ok: false, message: 'Comment must be between 1 and 240 characters.' });
    }
    const comment = await Comment.create({ post: post._id, author: req.user._id, content });
    await comment.populate('author', 'fullName username profileImage');
    if (!post.author._id.equals(req.user._id)) {
      await Notification.create({ recipient: post.author._id, sender: req.user._id, type: 'comment', post: post._id });
    }
    const count = await Comment.countDocuments({ post: post._id });
    res.status(201).json({
      ok: true,
      count,
      comment: {
        _id: comment._id,
        content: comment.content,
        createdAt: timeAgo(comment.createdAt),
        author: comment.author
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id).populate({ path: 'post', select: 'author' });
    if (!comment) return res.status(404).json({ ok: false, message: 'Comment not found.' });
    const isCommentOwner = comment.author.equals(req.user._id);
    const isPostOwner = comment.post.author.equals(req.user._id);
    if (!isCommentOwner && !isPostOwner) {
      return res.status(403).json({ ok: false, message: 'You cannot delete this comment.' });
    }
    const postId = comment.post._id;
    await Comment.deleteOne({ _id: comment._id });
    const count = await Comment.countDocuments({ post: postId });
    res.json({ ok: true, count });
  } catch (error) {
    next(error);
  }
};
