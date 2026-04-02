import React from 'react';
import ResultCard from './ResultCard';
import { motion, AnimatePresence } from 'framer-motion';

const ResultsSection = ({ results, onClear }) => {
  const [viewMode, setViewMode] = React.useState('grid');
  const [selectedResult, setSelectedResult] = React.useState(null);
  const [showModal, setShowModal] = React.useState(false);

  const handleViewDetails = (result) => {
    setSelectedResult(result);
    setShowModal(true);
  };

  const handleDownload = (result) => {
    alert(`Downloading guide for ${result.name}`);
  };

  const handleShare = (result) => {
    const shareUrl = `${window.location.origin}/results/${result.id}`;
    navigator.clipboard.writeText(shareUrl);
    alert('Link copied to clipboard!');
  };

  if (!results || results.length === 0) {
    return null;
  }

  return (
    <section id="resultsSection" className="results-section">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h4 className="fw-bold text-success mb-1">
              <i className="fas fa-search me-2"></i>
              Search Results
            </h4>
            <p className="text-muted small mb-0">
              Found {results.length} result{results.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="d-flex gap-2">
            <div className="btn-group">
              <button 
                className={`btn btn-sm ${viewMode === 'grid' ? 'btn-success' : 'btn-outline-secondary'}`}
                onClick={() => setViewMode('grid')}
                title="Grid view"
              >
                <i className="fas fa-th"></i>
              </button>
              <button 
                className={`btn btn-sm ${viewMode === 'list' ? 'btn-success' : 'btn-outline-secondary'}`}
                onClick={() => setViewMode('list')}
                title="List view"
              >
                <i className="fas fa-list"></i>
              </button>
            </div>
            <button 
              className="btn btn-sm btn-outline-secondary"
              onClick={onClear}
              title="Clear results"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        </div>

        <div className={`results-container ${viewMode === 'grid' ? 'results-grid' : 'results-list'}`}>
          <AnimatePresence>
            {results.map((result, index) => (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <ResultCard
                  result={result}
                  viewMode={viewMode}
                  onViewDetails={() => handleViewDetails(result)}
                  onDownload={() => handleDownload(result)}
                  onShare={() => handleShare(result)}
                  index={index}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Simple Modal for details - you can replace with your actual modal component */}
      {showModal && selectedResult && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={() => setShowModal(false)}>
          <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content">
              <div className="modal-header bg-success text-white">
                <h5 className="modal-title">{selectedResult.name}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                {selectedResult.scientific_name && (
                  <p className="text-muted"><em>{selectedResult.scientific_name}</em></p>
                )}
                <p>{selectedResult.description || selectedResult.about || selectedResult.symptoms}</p>
                {selectedResult.management && (
                  <>
                    <h6 className="mt-3">Management:</h6>
                    <p>{selectedResult.management}</p>
                  </>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-success" onClick={() => handleDownload(selectedResult)}>
                  <i className="fas fa-download me-2"></i>Download Guide
                </button>
                <button className="btn btn-outline-secondary" onClick={() => setShowModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ResultsSection;