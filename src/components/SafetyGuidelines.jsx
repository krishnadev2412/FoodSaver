import { ShieldCheckIcon } from './Icons';

export const SafetyGuidelines = ({ onOpenWhitepaper }) => {
  const safetyPoints = [
    {
      title: 'Time & Temperature Tracking',
      desc: 'Cooked dishes and perishables must be kept either chilled (below 4°C / 40°F) or hot (above 60°C / 140°F) until collected.'
    },
    {
      title: 'Food-Grade Sanitary Packaging',
      desc: 'All donated items must be packed in clean, food-grade containers, sealed foil trays, or certified bakery paper bags.'
    },
    {
      title: 'Clear Allergen & Dietary Labeling',
      desc: 'Providers must disclose major allergens (nuts, dairy, gluten, shellfish, eggs) and preparation timestamps on packaging.'
    },
    {
      title: 'Good Samaritan Legal Protections',
      desc: 'Donors who donate wholesome surplus food in good faith to non-profit entities are protected under Good Samaritan food donation laws.'
    }
  ];

  return (
    <section className="safety-section" id="safety-section">
      <div className="section-container">
        <div className="safety-card">
          <div className="safety-header">
            <div className="safety-icon-badge">
              <ShieldCheckIcon className="icon-lg" />
            </div>
            <div>
              <span className="section-eyebrow">QUALITY & TRUST STANDARDS</span>
              <h2 className="safety-title">Our Food Safety & Handover Protocol</h2>
            </div>
          </div>

          <p className="safety-intro">
            FoodSaver upholds strict hygiene, handling, and food recovery guidelines to ensure all meals redistributed to our community 
            are wholesome, safe, and nutritious.
          </p>

          <div className="safety-grid">
            {safetyPoints.map((point, index) => (
              <div key={index} className="safety-item">
                <div className="safety-check-icon">✓</div>
                <div>
                  <h4 className="safety-item-title">{point.title}</h4>
                  <p className="safety-item-desc">{point.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="safety-footer-banner">
            <span className="safety-badge">Verified Community Handover</span>
            <span className="safety-footer-text">
              Have questions regarding local donation regulations or container guidelines?{' '}
              <button 
                type="button" 
                className="safety-link-btn" 
                onClick={onOpenWhitepaper}
              >
                Read our Safety Whitepaper
              </button>{' '}
              or contact{' '}
              <a href="mailto:safety@foodsaver.org" className="safety-email-link">
                safety@foodsaver.org
              </a>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
