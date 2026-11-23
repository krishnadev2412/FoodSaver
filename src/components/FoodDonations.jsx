import { useState, useMemo } from 'react';
import { SearchIcon, PinIcon, ClockIcon, LeafIcon, PlusIcon } from './Icons';
import { CATEGORIES } from '../data/sampleDonations';

export const FoodDonations = ({ 
  donations, 
  onClaimItem, 
  onOpenDonate, 
  selectedCategory: externalCategory, 
  onSelectCategory,
  searchQuery: externalSearchQuery,
  onSearchChange,
  selectedDietary: externalDietary,
  onSelectDietary
}) => {
  const [internalCategory, setInternalCategory] = useState('All Items');
  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const [internalDietary, setInternalDietary] = useState('All');

  const selectedCategory = externalCategory !== undefined ? externalCategory : internalCategory;
  const setSelectedCategory = onSelectCategory || setInternalCategory;

  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : internalSearchQuery;
  const setSearchQuery = onSearchChange || setInternalSearchQuery;

  const selectedDietary = externalDietary !== undefined ? externalDietary : internalDietary;
  const setSelectedDietary = onSelectDietary || setInternalDietary;

  const dietaryFilters = ['All', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Nut-Free', 'Halal Options'];

  const filteredDonations = useMemo(() => {
    return donations.filter((item) => {
      // Category match
      const categoryMatch = 
        selectedCategory === 'All Items' || 
        item.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        selectedCategory.toLowerCase().includes(item.category.toLowerCase()) ||
        (selectedCategory === 'Event Catering' && item.donorType?.toLowerCase().includes('event'));

      // Search match
      const query = searchQuery.trim().toLowerCase();
      const searchMatch = 
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.donorName.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      // Dietary match
      const dietaryMatch = 
        selectedDietary === 'All' ||
        (item.dietary && item.dietary.some(d => d.toLowerCase().includes(selectedDietary.toLowerCase())));

      return categoryMatch && searchMatch && dietaryMatch;
    });
  }, [donations, selectedCategory, searchQuery, selectedDietary]);

  return (
    <section className="donations-section" id="available-donations">
      <div className="section-container">
        {/* Sample Data Disclaimer Banner */}
        <div className="sample-disclosure-banner">
          <div className="sample-disclosure-content">
            <span className="sample-tag-pill">INTERACTIVE DEMO DATA</span>
            <p>
              The items below are realistic sample listings demonstrating how food rescues are listed and claimed on FoodSaver.
            </p>
          </div>
          <button 
            type="button" 
            className="btn btn-outline-sm"
            onClick={onOpenDonate}
          >
            <PlusIcon className="icon-sm" /> Add Your Own Demo Donation
          </button>
        </div>

        {/* Section Header */}
        <div className="section-header-row">
          <div>
            <span className="section-eyebrow">COMMUNITY FOOD HUB</span>
            <h2 className="section-title">Available Food Donations</h2>
            <p className="section-subtitle">
              Browse edible surplus ready for pickup right now. Reserved items are safely prepared and free for community collection.
            </p>
          </div>

          <div className="donations-counter-pill">
            <span className="counter-dot"></span>
            <strong>{filteredDonations.length} Active Listings Available</strong>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="donations-controls-card">
          {/* Search Input */}
          <div className="search-input-wrapper">
            <SearchIcon className="search-input-icon" />
            <input
              type="text"
              className="search-input-field"
              placeholder="Search by food item, donor bakery/restaurant, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                type="button" 
                className="search-clear-btn" 
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="categories-pill-row">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`category-pill-btn ${selectedCategory === cat ? 'category-pill-active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Dietary Sub-filters */}
          <div className="dietary-filter-row">
            <span className="dietary-label">Dietary Preference:</span>
            <div className="dietary-tags-list">
              {dietaryFilters.map((diet) => (
                <button
                  key={diet}
                  type="button"
                  className={`dietary-filter-tag ${selectedDietary === diet ? 'dietary-filter-active' : ''}`}
                  onClick={() => setSelectedDietary(diet)}
                >
                  {diet}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Food Listings Grid */}
        {filteredDonations.length > 0 ? (
          <div className="donations-grid">
            {filteredDonations.map((item) => {
              const isReserved = item.status && item.status.toLowerCase().includes('reserve');

              return (
                <article key={item.id} className="donation-card">
                  {/* Card Media */}
                  <div className="card-image-wrap">
                    <img 
                      src={item.image} 
                      alt={item.title}
                      className="card-image"
                      loading="lazy"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80';
                      }}
                    />
                    <div className="card-category-badge">{item.category}</div>
                    {item.isSample && (
                      <div className="card-sample-tag">Sample Listing</div>
                    )}
                    <div className="card-expiry-badge">
                      <ClockIcon className="clock-icon-sm" />
                      <span>{item.expiresIn}</span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="card-body">
                    <div className="card-donor-row">
                      <span className="card-donor-name">{item.donorName}</span>
                      <span className="card-donor-type">{item.donorType}</span>
                    </div>

                    <h3 className="card-title">{item.title}</h3>
                    <p className="card-description">{item.description}</p>

                    <div className="card-meta-list">
                      <div className="card-meta-item">
                        <PinIcon className="meta-icon" />
                        <span>{item.location} ({item.distance})</span>
                      </div>
                      <div className="card-meta-item">
                        <ClockIcon className="meta-icon" />
                        <span><strong>Pickup:</strong> {item.pickupWindow}</span>
                      </div>
                      <div className="card-meta-item">
                        <LeafIcon className="meta-icon" />
                        <span><strong>Quantity:</strong> {item.quantity}</span>
                      </div>
                    </div>

                    {/* Dietary Badges */}
                    {item.dietary && item.dietary.length > 0 && (
                      <div className="card-dietary-pills">
                        {item.dietary.map((tag, i) => (
                          <span key={i} className="dietary-badge-tag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="card-footer">
                    <div className="card-status-info">
                      <span className={`status-indicator-dot ${isReserved ? 'status-dot-reserved' : ''}`}></span>
                      <span className={`status-label ${isReserved ? 'status-label-reserved' : ''}`}>
                        {item.status}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`btn ${isReserved ? 'btn-claim-disabled' : 'btn-claim'}`}
                      onClick={() => !isReserved && onClaimItem(item)}
                      disabled={isReserved}
                      aria-disabled={isReserved}
                    >
                      {isReserved ? 'Reserved' : 'Claim Donation'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="donations-empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No Donations Match Your Filters</h3>
            <p>Try resetting the category or search keywords to view other available listings in the community.</p>
            <button
              type="button"
              className="btn btn-secondary-outline"
              onClick={() => {
                setSelectedCategory('All Items');
                setSearchQuery('');
                setSelectedDietary('All');
              }}
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
