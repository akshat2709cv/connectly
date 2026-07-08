const bcrypt = require('bcrypt');
const User = require('../models/User');
const { cleanText } = require('../utils/sanitize');

exports.showLanding = (req, res) => {
  res.render('index', { title: 'Connectly' });
};

exports.showRegister = (req, res) => {
  res.render('auth/register', { title: 'Create Account', form: {} });
};

exports.register = async (req, res, next) => {
  try {
    const { fullName, username, email, password, confirmPassword } = req.body;
    const form = { fullName, username, email };
    if (!fullName || !username || !email || !password || !confirmPassword) {
      req.flash('error', 'Please fill in every registration field.');
      return res.status(400).render('auth/register', { title: 'Create Account', form });
    }
    if (password.length < 6) {
      req.flash('error', 'Password must be at least 6 characters.');
      return res.status(400).render('auth/register', { title: 'Create Account', form });
    }
    if (password !== confirmPassword) {
      req.flash('error', 'Passwords do not match.');
      return res.status(400).render('auth/register', { title: 'Create Account', form });
    }

    const normalizedUsername = cleanText(username).toLowerCase();
    const normalizedEmail = cleanText(email).toLowerCase();
    const exists = await User.findOne({ $or: [{ username: normalizedUsername }, { email: normalizedEmail }] });
    if (exists) {
      req.flash('error', 'Username or email is already registered.');
      return res.status(409).render('auth/register', { title: 'Create Account', form });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      fullName: cleanText(fullName),
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword
    });
    req.session.userId = user._id.toString();
    req.flash('success', 'Welcome to Connectly!');
    res.redirect('/home');
  } catch (error) {
    next(error);
  }
};

exports.showLogin = (req, res) => {
  res.render('auth/login', { title: 'Log In', form: {} });
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const form = { email };
    if (!email || !password) {
      req.flash('error', 'Email and password are required.');
      return res.status(400).render('auth/login', { title: 'Log In', form });
    }
    const user = await User.findOne({ email: cleanText(email).toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      req.flash('error', 'Invalid email or password.');
      return res.status(401).render('auth/login', { title: 'Log In', form });
    }
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.userId = user._id.toString();
      req.flash('success', `Good to see you, ${user.fullName}.`);
      res.redirect('/home');
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connectly.sid');
    res.redirect('/');
  });
};
