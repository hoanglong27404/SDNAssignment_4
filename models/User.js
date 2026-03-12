const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose');

// Task 1: User model with admin boolean field (default false)
const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    default: ''
  },
  admin: {
    type: Boolean,
    default: false
  }
});

UserSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model('User', UserSchema);
