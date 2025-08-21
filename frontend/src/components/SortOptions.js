import React from 'react';

const SortOptions = ({ sortBy, sortOrder, onChange }) => {
  const sortOptions = [
    { value: 'createdAt', label: 'Date' },
    { value: 'title', label: 'Title' },
    { value: 'likes', label: 'Likes' },
    { value: 'author', label: 'Author' }
  ];

  const handleSortChange = (newSortBy) => {
    onChange(newSortBy, sortOrder);
  };

  const handleOrderChange = (newOrder) => {
    onChange(sortBy, newOrder);
  };

  return (
    <div className="card">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Sort By</h3>
      
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sort Field
          </label>
          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
            className="input-field"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Order
          </label>
          <div className="flex space-x-2">
            <button
              onClick={() => handleOrderChange('desc')}
              className={`flex-1 py-2 px-3 rounded-lg border transition-colors ${
                sortOrder === 'desc'
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-primary-500'
              }`}
            >
              Descending
            </button>
            <button
              onClick={() => handleOrderChange('asc')}
              className={`flex-1 py-2 px-3 rounded-lg border transition-colors ${
                sortOrder === 'asc'
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-primary-500'
              }`}
            >
              Ascending
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SortOptions;
