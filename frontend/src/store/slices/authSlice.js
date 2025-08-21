import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = '/api/auth';

const tokenKey = 'bp_token';

export const signup = createAsyncThunk('auth/signup', async (payload) => {
  const res = await axios.post(`${API_URL}/signup`, payload);
  return res.data;
});

export const login = createAsyncThunk('auth/login', async (payload) => {
  const res = await axios.post(`${API_URL}/login`, payload);
  return res.data;
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async () => {
  const res = await axios.get(`${API_URL}/me`);
  return res.data.user;
});

const initialToken = localStorage.getItem(tokenKey) || null;

if (initialToken) {
  axios.defaults.headers.common.Authorization = `Bearer ${initialToken}`;
}

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: initialToken,
    user: null,
    loading: false,
    error: null
  },
  reducers: {
    logout: (state) => {
      state.token = null;
      state.user = null;
      delete axios.defaults.headers.common.Authorization;
      localStorage.removeItem(tokenKey);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(signup.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(signup.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        axios.defaults.headers.common.Authorization = `Bearer ${action.payload.token}`;
        localStorage.setItem(tokenKey, action.payload.token);
      })
      .addCase(signup.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(login.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        axios.defaults.headers.common.Authorization = `Bearer ${action.payload.token}`;
        localStorage.setItem(tokenKey, action.payload.token);
      })
      .addCase(login.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(fetchMe.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(fetchMe.rejected, (state, action) => { state.loading = false; state.error = action.error.message; });
  }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
