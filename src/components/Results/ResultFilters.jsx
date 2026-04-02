import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ResultFilters = ({ filters, onFilterChange, sortBy, onSortChange, totalResults }) => {
  const [isOpen, setIsOpen] = useState(false);

  const filterSections = [
    {
      title: 'Content Type',
      key: 'type',
      options: [
        { value: 'all', label: 'All Types', icon: 'fa-globe' },
        { value: 'crop', label: 'Crops', icon: 'fa-seedling' },
        { value: 'pest', label: 'Pests', icon: 'fa-bug' },
        { value: 'disease', label: 'Diseases', icon: 'fa-virus' }
      ]
    },
    {
      title: 'Category',
      key: 'category',
      options: [
        { value: 'all', label: 'All Categories', icon: 'fa-filter' },
        { value: 'insect', label: 'Insect Pests', icon: 'fa-bug' },
        { value: 'vertebrate', label: 'Vertebrate Pests', icon: 'fa-paw' },
        { value: 'fungal', label: 'Fungal Diseases', icon: 'fa-mushroom' },
        { value: 'bacterial', label: 'Bacterial Diseases', icon: 'fa-bacteria' },
        { value: 'viral', label: 'Viral Diseases', icon: 'fa-virus' }
      ]
    }
  ];

  const sortOptions = [
    { value: 'relevance', label: 'Relevance', icon: 'fa-chart-line' },
    { value: 'name-asc', label: 'Name (A-Z)', icon: 'fa-sort-alpha-down' },
    { value: 'name-desc', label: 'Name (Z-A)', icon: 'fa-sort-alpha-up' }
  ];

  const handleFilterChange = (filterKey, value) => {
    onFilterChange({ ...filters, [filterKey]: value });
  };

  const clearAllFilters = () => {
    onFilterChange({
      type: 'all',
      category: 'all',
      severity: 'all'
    });
    onSortChange('relevance');
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.type !== 'all') count++;
    if (filters.category !== 'all') count++;
    return count;
  };

  return (
    <div className="result-filters">
      {/* Mobile Filter Toggle */}
      <button 
        className="filter-toggle d-lg-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <i className="fas fa-filter me-2"></i>
        Filters
        {getActiveFiltersCount() > 0 && (
          <span className="badge ms-2">{getActiveFiltersCount()}</span>
        )}
        <i className={`fas fa-chevron-${isOpen ? 'up' : 'down'} ms-auto`}></i>
      </button>

      <AnimatePresence>
        {(isOpen || window.innerWidth >= 992) && (
          <motion.div 
            className="filters-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Results Summary */}
            <div className="filter-summary">
              <h5>Results</h5>
              <p className="total-count">{totalResults} items found</p>
            </div>

            {/* Sort Section */}
            <div className="filter-section">
              <h6>
                <i className="fas fa-sort-amount-down me-2"></i>
                Sort By
              </h6>
              <div className="sort-options">
                {sortOptions.map(option => (
                  <button
                    key={option.value}
                    className={`sort-option ${sortBy === option.value ? 'active' : ''}`}
                    onClick={() => onSortChange(option.value)}
                  >
                    <i className={`fas ${option.icon} me-2`}></i>
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Sections */}
            {filterSections.map(section => (
              <div key={section.key} className="filter-section">
                <h6>
                  <i className="fas fa-filter me-2"></i>
                  {section.title}
                </h6>
                <div className="filter-options">
                  {section.options.map(option => (
                    <button
                      key={option.value}
                      className={`filter-option ${filters[section.key] === option.value ? 'active' : ''}`}
                      onClick={() => handleFilterChange(section.key, option.value)}
                    >
                      <i className={`fas ${option.icon} me-2`}></i>
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {/* Clear Filters Button */}
            {getActiveFiltersCount() > 0 && (
              <button className="btn-clear-filters" onClick={clearAllFilters}>
                <i className="fas fa-times me-2"></i>
                Clear All Filters
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ResultFilters;