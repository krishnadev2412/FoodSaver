import { useState } from 'react';
import { LogoIcon } from './Icons';

export const Footer = ({ onOpenDonate, onFindFoodClick, onCategoryClick, onOpenPolicy }) => {
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (cleanEmail && cleanEmail.includes('@')) {
      setSubscribed(true);
      setTimeout(() => {
        setEmail('');
        setSubscribed(false);
      }, 3500);
    }
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="footer-root">
      <div className="section-container">
        {/* Top Newsletter & Community Alert Banner */}
        <div className="footer-newsletter-card">
          <div className="newsletter-text">
            <span className="newsletter-badge">STAY CONNECTED</span>
            <h3>Get Local Surplus Rescue Alerts</h3>
            <p>Join our notification network to receive notifications when fresh donations are posted in your neighborhood.</p>
          </div>
          <form className="newsletter-form" onSubmit={handleSubscribe}>
            {subscribed ? (
              <div className="newsletter-success">
                ✓ Thank you for joining the FoodSaver community movement!
              </div>
            ) : (
              <div className="newsletter-input-group">
                <input
                  type="email"
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary">
                  Subscribe
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Main Footer Links Columns */}
        <div className="footer-columns-grid">
          {/* Brand Info Column */}
          <div className="footer-brand-col">
            <div className="footer-brand-row">
              <LogoIcon className="footer-brand-icon" />
              <div className="footer-brand-title">FoodSaver</div>
            </div>
            <p className="footer-mission-desc">
              Empowering communities, food businesses, and caring individuals to drastically cut food waste and end local food insecurity through seamless surplus redistribution.
            </p>
            <div className="footer-sample-badge">
              <span>🌱 Verified Sustainable Design • Sample Pilot</span>
            </div>
          </div>

          {/* Platform Navigation */}
          <div className="footer-links-col">
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-links-list">
              <li>
                <button type="button" onClick={onFindFoodClick}>Available Food</button>
              </li>
              <li>
                <button type="button" onClick={onOpenDonate}>Donate Surplus Food</button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo('how-it-works')}>How It Works</button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo('impact-section')}>Impact & Statistics</button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo('mission-section')}>Who Can Donate</button>
              </li>
            </ul>
          </div>

          {/* Community & Donors */}
          <div className="footer-links-col">
            <h4 className="footer-heading">Stakeholders</h4>
            <ul className="footer-links-list">
              <li>
                <button type="button" onClick={() => onCategoryClick ? onCategoryClick('Prepared Meals') : scrollTo('available-donations')}>
                  Restaurants & Bistros
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onCategoryClick ? onCategoryClick('Bakery') : scrollTo('available-donations')}>
                  Bakeries & Markets
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onCategoryClick ? onCategoryClick('Event Catering') : scrollTo('available-donations')}>
                  Event Caterers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo('mission-section')}>
                  Community Kitchens & Shelters
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollTo('how-it-works')}>
                  Volunteer Rescuers
                </button>
              </li>
            </ul>
          </div>

          {/* Food Safety & Legal */}
          <div className="footer-links-col">
            <h4 className="footer-heading">Safety & Governance</h4>
            <ul className="footer-links-list">
              <li>
                <button type="button" onClick={() => scrollTo('safety-section')}>Safety Protocols</button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy ? onOpenPolicy('whitepaper') : scrollTo('safety-section')}>
                  Good Samaritan Law Notice
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy ? onOpenPolicy('whitepaper') : scrollTo('safety-section')}>
                  Packaging Standards
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy && onOpenPolicy('privacy')}>
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenPolicy && onOpenPolicy('terms')}>
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar & Disclaimer */}
        <div className="footer-bottom-bar">
          <div className="footer-sample-notice">
            <strong>Sample Demonstration Platform:</strong> FoodSaver is built with React and Vite. All statistics, donor listings, and user accounts featured on this demo interface are curated sample representations to showcase product functionality and waste-reduction workflows.
          </div>
          <div className="footer-copyright-row">
            <span>© {new Date().getFullYear()} FoodSaver Network Inc. All rights reserved. Save Food. Share Hope.</span>
            <div className="footer-bottom-links">
              <span>Made with care for people & planet 🌍</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
