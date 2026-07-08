const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { cleanText, cleanUrl } = require('../utils/sanitize');

const attachCommentCounts = async (posts) => {
  const counts = await Comment.aggregate([
    { $match: { post: { $in: posts.map((post) => post._id) } } },
    { $group: { _id: '$post', count: { $sum: 1 } } }
  ]);
  const countMap = new Map(counts.map((item) => [item._id.toString(), item.count]));
  return posts.map((post) => ({ ...post.toObject(), commentCount: countMap.get(post._id.toString()) || 0 }));
};

exports.showProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('-password');
    if (!user) return res.status(404).render('errors/404', { title: 'User Not Found' });
    const rawPosts = await Post.find({ author: user._id })
      .populate('author', 'fullName username profileImage')
      .sort({ createdAt: -1 });
    const posts = await attachCommentCounts(rawPosts);
    const isOwnProfile = user._id.equals(req.user._id);
    const isFollowing = user.followers.some((id) => id.equals(req.user._id));
    res.render('users/profile', { title: `${user.fullName} (@${user.username})`, user, posts, isOwnProfile, isFollowing });
  } catch (error) {
    next(error);
  }
};

exports.showEditProfile = (req, res) => {
  res.render('users/edit', { title: 'Edit Profile', profile: req.user });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.fullName = cleanText(req.body.fullName || user.fullName);
    user.bio = cleanText(req.body.bio || '');
    user.location = cleanText(req.body.location || '');
    user.website = cleanUrl(req.body.website || '');
    if (req.files?.profileImage?.[0]) user.profileImage = `/uploads/profiles/${req.files.profileImage[0].filename}`;
    if (req.files?.coverImage?.[0]) user.coverImage = `/uploads/covers/${req.files.coverImage[0].filename}`;
    await user.save();
    req.flash('success', 'Profile updated.');
    res.redirect(`/users/${user.username}`);
  } catch (error) {
    next(error);
  }
};

exports.search = async (req, res, next) => {
  try {
    const q = cleanText(req.query.q || '');
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const users = q
      ? await User.find({ $or: [{ fullName: regex }, { username: regex }] }).select('-password').limit(20)
      : [];
    res.render('users/search', { title: 'Search Users', users, q });
  } catch (error) {
    next(error);
  }
};

exports.toggleFollow = async (req, res, next) => {
  try {
    const target = await User.findById(req.params.id);
    const current = await User.findById(req.user._id);
    if (!target) return res.status(404).json({ ok: false, message: 'User not found.' });
    if (target._id.equals(current._id)) return res.status(400).json({ ok: false, message: 'You cannot follow yourself.' });

    const alreadyFollowing = current.following.some((id) => id.equals(target._id));
    if (alreadyFollowing) {
      current.following = current.following.filter((id) => !id.equals(target._id));
      target.followers = target.followers.filter((id) => !id.equals(current._id));
    } else {
      current.following.push(target._id);
      target.followers.push(current._id);
      await Notification.create({ recipient: target._id, sender: current._id, type: 'follow' });
    }
    await Promise.all([current.save(), target.save()]);
    res.json({
      ok: true,
      following: !alreadyFollowing,
      followersCount: target.followers.length,
      followingCount: current.following.length
    });
  } catch (error) {
    next(error);
  }
};
