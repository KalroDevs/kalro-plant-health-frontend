import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';
import axios from 'axios';

// API Configuration
const API_BASE_URL = 'https://planthealth.kalro.org/api';

// Configure axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================================
// CONSTANTS & CLASSIFICATION DATA (Fallback if API fails)
// ============================================================================

const CROP_OPTIONS_FALLBACK = [
  { value: 'maize', label: 'Maize', category: 'cereal' },
  { value: 'tomato', label: 'Tomato', category: 'vegetable' },
  { value: 'common-bean', label: 'Common Bean', category: 'legume' },
  { value: 'potato', label: 'Irish Potato', category: 'tuber' },
  { value: 'coffee', label: 'Coffee', category: 'cash-crop' },
];

const CLASSIFICATION_CATEGORIES_FALLBACK = [
  { value: 'all', label: 'All Categories', color: '#6c757d', description: 'Browse all crop health issues' },
  { value: 'invertebrate-pests', label: 'Invertebrate Pests', color: '#dc3545', description: 'Insects & Mites' },
  { value: 'diseases', label: 'Plant Diseases', color: '#fd7e14', description: 'Fungal, Viral & Bacterial' },
];

const customSelectStyles = {
  control: (base, state) => ({
    ...base,
    borderRadius: '12px',
    borderColor: state.isFocused ? '#2d6a4f' : '#e0e0e0',
    boxShadow: state.isFocused ? '0 0 0 3px rgba(45, 106, 79, 0.1)' : 'none',
    minHeight: '48px',
    fontSize: '0.95rem',
  }),
  option: (base, { isFocused, isSelected }) => ({
    ...base,
    backgroundColor: isSelected ? '#2d6a4f' : isFocused ? '#e8f5e9' : 'white',
    color: isSelected ? 'white' : '#2d3436',
    padding: '10px 15px',
  }),
  menu: (base) => ({
    ...base,
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
  }),
  placeholder: (base) => ({
    ...base,
    color: '#adb5bd',
  }),
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const HeroSection = () => {
  const navigate = useNavigate();
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [isSearching, setIsSearching] = useState(false);
  const [cropOptions, setCropOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [issueOptions, setIssueOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Show toast notification
  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch crops from API
  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const response = await api.get('/crops/');
        if (response.data && response.data.results) {
          const options = response.data.results.map(crop => ({
            value: crop.id,
            label: crop.name,
            category: crop.category
          }));
          setCropOptions(options);
        } else {
          setCropOptions(CROP_OPTIONS_FALLBACK);
        }
      } catch (err) {
        console.error('Error fetching crops:', err);
        setCropOptions(CROP_OPTIONS_FALLBACK);
        showToast('Using offline crop data', 'warning');
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories/');
        if (response.data) {
          const options = response.data.map(cat => ({
            value: cat.category_type,
            label: cat.name,
            description: cat.description,
            color: cat.color_code
          }));
          // Add "All Categories" option
          setCategoryOptions([{ value: 'all', label: 'All Categories', description: 'Browse all crop health issues' }, ...options]);
        } else {
          setCategoryOptions(CLASSIFICATION_CATEGORIES_FALLBACK);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
        setCategoryOptions(CLASSIFICATION_CATEGORIES_FALLBACK);
      } finally {
        setLoading(false);
      }
    };

    fetchCrops();
    fetchCategories();
  }, []);

  // Fetch issues when category changes
  useEffect(() => {
    const fetchIssues = async () => {
      if (!selectedCategory || selectedCategory.value === 'all') {
        setIssueOptions([]);
        return;
      }

      try {
        const response = await api.get(`/categories/${selectedCategory.value}/issues/`);
        if (response.data && response.data.results) {
          const options = response.data.results.map(issue => ({
            value: issue.id,
            label: issue.name,
            meta: issue
          }));
          setIssueOptions(options);
        } else if (response.data && Array.isArray(response.data)) {
          const options = response.data.map(issue => ({
            value: issue.id,
            label: issue.name,
            meta: issue
          }));
          setIssueOptions(options);
        }
      } catch (err) {
        console.error('Error fetching issues:', err);
        setIssueOptions([]);
      }
    };

    fetchIssues();
  }, [selectedCategory]);

  const handleSearch = useCallback(async () => {
    const cropVal = selectedCrop?.value;
    const categoryVal = selectedCategory?.value;
    const issueVal = selectedIssue?.value;

    if (!cropVal && !categoryVal && !issueVal) {
      showToast("Please select a crop, category, or specific issue to search", "warning");
      return;
    }

    setIsSearching(true);
    
    try {
      const params = new URLSearchParams();
      if (cropVal) params.append('crop', cropVal);
      if (categoryVal && categoryVal !== 'all') params.append('category', categoryVal);
      if (issueVal) params.append('issue', issueVal);
      if (selectedCrop) params.append('cropDisplay', selectedCrop.label);
      
      // Use the search endpoint
      const response = await api.get(`/search/?${params.toString()}`);
      
      // Store results in localStorage or state management
      localStorage.setItem('searchResults', JSON.stringify(response.data));
      localStorage.setItem('searchParams', JSON.stringify({
        crop: cropVal,
        category: categoryVal,
        issue: issueVal,
        cropDisplay: selectedCrop?.label
      }));
      
      navigate(`/search?${params.toString()}`);
    } catch (error) {
      console.error('Search error:', error);
      showToast("An error occurred while searching. Please try again.", "error");
    } finally {
      setIsSearching(false);
    }
  }, [selectedCrop, selectedCategory, selectedIssue, navigate]);

  const handleClearAll = useCallback(() => {
    setSelectedCrop(null);
    setSelectedCategory(null);
    setSelectedIssue(null);
    setActiveTab('basic');
    showToast("All selections cleared", "info");
  }, []);

  const handleCategoryChange = useCallback((option) => {
    setSelectedCategory(option);
    setSelectedIssue(null);
    if (option && option.value !== 'all') {
      setActiveTab('advanced');
    }
  }, []);

  if (loading) {
    return (
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-overlay"></div>
        </div>
        <div className="container hero-container">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-overlay"></div>
        </div>

        <div className="container hero-container">
          <div className="hero-content text-center">
            <div className="hero-badge">
              <br />
              <span className="badge-pulse">Afya ya Mazao Mkononi.</span>
            </div>
            <h1 className="hero-title">
              Healthy <span className="highlight">Crops.</span> Wealthy Farmers.
            </h1>
            <p className="hero-description">
              Keep Your Crops Safe, Healthy, and Productive.
            </p>
            
            <div className="stats-row" id="platform-stats">
              <div className="stat-item">
                <span className="stat-number" id="total-pests">--</span>
                <span className="stat-label">Pests</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number" id="total-diseases">--</span>
                <span className="stat-label">Diseases</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number" id="total-crops">--</span>
                <span className="stat-label">Crops</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number" id="active-outbreaks">--</span>
                <span className="stat-label">Active Outbreaks</span>
              </div>
            </div>
          </div>

          <div className="search-card">
            <div className="search-tabs">
              <button 
                className={`tab-btn ${activeTab === 'basic' ? 'active' : ''}`}
                onClick={() => setActiveTab('basic')}
              >
                <i className="fas fa-search"></i>
                Quick Search
              </button>
              <button 
                className={`tab-btn ${activeTab === 'advanced' ? 'active' : ''}`}
                onClick={() => setActiveTab('advanced')}
              >
                <i className="fas fa-sliders-h"></i>
                Advanced Search
              </button>
            </div>

            {activeTab === 'basic' && (
              <div className="tab-content">
                <div className="basic-search-grid">
                  <div className="search-field">
                    <label className="field-label">
                      <i className="fas fa-seedling"></i>
                      Search by Crop
                    </label>
                    <Select
                      options={cropOptions}
                      value={selectedCrop}
                      onChange={setSelectedCrop}
                      isClearable
                      placeholder="Select a crop..."
                      styles={customSelectStyles}
                      className="react-select"
                      isDisabled={isSearching}
                    />
                  </div>
                  
                  <div className="search-field">
                    <label className="field-label">
                      <i className="fas fa-tag"></i>
                      Or Search by Category
                    </label>
                    <Select
                      options={categoryOptions}
                      value={selectedCategory}
                      onChange={handleCategoryChange}
                      isClearable
                      placeholder="Select a category..."
                      styles={customSelectStyles}
                      className="react-select"
                      isDisabled={isSearching}
                      formatOptionLabel={({ label, description }) => (
                        <div className="category-option">
                          <div>
                            <div className="category-label">{label}</div>
                            {description && <div className="category-desc">{description}</div>}
                          </div>
                        </div>
                      )}
                    />
                  </div>
                </div>

                <div className="quick-links">
                  <div className="quick-links-label">
                    <i className="fas fa-fire"></i> Popular Searches:
                  </div>
                  <div className="quick-links-buttons">
                    {cropOptions.slice(0, 4).map(crop => (
                      <button 
                        key={crop.value}
                        className="quick-link" 
                        onClick={() => setSelectedCrop(crop)}
                      >
                        {crop.label}
                      </button>
                    ))}
                    <button className="quick-link" onClick={() => {
                      const pestCategory = categoryOptions.find(c => c.value === 'invertebrate-pests');
                      if (pestCategory) {
                        setSelectedCategory(pestCategory);
                        setActiveTab('advanced');
                      }
                    }}>
                      Pest Problems
                    </button>
                    <button className="quick-link" onClick={() => {
                      const diseaseCategory = categoryOptions.find(c => c.value === 'diseases');
                      if (diseaseCategory) {
                        setSelectedCategory(diseaseCategory);
                        setActiveTab('advanced');
                      }
                    }}>
                      Disease Issues
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'advanced' && (
              <div className="tab-content">
                <div className="advanced-search-grid">
                  <div className="search-field full-width">
                    <label className="field-label">
                      <i className="fas fa-seedling"></i>
                      Select Crop
                    </label>
                    <Select
                      options={cropOptions}
                      value={selectedCrop}
                      onChange={setSelectedCrop}
                      isClearable
                      placeholder="Choose a crop..."
                      styles={customSelectStyles}
                      className="react-select"
                      isDisabled={isSearching}
                    />
                  </div>

                  <div className="search-field full-width">
                    <label className="field-label">
                      <i className="fas fa-classification"></i>
                      Problem Category
                    </label>
                    <Select
                      options={categoryOptions}
                      value={selectedCategory}
                      onChange={handleCategoryChange}
                      isClearable
                      placeholder="Select problem type..."
                      styles={customSelectStyles}
                      className="react-select"
                      isDisabled={isSearching}
                      formatOptionLabel={({ label, description }) => (
                        <div className="category-option">
                          <div>
                            <div className="category-label">{label}</div>
                            {description && <div className="category-desc">{description}</div>}
                          </div>
                        </div>
                      )}
                    />
                  </div>

                  {selectedCategory && selectedCategory.value !== 'all' && issueOptions.length > 0 && (
                    <div className="search-field full-width">
                      <label className="field-label">
                        <i className="fas fa-bug"></i>
                        Specific {selectedCategory.label}
                      </label>
                      <Select
                        options={issueOptions}
                        value={selectedIssue}
                        onChange={setSelectedIssue}
                        isClearable
                        placeholder={`Select specific ${selectedCategory.label.toLowerCase()}...`}
                        styles={customSelectStyles}
                        className="react-select"
                        isDisabled={isSearching}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="search-actions">
              <button 
                className="btn-search-primary" 
                onClick={handleSearch}
                disabled={isSearching}
              >
                {isSearching ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Searching...
                  </>
                ) : (
                  <>
                    <i className="fas fa-search"></i>
                    Search Database
                  </>
                )}
              </button>
              
              {(selectedCrop || selectedCategory || selectedIssue) && (
                <button 
                  className="btn-clear"
                  onClick={handleClearAll}
                  disabled={isSearching}
                >
                  <i className="fas fa-times"></i>
                  Clear All
                </button>
              )}
            </div>

            <div className="search-tips">
              <i className="fas fa-lightbulb"></i>
              <span>Pro tip: Start by selecting a crop, then narrow down by problem category for best results</span>
            </div>
          </div>
        </div>
      </section>

      {/* Toast Notification */}
      {toast && (
        <div className={`toast-notification toast-${toast.type}`}>
          <div className="toast-content">
            <i className={`fas fa-${toast.type === 'success' ? 'check-circle' : toast.type === 'error' ? 'exclamation-circle' : 'info-circle'}`}></i>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Fetch and display stats */}
      <script dangerouslySetInnerHTML={{
        __html: `
          fetch('https://planthealth.kalro.org/api/statistics/')
            .then(res => res.json())
            .then(data => {
              document.getElementById('total-pests').textContent = data.total_pests || '0';
              document.getElementById('total-diseases').textContent = data.total_diseases || '0';
              document.getElementById('total-crops').textContent = data.total_crops || '0';
              document.getElementById('active-outbreaks').textContent = data.active_outbreaks || '0';
            })
            .catch(err => console.error('Error fetching stats:', err));
        `
      }} />

      <style>{`
        .hero-section {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          overflow-x: hidden;
        }

        .hero-background {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: linear-gradient(135deg, rgba(20, 80, 40, 0.7), rgba(10, 50, 25, 0.7)), url('/img/pest.jpg');
          background-size: cover;
          background-position: center 35%;
          background-attachment: fixed;
          z-index: 0;
        }

        .hero-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: radial-gradient(circle at 20% 50%, rgba(45, 106, 79, 0.2), transparent);
        }

        .hero-container {
          position: relative;
          z-index: 1;
          padding: 4rem 1rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .hero-content {
          margin-bottom: 3rem;
        }

        .hero-badge {
          margin-bottom: 1.5rem;
        }

        .badge-pulse {
          display: inline-block;
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          padding: 0.5rem 1.2rem;
          border-radius: 50px;
          font-size: 0.85rem;
          font-weight: 500;
          color: white;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        .hero-title {
          font-size: 3rem;
          font-weight: 800;
          color: white;
          margin-bottom: 1rem;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
        }

        .hero-title .highlight {
          color: #ffd700;
        }

        .hero-description {
          font-size: 1.1rem;
          color: rgba(255, 255, 255, 0.95);
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.6;
        }

        .stats-row {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 2rem;
          margin-top: 2rem;
          flex-wrap: wrap;
        }

        .stat-item {
          text-align: center;
        }

        .stat-number {
          display: block;
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffd700;
        }

        .stat-label {
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.8);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .stat-divider {
          width: 1px;
          height: 30px;
          background: rgba(255, 255, 255, 0.3);
        }

        .search-card {
          background: white;
          border-radius: 24px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          overflow: hidden;
          max-width: 900px;
          margin: 0 auto;
          transition: transform 0.3s ease;
        }

        .search-card:hover {
          transform: translateY(-5px);
        }

        .search-tabs {
          display: flex;
          background: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
        }

        .tab-btn {
          flex: 1;
          padding: 1rem;
          background: none;
          border: none;
          font-size: 1rem;
          font-weight: 600;
          color: #6c757d;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
        }

        .tab-btn i {
          margin-right: 0.5rem;
        }

        .tab-btn:hover {
          color: #2d6a4f;
          background: #f1f3f5;
        }

        .tab-btn.active {
          color: #2d6a4f;
          background: white;
        }

        .tab-btn.active::after {
          content: '';
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 3px;
          background: #2d6a4f;
        }

        .tab-content {
          padding: 2rem;
        }

        .basic-search-grid {
          display: grid;
          gap: 1.5rem;
        }

        .advanced-search-grid {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .search-field {
          width: 100%;
        }

        .search-field.full-width {
          grid-column: 1 / -1;
        }

        .field-label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: #2d3436;
          font-size: 0.9rem;
        }

        .field-label i {
          margin-right: 0.5rem;
          color: #2d6a4f;
        }

        .category-option {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .category-label {
          font-weight: 500;
          font-size: 0.9rem;
        }

        .category-desc {
          font-size: 0.75rem;
          color: #6c757d;
          margin-top: 2px;
        }

        .quick-links {
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid #e9ecef;
        }

        .quick-links-label {
          font-size: 0.8rem;
          color: #6c757d;
          margin-bottom: 0.75rem;
        }

        .quick-links-label i {
          margin-right: 0.5rem;
        }

        .quick-links-buttons {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        .quick-link {
          padding: 0.5rem 1rem;
          background: #f8f9fa;
          border: 1px solid #e9ecef;
          border-radius: 50px;
          font-size: 0.85rem;
          color: #2d3436;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .quick-link:hover {
          background: #2d6a4f;
          color: white;
          border-color: #2d6a4f;
          transform: translateY(-2px);
        }

        .search-actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
          padding: 1.5rem 2rem 2rem;
          background: #f8f9fa;
          border-top: 1px solid #e9ecef;
        }

        .btn-search-primary {
          background: linear-gradient(135deg, #2d6a4f, #1b4d3e);
          color: white;
          border: none;
          padding: 0.85rem 2.5rem;
          border-radius: 50px;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .btn-search-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 5px 20px rgba(45, 106, 79, 0.4);
        }

        .btn-search-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-clear {
          background: white;
          color: #6c757d;
          border: 1px solid #dee2e6;
          padding: 0.85rem 1.5rem;
          border-radius: 50px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .btn-clear:hover:not(:disabled) {
          background: #f8f9fa;
          border-color: #dc3545;
          color: #dc3545;
        }

        .search-tips {
          padding: 1rem 2rem;
          background: #fff3cd;
          border-top: 1px solid #ffeaa7;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.8rem;
          color: #856404;
        }

        .search-tips i {
          font-size: 1rem;
        }

        .loading-spinner {
          text-align: center;
          padding: 4rem;
        }

        .spinner {
          width: 50px;
          height: 50px;
          border: 3px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .toast-notification {
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 9999;
          min-width: 300px;
          padding: 1rem;
          border-radius: 8px;
          background: white;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          animation: slideIn 0.3s ease;
        }

        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .toast-success {
          border-left: 4px solid #28a745;
        }
        .toast-error {
          border-left: 4px solid #dc3545;
        }
        .toast-warning {
          border-left: 4px solid #ffc107;
        }
        .toast-info {
          border-left: 4px solid #17a2b8;
        }

        .toast-content {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .toast-success i { color: #28a745; }
        .toast-error i { color: #dc3545; }
        .toast-warning i { color: #ffc107; }
        .toast-info i { color: #17a2b8; }

        @media (max-width: 768px) {
          .hero-title { font-size: 2rem; }
          .tab-content { padding: 1.5rem; }
          .search-actions { flex-direction: column; }
          .btn-search-primary, .btn-clear { width: 100%; justify-content: center; }
          .stats-row { flex-direction: column; gap: 0.5rem; }
          .stat-divider { display: none; }
        }

        @media (max-width: 480px) {
          .hero-title { font-size: 1.5rem; }
          .tab-btn { font-size: 0.85rem; padding: 0.75rem; }
        }

        .fa-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </>
  );
};

export default HeroSection;