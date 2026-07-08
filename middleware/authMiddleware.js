const User = require('../models/User');

const attachUser = async (req, res, next) => {
  try {
    res.locals.currentUser = null;
    if (req.session.userId) {
      const user = await User.findById(req.session.userId).select('-password');
      if (user) {
        req.user = user;
        res.locals.currentUser = user;
      }
    }
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    res.locals.currentPath = req.path;
    next();
  } catch (error) {
    next(error);
  }
};

const requireAuth = (req, res, next) => {
  if (!req.session.userId || !req.user) {
    req.flash('error', 'Please log in to continue.');
    return res.redirect('/login');
  }
  next();
};

const redirectIfAuth = (req, res, next) => {
  if (req.session.userId) return res.redirect('/home');
  next();
};

module.exports = { attachUser, requireAuth, redirectIfAuth };
