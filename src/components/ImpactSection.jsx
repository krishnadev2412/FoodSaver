import { useState } from 'react';
import { SAMPLE_IMPACT_METRICS, FOOD_WASTE_FACTS, SAMPLE_TESTIMONIALS } from '../data/sampleImpact';

export const ImpactSection = () => {
  const [weeklyMeals, setWeeklyMeals] = useState(25);

  const yearlyMeals = weeklyMeals * 52;
  const yearlyCo2Kg = Math.round(yearlyMeals * 1.25);
  const yearlyWaterLiters = Math.round(yearlyMeals * 240);

  return (
    <section className="impact-section" id="impact-section">
      <div className="section-container">
        {/* Header */}
        <div className="section-header-center">
          <span className="section-eyebrow">ENVIRONMENTAL & SOCIAL IMPACT</span>
          <h2 className="section-title">The Real Impact of Food Waste Reduction</h2>
          <p className="section-subtitle">
            Rescuing edible food directly reduces greenhouse gas emissions from landfills while nourishing local communities.
          </p>
          <div className="impact-transparency-note">
            <span>ℹ️ <strong>Demonstration Note:</strong> Statistics below illustrate our pilot project benchmarks and projected impact models.</span>
          </div>
        </div>

        {/* 4 Core Impact Metric Cards */}
        <div className="impact-metrics-grid">
          {SAMPLE_IMPACT_METRICS.map((metric) => (
            <div key={metric.id} className="impact-metric-card">
              <div className="metric-icon-wrap">
                {metric.id === 'meals' && '🥗'}
                {metric.id === 'co2' && '🌍'}
                {metric.id === 'water' && '💧'}
                {metric.id === 'partners' && '🤝'}
              </div>
              <div className="metric-val">{metric.value}</div>
              <div className="metric-lbl">{metric.label}</div>
              <div className="metric-sub">{metric.subtext}</div>
            </div>
          ))}
        </div>

        {/* Interactive Impact Calculator Box */}
        <div className="impact-calculator-card">
          <div className="calc-header">
            <span className="calc-badge">SIMULATOR</span>
            <h3>Interactive Food Rescue Calculator</h3>
            <p>Estimate the positive environmental and social impact your organisation can generate:</p>
          </div>

          <div className="calc-slider-box">
            <div className="slider-label-row">
              <label htmlFor="meal-slider">Weekly Surplus Meals Rescued:</label>
              <span className="slider-highlight-val">{weeklyMeals} meals/week</span>
            </div>
            <input 
              id="meal-slider"
              type="range" 
              min="5" 
              max="200" 
              step="5"
              value={weeklyMeals} 
              onChange={(e) => setWeeklyMeals(Number(e.target.value))}
              className="calc-range-slider"
            />
            <div className="slider-ticks-row">
              <span>5 meals (Small Café)</span>
              <span>100 meals (Medium Restaurant)</span>
              <span>200+ meals (Hotel/Catering)</span>
            </div>
          </div>

          <div className="calc-results-grid">
            <div className="calc-result-item">
              <span className="calc-result-val">{yearlyMeals.toLocaleString()}</span>
              <span className="calc-result-lbl">Wholesome Meals Provided Annually</span>
            </div>
            <div className="calc-result-item">
              <span className="calc-result-val">{(yearlyCo2Kg / 1000).toFixed(2)} Tons</span>
              <span className="calc-result-lbl">CO₂e Landfill Emissions Prevented</span>
            </div>
            <div className="calc-result-item">
              <span className="calc-result-val">{(yearlyWaterLiters / 1000).toLocaleString()} kL</span>
              <span className="calc-result-lbl">Embedded Agricultural Water Saved</span>
            </div>
          </div>
        </div>

        {/* Global Food Waste Facts */}
        <div className="facts-container">
          <h3 className="facts-heading">Why Food Rescue Matters Globally</h3>
          <div className="facts-grid">
            {FOOD_WASTE_FACTS.map((fact, idx) => (
              <div key={idx} className="fact-card">
                <div className="fact-stat">{fact.stat}</div>
                <h4 className="fact-title">{fact.title}</h4>
                <p className="fact-desc">{fact.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sample Community Testimonials */}
        <div className="testimonials-wrap">
          <div className="testimonials-header">
            <span className="section-eyebrow">COMMUNITY STORIES</span>
            <h3 className="testimonials-title">Voices from the FoodSaver Network</h3>
            <span className="testimonials-disclaimer">(Illustrative community testimonials from our pilot partners)</span>
          </div>

          <div className="testimonials-grid">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <div key={item.id} className="testimonial-card">
                <div className="testimonial-quote-icon">“</div>
                <p className="testimonial-quote">{item.quote}</p>
                <div className="testimonial-author-row">
                  <div className="testimonial-avatar">{item.avatar}</div>
                  <div>
                    <div className="testimonial-name">{item.author}</div>
                    <div className="testimonial-role">{item.role}</div>
                  </div>
                  <span className="testimonial-badge">{item.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
