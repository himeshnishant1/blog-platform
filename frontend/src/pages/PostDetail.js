import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchPostById, deletePost, likePost } from '../store/slices/postsSlice';
import { fetchComments } from '../store/slices/commentsSlice';
import CommentsSection from '../components/CommentsSection';
import toast from 'react-hot-toast';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentPost, loading, error } = useSelector(state => state.posts);
  const { user } = useSelector(state => state.auth);
  const { comments } = useSelector(state => state.comments);

  useEffect(() => {
    dispatch(fetchPostById(id));
    dispatch(fetchComments(id));
  }, [dispatch, id]);

  const handleLike = async () => {
    try {
      const userId = `user_${Math.random().toString(36).substr(2, 9)}`;
      await dispatch(likePost({ id, userId })).unwrap();
    } catch (error) {
      toast.error('Failed to like post');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await dispatch(deletePost(id)).unwrap();
        toast.success('Post deleted successfully');
        navigate('/');
      } catch (error) {
        toast.error('Failed to delete post');
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !currentPost) {
    return (
      <div className="text-center py-8">
        <div className="text-red-600 text-lg mb-4">
          {error || 'Post not found'}
        </div>
        <Link to="/" className="btn-primary">
          Back to Posts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Post Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <Link 
            to="/" 
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            ← Back to Posts
          </Link>
          
          <div className="flex space-x-2">
            {user && currentPost.authorEmail === user.email && (
              <>
                <Link 
                  to={`/edit/${currentPost._id}`}
                  className="btn-secondary"
                >
                  Edit
                </Link>
                <button 
                  onClick={handleDelete}
                  className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          {currentPost.title}
        </h1>

        <div className="flex flex-wrap items-center justify-between mb-6">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>By {currentPost.author} ({currentPost.authorEmail})</span>
            <span>{formatDate(currentPost.createdAt)}</span>
            {currentPost.updatedAt !== currentPost.createdAt && (
              <span className="text-gray-500">
                (Updated {formatDate(currentPost.updatedAt)})
              </span>
            )}
          </div>

          <button
            onClick={handleLike}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              currentPost.likedBy && currentPost.likedBy.length > 0
                ? 'bg-red-100 text-red-600 hover:bg-red-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
            <span>{currentPost.likes || 0} likes</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {currentPost.tags.map((tag, index) => (
            <span 
              key={index}
              className="px-3 py-1 bg-primary-100 text-primary-700 text-sm rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Post Content */}
      <div className="card mb-8">
        <div className="prose max-w-none">
          <p className="text-lg text-gray-700 leading-relaxed mb-6">
            {currentPost.summary}
          </p>
          
          <div className="text-gray-800 leading-relaxed whitespace-pre-wrap">
            {currentPost.content}
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <CommentsSection 
        postId={currentPost._id}
        comments={comments[currentPost._id] || []}
      />
    </div>
  );
};

export default PostDetail;
