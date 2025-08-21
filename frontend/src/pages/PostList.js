import React, { useEffect, useMemo, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchPosts, setSearchTerm, setSelectedTags, setSortBy, setSortOrder } from '../store/slices/postsSlice';
import PostCard from '../components/PostCard';
import SearchBar from '../components/SearchBar';
import TagFilter from '../components/TagFilter';
import SortOptions from '../components/SortOptions';

const PostList = () => {
  const dispatch = useDispatch();
  const { posts, tags, loading, error, searchTerm, selectedTags, sortBy, sortOrder } = useSelector(state => state.posts);
  const { user } = useSelector(state => state.auth);
  const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'mine'

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    dispatch(fetchPosts({
      search: debouncedSearch,
      tags: selectedTags.join(','),
      sort: sortBy,
      order: sortOrder
    }));
  }, [dispatch, debouncedSearch, selectedTags, sortBy, sortOrder]);

  const filteredPosts = useMemo(() => {
    if (activeTab === 'mine' && user?.email) {
      return posts.filter(p => p.authorEmail === user.email);
    }
    return posts;
  }, [activeTab, posts, user]);

  const handleSearchChange = (value) => {
    dispatch(setSearchTerm(value));
  };

  const handleTagChange = (tags) => {
    dispatch(setSelectedTags(tags));
  };

  const handleSortChange = (sort, order) => {
    dispatch(setSortBy(sort));
    dispatch(setSortOrder(order));
  };

  // Keep the search UI mounted; show loading inline in results instead

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-red-600 text-lg mb-4">Error: {error}</div>
        <button 
          onClick={() => dispatch(fetchPosts())}
          className="btn-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Blog Posts</h1>
        <div className="flex space-x-2 mb-6">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg border ${activeTab === 'all' ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-700 border-gray-300'}`}
          >
            All Posts
          </button>
          <button
            onClick={() => setActiveTab('mine')}
            className={`px-4 py-2 rounded-lg border ${activeTab === 'mine' ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-700 border-gray-300'}`}
          >
            My Posts
          </button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters and Search */}
          <div className="lg:col-span-1 space-y-6">
            <SearchBar 
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search posts..."
            />
            
            <TagFilter 
              availableTags={tags}
              selectedTags={selectedTags}
              onChange={handleTagChange}
            />
            
            <SortOptions 
              sortBy={sortBy}
              sortOrder={sortOrder}
              onChange={handleSortChange}
            />
          </div>

          {/* Posts Grid */}
          <div className="lg:col-span-3">
            {loading && (
              <div className="flex justify-center items-center py-10">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
              </div>
            )}
            {!loading && filteredPosts.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg mb-4">
                  {searchTerm || selectedTags.length > 0 
                    ? 'No posts found matching your criteria.' 
                    : activeTab === 'mine' ? 'You have not created any posts yet.' : 'No posts available yet.'
                  }
                </div>
                {searchTerm || selectedTags.length > 0 ? (
                  <button 
                    onClick={() => {
                      dispatch(setSearchTerm(''));
                      dispatch(setSelectedTags([]));
                    }}
                    className="btn-secondary"
                  >
                    Clear Filters
                  </button>
                ) : (
                  <Link to="/add" className="btn-primary">
                    Create First Post
                  </Link>
                )}
              </div>
            ) : !loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filteredPosts.map(post => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostList;
