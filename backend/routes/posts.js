const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const { default: mongoose } = require('mongoose');
const Comment = require('../models/Comment');

// Get all posts with filtering and search
router.get('/', async (req, res) => {
  try {
    const { search, tags, sort = 'createdAt', order = 'desc' } = req.query;

    let query = {};

    // Search functionality (regex-based for reliability)
    if (typeof search === 'string' && search.trim().length > 0) {
      const safe = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(safe, 'i');
      query.$or = [
        { title: regex },
        { content: regex },
        { tags: regex }
      ];
    }

    // Tag filtering
    if (tags) {
      const tagArray = tags.split(',').map(tag => tag.trim());
      query.tags = { $in: tagArray };
    }
    
    // Sorting
    const sortOptions = {};
    sortOptions[sort] = order === 'desc' ? -1 : 1;
    
    const posts = await Post.find(query)
      .sort(sortOptions)
      .select('-__v');
    
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all unique tags (place before dynamic :id route)
router.get('/tags/all', async (req, res) => {
  try {
    const tags = await Post.distinct('tags');
    res.json(tags);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single post by ID
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).select('-__v');
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new post
router.post('/', auth, [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required and must be less than 200 characters'),
  body('content').trim().isLength({ min: 1 }).withMessage('Content is required'),
  body('summary').trim().isLength({ min: 1, max: 500 }).withMessage('Summary is required and must be less than 500 characters'),
  body('tags').isArray().withMessage('Tags must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, content, summary, tags } = req.body;
    
    const post = new Post({
      title,
      content,
      summary,
      tags: tags || [],
      author: req.user.name || 'Anonymous',
      authorEmail: req.user.email,
      authorId: req.user.id
    });
    
    const newPost = await post.save();
    res.status(201).json(newPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update post
router.put('/:id', auth, [
  body('title').optional().trim().isLength({ min: 1, max: 200 }).withMessage('Title must be less than 200 characters'),
  body('content').optional().trim().isLength({ min: 1 }).withMessage('Content cannot be empty'),
  body('summary').optional().trim().isLength({ min: 1, max: 500 }).withMessage('Summary must be less than 500 characters'),
  body('tags').optional().isArray().withMessage('Tags must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Only the author can update their post
    if (post.authorEmail !== req.user.email) {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    const { title, content, summary, tags } = req.body;
    
    if (title) post.title = title;
    if (content) post.content = content;
    if (summary) post.summary = summary;
    if (tags) post.tags = tags;
    // Do not allow changing author/authorEmail/authorId

    const updatedPost = await post.save();
    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete post
router.delete('/:id', auth, async (req, res) => {
  const session = await mongoose.startSession();
  
  try {
    await session.withTransaction(async () => {
      const post = await Post.findById(req.params.id).session(session);
      if (!post) {
        throw new Error('Post not found');
      }
      
      // Check authorization
      if (post.authorEmail !== req.user.email) {
        throw new Error('Not authorized to delete this post');
      }
      
      // Delete all comments and replies for this post
      const deletedComments = await Comment.deleteMany(
        { postId: req.params.id },
        { session }
      );
      
      // Delete the post
      await Post.findByIdAndDelete(req.params.id, { session });
    });
    
    res.json({ 
      message: 'Post and all related comments deleted successfully' 
    });
  } catch (error) {
    if (error.message === 'Post not found') {
      return res.status(404).json({ message: error.message });
    }
    if (error.message === 'Not authorized to delete this post') {
      return res.status(403).json({ message: error.message });
    }
    res.status(500).json({ message: 'Failed to delete post and comments' });
  } finally {
    await session.endSession();
  }
});

// Like/Unlike post
router.post('/:id/like', async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userLiked = post.likedBy.includes(userId);
    
    if (userLiked) {
      // Unlike
      post.likes = Math.max(0, post.likes - 1);
      post.likedBy = post.likedBy.filter(id => id !== userId);
    } else {
      // Like
      post.likes += 1;
      post.likedBy.push(userId);
    }

    const updatedPost = await post.save();
    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
