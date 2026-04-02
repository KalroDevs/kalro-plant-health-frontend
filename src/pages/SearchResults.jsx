import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import ResultCard from '../components/Results/ResultCard';
import ResultFilters from '../components/Results/ResultFilters';
import ResultDetailModal from '../components/Results/ResultDetailModal';
import Pagination from '../components/Results/Pagination';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { allItems } from '../data/knowledgeBase';

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  // State management
  const [results, setResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [sortBy, setSortBy] = useState('relevance');
  const [filters, setFilters] = useState({
    type: 'all',
    category: 'all',
    severity: 'all'
  });
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);
  
  // Get search query from URL
  const searchParams = new URLSearchParams(location.search);
  const query = searchParams.get('q') || '';
  const cropFilter = searchParams.get('crop') || '';
  const pestFilter = searchParams.get('pest') || '';
  const userType = searchParams.get('userType') || '';

  useEffect(() => {
    performSearch();
  }, [location.search]);

  const performSearch = async () => {
    setLoading(true);
    
    try {
      // Simulate API call - replace with actual API endpoint
      // const response = await fetch(`${API_BASE_URL}/search?q=${query}`);
      // const data = await response.json();
      
      // Using local data for demo
      let searchResults = [...allItems];
      
      // Filter by search query
      if (query) {
        searchResults = searchResults.filter(item => 
          item.name.toLowerCase().includes(query.toLowerCase()) ||
          item.description.toLowerCase().includes(query.toLowerCase()) ||
          item.scientific_name?.toLowerCase().includes(query.toLowerCase()) ||
          item.tags?.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
        );
      }
      
      // Filter by crop
      if (cropFilter) {
        searchResults = searchResults.filter(item => 
          item.tags?.some(tag => tag.toLowerCase().includes(cropFilter.toLowerCase())) ||
          item.name.toLowerCase().includes(cropFilter.toLowerCase())
        );
      }
      
      // Filter by pest/disease
      if (pestFilter) {
        searchResults = searchResults.filter(item => 
          item.tags?.some(tag => tag.toLowerCase().includes(pestFilter.toLowerCase())) ||
          item.name.toLowerCase().includes(pestFilter.toLowerCase())
        );
      }
      
      setResults(searchResults);
      applyFilters(searchResults, filters);
      
      if (searchResults.length === 0 && query) {
        showToast(`No results found for "${query}"`, 'warning');
      } else if (searchResults.length > 0) {
        showToast(`Found ${searchResults.length} result(s)`, 'success');
      }
      
    } catch (error) {
      console.error('Search error:', error);
      showToast('Error performing search. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (data, currentFilters) => {
    let filtered = [...data];
    
    // Filter by type
    if (currentFilters.type !== 'all') {
      filtered = filtered.filter(item => item.type === currentFilters.type);
    }
    
    // Filter by category (pest type or disease type)
    if (currentFilters.category !== 'all') {
      if (currentFilters.category === 'insect') {
        filtered = filtered.filter(item => item.type === 'pest' && item.pest_type === 'insect');
      } else if (currentFilters.category === 'vertebrate') {
        filtered = filtered.filter(item => item.type === 'pest' && item.pest_type === 'vertebrate');
      } else if (currentFilters.category === 'fungal') {
        filtered = filtered.filter(item => item.type === 'disease' && item.disease_type === 'fungal');
      } else if (currentFilters.category === 'bacterial') {
        filtered = filtered.filter(item => item.type === 'disease' && item.disease_type === 'bacterial');
      } else if (currentFilters.category === 'viral') {
        filtered = filtered.filter(item => item.type === 'disease' && item.disease_type === 'viral');
      }
    }
    
    // Sort results
    filtered = sortResults(filtered, sortBy);
    
    setFilteredResults(filtered);
    setCurrentPage(1);
  };

  const sortResults = (data, sortType) => {
    const sorted = [...data];
    switch(sortType) {
      case 'name-asc':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'name-desc':
        return sorted.sort((a, b) => b.name.localeCompare(a.name));
      case 'relevance':
        return sorted.sort((a, b) => {
          const aScore = a.name.toLowerCase().includes(query.toLowerCase()) ? 2 : 1;
          const bScore = b.name.toLowerCase().includes(query.toLowerCase()) ? 2 : 1;
          return bScore - aScore;
        });
      default:
        return sorted;
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    applyFilters(results, newFilters);
  };

  const handleSortChange = (sortType) => {
    setSortBy(sortType);
    applyFilters(results, filters);
  };

  const handleViewResult = (result) => {
    setSelectedResult(result);
    setShowModal(true);
  };

  const handleDownloadReport = (result) => {
    showToast(`Downloading ${result.name} management guide...`, 'info');
    // Implement PDF download logic
  };

  const handleShare = (result) => {
    const shareUrl = `${window.location.origin}/results/${result.id}`;
    navigator.clipboard.writeText(shareUrl);
    showToast('Link copied to clipboard!', 'success');
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredResults.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredResults.length / itemsPerPage);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="search-results-page">
      <div className="container py-4">
        {/* Search Header */}
        <div className="search-header mb-4">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="search-title">
                <i className="fas fa-search me-2 text-success"></i>
                Search Results
              </h1>
              {query && (
                <p className="search-query">
                  Showing results for: <strong>"{query}"</strong>
                </p>
              )}
              <p className="search-stats">
                Found <strong>{filteredResults.length}</strong> results
                {cropFilter && ` for crop "${cropFilter}"`}
                {pestFilter && ` for pest "${pestFilter}"`}
              </p>
            </div>
            <div className="col-md-4">
              <div className="search-actions">
                <button 
                  className={`btn ${viewMode === 'grid' ? 'btn-success' : 'btn-outline-secondary'}`}
                  onClick={() => setViewMode('grid')}
                >
                  <i className="fas fa-th"></i>
                </button>
                <button 
                  className={`btn ms-2 ${viewMode === 'list' ? 'btn-success' : 'btn-outline-secondary'}`}
                  onClick={() => setViewMode('list')}
                >
                  <i className="fas fa-list"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Results */}
        <div className="row">
          {/* Sidebar Filters */}
          <div className="col-lg-3 mb-4">
            <ResultFilters 
              filters={filters}
              onFilterChange={handleFilterChange}
              sortBy={sortBy}
              onSortChange={handleSortChange}
              totalResults={filteredResults.length}
            />
          </div>

          {/* Results Grid/List */}
          <div className="col-lg-9">
            {filteredResults.length === 0 ? (
              <div className="no-results-card">
                <i className="fas fa-search fa-3x text-muted mb-3"></i>
                <h3>No results found</h3>
                <p className="text-muted">
                  We couldn't find any matches for your search. Try adjusting your filters or search terms.
                </p>
                <button 
                  className="btn btn-success mt-3"
                  onClick={() => navigate('/')}
                >
                  <i className="fas fa-home me-2"></i>Back to Home
                </button>
              </div>
            ) : (
              <>
                <div className={`results-container ${viewMode === 'grid' ? 'results-grid' : 'results-list'}`}>
                  {currentItems.map((result, index) => (
                    <ResultCard
                      key={result.id}
                      result={result}
                      viewMode={viewMode}
                      onViewDetails={() => handleViewResult(result)}
                      onDownload={() => handleDownloadReport(result)}
                      onShare={() => handleShare(result)}
                      index={index}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      <ResultDetailModal
        show={showModal}
        onHide={() => setShowModal(false)}
        result={selectedResult}
        onDownload={handleDownloadReport}
        onShare={handleShare}
      />
    </div>
  );
};

export default SearchResults;