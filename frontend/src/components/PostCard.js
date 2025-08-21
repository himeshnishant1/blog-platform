import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { likePost } from '../store/slices/postsSlice';
import toast from 'react-hot-toast';

const PostCard = ({ post }) => {
  const dispatch = useDispatch();

  const handleLike = async () => {
    try {
      const userId = `user_${Math.random().toString(36).substr(2, 9)}`; // Simple user ID generation
      await dispatch(likePost({ id: post._id, userId })).unwrap();
    } catch (error) {
      toast.error('Failed to like post');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="card hover:shadow-lg transition-shadow duration-300 h-full">
      <div className="mb-4">
        <Link to={`/post/${post._id}`}>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2 hover:text-primary-600 transition-colors line-clamp-3">
            {post.title}
          </h2>
        </Link>
        
        <p className="text-gray-700 text-base mb-4 line-clamp-4">
          {post.summary}
        </p>
      </div>

      <div className="mb-4">
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag, index) => (
            <span 
              key={index}
              className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center text-sm text-gray-500 mt-auto">
        <div className="flex items-center space-x-4">
          <span>By {post.author}{post.authorEmail ? ` (${post.authorEmail})` : ''}</span>
          <span>{formatDate(post.createdAt)}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleLike}
            className={`flex items-center space-x-1 px-2 py-1 rounded transition-colors ${
              post.likedBy && post.likedBy.length > 0
                ? 'text-red-600 hover:text-red-700'
                : 'text-gray-500 hover:text-red-600'
            }`}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
            <span>{post.likes || 0}</span>
          </button>
        </div>
      </div>

      <div className="mt-4">
        <Link 
          to={`/post/${post._id}`}
          className="text-primary-600 hover:text-primary-700 font-medium text-sm"
        >
          Read more →
        </Link>
      </div>
    </div>
  );
};

export default PostCard;
