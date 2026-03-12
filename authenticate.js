const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const JwtStrategy = require('passport-jwt').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const Question = require('./models/Question');

require('dotenv').config();

// Passport Local Strategy (for username/password login)
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Helper to generate JWT token
exports.getToken = function (user) {
  return jwt.sign(user, process.env.SECRET_KEY || '12345-67890-09876-54321', {
    expiresIn: 3600
  });
};

// JWT Strategy options
const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.SECRET_KEY || '12345-67890-09876-54321'
};

// JWT Passport Strategy - loads user from DB and sets req.user
exports.jwtPassport = passport.use(
  new JwtStrategy(opts, async (jwt_payload, done) => {
    try {
      const user = await User.findOne({ _id: jwt_payload._id });
      if (user) {
        return done(null, user);
      } else {
        return done(null, false);
      }
    } catch (err) {
      return done(err, false);
    }
  })
);

// Task 1: verifyUser - authenticates JWT token, sets req.user
// Uses custom callback to return JSON error instead of default HTML 401
exports.verifyUser = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized! No token provided or token is invalid.'
      });
    }
    req.user = user;
    return next();
  })(req, res, next);
};

// Task 1: verifyAdmin - checks if the verified user has admin privileges
// Must follow verifyUser in middleware chain (req.user is already loaded)
exports.verifyAdmin = (req, res, next) => {
  if (req.user && req.user.admin) {
    return next();
  }
  const err = new Error('You are not authorized to perform this operation!');
  err.status = 403;
  return next(err);
};

// Task 1: verifyAuthor - checks if the verified user is the author of the question
// Must follow verifyUser in middleware chain (req.user is already loaded)
exports.verifyAuthor = async (req, res, next) => {
  try {
    const questionId = req.params.id || req.params.questionId;
    const question = await Question.findById(questionId);
    if (!question) {
      const err = new Error('Question not found');
      err.status = 404;
      return next(err);
    }
    if (question.author && question.author.equals(req.user._id)) {
      return next();
    }
    const err = new Error('You are not the author of this question');
    err.status = 403;
    return next(err);
  } catch (err) {
    return next(err);
  }
};
