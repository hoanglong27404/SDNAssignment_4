const mongoose = require('mongoose');

// Task 1: Question model with author field referencing User ObjectId
const QuestionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  options: {
    type: [String],
    required: true
  },
  keywords: {
    type: [String],
    default: []
  },
  correctAnswerIndex: {
    type: Number,
    required: true
  }
});

module.exports = mongoose.model('Question', QuestionSchema);
