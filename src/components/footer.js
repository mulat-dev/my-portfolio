import React from 'react';
import '../Styles/Footer.css';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <a href="#home" className="footer-wordmark">
          Mulat Tesfay
        </a>
        <div className="footer-meta">
          <span>&copy; {new Date().getFullYear()} Mulat Tesfay</span>
          <span aria-hidden="true">·</span>
          <span>Addis Ababa, Ethiopia</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
