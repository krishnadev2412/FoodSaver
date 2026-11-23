import { LeafIcon, ShieldCheckIcon, HeartHandIcon, SparklesIcon, ArrowRightIcon } from './Icons';

export const Hero = ({ onOpenDonate, onFindFoodClick }) => {
  return (
    <section className="hero-section" id="top">
      {/* Decorative ambient background glows */}
      <div className="hero-glow-1"></div>
      <div className="hero-glow-2"></div>

      <div className="hero-container">
        <div className="hero-content">
          {/* Startup Pill Tag */}
          <div className="hero-pill">
            <span className="pill-badge">Zero Waste Initiative</span>
            <span className="pill-text">Surplus Food Rescue & Redistribution Network</span>
          </div>

          {/* Heading strictly as specified */}
          <h1 className="hero-heading">
            Save Food. <br />
            <span className="hero-highlight">Share Hope.</span>
          </h1>

          {/* Purpose description */}
          <p className="hero-description">
            FoodSaver connects restaurants, local shops, event organisers, and individuals 
            who have surplus edible food with charities, community shelters, and neighbors who can use it. 
            Together, we turn potential waste into vital nutrition.
          </p>

          {/* Prominent Call to Action Buttons */}
          <div className="hero-cta-group">
            <button 
              type="button" 
              className="btn btn-hero-primary"
              onClick={onOpenDonate}
            >
              <HeartHandIcon className="btn-hero-icon" />
              <span>Donate Food</span>
            </button>
            <button 
              type="button" 
              className="btn btn-hero-secondary"
              onClick={onFindFoodClick}
            >
              <span>Find Food</span>
              <ArrowRightIcon className="btn-hero-icon" />
            </button>
          </div>

          {/* Trust Highlights */}
          <div className="hero-trust-bar">
            <div className="trust-item">
              <LeafIcon className="trust-icon" />
              <span>100% Free & Volunteer-Powered</span>
            </div>
            <div className="trust-item">
              <ShieldCheckIcon className="trust-icon" />
              <span>Certified Food Safety Protocols</span>
            </div>
            <div className="trust-item">
              <SparklesIcon className="trust-icon" />
              <span>Hyper-Local Real-Time Matching</span>
            </div>
          </div>
        </div>

        {/* Hero Interactive Visual Showcase Card */}
        <div className="hero-visual">
          <div className="hero-card-wrapper">
            <div className="hero-status-pill">
              <span className="pulse-dot"></span>
              <span>LIVE SAMPLE RESCUE ALERT</span>
            </div>

            <div className="hero-interactive-card">
              <div className="hero-card-header">
                <span className="category-tag">Bakery Surplus</span>
                <span className="time-badge">Posted 18m ago</span>
              </div>
              <h3 className="hero-card-title">18 Fresh Artisan Sourdough Loaves</h3>
              <p className="hero-card-meta">
                <span>📍 Golden Crust Bakery (0.4 mi)</span> • <span>📦 36 Servings</span>
              </p>
              
              <div className="hero-card-progress-bar">
                <div className="progress-fill" style={{ width: '85%' }}></div>
              </div>
              <div className="progress-labels">
                <span className="urgency-text">Pickup Window: 5:00 PM – 7:30 PM Today</span>
                <span className="claim-status">1 Claim Pending</span>
              </div>

              {/* Action Button - Prominent & Fully Visible */}
              <div className="hero-card-action">
                <button 
                  type="button" 
                  className="card-quick-claim-btn"
                  onClick={onFindFoodClick}
                >
                  <span>View In Community Feed</span>
                  <ArrowRightIcon className="icon-sm" />
                </button>
              </div>
            </div>

            {/* Supporting Micro-Badges Positioned Below the Card (No Overlap) */}
            <div className="hero-sub-badges-row">
              <div className="hero-sub-badge">
                <div className="badge-icon-wrap">🌱</div>
                <div className="badge-text-wrap">
                  <strong>Over 18,450 Meals</strong>
                  <span>Sample rescued to date</span>
                </div>
              </div>

              <div className="hero-sub-badge">
                <div className="badge-icon-wrap">⚡</div>
                <div className="badge-text-wrap">
                  <strong>Zero Waste Handover</strong>
                  <span>Direct community link</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
