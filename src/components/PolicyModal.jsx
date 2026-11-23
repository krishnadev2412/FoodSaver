import { useEffect } from 'react';
import { CloseIcon, ShieldCheckIcon } from './Icons';

export const PolicyModal = ({ isOpen, type, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const contentMap = {
    terms: {
      eyebrow: 'LEGAL & COMMUNITY CHARTER',
      title: 'FoodSaver Terms of Service',
      badge: 'Updated 2026',
      body: (
        <>
          <p>
            Welcome to <strong>FoodSaver</strong>. By accessing or using the FoodSaver platform, you agree to comply with and be bound by the following community terms and fair-use principles:
          </p>
          <div className="policy-block">
            <h4>1. Community Food Redistribution Agreement</h4>
            <p>
              FoodSaver operates as a free non-profit and community matching platform. All surplus food listed on FoodSaver must be offered <strong>100% free of charge</strong>. Selling or charging any fees for claimed food is strictly prohibited.
            </p>
          </div>
          <div className="policy-block">
            <h4>2. Donor Good-Faith Commitment</h4>
            <p>
              Donors confirm that food listed is edible, wholesome, and has been prepared and stored under sanitary conditions according to standard food handling practices.
            </p>
          </div>
          <div className="policy-block">
            <h4>3. Rescuer & Recipient Responsibilities</h4>
            <p>
              Recipients commit to collecting claimed food within the agreed pickup timeframe. Uncollected reservations disrupt logistics and waste food. Please notify the donor if unexpected delays occur.
            </p>
          </div>
        </>
      )
    },
    privacy: {
      eyebrow: 'PRIVACY & DATA PROTECTION',
      title: 'FoodSaver Privacy Policy',
      badge: 'Strict Privacy',
      body: (
        <>
          <p>
            At <strong>FoodSaver</strong>, we respect your privacy and are committed to safeguarding contact details for donors, volunteers, and community partners:
          </p>
          <div className="policy-block">
            <h4>1. Information We Collect</h4>
            <p>
              We only collect information necessary to facilitate local food handovers: your donor name/organisation, general pickup neighborhood/address, and email for notifications.
            </p>
          </div>
          <div className="policy-block">
            <h4>2. How Information is Used</h4>
            <p>
              Pickup addresses and voucher codes are shared only with the verified recipient who claims the specific food item. We never sell or monetize user data.
            </p>
          </div>
          <div className="policy-block">
            <h4>3. Data Retention & Control</h4>
            <p>
              Demonstration data and completed claim records are stored with encryption. You can request deletion of your donor profile or subscription email at any time.
            </p>
          </div>
        </>
      )
    },
    whitepaper: {
      eyebrow: 'FOOD SAFETY & REGULATORY PROTOCOLS',
      title: 'FoodSaver Safety & Handling Whitepaper',
      badge: 'Certified Protocol',
      body: (
        <>
          <p>
            Food safety is paramount to our mission. This protocol outlines standard operating procedures for safe recovery and distribution of surplus perishables:
          </p>
          <div className="policy-block">
            <h4>1. Good Samaritan Protection Legislation</h4>
            <p>
              Under standard Good Samaritan food donation laws (such as the Bill Emerson Good Samaritan Food Donation Act), donors and non-profit receivers who donate wholesome food in good faith are protected from civil and criminal liability.
            </p>
          </div>
          <div className="policy-block">
            <h4>2. Temperature Threshold Guidelines</h4>
            <p>
              • <strong>Chilled Items:</strong> Maintained below 4°C (40°F) in uninterrupted refrigeration.<br />
              • <strong>Hot Holding:</strong> Maintained above 60°C (140°F) until collection.<br />
              • <strong>Ambient / Bakery:</strong> Packed in breathable food-grade liners with date markings.
            </p>
          </div>
          <div className="policy-block">
            <h4>3. Packaging & Allergen Disclosure</h4>
            <p>
              All items must be delivered in clean, food-safe containers. Common allergens (peanuts, tree nuts, dairy, wheat, eggs, soy, shellfish) must be declared on the package.
            </p>
          </div>
        </>
      )
    }
  };

  const current = contentMap[type] || contentMap.terms;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container policy-modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-eyebrow">{current.eyebrow}</span>
            <h2 className="modal-title">{current.title}</h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <CloseIcon />
          </button>
        </div>

        <div className="policy-modal-body">
          <div className="policy-badge-row">
            <ShieldCheckIcon className="icon-sm" />
            <span>{current.badge}</span>
          </div>
          {current.body}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Understood • Close
          </button>
        </div>
      </div>
    </div>
  );
};
