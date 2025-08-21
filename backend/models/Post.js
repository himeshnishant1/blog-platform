const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: true
  },
  summary: {
    type: String,
    required: true,
    maxlength: 500
  },
  tags: [{
    type: String,
    trim: true
  }],
  author: {
    type: String,
    default: 'Anonymous'
  },
  authorEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  likes: {
    type: Number,
    default: 0
  },
  likedBy: [{
    type: String
  }]
}, {
  timestamps: true
});

// Create index for search functionality
postSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('Post', postSchema);
