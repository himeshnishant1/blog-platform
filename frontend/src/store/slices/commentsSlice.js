import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = '/api/comments';

// Async thunks
export const fetchComments = createAsyncThunk(
  'comments/fetchComments',
  async (postId) => {
    const response = await axios.get(`${API_URL}/post/${postId}`);
    return { postId, comments: response.data };
  }
);

export const createComment = createAsyncThunk(
  'comments/createComment',
  async (commentData) => {
    // commentData: { postId, content, parentComment? }
    const response = await axios.post(API_URL, commentData);
    return response.data;
  }
);

export const updateComment = createAsyncThunk(
  'comments/updateComment',
  async ({ id, content }) => {
    const response = await axios.put(`${API_URL}/${id}`, { content });
    return response.data;
  }
);

export const deleteComment = createAsyncThunk(
  'comments/deleteComment',
  async (id) => {
    await axios.delete(`${API_URL}/${id}`);
    return id;
  }
);

export const likeComment = createAsyncThunk(
  'comments/likeComment',
  async ({ id }) => {
    const response = await axios.post(`${API_URL}/${id}/like`);
    return response.data;
  }
);

const initialState = {
  comments: {},
  loading: false,
  error: null
};

const commentsSlice = createSlice({
  name: 'comments',
  initialState,
  reducers: {
    clearComments: (state) => {
      state.comments = {};
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch comments
      .addCase(fetchComments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.loading = false;
        state.comments[action.payload.postId] = action.payload.comments;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Create comment
      .addCase(createComment.fulfilled, (state, action) => {
        const postId = action.payload.postId;
        if (action.payload.parentComment) {
          // This is a reply
          const parentComment = findCommentById(state.comments[postId], action.payload.parentComment);
          if (parentComment) {
            parentComment.replies.push(action.payload);
          }
        } else {
          // This is a top-level comment
          if (!state.comments[postId]) {
            state.comments[postId] = [];
          }
          state.comments[postId].unshift(action.payload);
        }
      })
      // Update comment
      .addCase(updateComment.fulfilled, (state, action) => {
        const postId = action.payload.postId;
        updateCommentInState(state.comments[postId], action.payload);
      })
      // Delete comment
      .addCase(deleteComment.fulfilled, (state, action) => {
        // Remove comment from all posts
        Object.keys(state.comments).forEach(postId => {
          state.comments[postId] = removeCommentFromState(state.comments[postId], action.payload);
        });
      })
      // Like comment
      .addCase(likeComment.fulfilled, (state, action) => {
        const postId = action.payload.postId;
        updateCommentInState(state.comments[postId], action.payload);
      });
  },
});

// Helper functions for nested comment operations
const findCommentById = (comments, commentId) => {
  for (const comment of comments) {
    if (comment._id === commentId) {
      return comment;
    }
    if (comment.replies && comment.replies.length > 0) {
      const found = findCommentById(comment.replies, commentId);
      if (found) return found;
    }
  }
  return null;
};

const updateCommentInState = (comments, updatedComment) => {
  for (let i = 0; i < comments.length; i++) {
    if (comments[i]._id === updatedComment._id) {
      comments[i] = updatedComment;
      return;
    }
    if (comments[i].replies && comments[i].replies.length > 0) {
      updateCommentInState(comments[i].replies, updatedComment);
    }
  }
};

const removeCommentFromState = (comments, commentId) => {
  return comments.filter(comment => {
    if (comment._id === commentId) {
      return false;
    }
    if (comment.replies && comment.replies.length > 0) {
      comment.replies = removeCommentFromState(comment.replies, commentId);
    }
    return true;
  });
};

export const { clearComments, clearError } = commentsSlice.actions;

export default commentsSlice.reducer;
