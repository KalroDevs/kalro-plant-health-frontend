import React, { useState } from 'react';
import { useToast } from '../../hooks/useToast';

const TopBar = ({ onLoginClick, onRegisterClick }) => {
  const [language, setLanguage] = useState('en');
  const { showToast } = useToast();

  const handleLanguageChange = (e) => {
    setLanguage(e.target.value);
    showToast(`Language changed to ${e.target.value === 'en' ? 'English' : 'Kiswahili'}`, 'info');
  };

  return (
    <div className="top-bar">
      <div className="container">
        <div className="row align-items-center">
          <div className="col-6">
            <i className="fas fa-globe me-1"></i>
            <select 
              className="bg-transparent small fw-semibold" 
              style={{ color: 'white' }}
              value={language}
              onChange={handleLanguageChange}
            >
              <option value="en" style={{ color: '#000' }}>🇬🇧 English</option>
              <option value="sw" style={{ color: '#000' }}>🇰🇪 Kiswahili</option>
            </select>
          </div>
          <div className="col-6 text-end">
            <button 
              onClick={onLoginClick}
              className="text-decoration-none me-3 small bg-transparent border-0 text-white"
            >
              <i className="fas fa-sign-in-alt me-1"></i>Login
            </button>
            <button 
              onClick={onRegisterClick}
              className="text-decoration-none small bg-transparent border-0 text-white"
            >
              <i className="fas fa-user-plus me-1"></i>Register
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;