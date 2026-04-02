import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="row">
          <div className="col-md-6">
            <p className="small mb-0">
              © 2026 Kenya Agricultural and Livestock Research Organization (KALRO) <br />
              Crops Directorate | Empowering sustainable agriculture in Kenya.
            </p>
          </div>
          <div className="col-md-6 text-md-end">
            <a href="#" className="text-decoration-none me-3 small">About</a>
            <a href="#" className="text-decoration-none me-3 small">Contact</a>
            <a href="#" className="text-decoration-none small">Help</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;