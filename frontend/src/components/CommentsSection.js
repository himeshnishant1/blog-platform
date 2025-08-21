import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createComment, updateComment, deleteComment, likeComment } from '../store/slices/commentsSlice';
import toast from 'react-hot-toast';

const CommentsSection = ({ postId, comments }) => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const [newComment, setNewComment] = useState('');
  // local edit/reply state handled inside each comment item to avoid remounts that reset cursor
  

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to comment');
      return;
    }
    if (!newComment.trim()) {
      toast.error('Please write a comment');
      return;
    }

    try {
      await dispatch(createComment({
        postId,
        content: newComment.trim()
      })).unwrap();
      
      setNewComment('');
      toast.success('Comment added successfully');
    } catch (error) {
      toast.error('Failed to add comment');
    }
  };

  const handleSubmitReply = async (e, parentCommentId, content) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to reply');
      return;
    }
    if (!content.trim()) {
      toast.error('Please write a reply');
      return;
    }

    try {
      await dispatch(createComment({
        postId,
        content: content.trim(),
        parentComment: parentCommentId
      })).unwrap();
      toast.success('Reply added successfully');
    } catch (error) {
      toast.error('Failed to add reply');
    }
  };

  const handleUpdateComment = async (commentId, content) => {
    if (!content.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }
    try {
      await dispatch(updateComment({ id: commentId, content: content.trim() })).unwrap();
      toast.success('Comment updated successfully');
    } catch (error) {
      toast.error('Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await dispatch(deleteComment(commentId)).unwrap();
        toast.success('Comment deleted successfully');
      } catch (error) {
        toast.error('Failed to delete comment');
      }
    }
  };

  const handleLikeComment = async (commentId) => {
    if (!user) {
      toast.error('Please login to like comments');
      return;
    }
    try {
      await dispatch(likeComment({ id: commentId })).unwrap();
    } catch (error) {
      toast.error('Failed to like comment');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const CommentItem = ({ comment, level = 0 }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [localEditContent, setLocalEditContent] = useState(comment.content);
    const [isReplying, setIsReplying] = useState(false);
    const [localReplyContent, setLocalReplyContent] = useState('');

    return (
      <div className={`${level > 0 ? 'ml-6 border-l-2 border-gray-200 pl-4' : ''} mb-4`}>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center space-x-2">
              <span className="font-medium text-gray-900">{comment.author}</span>
              <span className="text-sm text-gray-500">{formatDate(comment.createdAt)}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleLikeComment(comment._id)}
                className={`flex items-center space-x-1 text-sm ${
                  comment.likedBy && comment.likedBy.length > 0
                    ? 'text-red-600'
                    : 'text-gray-500 hover:text-red-600'
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                </svg>
                <span>{comment.likes || 0}</span>
              </button>
              
              {user && (
                <button
                  onClick={() => setIsReplying(!isReplying)}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  Reply
                </button>
              )}
              
              {user && comment.authorEmail === user.email && (
                <button
                  onClick={() => {
                    setIsEditing(!isEditing);
                    setLocalEditContent(comment.content);
                  }}
                  className="text-sm text-gray-600 hover:text-gray-800"
                >
                  Edit
                </button>
              )}
              
              {user && comment.authorEmail === user.email && (
                <button
                  onClick={() => handleDeleteComment(comment._id)}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Delete
                </button>
              )}
            </div>
          </div>

          {isEditing ? (
            <div className="mb-3">
              <textarea
                value={localEditContent}
                onChange={(e) => setLocalEditContent(e.target.value)}
                className="input-field w-full"
                rows="3"
              />
              <div className="flex space-x-2 mt-2">
                <button
                  onClick={() => { handleUpdateComment(comment._id, localEditContent); setIsEditing(false); }}
                  className="btn-primary text-sm"
                >
                  Save
                </button>
                <button
                  onClick={() => { setIsEditing(false); setLocalEditContent(comment.content); }}
                  className="btn-secondary text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-gray-800 mb-3">{comment.content}</p>
          )}

          {isReplying && (
            <form onSubmit={(e) => handleSubmitReply(e, comment._id, localReplyContent)} className="mb-3">
              <textarea
                value={localReplyContent}
                onChange={(e) => setLocalReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="input-field w-full mb-2"
                rows="3"
              />
              <div className="flex space-x-2">
                <button type="submit" className="btn-primary text-sm">
                  Reply
                </button>
                <button
                  type="button"
                  onClick={() => { setIsReplying(false); setLocalReplyContent(''); }}
                  className="btn-secondary text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Render replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4">
              {comment.replies.map((reply) => (
                <CommentItem key={reply._id} comment={reply} level={level + 1} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="card">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">
        Comments ({comments.length})
      </h3>

      {/* Add new comment form */}
      <form onSubmit={handleSubmitComment} className="mb-8">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder={user ? "Write a comment..." : "Login to write a comment"}
          className="input-field w-full mb-4"
          rows="4"
          disabled={!user}
        />
        <button type="submit" className="btn-primary" disabled={!user}>
          Add Comment
        </button>
      </form>

      {/* Comments list */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No comments yet. Be the first to comment!</p>
        ) : (
          comments.map((comment) => (
            <CommentItem key={comment._id} comment={comment} />
          ))
        )}
      </div>
    </div>
  );
};

export default CommentsSection;
