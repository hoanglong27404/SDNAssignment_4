const express = require('express');
const router = express.Router();
const authenticate = require('../authenticate');
const Question = require('../models/Question');

// Task 2: GET /questions - Anyone can view all questions
router.get('/', async (req, res, next) => {
  try {
    const questions = await Question.find().populate('author', 'username');
    res.status(200).json(questions);
  } catch (err) {
    return next(err);
  }
});

// Task 2: GET /questions/:id - Anyone can view a single question
router.get('/:id', async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id).populate('author', 'username');
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.status(200).json(question);
  } catch (err) {
    return next(err);
  }
});

// Task 4: POST /questions - Authenticated user can submit a question (author set automatically)
router.post('/', authenticate.verifyUser, async (req, res, next) => {
  try {
    const question = await Question.create({
      ...req.body,
      author: req.user._id
    });
    res.status(201).json(question);
  } catch (err) {
    return next(err);
  }
});

// Task 4: PUT /questions/:id - Only the author of this question can update it
router.put('/:id', authenticate.verifyUser, authenticate.verifyAuthor, async (req, res, next) => {
  try {
    const updated = await Question.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
});

// Task 4: DELETE /questions/:id - Only the author of this question can delete it
router.delete('/:id', authenticate.verifyUser, authenticate.verifyAuthor, async (req, res, next) => {
  try {
    const deleted = await Question.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Question not found' });
    }
    res.status(200).json({ message: 'Question deleted successfully' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
