import { useState, useEffect } from 'react';
import { LogoIcon } from './Icons';

export const Navbar = ({ onOpenDonate, onFindFoodClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`navbar-header ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-container">
        {/* Brand Logo */}
        <a href="#top" className="navbar-brand" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <LogoIcon className="brand-icon" />
          <div className="brand-text-group">
            <span className="brand-name">FoodSaver</span>
            <span className="brand-tag">SURPLUS RESCUE</span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="navbar-nav desktop-nav">
          <button type="button" className="nav-link" onClick={() => scrollToSection('how-it-works')}>
            How It Works
          </button>
          <button type="button" className="nav-link" onClick={() => scrollToSection('available-donations')}>
            Available Food
          </button>
          <button type="button" className="nav-link" onClick={() => scrollToSection('impact-section')}>
            Impact
          </button>
          <button type="button" className="nav-link" onClick={() => scrollToSection('mission-section')}>
            About
          </button>
          <button type="button" className="nav-link" onClick={() => scrollToSection('safety-section')}>
            Safety
          </button>
        </nav>

        {/* Action Buttons */}
        <div className="navbar-actions desktop-actions">
          <button 
            type="button" 
            className="btn btn-secondary-outline"
            onClick={onFindFoodClick}
          >
            Find Food
          </button>
          <button 
            type="button" 
            className="btn btn-primary"
            onClick={onOpenDonate}
          >
            <span className="btn-icon">＋</span> Donate Food
          </button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button 
          type="button" 
          className="mobile-toggle-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
        >
          <span className={`hamburger-bar ${mobileMenuOpen ? 'bar-open-top' : ''}`}></span>
          <span className={`hamburger-bar ${mobileMenuOpen ? 'bar-open-mid' : ''}`}></span>
          <span className={`hamburger-bar ${mobileMenuOpen ? 'bar-open-bot' : ''}`}></span>
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="mobile-drawer-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <div className="navbar-brand">
                <LogoIcon className="brand-icon" />
                <span className="brand-name">FoodSaver</span>
              </div>
              <button 
                type="button" 
                className="close-drawer-btn" 
                onClick={() => setMobileMenuOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="mobile-drawer-links">
              <button type="button" className="mobile-nav-link" onClick={() => scrollToSection('how-it-works')}>
                How It Works
              </button>
              <button type="button" className="mobile-nav-link" onClick={() => scrollToSection('available-donations')}>
                Available Food
              </button>
              <button type="button" className="mobile-nav-link" onClick={() => scrollToSection('impact-section')}>
                Impact & Facts
              </button>
              <button type="button" className="mobile-nav-link" onClick={() => scrollToSection('mission-section')}>
                Our Mission
              </button>
              <button type="button" className="mobile-nav-link" onClick={() => scrollToSection('safety-section')}>
                Food Safety Guidelines
              </button>
            </div>

            <div className="mobile-drawer-actions">
              <button 
                type="button" 
                className="btn btn-primary full-width"
                onClick={() => { setMobileMenuOpen(false); onOpenDonate(); }}
              >
                Donate Food
              </button>
              <button 
                type="button" 
                className="btn btn-secondary-outline full-width"
                onClick={() => { setMobileMenuOpen(false); onFindFoodClick(); }}
              >
                Find Food
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
