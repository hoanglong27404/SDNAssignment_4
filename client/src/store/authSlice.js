import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

const saved = JSON.parse(localStorage.getItem('auth') || 'null');

export const loginUser = createAsyncThunk('auth/login', async (creds, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/users/login', creds);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const signupUser = createAsyncThunk('auth/signup', async (creds, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/users/signup', creds);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.err || 'Signup failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: saved?.token || null,
    user: saved?.user || null,
    loading: false,
    error: null,
  },
  reducers: {
    logout(state) {
      state.token = null;
      state.user = null;
      localStorage.removeItem('auth');
      localStorage.removeItem('token');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    },
    clearError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(loginUser.fulfilled, (s, { payload }) => {
        s.loading = false;
        s.token = payload.token;
        s.user = { id: payload.userId, username: payload.username, admin: payload.admin };
        localStorage.setItem('token', payload.token);
        localStorage.setItem('auth', JSON.stringify({ token: payload.token, user: s.user }));
      })
      .addCase(loginUser.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
      .addCase(signupUser.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(signupUser.fulfilled, (s) => { s.loading = false; })
      .addCase(signupUser.rejected, (s, { payload }) => { s.loading = false; s.error = payload; });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
