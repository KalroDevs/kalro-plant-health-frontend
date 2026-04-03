import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

// API Configuration 
const API_BASE_URL = 'https://planthealth.kalro.org/api';
const MEDIA_BASE_URL = 'https://planthealth.kalro.org';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const SearchResultsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const [searchParams, setSearchParams] = useState({
    crop: null,
    category: null,
    issue: null,
    cropDisplay: null
  });
  
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState(null);
  const [imageError, setImageError] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [sortBy, setSortBy] = useState('relevance'); // 'relevance', 'name', 'severity'

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleImageError = (imageId) => {
    setImageError(prev => ({ ...prev, [imageId]: true }));
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    return `${MEDIA_BASE_URL}${imagePath}`;
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchParams({
      crop: params.get('crop'),
      category: params.get('category'),
      issue: params.get('issue'),
      cropDisplay: params.get('cropDisplay')
    });
    setSearchQuery(params.get('q') || '');
  }, [location.search]);

  const performSearch = useCallback(async () => {
    setLoading(true);
    
    try {
      const params = new URLSearchParams();
      if (searchParams.crop) params.append('crop', searchParams.crop);
      if (searchParams.category && searchParams.category !== 'all') params.append('category', searchParams.category);
      if (searchParams.issue) params.append('issue', searchParams.issue);
      if (searchQuery) params.append('q', searchQuery);
      
      const response = await api.get(`/search/?${params.toString()}`);
      
      if (response.data && response.data.results) {
        const detailedResults = await Promise.all(
          response.data.results.map(async (result) => {
            try {
              const detailResponse = await api.get(`/pests-diseases/${result.id}/`);
              const imagesResponse = await api.get(`/pests-diseases/${result.id}/images/`).catch(() => ({ data: [] }));
              return {
                ...detailResponse.data,
                additional_images: imagesResponse.data || []
              };
            } catch (err) {
              console.error(`Error fetching details for ${result.id}:`, err);
              return result;
            }
          })
        );
        
        // Sort results
        let sortedResults = [...detailedResults];
        if (sortBy === 'name') {
          sortedResults.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortBy === 'severity') {
          const severityOrder = { high: 3, medium: 2, low: 1 };
          sortedResults.sort((a, b) => (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0));
        }
        
        setResults(sortedResults);
      } else {
        setResults([]);
      }
      
      if (response.data && (response.data.count === 0 || (Array.isArray(response.data) && response.data.length === 0))) {
        showToast('No results found. Try adjusting your search criteria.', 'info');
      }
    } catch (error) {
      console.error('Search error:', error);
      showToast('Error performing search. Please try again.', 'error');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [searchParams, searchQuery, sortBy]);

  useEffect(() => {
    performSearch();
  }, [performSearch]);

  const filteredResults = results.filter(result => {
    if (filterType === 'all') return true;
    return result.issue_type === filterType;
  });

  const getSeverityInfo = (severity) => {
    const config = {
      high: { class: 'severity-high', text: 'High Severity', icon: '🔴', color: '#dc3545' },
      medium: { class: 'severity-medium', text: 'Medium Severity', icon: '🟡', color: '#ffc107' },
      low: { class: 'severity-low', text: 'Low Severity', icon: '🟢', color: '#28a745' }
    };
    return config[severity] || config.medium;
  };

  const getSymptomsList = (symptomsText) => {
    if (!symptomsText) return [];
    return symptomsText.split('\n').filter(s => s.trim());
  };

  const getControlMethodsList = (controlText) => {
    if (!controlText) return [];
    return controlText.split('\n').filter(c => c.trim());
  };

  const getPreventionMethodsList = (preventionText) => {
    if (!preventionText) return [];
    return preventionText.split('\n').filter(p => p.trim());
  };

  // Statistics
  const stats = {
    total: results.length,
    high: results.filter(r => r.severity === 'high').length,
    medium: results.filter(r => r.severity === 'medium').length,
    low: results.filter(r => r.severity === 'low').length,
  };

  return (
    <div className="results-page">
      {/* Modern Header with Search Bar */}
      <div className="results-header">
        <div className="container">
          <div className="header-top">
            <button className="back-button" onClick={() => navigate('/')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Back to Search
            </button>
            <div className="header-actions">
              <button className="action-icon" onClick={() => window.print()}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 9V3h12v6M6 21h12v-6H6zM21 9H3v6h3v-3h12v3h3z"/>
                </svg>
              </button>
            </div>
          </div>
          
          <div className="header-content">
            <h1 className="animated-title">
              <span className="title-icon">🔍</span>
              Search Results
            </h1>
            <div className="search-summary">
              <div className="summary-badge">
                <span className="badge-number">{results.length}</span>
                <span className="badge-text">results found</span>
              </div>
              {searchParams.cropDisplay && (
                <div className="summary-filter">
                  <span className="filter-label">Crop:</span>
                  <span className="filter-value">{searchParams.cropDisplay}</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats Cards */}
          <div className="stats-cards">
            <div className="stat-card total">
              <div className="stat-icon">📊</div>
              <div className="stat-info">
                <span className="stat-value">{stats.total}</span>
                <span className="stat-label">Total Results</span>
              </div>
            </div>
            <div className="stat-card high">
              <div className="stat-icon">🔴</div>
              <div className="stat-info">
                <span className="stat-value">{stats.high}</span>
                <span className="stat-label">High Severity</span>
              </div>
            </div>
            <div className="stat-card medium">
              <div className="stat-icon">🟡</div>
              <div className="stat-info">
                <span className="stat-value">{stats.medium}</span>
                <span className="stat-label">Medium Severity</span>
              </div>
            </div>
            <div className="stat-card low">
              <div className="stat-icon">🟢</div>
              <div className="stat-info">
                <span className="stat-value">{stats.low}</span>
                <span className="stat-label">Low Severity</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container results-container">
        {/* Enhanced Filters Bar */}
        <div className="filters-bar">
          <div className="filters-left">
            <div className="filter-group">
              <label>Filter by Type:</label>
              <div className="filter-chips">
                <button 
                  className={`filter-chip ${filterType === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterType('all')}
                >
                  All
                  <span className="chip-count">{filteredResults.length}</span>
                </button>
                <button 
                  className={`filter-chip ${filterType === 'insect' ? 'active' : ''}`}
                  onClick={() => setFilterType('insect')}
                >
                  🐛 Insects
                  <span className="chip-count">{results.filter(r => r.issue_type === 'insect').length}</span>
                </button>
                <button 
                  className={`filter-chip ${filterType === 'fungal' ? 'active' : ''}`}
                  onClick={() => setFilterType('fungal')}
                >
                  🍄 Fungal
                  <span className="chip-count">{results.filter(r => r.issue_type === 'fungal').length}</span>
                </button>
                <button 
                  className={`filter-chip ${filterType === 'bacterial' ? 'active' : ''}`}
                  onClick={() => setFilterType('bacterial')}
                >
                  🦠 Bacterial
                  <span className="chip-count">{results.filter(r => r.issue_type === 'bacterial').length}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="filters-right">
            <div className="view-toggle">
              <button 
                className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid view"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7"/>
                  <rect x="14" y="3" width="7" height="7"/>
                  <rect x="3" y="14" width="7" height="7"/>
                  <rect x="14" y="14" width="7" height="7"/>
                </svg>
              </button>
              <button 
                className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List view"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="8" y1="6" x2="21" y2="6"/>
                  <line x1="8" y1="12" x2="21" y2="12"/>
                  <line x1="8" y1="18" x2="21" y2="18"/>
                  <line x1="3" y1="6" x2="3.01" y2="6"/>
                  <line x1="3" y1="12" x2="3.01" y2="12"/>
                  <line x1="3" y1="18" x2="3.01" y2="18"/>
                </svg>
              </button>
            </div>

            <div className="sort-select">
              <label>Sort by:</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="relevance">Relevance</option>
                <option value="name">Name A-Z</option>
                <option value="severity">Severity</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading State with Skeleton */}
        {loading && (
          <div className="loading-container">
            <div className="skeleton-grid">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton-image"></div>
                  <div className="skeleton-content">
                    <div className="skeleton-title"></div>
                    <div className="skeleton-text"></div>
                    <div className="skeleton-text short"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results Display */}
        {!loading && (
          <>
            {filteredResults.length > 0 ? (
              <div className={`results-${viewMode}`}>
                {filteredResults.map((result, index) => (
                  <div 
                    key={result.id} 
                    className={`result-card ${selectedResult?.id === result.id ? 'active' : ''} ${viewMode === 'grid' ? 'grid-card' : 'list-card'}`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                    onClick={() => setSelectedResult(result)}
                  >
                    <div className="card-image">
                      {result.main_image && !imageError[`main_${result.id}`] ? (
                        <img 
                          src={getImageUrl(result.main_image)} 
                          alt={result.name}
                          onError={() => handleImageError(`main_${result.id}`)}
                          loading="lazy"
                        />
                      ) : (
                        <div className="image-placeholder">
                          <span className="placeholder-icon">
                            {result.issue_type === 'insect' ? '🐛' : 
                             result.issue_type === 'fungal' ? '🍄' : 
                             result.issue_type === 'bacterial' ? '🦠' : '🌿'}
                          </span>
                        </div>
                      )}
                      <div className="severity-indicator" style={{ backgroundColor: getSeverityInfo(result.severity).color }}>
                        <span>{getSeverityInfo(result.severity).icon}</span>
                        <span>{getSeverityInfo(result.severity).text}</span>
                      </div>
                    </div>
                    
                    <div className="card-content">
                      <h3>{result.name}</h3>
                      {result.scientific_name && (
                        <p className="scientific-name">{result.scientific_name}</p>
                      )}
                      <div className="card-meta">
                        <span className="meta-badge">
                          <span className="meta-icon">📚</span>
                          {result.category?.name || 'Pest/Disease'}
                        </span>
                        <span className="meta-badge">
                          <span className="meta-icon">⚡</span>
                          {result.damage_type === 'direct' ? 'Direct Damage' : 
                           result.damage_type === 'indirect' ? 'Indirect Damage' : 'Both Types'}
                        </span>
                      </div>
                      <div className="card-symptoms">
                        <div className="symptoms-preview">
                          {getSymptomsList(result.symptoms)[0] || 'No symptoms listed'}
                        </div>
                      </div>
                      <button className="view-details-btn">
                        View Details
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M5 12h14M12 5l7 7-7 7"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No results found</h3>
                <p>We couldn't find any matches for your search criteria.</p>
                <div className="empty-suggestions">
                  <p>Try:</p>
                  <ul>
                    <li>Using different keywords</li>
                    <li>Selecting a different crop category</li>
                    <li>Removing some filters</li>
                  </ul>
                </div>
                <button className="btn-primary" onClick={() => navigate('/')}>
                  Start New Search
                </button>
              </div>
            )}
          </>
        )}

        {/* Detailed View Modal/Sidebar */}
        {selectedResult && (
          <div className="detail-overlay" onClick={() => setSelectedResult(null)}>
            <div className="detail-sidebar" onClick={(e) => e.stopPropagation()}>
              <button className="close-detail" onClick={() => setSelectedResult(null)}>×</button>
              
              <div className="detail-image">
                {selectedResult.main_image && !imageError[`detail_${selectedResult.id}`] ? (
                  <img 
                    src={getImageUrl(selectedResult.main_image)} 
                    alt={selectedResult.name}
                    onError={() => handleImageError(`detail_${selectedResult.id}`)}
                  />
                ) : (
                  <div className="detail-image-placeholder">
                    <span>{getSeverityInfo(selectedResult.severity).icon}</span>
                  </div>
                )}
              </div>

              <div className="detail-content">
                <div className="detail-title-section">
                  <h2>{selectedResult.name}</h2>
                  {selectedResult.scientific_name && (
                    <p className="detail-scientific"><em>{selectedResult.scientific_name}</em></p>
                  )}
                  <div className="detail-badges">
                    <span className="badge-category">{selectedResult.category?.name || 'Pest/Disease'}</span>
                    <span className={`badge-severity ${getSeverityInfo(selectedResult.severity).class}`}>
                      {getSeverityInfo(selectedResult.severity).text}
                    </span>
                  </div>
                </div>

                <div className="detail-tabs">
                  {['overview', 'symptoms', 'control', 'prevention', 'impact', 'gallery'].map(tab => (
                    <button 
                      key={tab}
                      className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab)}
                    >
                      {tab === 'overview' && '📋 Overview'}
                      {tab === 'symptoms' && '🔍 Symptoms'}
                      {tab === 'control' && '🛡️ Control'}
                      {tab === 'prevention' && '🛡️ Prevention'}
                      {tab === 'impact' && '📊 Impact'}
                      {tab === 'gallery' && '🖼️ Gallery'}
                    </button>
                  ))}
                </div>

                <div className="detail-tab-content">
                  {activeTab === 'overview' && (
                    <div className="tab-pane">
                      <div className="info-block">
                        <h4>Description</h4>
                        <p>{selectedResult.description || 'No description available'}</p>
                      </div>
                      <div className="info-grid">
                        <div className="info-item">
                          <strong>Distribution</strong>
                          <p>{selectedResult.distribution_kenya || 'Information not available'}</p>
                        </div>
                        <div className="info-item">
                          <strong>Seasonal Pattern</strong>
                          <p>{selectedResult.seasonal_pattern || 'Information not available'}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'symptoms' && (
                    <div className="tab-pane">
                      <ul className="symptom-list">
                        {getSymptomsList(selectedResult.symptoms).map((symptom, idx) => (
                          <li key={idx}>
                            <span className="symptom-icon">⚠️</span>
                            {symptom}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeTab === 'control' && (
                    <div className="tab-pane">
                      <div className="control-methods">
                        <h4>Integrated Pest Management Strategies</h4>
                        <ul>
                          {getControlMethodsList(selectedResult.control_methods).map((method, idx) => (
                            <li key={idx}>
                              <span className="method-icon">✅</span>
                              {method}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {activeTab === 'prevention' && (
                    <div className="tab-pane">
                      <ul className="prevention-list">
                        {getPreventionMethodsList(selectedResult.prevention_methods).map((method, idx) => (
                          <li key={idx}>
                            <span className="prevention-icon">🛡️</span>
                            {method}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeTab === 'impact' && (
                    <div className="tab-pane">
                      <div className="impact-card">
                        <h4>Economic Impact</h4>
                        <p>{selectedResult.economic_impact || 'Information not available'}</p>
                        {selectedResult.yield_loss_percentage_min && selectedResult.yield_loss_percentage_max && (
                          <div className="yield-loss">
                            <strong>Yield Loss:</strong> 
                            <span>{selectedResult.yield_loss_percentage_min}% - {selectedResult.yield_loss_percentage_max}%</span>
                          </div>
                        )}
                      </div>
                      <div className="crops-affected">
                        <h4>Affected Crops</h4>
                        <div className="crop-tags">
                          {selectedResult.affects_crops?.map((crop, idx) => (
                            <span key={idx} className="crop-tag">{crop.name}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'gallery' && (
                    <div className="tab-pane">
                      <div className="gallery-grid">
                        {selectedResult.main_image && (
                          <div className="gallery-item">
                            <img src={getImageUrl(selectedResult.main_image)} alt="Main" />
                            <span className="gallery-caption">Main Image</span>
                          </div>
                        )}
                        {selectedResult.additional_images?.map((img, idx) => (
                          <div key={idx} className="gallery-item">
                            <img src={getImageUrl(img.image)} alt={img.caption || 'Additional'} />
                            <span className="gallery-caption">{img.caption || img.image_type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="detail-actions">
                  <button className="action-btn save" onClick={() => showToast('Saved to dashboard', 'success')}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                    </svg>
                    Save
                  </button>
                  <button className="action-btn share" onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    showToast('Link copied!', 'success');
                  }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="18" cy="5" r="3"/>
                      <circle cx="6" cy="12" r="3"/>
                      <circle cx="18" cy="19" r="3"/>
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                    </svg>
                    Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Toast Container */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          <div className="toast-content">
            <span>{toast.type === 'success' ? '✓' : toast.type === 'error' ? '⚠️' : 'ℹ️'}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .results-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #f5f7fa 0%, #f0f2f5 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        /* Header Styles */
        .results-header {
          background: linear-gradient(135deg, #1e5a3c 0%, #0d3b24 100%);
          color: white;
          padding: 2rem 0 3rem;
          position: relative;
          overflow: hidden;
        }

        .results-header::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -10%;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
          border-radius: 50%;
        }

        .header-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .back-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255,255,255,0.2);
          border: none;
          color: white;
          padding: 0.6rem 1.2rem;
          border-radius: 50px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.3s;
          backdrop-filter: blur(10px);
        }

        .back-button:hover {
          background: rgba(255,255,255,0.3);
          transform: translateX(-5px);
        }

        .header-actions {
          display: flex;
          gap: 1rem;
        }

        .action-icon {
          background: rgba(255,255,255,0.2);
          border: none;
          color: white;
          padding: 0.6rem;
          border-radius: 50%;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .action-icon:hover {
          background: rgba(255,255,255,0.3);
          transform: scale(1.05);
        }

        .animated-title {
          font-size: 2.5rem;
          margin-bottom: 1rem;
          animation: slideInLeft 0.5s ease;
        }

        .title-icon {
          margin-right: 0.5rem;
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .search-summary {
          display: flex;
          gap: 1.5rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .summary-badge {
          display: flex;
          align-items: baseline;
          gap: 0.5rem;
          background: rgba(255,255,255,0.15);
          padding: 0.5rem 1rem;
          border-radius: 50px;
          backdrop-filter: blur(10px);
        }

        .badge-number {
          font-size: 1.5rem;
          font-weight: 700;
        }

        .badge-text {
          font-size: 0.9rem;
          opacity: 0.9;
        }

        .summary-filter {
          display: flex;
          gap: 0.5rem;
          background: rgba(255,255,255,0.15);
          padding: 0.5rem 1rem;
          border-radius: 50px;
        }

        .filter-label {
          font-weight: 500;
        }

        .filter-value {
          font-weight: 700;
        }

        /* Stats Cards */
        .stats-cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          margin-top: 2rem;
        }

        .stat-card {
          background: rgba(255,255,255,0.1);
          backdrop-filter: blur(10px);
          border-radius: 16px;
          padding: 1rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          transition: transform 0.3s;
          animation: fadeInUp 0.5s ease;
        }

        .stat-card:hover {
          transform: translateY(-5px);
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .stat-icon {
          font-size: 2rem;
        }

        .stat-info {
          display: flex;
          flex-direction: column;
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
        }

        .stat-label {
          font-size: 0.8rem;
          opacity: 0.9;
        }

        /* Filters Bar */
        .filters-bar {
          background: white;
          border-radius: 16px;
          padding: 1rem 1.5rem;
          margin-bottom: 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }

        .filter-chips {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .filter-chip {
          padding: 0.5rem 1rem;
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
        }

        .filter-chip:hover {
          background: #e9ecef;
          transform: translateY(-2px);
        }

        .filter-chip.active {
          background: #2d6a4f;
          color: white;
          border-color: #2d6a4f;
        }

        .chip-count {
          background: rgba(0,0,0,0.1);
          padding: 0.1rem 0.4rem;
          border-radius: 20px;
          font-size: 0.7rem;
        }

        .filter-chip.active .chip-count {
          background: rgba(255,255,255,0.2);
        }

        .filters-right {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .view-toggle {
          display: flex;
          background: #f8f9fa;
          border-radius: 8px;
          overflow: hidden;
        }

        .toggle-btn {
          padding: 0.5rem;
          background: none;
          border: none;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .toggle-btn.active {
          background: #2d6a4f;
          color: white;
        }

        .sort-select {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .sort-select select {
          padding: 0.5rem;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          background: white;
          cursor: pointer;
        }

        /* Results Grid */
        .results-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .results-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .result-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          transition: all 0.3s;
          cursor: pointer;
          animation: fadeInUp 0.5s ease backwards;
          position: relative;
        }

        .result-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 24px rgba(0,0,0,0.1);
        }

        .result-card.active {
          border: 2px solid #2d6a4f;
          box-shadow: 0 8px 16px rgba(45,106,79,0.2);
        }

        .grid-card .card-image {
          position: relative;
          height: 200px;
          overflow: hidden;
        }

        .grid-card .card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }

        .result-card:hover .card-image img {
          transform: scale(1.05);
        }

        .list-card {
          display: flex;
        }

        .list-card .card-image {
          width: 120px;
          height: 120px;
          flex-shrink: 0;
        }

        .image-placeholder {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #f8f9fa, #e9ecef);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
        }

        .severity-indicator {
          position: absolute;
          top: 1rem;
          right: 1rem;
          padding: 0.3rem 0.8rem;
          border-radius: 50px;
          color: white;
          font-size: 0.8rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 0.3rem;
        }

        .card-content {
          padding: 1.25rem;
        }

        .card-content h3 {
          font-size: 1.2rem;
          margin-bottom: 0.25rem;
          color: #2d3436;
        }

        .scientific-name {
          font-size: 0.85rem;
          color: #6c757d;
          font-style: italic;
          margin-bottom: 0.75rem;
        }

        .card-meta {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
          flex-wrap: wrap;
        }

        .meta-badge {
          padding: 0.2rem 0.6rem;
          background: #f8f9fa;
          border-radius: 6px;
          font-size: 0.75rem;
          display: flex;
          align-items: center;
          gap: 0.3rem;
        }

        .card-symptoms {
          font-size: 0.85rem;
          color: #495057;
          margin-bottom: 1rem;
        }

        .symptoms-preview {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .view-details-btn {
          width: 100%;
          padding: 0.6rem;
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          color: #2d6a4f;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .view-details-btn:hover {
          background: #2d6a4f;
          color: white;
        }

        /* Detail Sidebar */
        .detail-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.7);
          z-index: 1000;
          display: flex;
          justify-content: flex-end;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .detail-sidebar {
          width: 600px;
          max-width: 90%;
          height: 100%;
          background: white;
          overflow-y: auto;
          animation: slideIn 0.3s ease;
          position: relative;
        }

        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }

        .close-detail {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: white;
          border: none;
          font-size: 2rem;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          cursor: pointer;
          z-index: 10;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          transition: all 0.3s;
        }

        .close-detail:hover {
          background: #dc3545;
          color: white;
          transform: rotate(90deg);
        }

        .detail-image {
          height: 300px;
          overflow: hidden;
        }

        .detail-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .detail-image-placeholder {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #667eea, #764ba2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 5rem;
        }

        .detail-content {
          padding: 1.5rem;
        }

        .detail-title-section {
          margin-bottom: 1.5rem;
        }

        .detail-title-section h2 {
          font-size: 1.8rem;
          color: #2d3436;
          margin-bottom: 0.25rem;
        }

        .detail-badges {
          display: flex;
          gap: 0.5rem;
          margin-top: 1rem;
        }

        .badge-category {
          padding: 0.3rem 0.8rem;
          background: #e8f5e9;
          color: #2d6a4f;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .detail-tabs {
          display: flex;
          gap: 0.5rem;
          border-bottom: 2px solid #e9ecef;
          margin-bottom: 1.5rem;
          overflow-x: auto;
        }

        .tab-btn {
          padding: 0.75rem 1rem;
          background: none;
          border: none;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.3s;
          white-space: nowrap;
        }

        .tab-btn:hover {
          color: #2d6a4f;
        }

        .tab-btn.active {
          color: #2d6a4f;
          border-bottom: 2px solid #2d6a4f;
        }

        .tab-pane {
          animation: fadeInUp 0.3s ease;
        }

        .info-block, .control-methods, .impact-card {
          margin-bottom: 1.5rem;
        }

        .info-block h4, .control-methods h4, .impact-card h4 {
          color: #2d6a4f;
          margin-bottom: 0.75rem;
        }

        .symptom-list, .control-methods ul, .prevention-list {
          list-style: none;
          padding: 0;
        }

        .symptom-list li, .control-methods li, .prevention-list li {
          padding: 0.75rem;
          margin-bottom: 0.5rem;
          background: #f8f9fa;
          border-radius: 8px;
          display: flex;
          align-items: start;
          gap: 0.5rem;
        }

        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .info-item {
          padding: 1rem;
          background: #f8f9fa;
          border-radius: 8px;
        }

        .info-item strong {
          display: block;
          margin-bottom: 0.5rem;
          color: #6c757d;
          font-size: 0.85rem;
        }

        .crop-tags {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .crop-tag {
          padding: 0.3rem 0.8rem;
          background: #e8f5e9;
          color: #2d6a4f;
          border-radius: 6px;
          font-size: 0.85rem;
        }

        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 1rem;
        }

        .gallery-item {
          position: relative;
          border-radius: 8px;
          overflow: hidden;
          cursor: pointer;
        }

        .gallery-item img {
          width: 100%;
          height: 120px;
          object-fit: cover;
        }

        .gallery-caption {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 0.3rem;
          background: rgba(0,0,0,0.7);
          color: white;
          font-size: 0.7rem;
          text-align: center;
        }

        .detail-actions {
          display: flex;
          gap: 1rem;
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid #e9ecef;
        }

        .action-btn {
          flex: 1;
          padding: 0.75rem;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          transition: all 0.3s;
        }

        .action-btn.save {
          background: #2d6a4f;
          color: white;
        }

        .action-btn.save:hover {
          background: #1b4d3e;
          transform: translateY(-2px);
        }

        .action-btn.share {
          background: #f8f9fa;
          color: #2d3436;
          border: 1px solid #e9ecef;
        }

        .action-btn.share:hover {
          background: #e9ecef;
          transform: translateY(-2px);
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 4rem;
          background: white;
          border-radius: 16px;
        }

        .empty-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
        }

        .empty-state h3 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .empty-suggestions {
          margin: 1.5rem 0;
          text-align: left;
          display: inline-block;
        }

        .empty-suggestions ul {
          margin-top: 0.5rem;
          padding-left: 1.5rem;
        }

        /* Toast */
        .toast {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          background: white;
          padding: 1rem 1.5rem;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          z-index: 1100;
          animation: slideUp 0.3s ease;
        }

        @keyframes slideUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .toast.success {
          border-left: 4px solid #28a745;
        }

        .toast.error {
          border-left: 4px solid #dc3545;
        }

        .toast.info {
          border-left: 4px solid #17a2b8;
        }

        /* Skeleton Loading */
        .skeleton-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 1.5rem;
        }

        .skeleton-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
        }

        .skeleton-image {
          height: 200px;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
        }

        .skeleton-content {
          padding: 1.25rem;
        }

        .skeleton-title {
          height: 20px;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 4px;
          margin-bottom: 0.5rem;
        }

        .skeleton-text {
          height: 14px;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 4px;
          margin-bottom: 0.5rem;
        }

        .skeleton-text.short {
          width: 60%;
        }

        @keyframes loading {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        /* Responsive */
        @media (max-width: 768px) {
          .container {
            padding: 0 1rem;
          }

          .stats-cards {
            grid-template-columns: repeat(2, 1fr);
          }

          .filters-bar {
            flex-direction: column;
            align-items: stretch;
          }

          .filters-right {
            justify-content: space-between;
          }

          .results-grid {
            grid-template-columns: 1fr;
          }

          .animated-title {
            font-size: 1.8rem;
          }
        }
      `}</style>
    </div>
  );
};

export default SearchResultsPage;