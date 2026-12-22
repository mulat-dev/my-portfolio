import React, { useState } from 'react';
import { FaBars, FaTimes } from 'react-icons/fa';
import '../Styles/Header.css';

const NAV_ITEMS = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
];

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a href="#home" className="site-wordmark" onClick={closeMenu}>
          Mulat Tesfay
        </a>

        <nav className="site-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className="site-nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="site-header-action">
          <a href="#contact" className="header-cta">
            Get in touch
          </a>
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-menu" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className="mobile-nav-link" onClick={closeMenu}>
              {item.label}
            </a>
          ))}
          <a href="#contact" className="btn-primary mobile-cta" onClick={closeMenu}>
            Get in touch
          </a>
        </nav>
      )}
    </header>
  );
};

export default Header;
