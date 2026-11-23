import { useState, useEffect } from 'react';
import { CloseIcon, ShieldCheckIcon } from './Icons';

const INITIAL_FORM_STATE = {
  title: '',
  category: 'Prepared Meals',
  donorName: '',
  donorType: 'Restaurant',
  location: '',
  quantity: '',
  pickupWindow: 'Today within 2 hours',
  dietary: ['Vegetarian'],
  description: '',
  imageUrl: ''
};

export const DonateModal = ({ isOpen, onClose, onAddDonation }) => {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleClose = () => {
    setErrorMessage('');
    setSubmitted(false);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setErrorMessage('');
        setSubmitted(false);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDietaryToggle = (tag) => {
    setFormData((prev) => {
      const exists = prev.dietary.includes(tag);
      return {
        ...prev,
        dietary: exists 
          ? prev.dietary.filter((t) => t !== tag) 
          : [...prev.dietary, tag]
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.title.trim() || !formData.donorName.trim() || !formData.location.trim()) {
      setErrorMessage('Please fill in the food title, your organization name, and pickup address.');
      return;
    }

    const defaultImages = {
      'Prepared Meals': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80',
      'Bakery': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80',
      'Produce': 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=700&q=80',
      'Dairy & Pantry': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=700&q=80',
      'Event Catering': 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=700&q=80'
    };

    const newDonation = {
      id: `fs-user-${Date.now()}`,
      title: formData.title.trim(),
      category: formData.category,
      donorName: formData.donorName.trim(),
      donorType: formData.donorType,
      location: formData.location.trim(),
      distance: 'Nearby (Your Submission)',
      quantity: formData.quantity.trim() || '15 portions',
      pickupWindow: formData.pickupWindow.trim() || 'Today within 2 hours',
      status: 'Available',
      expiresIn: 'Ready for pickup',
      dietary: formData.dietary,
      description: formData.description.trim() || 'Nutritious surplus prepared with sanitary food handling care.',
      image: formData.imageUrl.trim() || defaultImages[formData.category] || defaultImages['Prepared Meals'],
      isSample: false,
      isUserAdded: true
    };

    onAddDonation(newDonation);
    setSubmitted(true);
    setFormData(INITIAL_FORM_STATE);

    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-eyebrow">FOOD PROVIDER PORTAL</span>
            <h2 className="modal-title">List Surplus Food Donation</h2>
          </div>
          <button 
            type="button" 
            className="modal-close-btn" 
            onClick={handleClose}
            aria-label="Close modal"
          >
            <CloseIcon />
          </button>
        </div>

        {submitted ? (
          <div className="modal-success-state">
            <div className="success-icon-wrap">🎉</div>
            <h3>Surplus Successfully Listed!</h3>
            <p>
              Your food donation is now live in the FoodSaver community directory. 
              Local shelters and community rescuers have been alerted.
            </p>
            <div className="success-pulse-notice">Closing and redirecting to live listings...</div>
          </div>
        ) : (
          <form className="modal-form" onSubmit={handleSubmit}>
            <div className="form-info-callout">
              <ShieldCheckIcon className="callout-icon" />
              <span>All donations are protected under standard Good Samaritan food donation guidelines.</span>
            </div>

            {errorMessage && (
              <div className="form-error-banner" role="alert">
                <span>⚠️ {errorMessage}</span>
              </div>
            )}

            {/* Food Title */}
            <div className="form-group">
              <label htmlFor="title">Food Item or Batch Name *</label>
              <input
                id="title"
                type="text"
                placeholder="e.g. 24 Boxed Mediterranean Chicken & Rice Bowls"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            {/* Category & Donor Type */}
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="Prepared Meals">Prepared Meals</option>
                  <option value="Bakery">Bakery & Breads</option>
                  <option value="Produce">Fresh Produce & Fruits</option>
                  <option value="Dairy & Pantry">Dairy & Pantry Goods</option>
                  <option value="Event Catering">Event Catering Buffet</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="donorType">Donor Type *</label>
                <select
                  id="donorType"
                  value={formData.donorType}
                  onChange={(e) => setFormData({ ...formData, donorType: e.target.value })}
                >
                  <option value="Restaurant">Restaurant / Bistro</option>
                  <option value="Bakery">Bakery / Café</option>
                  <option value="Supermarket">Grocery / Supermarket</option>
                  <option value="Event Organiser">Event Organiser / Hotel</option>
                  <option value="Individual">Individual Household</option>
                </select>
              </div>
            </div>

            {/* Donor Name & Location */}
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="donorName">Organisation or Donor Name *</label>
                <input
                  id="donorName"
                  type="text"
                  placeholder="e.g. Olive & Thyme Kitchen"
                  value={formData.donorName}
                  onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="location">Pickup Address & District *</label>
                <input
                  id="location"
                  type="text"
                  placeholder="e.g. 420 High Street, City Center"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Quantity & Pickup Window */}
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="quantity">Quantity & Servings</label>
                <input
                  id="quantity"
                  type="text"
                  placeholder="e.g. 15 containers (~30 servings)"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="pickupWindow">Pickup Time Window</label>
                <input
                  id="pickupWindow"
                  type="text"
                  placeholder="e.g. Today 5:30 PM – 7:00 PM"
                  value={formData.pickupWindow}
                  onChange={(e) => setFormData({ ...formData, pickupWindow: e.target.value })}
                />
              </div>
            </div>

            {/* Dietary Tags */}
            <div className="form-group">
              <label>Dietary & Allergen Tags</label>
              <div className="dietary-checkboxes">
                {['Vegetarian', 'Vegan', 'Gluten-Free', 'Halal Options', 'Nut-Free'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={`tag-toggle-btn ${formData.dietary.includes(tag) ? 'tag-toggle-active' : ''}`}
                    onClick={() => handleDietaryToggle(tag)}
                  >
                    {formData.dietary.includes(tag) ? '✓ ' : '+ '} {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="form-group">
              <label htmlFor="description">Packaging & Preparation Notes</label>
              <textarea
                id="description"
                rows="3"
                placeholder="Describe packaging (e.g. sealed microwave-safe boxes), temperature status, and pickup entry door instructions..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              ></textarea>
            </div>

            {/* Submit */}
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary-outline" onClick={handleClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Publish Food Donation Now
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
