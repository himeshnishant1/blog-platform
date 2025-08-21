import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = '/api/posts';

// Async thunks
export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async ({ search = '', tags = '', sort = 'createdAt', order = 'desc' } = {}) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (tags) params.append('tags', tags);
    if (sort) params.append('sort', sort);
    if (order) params.append('order', order);

    const response = await axios.get(`${API_URL}?${params}`);
    return response.data;
  }
);

export const fetchPostById = createAsyncThunk(
  'posts/fetchPostById',
  async (id) => {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  }
);

export const createPost = createAsyncThunk(
  'posts/createPost',
  async (postData) => {
    const response = await axios.post(API_URL, postData);
    return response.data;
  }
);

export const updatePost = createAsyncThunk(
  'posts/updatePost',
  async ({ id, postData }) => {
    const response = await axios.put(`${API_URL}/${id}`, postData);
    return response.data;
  }
);

export const deletePost = createAsyncThunk(
  'posts/deletePost',
  async (id) => {
    await axios.delete(`${API_URL}/${id}`);
    return id;
  }
);

export const likePost = createAsyncThunk(
  'posts/likePost',
  async ({ id, userId }) => {
    const response = await axios.post(`${API_URL}/${id}/like`, { userId });
    return response.data;
  }
);

export const fetchTags = createAsyncThunk(
  'posts/fetchTags',
  async () => {
    const response = await axios.get(`${API_URL}/tags/all`);
    return response.data;
  }
);

const initialState = {
  posts: [],
  currentPost: null,
  tags: [],
  loading: false,
  error: null,
  searchTerm: '',
  selectedTags: [],
  sortBy: 'createdAt',
  sortOrder: 'desc'
};

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
    setSelectedTags: (state, action) => {
      state.selectedTags = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    setSortOrder: (state, action) => {
      state.sortOrder = action.payload;
    },
    clearCurrentPost: (state) => {
      state.currentPost = null;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch posts
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Fetch single post
      .addCase(fetchPostById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPostById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPost = action.payload;
      })
      .addCase(fetchPostById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Create post
      .addCase(createPost.fulfilled, (state, action) => {
        state.posts.unshift(action.payload);
      })
      // Update post
      .addCase(updatePost.fulfilled, (state, action) => {
        const index = state.posts.findIndex(post => post._id === action.payload._id);
        if (index !== -1) {
          state.posts[index] = action.payload;
        }
        if (state.currentPost && state.currentPost._id === action.payload._id) {
          state.currentPost = action.payload;
        }
      })
      // Delete post
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter(post => post._id !== action.payload);
        if (state.currentPost && state.currentPost._id === action.payload) {
          state.currentPost = null;
        }
      })
      // Like post
      .addCase(likePost.fulfilled, (state, action) => {
        const index = state.posts.findIndex(post => post._id === action.payload._id);
        if (index !== -1) {
          state.posts[index] = action.payload;
        }
        if (state.currentPost && state.currentPost._id === action.payload._id) {
          state.currentPost = action.payload;
        }
      })
      // Fetch tags
      .addCase(fetchTags.fulfilled, (state, action) => {
        state.tags = action.payload;
      });
  },
});

export const {
  setSearchTerm,
  setSelectedTags,
  setSortBy,
  setSortOrder,
  clearCurrentPost,
  clearError
} = postsSlice.actions;

export default postsSlice.reducer;
