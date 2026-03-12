const express = require('express');
const router = express.Router();
const authenticate = require('../authenticate');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');

// Task 2: GET /quizzes - Anyone can view all quizzes
router.get('/', async (req, res, next) => {
  try {
    const quizzes = await Quiz.find().populate('questions');
    res.status(200).json(quizzes);
  } catch (err) {
    return next(err);
  }
});

// GET /quizzes/:quizId/populate - Anyone: get quiz with questions filtered by keyword "capital"
router.get('/:quizId/populate', async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId).populate({
      path: 'questions',
      match: { text: { $regex: 'capital', $options: 'i' } }
    });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.status(200).json(quiz);
  } catch (err) {
    return next(err);
  }
});

// Task 2: GET /quizzes/:quizId - Anyone can view a single quiz
router.get('/:quizId', async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId).populate('questions');
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.status(200).json(quiz);
  } catch (err) {
    return next(err);
  }
});

// Task 2: POST /quizzes - Admin only
router.post('/', authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
  try {
    const quiz = await Quiz.create(req.body);
    res.status(201).json(quiz);
  } catch (err) {
    return next(err);
  }
});

// Task 2: PUT /quizzes/:quizId - Admin only
router.put('/:quizId', authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
  try {
    const quiz = await Quiz.findByIdAndUpdate(
      req.params.quizId,
      req.body,
      { new: true }
    );
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.status(200).json(quiz);
  } catch (err) {
    return next(err);
  }
});

// Task 2: DELETE /quizzes/:quizId - Admin only
router.delete('/:quizId', authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.status(200).json({ message: 'Quiz deleted successfully' });
  } catch (err) {
    return next(err);
  }
});

// POST /quizzes/:quizId/question - Admin only: create 1 question and add to quiz
router.post('/:quizId/question', authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
  try {
    const question = await Question.create({ ...req.body, author: req.user._id });
    await Quiz.findByIdAndUpdate(req.params.quizId, {
      $push: { questions: question._id }
    });
    res.status(201).json(question);
  } catch (err) {
    return next(err);
  }
});

// POST /quizzes/:quizId/add-questions - Admin only: add existing question IDs to quiz
router.post('/:quizId/add-questions', authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
  try {
    const { questionIds } = req.body;
    const quiz = await Quiz.findByIdAndUpdate(
      req.params.quizId,
      { $addToSet: { questions: { $each: questionIds } } },
      { new: true }
    ).populate('questions');
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }
    res.status(200).json(quiz);
  } catch (err) {
    return next(err);
  }
});

// POST /quizzes/:quizId/questions - Admin only: create many questions and add to quiz
router.post('/:quizId/questions', authenticate.verifyUser, authenticate.verifyAdmin, async (req, res, next) => {
  try {
    const questionsData = req.body.map(q => ({ ...q, author: req.user._id }));
    const questions = await Question.insertMany(questionsData);
    const ids = questions.map(q => q._id);
    await Quiz.findByIdAndUpdate(req.params.quizId, {
      $push: { questions: { $each: ids } }
    });
    res.status(201).json(questions);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
