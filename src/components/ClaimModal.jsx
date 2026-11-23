import { useState, useEffect, useId } from 'react';
import { CloseIcon, ShieldCheckIcon, ClockIcon, CheckIcon } from './Icons';

export const ClaimModal = ({ item, isOpen, onClose, onConfirmClaim }) => {
  const [claimConfirmed, setClaimConfirmed] = useState(false);
  const [claimantName, setClaimantName] = useState('');
  const [claimantOrg, setClaimantOrg] = useState('');
  const [copied, setCopied] = useState(false);
  const stableId = useId().replace(/:/g, '').slice(0, 4).toUpperCase();

  const handleClose = () => {
    setClaimConfirmed(false);
    setClaimantName('');
    setClaimantOrg('');
    setCopied(false);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setClaimConfirmed(false);
        setClaimantName('');
        setClaimantOrg('');
        setCopied(false);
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

  if (!isOpen || !item) return null;

  const voucherCode = `FS-${item.id.replace('fs-', '').toUpperCase()}-${stableId || '7821'}`;

  const handleConfirm = (e) => {
    e.preventDefault();
    setClaimConfirmed(true);
    if (onConfirmClaim) {
      onConfirmClaim(item.id);
    }
  };

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(voucherCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="modal-container claim-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-eyebrow">RESCUE RESERVATION</span>
            <h2 className="modal-title">
              {claimConfirmed ? 'Pickup Pass Generated' : 'Claim Food Donation'}
            </h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={handleClose} aria-label="Close modal">
            <CloseIcon />
          </button>
        </div>

        {claimConfirmed ? (
          <div className="claim-pass-view">
            <div className="pass-success-badge">
              <CheckIcon className="pass-check-icon" />
              <span>Reservation Confirmed & Secured</span>
            </div>

            {/* Voucher Card */}
            <div className="digital-voucher-card">
              <div className="voucher-header">
                <span className="voucher-brand">FoodSaver Digital Pickup Pass</span>
                <span className="voucher-sample-tag">Sample Demo Pass</span>
              </div>

              <div className="voucher-code-box">
                <span className="voucher-code-lbl">VOUCHER CLAIM CODE</span>
                <div className="voucher-code-row">
                  <span className="voucher-code-val">{voucherCode}</span>
                  <button 
                    type="button" 
                    className="copy-voucher-btn" 
                    onClick={handleCopyCode}
                    title="Copy voucher code"
                  >
                    {copied ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="voucher-details">
                <div className="voucher-row">
                  <span className="v-label">Food Item:</span>
                  <span className="v-value">{item.title}</span>
                </div>
                <div className="voucher-row">
                  <span className="v-label">Donor:</span>
                  <span className="v-value">{item.donorName} ({item.donorType})</span>
                </div>
                <div className="voucher-row">
                  <span className="v-label">Location:</span>
                  <span className="v-value">{item.location}</span>
                </div>
                <div className="voucher-row">
                  <span className="v-label">Pickup Window:</span>
                  <span className="v-value highlight-window">{item.pickupWindow}</span>
                </div>
                <div className="voucher-row">
                  <span className="v-label">Reserved By:</span>
                  <span className="v-value">{claimantName || 'Community Member'} {claimantOrg ? `(${claimantOrg})` : ''}</span>
                </div>
              </div>

              <div className="voucher-footer-instructions">
                <span>⚡ Show this code to the staff upon arrival. Please bring insulated or reusable bags for transport.</span>
              </div>
            </div>

            <div className="modal-actions">
              <button 
                type="button" 
                className="btn btn-primary full-width"
                onClick={handleClose}
              >
                Done • Back to Available Food
              </button>
            </div>
          </div>
        ) : (
          <form className="modal-form" onSubmit={handleConfirm}>
            {/* Item Summary Card */}
            <div className="claim-item-summary">
              <img src={item.image} alt={item.title} className="claim-item-thumb" />
              <div className="claim-item-info">
                <span className="claim-item-cat">{item.category}</span>
                <h4 className="claim-item-title">{item.title}</h4>
                <p className="claim-item-donor">Offered by <strong>{item.donorName}</strong></p>
                <div className="claim-item-details-row">
                  <span>📍 {item.location}</span>
                  <span>📦 {item.quantity}</span>
                </div>
                <div className="claim-item-window">
                  <ClockIcon className="icon-sm" />
                  <span>Pickup: {item.pickupWindow}</span>
                </div>
              </div>
            </div>

            {/* Recipient Details */}
            <div className="form-group">
              <label htmlFor="claimantName">Your Name or Volunteer Contact *</label>
              <input
                id="claimantName"
                type="text"
                placeholder="e.g. Maya Chen"
                value={claimantName}
                onChange={(e) => setClaimantName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="claimantOrg">Organization / Beneficiary (Optional)</label>
              <input
                id="claimantOrg"
                type="text"
                placeholder="e.g. Hope Community Shelter, or leave blank for individual"
                value={claimantOrg}
                onChange={(e) => setClaimantOrg(e.target.value)}
              />
            </div>

            <div className="claim-policy-box">
              <ShieldCheckIcon className="policy-icon" />
              <div className="policy-text">
                <strong>Community Fair Use Commitment:</strong> By reserving this food, you commit to picking it up within the designated window so it is not wasted. All food donations on FoodSaver are 100% free.
              </div>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-secondary-outline" onClick={handleClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Reservation & Get Pass
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
