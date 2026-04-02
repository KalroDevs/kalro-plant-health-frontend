import React, { useState } from 'react';
import { Modal, Tab, Tabs } from 'react-bootstrap';

const ResultDetailModal = ({ show, onHide, result, onDownload, onShare }) => {
  const [activeTab, setActiveTab] = useState('overview');

  if (!result) return null;

  const renderOverview = () => (
    <div className="tab-content-pane">
      <div className="detail-header">
        <h2 className="detail-title">{result.name}</h2>
        {result.scientific_name && (
          <p className="detail-scientific"><em>{result.scientific_name}</em></p>
        )}
        <div className="detail-badges">
          <span className={`detail-badge type-${result.type}`}>
            <i className={`fas ${result.type === 'crop' ? 'fa-seedling' : result.type === 'pest' ? 'fa-bug' : 'fa-virus'} me-1`}></i>
            {result.type.toUpperCase()}
          </span>
          {result.type === 'pest' && result.pest_type && (
            <span className="detail-badge pest-type">
              <i className="fas fa-tag me-1"></i>
              {result.pest_type}
            </span>
          )}
          {result.type === 'disease' && result.disease_type && (
            <span className="detail-badge disease-type">
              <i className="fas fa-tag me-1"></i>
              {result.disease_type}
            </span>
          )}
        </div>
      </div>

      <div className="detail-section">
        <h4>
          <i className="fas fa-info-circle me-2 text-success"></i>
          About
        </h4>
        <p>{result.about || result.description || 'No description available.'}</p>
      </div>

      {result.symptoms && (
        <div className="detail-section">
          <h4>
            <i className="fas fa-chart-line me-2 text-warning"></i>
            Symptoms
          </h4>
          <p>{result.symptoms}</p>
        </div>
      )}

      {result.identification && (
        <div className="detail-section">
          <h4>
            <i className="fas fa-microscope me-2 text-info"></i>
            Identification
          </h4>
          <p>{result.identification}</p>
        </div>
      )}

      {result.management && (
        <div className="detail-section">
          <h4>
            <i className="fas fa-tools me-2 text-success"></i>
            Management
          </h4>
          <p>{result.management}</p>
        </div>
      )}
    </div>
  );

  const renderManagement = () => (
    <div className="tab-content-pane">
      <div className="detail-section">
        <h4>
          <i className="fas fa-leaf me-2 text-success"></i>
          Integrated Pest Management (IPM) Strategies
        </h4>
        <div className="management-strategies">
          <div className="strategy-card">
            <i className="fas fa-seedling fa-2x text-success mb-2"></i>
            <h5>Cultural Control</h5>
            <ul>
              <li>Crop rotation with non-host crops</li>
              <li>Use of resistant varieties</li>
              <li>Proper field sanitation</li>
              <li>Optimized planting dates</li>
            </ul>
          </div>
          <div className="strategy-card">
            <i className="fas fa-bug fa-2x text-success mb-2"></i>
            <h5>Biological Control</h5>
            <ul>
              <li>Natural predators and parasitoids</li>
              <li>Beneficial microorganisms</li>
              <li>Biocontrol agents application</li>
              <li>Conservation of natural enemies</li>
            </ul>
          </div>
          <div className="strategy-card">
            <i className="fas fa-flask fa-2x text-success mb-2"></i>
            <h5>Chemical Control</h5>
            <ul>
              <li>Threshold-based applications</li>
              <li>Selective pesticides</li>
              <li>Rotation of chemical classes</li>
              <li>Follow safety guidelines</li>
            </ul>
          </div>
          <div className="strategy-card">
            <i className="fas fa-chart-line fa-2x text-success mb-2"></i>
            <h5>Monitoring</h5>
            <ul>
              <li>Regular field scouting</li>
              <li>Pheromone traps</li>
              <li>Weather-based forecasting</li>
              <li>Record keeping</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="detail-section">
        <h4>
          <i className="fas fa-calendar-alt me-2 text-info"></i>
          Seasonal Management Calendar
        </h4>
        <div className="calendar-timeline">
          <div className="timeline-item">
            <span className="timeline-month">Pre-planting</span>
            <span className="timeline-activity">Soil preparation, variety selection</span>
          </div>
          <div className="timeline-item">
            <span className="timeline-month">Planting</span>
            <span className="timeline-activity">Seed treatment, optimal spacing</span>
          </div>
          <div className="timeline-item">
            <span className="timeline-month">Vegetative</span>
            <span className="timeline-activity">Regular scouting, preventive measures</span>
          </div>
          <div className="timeline-item">
            <span className="timeline-month">Flowering</span>
            <span className="timeline-activity">Critical monitoring, threshold-based control</span>
          </div>
          <div className="timeline-item">
            <span className="timeline-month">Harvest</span>
            <span className="timeline-activity">Sanitation, post-harvest management</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderResources = () => (
    <div className="tab-content-pane">
      <div className="detail-section">
        <h4>
          <i className="fas fa-download me-2 text-primary"></i>
          Downloadable Resources
        </h4>
        <div className="resources-list">
          <div className="resource-item" onClick={() => onDownload(result)}>
            <i className="fas fa-file-pdf fa-2x text-danger"></i>
            <div className="resource-info">
              <h6>Management Guide (PDF)</h6>
              <p>Comprehensive guide with images and step-by-step instructions</p>
            </div>
            <i className="fas fa-download ms-auto text-success"></i>
          </div>
          <div className="resource-item">
            <i className="fas fa-chart-line fa-2x text-success"></i>
            <div className="resource-info">
              <h6>Scouting Checklist</h6>
              <p>Printable field scouting template</p>
            </div>
            <i className="fas fa-download ms-auto text-success"></i>
          </div>
          <div className="resource-item">
            <i className="fas fa-video fa-2x text-info"></i>
            <div className="resource-info">
              <h6>Video Tutorial</h6>
              <p>Visual guide to identification and management</p>
            </div>
            <i className="fas fa-play ms-auto text-success"></i>
          </div>
        </div>
      </div>

      <div className="detail-section">
        <h4>
          <i className="fas fa-link me-2 text-success"></i>
          Related Resources
        </h4>
        <div className="related-links">
          <a href="#" className="related-link">
            <i className="fas fa-book me-2"></i>Research Publications
          </a>
          <a href="#" className="related-link">
            <i className="fas fa-chalkboard-teacher me-2"></i>Training Materials
          </a>
          <a href="#" className="related-link">
            <i className="fas fa-store me-2"></i>Recommended Products
          </a>
          <a href="#" className="related-link">
            <i className="fas fa-users me-2"></i>Expert Consultation
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <Modal 
      show={show} 
      onHide={onHide} 
      size="xl" 
      centered
      className="result-detail-modal"
      scrollable
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <i className={`fas ${result.type === 'crop' ? 'fa-seedling' : result.type === 'pest' ? 'fa-bug' : 'fa-virus'} me-2 text-success`}></i>
          {result.name}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k)}
          className="detail-tabs"
        >
          <Tab eventKey="overview" title={<span><i className="fas fa-info-circle me-2"></i>Overview</span>}>
            {renderOverview()}
          </Tab>
          <Tab eventKey="management" title={<span><i className="fas fa-tools me-2"></i>Management</span>}>
            {renderManagement()}
          </Tab>
          <Tab eventKey="resources" title={<span><i className="fas fa-download me-2"></i>Resources</span>}>
            {renderResources()}
          </Tab>
        </Tabs>
      </Modal.Body>
      <Modal.Footer>
        <button className="btn btn-outline-secondary" onClick={onHide}>
          Close
        </button>
        <button className="btn btn-success" onClick={() => onDownload(result)}>
          <i className="fas fa-download me-2"></i>Download Guide
        </button>
        <button className="btn btn-info" onClick={() => onShare(result)}>
          <i className="fas fa-share-alt me-2"></i>Share
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default ResultDetailModal;