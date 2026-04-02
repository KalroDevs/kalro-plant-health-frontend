import React from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ onHomeClick }) => {
  const navigate = useNavigate();

  const handleHomeClick = () => {
    if (onHomeClick) {
      onHomeClick();
    }
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <a className="navbar-brand" href="#" onClick={(e) => { e.preventDefault(); handleHomeClick(); }}>
           <img src='img/kalro.png' />
          Crop Health Portal
        </a>
        <button 
          onClick={handleHomeClick}
          className="text-secondary text-decoration-none small fw-semibold bg-transparent border-0"
        >
          <i className="fas fa-home"></i> Home
        </button>
      </div>
    </nav>
  );
};

export default Navbar;