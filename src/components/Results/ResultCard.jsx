import React from 'react';
import { motion } from 'framer-motion';

const ResultCard = ({ result, viewMode, onViewDetails, onDownload, onShare, index }) => {
  const getTypeIcon = () => {
    switch(result.type) {
      case 'crop': return 'fa-seedling';
      case 'pest': return 'fa-bug';
      case 'disease': return 'fa-virus';
      default: return 'fa-info-circle';
    }
  };

  const getTypeClass = () => {
    return `result-type-badge type-${result.type}`;
  };

  const getSeverityBadge = () => {
    if (result.type === 'pest') {
      return <span className="severity-badge severity-high"><i className="fas fa-exclamation-triangle me-1"></i>High Risk</span>;
    } else if (result.type === 'disease') {
      return <span className="severity-badge severity-medium"><i className="fas fa-chart-line me-1"></i>Medium Risk</span>;
    }
    return null;
  };

  const getScientificName = () => {
    if (result.scientific_name) {
      return <p className="scientific-name"><em>{result.scientific_name}</em></p>;
    }
    return null;
  };

  const getDescription = () => {
    const maxLength = viewMode === 'grid' ? 100 : 150;
    const description = result.description || result.about || result.symptoms || '';
    return description.length > maxLength ? `${description.substring(0, maxLength)}...` : description;
  };

  const getTags = () => {
    const tags = result.tags || [];
    if (tags.length === 0) return null;
    
    return (
      <div className="result-tags">
        {tags.slice(0, 3).map((tag, i) => (
          <span key={i} className="tag">{tag}</span>
        ))}
        {tags.length > 3 && <span className="tag">+{tags.length - 3}</span>}
      </div>
    );
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3, delay: index * 0.05 } }
  };

  return (
    <motion.div
      className={`result-card ${viewMode === 'grid' ? 'card-grid' : 'card-list'}`}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <div className="card-header">
        <div className="card-type">
          <i className={`fas ${getTypeIcon()}`}></i>
          <span className={getTypeClass()}>
            {result.type.toUpperCase()}
          </span>
        </div>
        {getSeverityBadge()}
      </div>

      <div className="card-body">
        <h3 className="card-title">{result.name}</h3>
        {getScientificName()}
        <p className="card-description">{getDescription()}</p>
        {getTags()}
        
        {result.type !== 'crop' && (
          <div className="card-stats">
            {result.symptoms && (
              <div className="stat-item">
                <i className="fas fa-chart-line"></i>
                <span>Symptoms: {result.symptoms.substring(0, 50)}...</span>
              </div>
            )}
            {result.management && (
              <div className="stat-item">
                <i className="fas fa-tools"></i>
                <span>Management available</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card-footer">
        <button className="btn-view" onClick={onViewDetails}>
          <i className="fas fa-eye me-1"></i>View Details
        </button>
        <div className="card-actions">
          <button className="btn-icon" onClick={onDownload} title="Download Guide">
            <i className="fas fa-download"></i>
          </button>
          <button className="btn-icon" onClick={onShare} title="Share">
            <i className="fas fa-share-alt"></i>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ResultCard;