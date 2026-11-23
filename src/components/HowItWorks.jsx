import { useState } from 'react';

export const HowItWorks = ({ onOpenDonate, onFindFoodClick }) => {
  const [activeRole, setActiveRole] = useState('donor'); // 'donor' or 'recipient'

  const donorSteps = [
    {
      number: '01',
      title: 'List Surplus in Under 60 Seconds',
      description: 'Snap a photo or describe surplus meals, bakery items, or produce. Specify approximate portions, pickup address, and the available time window.',
      tag: 'Easy Mobile Listing',
      icon: '📸'
    },
    {
      number: '02',
      title: 'Real-Time Notification to Nearby Rescuers',
      description: 'Verified community kitchens, local non-profits, and nearby neighbors receive immediate alerts based on distance and dietary suitability.',
      tag: 'Hyper-Local Matching',
      icon: '⚡'
    },
    {
      number: '03',
      title: 'Quick, Contactless Pickup & Waste Diverted',
      description: 'The recipient presents their digital claim voucher for a smooth, courteous handover. Your business receives a zero-waste impact certificate.',
      tag: 'Impact Tracked',
      icon: '🤝'
    }
  ];

  const recipientSteps = [
    {
      number: '01',
      title: 'Explore Available Food Nearby',
      description: 'Browse the live community feed filtered by category, dietary preferences, or proximity. All donations are 100% free.',
      tag: 'Live Map & Feed',
      icon: '🗺️'
    },
    {
      number: '02',
      title: 'Claim Items in One Click',
      description: 'Reserve surplus food instantly with our verified claim system. Receive a secure pickup pass with donor address and pickup instructions.',
      tag: 'Guaranteed Hold',
      icon: '📱'
    },
    {
      number: '03',
      title: 'Collect Within the Pickup Window',
      description: 'Head to the donor location within the designated timeframe. Show your digital voucher, collect the nutritious food, and leave a thank-you note!',
      tag: 'Community Gratitude',
      icon: '🥗'
    }
  ];

  const currentSteps = activeRole === 'donor' ? donorSteps : recipientSteps;

  return (
    <section className="how-it-works-section" id="how-it-works">
      <div className="section-container">
        <div className="section-header-center">
          <span className="section-eyebrow">SIMPLE 3-STEP PROCESS</span>
          <h2 className="section-title">How FoodSaver Works</h2>
          <p className="section-subtitle">
            Designed for busy kitchen managers, market staff, and community organizers. 
            Rescuing edible surplus takes just three effortless steps.
          </p>

          {/* Role Switcher Pill */}
          <div className="role-switcher">
            <button
              type="button"
              className={`role-tab ${activeRole === 'donor' ? 'role-tab-active' : ''}`}
              onClick={() => setActiveRole('donor')}
            >
              <span className="role-icon">🏪</span>
              <span>I Have Surplus Food (Donors)</span>
            </button>
            <button
              type="button"
              className={`role-tab ${activeRole === 'recipient' ? 'role-tab-active' : ''}`}
              onClick={() => setActiveRole('recipient')}
            >
              <span className="role-icon">🤲</span>
              <span>I Need Food / I Run a Shelter (Receivers)</span>
            </button>
          </div>
        </div>

        {/* 3 Step Cards Grid */}
        <div className="steps-grid">
          {currentSteps.map((step, index) => (
            <div key={index} className="step-card">
              <div className="step-card-top">
                <span className="step-number">{step.number}</span>
                <span className="step-emoji-icon">{step.icon}</span>
              </div>
              <span className="step-tag-pill">{step.tag}</span>
              <h3 className="step-card-title">{step.title}</h3>
              <p className="step-card-desc">{step.description}</p>
              <div className="step-card-bottom-accent"></div>
            </div>
          ))}
        </div>

        {/* Interactive Action Prompt */}
        <div className="steps-cta-banner">
          <div className="cta-banner-text">
            <h4>Ready to make an impact in your neighborhood?</h4>
            <p>Join hundreds of local donors and community organizations reducing waste every day.</p>
          </div>
          <div className="cta-banner-buttons">
            {activeRole === 'donor' ? (
              <button type="button" className="btn btn-primary" onClick={onOpenDonate}>
                Post Your Surplus Now →
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={onFindFoodClick}>
                Explore Available Food →
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
