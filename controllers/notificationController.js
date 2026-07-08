const Notification = require('../models/Notification');

exports.index = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .populate('sender', 'fullName username profileImage')
      .populate('post', 'content')
      .sort({ createdAt: -1 })
      .limit(50);
    res.render('notifications', { title: 'Notifications', notifications });
  } catch (error) {
    next(error);
  }
};

exports.markRead = async (req, res, next) => {
  try {
    await Notification.updateOne({ _id: req.params.id, recipient: req.user._id }, { isRead: true });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
};

exports.markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
};
