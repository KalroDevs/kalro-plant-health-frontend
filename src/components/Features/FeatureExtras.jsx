import React from 'react';
import { useToast } from '../../hooks/useToast';

const FeatureExtras = ({ openModal }) => {
  const { showToast } = useToast();

  const handleMarketLinkage = () => {
    openModal('Market & Input Linkage', `
      <div class="text-center">
        <i class="fas fa-store fa-3x text-success mb-3"></i>
        <h5>Connect with certified IPM suppliers</h5>
        <p>Access biocontrols, agro-dealers, and verified sustainable pest control products.</p>
        <div class="mt-3">
          <span class="badge bg-success me-2">50+ Suppliers</span>
          <span class="badge bg-info">Verified Products</span>
        </div>
        <button class="btn btn-success mt-3" onclick="window.demoMarket()">Explore Marketplace →</button>
      </div>
    `);
    window.demoMarket = () => showToast('Marketplace: Login for personalized linkage', 'success');
  };

  const handleELearning = () => {
    openModal('e-Learning Modules', `
      <div class="text-center">
        <i class="fas fa-graduation-cap fa-3x text-success mb-3"></i>
        <h5>Certified Courses</h5>
        <p>IPM fundamentals, pesticide safety, biocontrol agents, precision agriculture.</p>
        <div class="mt-3">
          <span class="badge bg-info me-2">12 Modules</span>
          <span class="badge bg-warning">Earn Digital Badges</span>
        </div>
        <button class="btn btn-success mt-3" onclick="window.demoLearning()">Start Learning →</button>
      </div>
    `);
    window.demoLearning = () => showToast('e-Learning: Register to track progress', 'info');
  };

  return (
    <section className="feature-extras">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-6">
            <div className="extra-card" onClick={handleMarketLinkage}>
              <i className="fas fa-store fa-2x text-success mb-2"></i>
              <h5 className="fw-bold">Market & Input Linkage</h5>
              <p className="small">
                Connect with certified IPM suppliers, biocontrols, and agro-dealers. Verified sustainable pest control products.
              </p>
              <span className="badge bg-success text-white">50+ Suppliers</span>
              <button className="btn btn-sm btn-outline-green mt-2">Explore Marketplace →</button>
            </div>
          </div>
          <div className="col-md-6">
            <div className="extra-card" onClick={handleELearning}>
              <i className="fas fa-graduation-cap fa-2x text-success mb-2"></i>
              <h5 className="fw-bold">e-Learning Modules</h5>
              <p className="small">
                Certified courses: IPM fundamentals, pesticide safety, biocontrol agents, precision agriculture. Earn digital badges.
              </p>
              <span className="badge bg-info text-dark">12 Modules</span>
              <button className="btn btn-sm btn-outline-green mt-2">Start Learning →</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureExtras;