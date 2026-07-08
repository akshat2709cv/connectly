const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { cleanText } = require('../utils/sanitize');

const populatePost = (query) =>
  query.populate('author', 'fullName username profileImage').sort({ createdAt: -1 });

const getCounts = async (posts) => {
  const counts = await Comment.aggregate([
    { $match: { post: { $in: posts.map((post) => post._id) } } },
    { $group: { _id: '$post', count: { $sum: 1 } } }
  ]);
  const countMap = new Map(counts.map((item) => [item._id.toString(), item.count]));
  return posts.map((post) => ({ ...post.toObject(), commentCount: countMap.get(post._id.toString()) || 0 }));
};

exports.home = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = 8;
    const feedAuthors = [...req.user.following.map(String), req.user._id.toString()];
    const [posts, suggestedUsers, unreadCount] = await Promise.all([
      populatePost(Post.find({ author: { $in: feedAuthors } }).skip((page - 1) * limit).limit(limit)),
      User.find({ _id: { $ne: req.user._id, $nin: req.user.following } }).select('-password').limit(5),
      Notification.countDocuments({ recipient: req.user._id, isRead: false })
    ]);
    const postsWithCounts = await getCounts(posts);
    res.render('home', {
      title: 'Home Feed',
      posts: postsWithCounts,
      suggestedUsers,
      unreadCount,
      nextPage: posts.length === limit ? page + 1 : null
    });
  } catch (error) {
    next(error);
  }
};

exports.explore = async (req, res, next) => {
  try {
    const posts = await getCounts(await populatePost(Post.find().limit(20)));
    res.render('explore', { title: 'Explore', posts });
  } catch (error) {
    next(error);
  }
};

exports.createPost = async (req, res, next) => {
  try {
    const content = cleanText(req.body.content);
    if (!content || content.length > 500) {
      req.flash('error', 'Post content must be between 1 and 500 characters.');
      return res.redirect(req.get('referer') || '/home');
    }
    await Post.create({
      author: req.user._id,
      content,
      image: req.file ? `/uploads/posts/${req.file.filename}` : ''
    });
    req.flash('success', 'Your post is live.');
    res.redirect('/home');
  } catch (error) {
    next(error);
  }
};

exports.showPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'fullName username profileImage');
    if (!post) return res.status(404).render('errors/404', { title: 'Post Not Found' });
    const comments = await Comment.find({ post: post._id })
      .populate('author', 'fullName username profileImage')
      .sort({ createdAt: -1 });
    res.render('posts/show', { title: 'Post', post: post.toObject(), comments });
  } catch (error) {
    next(error);
  }
};

exports.showEdit = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).render('errors/404', { title: 'Post Not Found' });
    if (!post.author.equals(req.user._id)) {
      req.flash('error', 'You can only edit your own posts.');
      return res.redirect(`/posts/${post._id}`);
    }
    res.render('posts/edit', { title: 'Edit Post', post });
  } catch (error) {
    next(error);
  }
};

exports.updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).render('errors/404', { title: 'Post Not Found' });
    if (!post.author.equals(req.user._id)) return res.status(403).send('Forbidden');
    const content = cleanText(req.body.content);
    if (!content || content.length > 500) {
      req.flash('error', 'Post content must be between 1 and 500 characters.');
      return res.redirect(`/posts/${post._id}/edit`);
    }
    post.content = content;
    if (req.file) post.image = `/uploads/posts/${req.file.filename}`;
    await post.save();
    req.flash('success', 'Post updated.');
    res.redirect(`/posts/${post._id}`);
  } catch (error) {
    next(error);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).render('errors/404', { title: 'Post Not Found' });
    if (!post.author.equals(req.user._id)) return res.status(403).send('Forbidden');
    await Promise.all([
      Comment.deleteMany({ post: post._id }),
      Notification.deleteMany({ post: post._id }),
      Post.deleteOne({ _id: post._id })
    ]);
    req.flash('success', 'Post deleted.');
    res.redirect('/home');
  } catch (error) {
    next(error);
  }
};

exports.toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'fullName username');
    if (!post) return res.status(404).json({ ok: false, message: 'Post not found.' });
    const liked = post.likes.some((id) => id.equals(req.user._id));
    if (liked) {
      post.likes = post.likes.filter((id) => !id.equals(req.user._id));
    } else {
      post.likes.push(req.user._id);
      if (!post.author._id.equals(req.user._id)) {
        await Notification.create({ recipient: post.author._id, sender: req.user._id, type: 'like', post: post._id });
      }
    }
    await post.save();
    res.json({ ok: true, liked: !liked, likeCount: post.likes.length });
  } catch (error) {
    next(error);
  }
};

exports.loadMore = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = 8;
    const feedAuthors = [...req.user.following.map(String), req.user._id.toString()];
    const posts = await getCounts(
      await populatePost(Post.find({ author: { $in: feedAuthors } }).skip((page - 1) * limit).limit(limit))
    );
    res.json({ ok: true, posts, hasMore: posts.length === limit });
  } catch (error) {
    next(error);
  }
};
