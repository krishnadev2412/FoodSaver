import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { MissionBanner } from './components/MissionBanner';
import { HowItWorks } from './components/HowItWorks';
import { FoodDonations } from './components/FoodDonations';
import { ImpactSection } from './components/ImpactSection';
import { SafetyGuidelines } from './components/SafetyGuidelines';
import { Footer } from './components/Footer';
import { DonateModal } from './components/DonateModal';
import { ClaimModal } from './components/ClaimModal';
import { PolicyModal } from './components/PolicyModal';
import { SAMPLE_DONATIONS } from './data/sampleDonations';
import './App.css';

const STORAGE_KEY = 'foodsaver_donations_data';

const getInitialDonations = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading donations from localStorage:', err);
  }
  return SAMPLE_DONATIONS;
};

function App() {
  const [donations, setDonations] = useState(getInitialDonations);
  const [selectedCategory, setSelectedCategory] = useState('All Items');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDietary, setSelectedDietary] = useState('All');
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false);
  const [selectedClaimItem, setSelectedClaimItem] = useState(null);
  const [policyModalType, setPolicyModalType] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Persist donations to localStorage whenever updated
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(donations));
    } catch (err) {
      console.error('Error saving donations to localStorage:', err);
    }
  }, [donations]);

  // Sync across tabs/windows (e.g., Antigravity preview <-> external Chrome browser)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const updated = JSON.parse(e.newValue);
          if (Array.isArray(updated) && updated.length > 0) {
            setDonations(updated);
          }
        } catch (err) {
          console.error('Error syncing donations from other tab:', err);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 4500);
  };

  const handleAddDonation = (newDonation) => {
    setDonations((prev) => {
      const updated = [newDonation, ...prev];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Error saving new donation:', err);
      }
      return updated;
    });

    // Reset filters so the new donation is immediately visible at the top
    setSelectedCategory('All Items');
    setSearchQuery('');
    setSelectedDietary('All');

    showToast(`✨ Success! "${newDonation.title}" has been published to the community feed.`);

    // Smooth scroll to donations section so the user immediately sees their newly added item
    setTimeout(() => {
      const el = document.getElementById('available-donations');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  };

  const handleClaimItem = (item) => {
    setSelectedClaimItem(item);
  };

  const handleConfirmClaim = (itemId) => {
    setDonations((prev) => {
      const updated = prev.map((item) =>
        item.id === itemId
          ? { ...item, status: 'Reserved (Claim Pending)', expiresIn: 'Claimed by you' }
          : item
      );
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Error saving claimed donation:', err);
      }
      return updated;
    });
    showToast('🎉 Reservation confirmed! Present your pickup voucher at collection.');
  };

  const handleFindFoodClick = () => {
    const el = document.getElementById('available-donations');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    handleFindFoodClick();
  };

  return (
    <div className="foodsaver-app">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast-notification" role="status">
          <span>{toastMessage}</span>
          <button type="button" className="toast-close" onClick={() => setToastMessage('')} aria-label="Dismiss notification">
            ✕
          </button>
        </div>
      )}

      {/* Navigation */}
      <Navbar 
        onOpenDonate={() => setIsDonateModalOpen(true)} 
        onFindFoodClick={handleFindFoodClick} 
      />

      <main>
        {/* Hero Section */}
        <Hero 
          onOpenDonate={() => setIsDonateModalOpen(true)} 
          onFindFoodClick={handleFindFoodClick} 
        />

        {/* Mission Statement & Stakeholders */}
        <MissionBanner 
          onCategoryClick={handleCategorySelect}
        />

        {/* 3-Step Process Guide */}
        <HowItWorks 
          onOpenDonate={() => setIsDonateModalOpen(true)} 
          onFindFoodClick={handleFindFoodClick} 
        />

        {/* Live / Sample Available Donations */}
        <FoodDonations 
          donations={donations} 
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedDietary={selectedDietary}
          onSelectDietary={setSelectedDietary}
          onClaimItem={handleClaimItem} 
          onOpenDonate={() => setIsDonateModalOpen(true)} 
        />

        {/* Environmental & Social Impact */}
        <ImpactSection />

        {/* Food Safety & Handling Standards */}
        <SafetyGuidelines 
          onOpenWhitepaper={() => setPolicyModalType('whitepaper')}
        />
      </main>

      {/* Footer */}
      <Footer 
        onOpenDonate={() => setIsDonateModalOpen(true)} 
        onFindFoodClick={handleFindFoodClick} 
        onCategoryClick={handleCategorySelect}
        onOpenPolicy={(type) => setPolicyModalType(type)}
      />

      {/* Floating Action Button (FAB) for Donating */}
      <button 
        type="button" 
        className="fab-donate" 
        onClick={() => setIsDonateModalOpen(true)}
        title="Donate surplus food"
        aria-label="Donate surplus food"
      >
        <span className="fab-icon">＋</span>
        <span className="fab-label">Donate Food</span>
      </button>

      {/* Interactive Modals */}
      <DonateModal 
        isOpen={isDonateModalOpen} 
        onClose={() => setIsDonateModalOpen(false)} 
        onAddDonation={handleAddDonation} 
      />

      <ClaimModal 
        item={selectedClaimItem} 
        isOpen={Boolean(selectedClaimItem)} 
        onClose={() => setSelectedClaimItem(null)} 
        onConfirmClaim={handleConfirmClaim} 
      />

      <PolicyModal 
        isOpen={Boolean(policyModalType)} 
        type={policyModalType} 
        onClose={() => setPolicyModalType(null)} 
      />
    </div>
  );
}

export default App;
