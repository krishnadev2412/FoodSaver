import { useState } from 'react';
import { Menu, ShieldCheck, X } from 'lucide-react';

export function AquaGridLogo({ animated = true }) {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#0B2545" />
      <path
        d="M20 7C20 7 11 16.4 11 22.8C11 27.9 15 32 20 32C25 32 29 27.9 29 22.8C29 16.4 20 7 20 7Z"
        stroke="#2DD4BF"
        strokeWidth="2.2"
        strokeLinejoin="round"
        className={animated ? 'logo-trace-path' : undefined}
      />
      <path
        d="M14.5 23.5C16.2 22 18.1 22 20 23.5C21.9 25 23.8 25 25.5 23.5"
        stroke="#F7F5F0"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="17.5" r="1.6" fill="#2DD4BF" />
    </svg>
  );
}

export function Navbar({
  t,
  language,
  onLanguageChange,
  mode,
  onModeChange,
  onJumpSection,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const citizenLinks = [
    { id: 'supply', label: t.nav.supply },
    { id: 'usage', label: t.nav.usage },
    { id: 'report', label: t.nav.report },
    { id: 'hotspots', label: t.nav.hotspots },
    { id: 'rainwater', label: t.nav.rainwater },
    { id: 'assistant', label: t.nav.assistant },
  ];

  const handleLinkClick = (id) => {
    setMobileOpen(false);
    if (mode !== 'citizen') {
      onModeChange('citizen');
      setTimeout(() => onJumpSection(id), 80);
    } else {
      onJumpSection(id);
    }
  };

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t.skipToContent}
      </a>

      <div className="truth-banner" role="note">
        <div className="container truth-banner-inner">
          <span>{t.truthStrip}</span>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <a
            href="#top"
            className="brand-link"
            onClick={(e) => {
              e.preventDefault();
              onModeChange('citizen');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <AquaGridLogo animated />
            <span className="brand-wordmark">
              <span className="brand-name">{t.brandName}</span>
              <span className="brand-sub">{t.brandSub}</span>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {citizenLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                className="nav-item-btn"
                onClick={() => handleLinkClick(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className={`nav-item-btn ${mode === 'coordinator' ? 'active' : ''}`}
              onClick={() => {
                setMobileOpen(false);
                onModeChange(mode === 'coordinator' ? 'citizen' : 'coordinator');
              }}
            >
              <ShieldCheck
                size={15}
                style={{ verticalAlign: 'text-bottom', marginRight: 5 }}
                aria-hidden="true"
              />
              {t.nav.coordinator}
            </button>
          </nav>

          <div className="header-actions">
            <div className="lang-switch" role="group" aria-label="Language switch">
              <button
                type="button"
                className={`lang-btn ${language === 'en' ? 'active' : ''}`}
                onClick={() => onLanguageChange('en')}
                aria-pressed={language === 'en'}
              >
                EN
              </button>
              <button
                type="button"
                className={`lang-btn ${language === 'hi' ? 'active' : ''}`}
                onClick={() => onLanguageChange('hi')}
                aria-pressed={language === 'hi'}
              >
                हिं
              </button>
            </div>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
          <div className="mobile-nav-grid">
            {citizenLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => handleLinkClick(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className={`btn btn-sm ${
                mode === 'coordinator' ? 'btn-primary' : 'btn-teal'
              }`}
              style={{ gridColumn: '1 / -1' }}
              onClick={() => {
                setMobileOpen(false);
                onModeChange(mode === 'coordinator' ? 'citizen' : 'coordinator');
              }}
            >
              <ShieldCheck size={16} aria-hidden="true" />
              {t.nav.coordinator}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
