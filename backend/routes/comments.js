const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const { default: mongoose } = require('mongoose');

// Get all comments for a post
router.get('/post/:postId', async (req, res) => {
  try {
    const comments = await Comment.find({ 
      postId: req.params.postId,
      parentComment: null 
    })
    .populate('replies')
    .sort({ createdAt: -1 });
    
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single comment
router.get('/:id', async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)
      .populate('replies')
      .select('-__v');
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    res.json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new comment (auth required)
router.post('/', auth, [
  body('postId').isMongoId().withMessage('Valid post ID is required'),
  body('content').trim().isLength({ min: 1 }).withMessage('Content is required'),
  body('parentComment').optional().isMongoId().withMessage('Valid parent comment ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { postId, content, parentComment } = req.body;

    // Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // If it's a reply, check if parent comment exists
    if (parentComment) {
      const parent = await Comment.findById(parentComment);
      if (!parent) {
        return res.status(404).json({ message: 'Parent comment not found' });
      }
    }

    const comment = new Comment({
      postId,
      author: req.user.name || 'Anonymous',
      authorEmail: req.user.email,
      authorId: req.user.id,
      content,
      parentComment: parentComment || null
    });

    const newComment = await comment.save();

    // If it's a reply, add it to parent's replies array
    if (parentComment) {
      await Comment.findByIdAndUpdate(parentComment, {
        $push: { replies: newComment._id }
      });
    }

    const populatedComment = await Comment.findById(newComment._id)
      .populate('replies');

    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update comment (only author)
router.put('/:id', auth, [
  body('content').trim().isLength({ min: 1 }).withMessage('Content is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    if (String(comment.authorEmail) !== String(req.user.email)) {
      return res.status(403).json({ message: 'Not authorized to update this comment' });
    }

    comment.content = req.body.content;
    const updatedComment = await comment.save();
    
    const populatedComment = await Comment.findById(updatedComment._id)
      .populate('replies');

    res.json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete comment (only author)
router.delete('/:id', auth, async (req, res) => {
  const session = await mongoose.startSession();
  
  try {
    await session.withTransaction(async () => {
      const comment = await Comment.findById(req.params.id).session(session);
      if (!comment) {
        throw new Error('Comment not found');
      }
      
      if (String(comment.authorEmail) !== String(req.user.email)) {
        throw new Error('Not authorized to delete this comment');
      }

      // If it's a reply, remove it from parent's replies array
      if (comment.parentComment) {
        await Comment.findByIdAndUpdate(
          comment.parentComment,
          { $pull: { replies: comment._id } },
          { session }
        );
      }

      // Delete all replies to this comment
      const deletedReplies = await Comment.deleteMany(
        { parentComment: comment._id },
        { session }
      );
      
      // Delete the comment itself
      await Comment.findByIdAndDelete(req.params.id, { session });

      console.log(`Deleted comment ${req.params.id} and ${deletedReplies.deletedCount} replies`);
    });

    res.json({ message: 'Comment and all replies deleted successfully' });
  } catch (error) {
    console.error('Error deleting comment:', error);
    
    if (error.message === 'Comment not found') {
      return res.status(404).json({ message: error.message });
    }
    if (error.message === 'Not authorized to delete this comment') {
      return res.status(403).json({ message: error.message });
    }
    
    res.status(500).json({ message: 'Failed to delete comment and replies' });
  } finally {
    await session.endSession();
  }
});

// Like/Unlike comment (auth required)
router.post('/:id/like', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    const userId = String(req.user.id);
    const userLiked = comment.likedBy.map(String).includes(userId);
    
    if (userLiked) {
      // Unlike
      comment.likes = Math.max(0, comment.likes - 1);
      comment.likedBy = comment.likedBy.filter(id => String(id) !== userId);
    } else {
      // Like
      comment.likes += 1;
      comment.likedBy.push(userId);
    }

    const updatedComment = await comment.save();
    const populatedComment = await Comment.findById(updatedComment._id)
      .populate('replies');

    res.json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
