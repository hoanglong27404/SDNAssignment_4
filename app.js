require('dotenv').config();
const express = require('express');
const cors = require('cors');
const passport = require('passport');
const connectDB = require('./config/db');
const authenticate = require('./authenticate');

const app = express();
const PORT = process.env.PORT || 3000;

// =====================
// CONNECT DATABASE
// =====================
connectDB();

// =====================
// MIDDLEWARE
// =====================
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// =====================
// ROUTES
// =====================
app.get('/', (req, res) => {
  res.json({ message: 'SDNAssignment_3 - User Authentication API is running!' });
});

// Task 3: /users - signup, login, GET all users (Admin only)
app.use('/users', require('./routes/users'));

// Task 2: /quizzes - GET (anyone), POST/PUT/DELETE (Admin only)
app.use('/quizzes', require('./routes/quizzes'));

// Task 4: /questions - GET (anyone), POST (verifyUser), PUT/DELETE (verifyAuthor)
app.use('/questions', require('./routes/questions'));

// =====================
// ERROR HANDLER
// =====================
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// =====================
// START SERVER
// =====================
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = app;
