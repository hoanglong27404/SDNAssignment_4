const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/User');
const authenticate = require('../authenticate');

// POST /users/signup - Register a new user
router.post('/signup', async (req, res, next) => {
  try {
    const newUser = new User({ username: req.body.username });
    if (req.body.admin) {
      newUser.admin = true;
    }
    const user = await User.register(newUser, req.body.password);
    passport.authenticate('local')(req, res, () => {
      res.status(200).json({ success: true, status: 'Registration Successful!' });
    });
  } catch (err) {
    res.status(500).json({ err: err.message });
  }
});

// POST /users/login - Login and receive JWT token
router.post('/login', (req, res, next) => {
  passport.authenticate('local', { session: false }, (err, user) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized! Incorrect username or password.'
      });
    }
    const token = authenticate.getToken({ _id: user._id });
    res.status(200).json({
      success: true,
      token: token,
      userId: user._id,
      username: user.username,
      admin: user.admin,
      status: 'You are successfully logged in!'
    });
  })(req, res, next);
});

// Task 3: GET /users - Admin only: get all registered users
router.get('/', authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
  try {
    const users = await User.find({});
    res.status(200).json(users);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
