import React, { useState } from 'react';

const TagFilter = ({ availableTags, selectedTags, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleTagToggle = (tag) => {
    const newSelectedTags = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag];
    onChange(newSelectedTags);
  };

  const clearAll = () => {
    onChange([]);
  };

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Filter by Tags</h3>
        {selectedTags.length > 0 && (
          <button
            onClick={clearAll}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            Clear all
          </button>
        )}
      </div>

      {availableTags.length === 0 ? (
        <p className="text-gray-500 text-sm">No tags available</p>
      ) : (
        <div className="space-y-2">
          {availableTags.slice(0, isOpen ? availableTags.length : 5).map((tag) => (
            <label key={tag} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedTags.includes(tag)}
                onChange={() => handleTagToggle(tag)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">{tag}</span>
            </label>
          ))}
          
          {availableTags.length > 5 && (
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              {isOpen ? 'Show less' : `Show ${availableTags.length - 5} more`}
            </button>
          )}
        </div>
      )}

      {selectedTags.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            {selectedTags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full flex items-center space-x-1"
              >
                <span>{tag}</span>
                <button
                  onClick={() => handleTagToggle(tag)}
                  className="hover:text-primary-900"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TagFilter;
