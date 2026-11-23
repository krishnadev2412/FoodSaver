export const MissionBanner = ({ onCategoryClick }) => {
  const stakeholderGroups = [
    {
      title: 'Restaurants & Cafés',
      icon: '🍽️',
      category: 'Prepared Meals',
      desc: 'Donate surplus prepared cuisine and dinner batches safely at closing time.'
    },
    {
      title: 'Bakeries & Shops',
      icon: '🥖',
      category: 'Bakery',
      desc: 'Share unsold day-fresh bread, produce, dairy, and pantry items approaching date.'
    },
    {
      title: 'Event Organisers',
      icon: '🎉',
      category: 'Event Catering',
      desc: 'Rescue untouched catering from conferences, weddings, and corporate banquets.'
    },
    {
      title: 'Households & Gardeners',
      icon: '🏡',
      category: 'Produce',
      desc: 'Share excess backyard produce, unopened pantry staples, and bulk groceries.'
    }
  ];

  return (
    <section className="mission-section" id="mission-section">
      <div className="section-container">
        <div className="section-header-center">
          <span className="section-eyebrow">THE FOODSAVER MISSION</span>
          <h2 className="section-title">Bridging Abundance with Community Need</h2>
          <p className="section-subtitle">
            Every day, perfectly edible, nutritious food is discarded simply because of logistical disconnects. 
            FoodSaver provides the digital bridge to turn surplus into nourishment in under an hour.
          </p>
        </div>

        <div className="mission-grid">
          {stakeholderGroups.map((group, idx) => (
            <div 
              key={idx} 
              className={`mission-card ${onCategoryClick ? 'mission-card-interactive' : ''}`}
              onClick={() => onCategoryClick && onCategoryClick(group.category)}
              role={onCategoryClick ? "button" : undefined}
              tabIndex={onCategoryClick ? 0 : undefined}
              onKeyDown={(e) => {
                if (onCategoryClick && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onCategoryClick(group.category);
                }
              }}
            >
              <div className="mission-icon-box">{group.icon}</div>
              <h3 className="mission-card-title">{group.title}</h3>
              <p className="mission-card-desc">{group.desc}</p>
              {onCategoryClick && (
                <span className="mission-card-link-text">Browse surplus →</span>
              )}
            </div>
          ))}
        </div>

        <div className="mission-statement-box">
          <div className="statement-content">
            <span className="statement-quote-mark">“</span>
            <p className="statement-text">
              Food waste is not just an environmental issue—it is a solvable distribution challenge. 
              When communities unite with modern technology, no good meal needs to end up in a landfill.
            </p>
            <span className="statement-author">— The FoodSaver Community Charter</span>
          </div>
        </div>
      </div>
    </section>
  );
};
