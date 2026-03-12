import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchQuizzes = createAsyncThunk('quiz/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/quizzes');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch quizzes');
  }
});

export const fetchQuiz = createAsyncThunk('quiz/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/quizzes/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch quiz');
  }
});

export const createQuiz = createAsyncThunk('quiz/create', async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/quizzes', body);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create quiz');
  }
});

export const updateQuiz = createAsyncThunk('quiz/update', async ({ id, body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/quizzes/${id}`, body);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update quiz');
  }
});

export const deleteQuiz = createAsyncThunk('quiz/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/quizzes/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete quiz');
  }
});

export const addQuestionToQuiz = createAsyncThunk('quiz/addQuestion', async ({ quizId, body }, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/quizzes/${quizId}/question`, body);
    return { quizId, question: data };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add question');
  }
});

export const updateQuestion = createAsyncThunk('quiz/updateQuestion', async ({ id, body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/questions/${id}`, body);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update question');
  }
});

export const deleteQuestion = createAsyncThunk('quiz/deleteQuestion', async ({ questionId, quizId }, { rejectWithValue }) => {
  try {
    await api.delete(`/questions/${questionId}`);
    return { questionId, quizId };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete question');
  }
});

export const addExistingQuestionsToQuiz = createAsyncThunk('quiz/addExistingQuestions', async ({ quizId, questionIds }, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/quizzes/${quizId}/add-questions`, { questionIds });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add questions');
  }
});

export const fetchAllQuestions = createAsyncThunk('quiz/fetchAllQuestions', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/questions');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch questions');
  }
});

export const createQuestion = createAsyncThunk('quiz/createQuestion', async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/questions', body);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create question');
  }
});

const quizSlice = createSlice({
  name: 'quiz',
  initialState: { quizzes: [], questions: [], currentQuiz: null, loading: false, error: null },
  reducers: {
    clearCurrent(state) { state.currentQuiz = null; },
    clearQuizError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    const loading = (s) => { s.loading = true; s.error = null; };
    const failed = (s, { payload }) => { s.loading = false; s.error = payload; };
    builder
      .addCase(fetchQuizzes.pending, loading)
      .addCase(fetchQuizzes.fulfilled, (s, { payload }) => { s.loading = false; s.quizzes = payload; })
      .addCase(fetchQuizzes.rejected, failed)
      .addCase(fetchQuiz.pending, loading)
      .addCase(fetchQuiz.fulfilled, (s, { payload }) => { s.loading = false; s.currentQuiz = payload; })
      .addCase(fetchQuiz.rejected, failed)
      .addCase(createQuiz.fulfilled, (s, { payload }) => { s.quizzes.push(payload); })
      .addCase(updateQuiz.fulfilled, (s, { payload }) => {
        const i = s.quizzes.findIndex(q => q._id === payload._id);
        if (i !== -1) s.quizzes[i] = payload;
      })
      .addCase(deleteQuiz.fulfilled, (s, { payload }) => {
        s.quizzes = s.quizzes.filter(q => q._id !== payload);
      })
      .addCase(addQuestionToQuiz.fulfilled, (s, { payload }) => {
        const quiz = s.quizzes.find(q => q._id === payload.quizId);
        if (quiz) quiz.questions.push(payload.question);
      })
      .addCase(updateQuestion.fulfilled, (s, { payload }) => {
        s.quizzes.forEach(quiz => {
          const i = quiz.questions.findIndex(q => q._id === payload._id);
          if (i !== -1) quiz.questions[i] = payload;
        });
        if (s.currentQuiz) {
          const i = s.currentQuiz.questions.findIndex(q => q._id === payload._id);
          if (i !== -1) s.currentQuiz.questions[i] = payload;
        }
        const qi = s.questions.findIndex(q => q._id === payload._id);
        if (qi !== -1) s.questions[qi] = payload;
      })
      .addCase(deleteQuestion.fulfilled, (s, { payload }) => {
        s.quizzes.forEach(quiz => {
          if (quiz._id === payload.quizId) {
            quiz.questions = quiz.questions.filter(q => q._id !== payload.questionId);
          }
        });
        s.questions = s.questions.filter(q => q._id !== payload.questionId);
      })
      .addCase(addExistingQuestionsToQuiz.fulfilled, (s, { payload }) => {
        const i = s.quizzes.findIndex(q => q._id === payload._id);
        if (i !== -1) s.quizzes[i] = payload;
      })
      .addCase(fetchAllQuestions.pending, loading)
      .addCase(fetchAllQuestions.fulfilled, (s, { payload }) => { s.loading = false; s.questions = payload; })
      .addCase(fetchAllQuestions.rejected, failed)
      .addCase(createQuestion.fulfilled, (s, { payload }) => { s.questions.push(payload); });
  },
});

export const { clearCurrent, clearQuizError } = quizSlice.actions;
export default quizSlice.reducer;
