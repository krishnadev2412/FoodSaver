import { useCallback, useEffect, useState } from 'react';
import { TRANSLATIONS } from './i18n/translations';
import {
  api,
  getOrCreateAlertToken,
  loadSubscribedLocalities,
  saveSubscribedLocalities,
} from './utils/apiClient';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { SupplyMonitor } from './components/SupplyMonitor';
import { UsageAnalysis } from './components/UsageAnalysis';
import { LeakReporting } from './components/LeakReporting';
import { HotspotMap } from './components/HotspotMap';
import { RainwaterPlanner } from './components/RainwaterPlanner';
import { WaterAssistant } from './components/WaterAssistant';
import { CoordinatorPortal } from './components/CoordinatorPortal';
import { FeedbackSection } from './components/FeedbackSection';
import { LegalModal } from './components/LegalModal';
import { Footer } from './components/Footer';

const LANG_KEY = 'aquagrid_language_v1';

export default function App() {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const [mode, setMode] = useState('citizen'); // citizen | coordinator
  const [health, setHealth] = useState(null);
  const [localities, setLocalities] = useState([]);
  const [selectedLocalityId, setSelectedLocalityId] = useState('civil-lines');
  const [prefillReportLocalityId, setPrefillReportLocalityId] = useState('');

  const [reports, setReports] = useState([]);
  const [reportSummary, setReportSummary] = useState(null);
  const [usageLogs, setUsageLogs] = useState([]);
  const [usageSummary, setUsageSummary] = useState(null);
  const [feedbackList, setFeedbackList] = useState([]);
  const [coordAuth, setCoordAuth] = useState(false);

  const [subscribedLocalities, setSubscribedLocalities] = useState(() =>
    loadSubscribedLocalities()
  );
  const [alertBusy, setAlertBusy] = useState(false);
  const [legalModalType, setLegalModalType] = useState(null);
  const [toast, setToast] = useState('');
  const [loadError, setLoadError] = useState('');

  const t = TRANSLATIONS[language];

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  }, []);

  const loadAllData = useCallback(async () => {
    try {
      const [hRes, sRes, rRes, uRes, fRes, cRes] = await Promise.all([
        api.getHealth(),
        api.getSupply(),
        api.getReports(),
        api.getUsage(),
        api.getFeedback(),
        api.getCoordSession(),
      ]);
      setLoadError('');
      setHealth(hRes);
      setLocalities(sRes.localities || []);
      setReports(rRes.reports || []);
      setReportSummary(rRes.summary || null);
      setUsageLogs(uRes.logs || []);
      setUsageSummary(uRes.summary || null);
      setFeedbackList(fRes.feedback || []);
      setCoordAuth(Boolean(cRes.authenticated));
    } catch (err) {
      setLoadError(err.message || 'Failed to load AquaGrid backend data.');
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAllData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAllData]);

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    try {
      localStorage.setItem(LANG_KEY, nextLang);
    } catch {
      // ignore
    }
  };

  const handleJumpSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleAlert = async (localityId, enable) => {
    setAlertBusy(true);
    try {
      const clientToken = getOrCreateAlertToken();
      await api.toggleSupplyAlert({
        localityId,
        clientToken,
        action: enable ? 'subscribe' : 'unsubscribe',
      });
      const next = enable
        ? Array.from(new Set([...subscribedLocalities, localityId]))
        : subscribedLocalities.filter((id) => id !== localityId);
      setSubscribedLocalities(next);
      saveSubscribedLocalities(next);
      showToast(
        enable
          ? 'Supply alerts enabled for selected locality.'
          : 'Supply alerts disabled for selected locality.'
      );
    } catch (err) {
      showToast(err.message);
    } finally {
      setAlertBusy(false);
    }
  };

  const handleAddUsage = async (payload) => {
    await api.addUsage(payload);
    await loadAllData();
    showToast(t.usage.savedSuccess);
  };

  const handleDeleteUsage = async (id) => {
    await api.deleteUsage(id);
    await loadAllData();
    showToast('Usage entry removed.');
  };

  const handleReportSubmitted = async (created) => {
    await loadAllData();
    showToast(`Report ${created.id} submitted and persisted.`);
  };

  const handleSelectLocalityForReport = (localityId) => {
    setPrefillReportLocalityId(localityId);
    handleJumpSection('report');
  };

  return (
    <div>
      <Navbar
        t={t}
        language={language}
        onLanguageChange={handleLanguageChange}
        mode={mode}
        onModeChange={setMode}
        onJumpSection={handleJumpSection}
      />

      <main id="main-content">
        {loadError && (
          <div className="container" style={{ paddingTop: 16 }}>
            <div
              role="alert"
              style={{
                background: 'var(--status-alert-bg)',
                color: 'var(--status-alert-fg)',
                padding: '12px 16px',
                borderRadius: 10,
              }}
            >
              {loadError}
            </div>
          </div>
        )}

        {mode === 'coordinator' ? (
          <CoordinatorPortal
            t={t}
            authenticated={coordAuth}
            onAuthChange={setCoordAuth}
            reports={reports}
            localities={localities}
            usageSummary={usageSummary}
            onDataUpdated={loadAllData}
          />
        ) : (
          <>
            <Hero
              t={t}
              summary={reportSummary}
              health={health}
              onJumpSection={handleJumpSection}
            />

            <SupplyMonitor
              t={t}
              language={language}
              localities={localities}
              selectedLocalityId={selectedLocalityId}
              onSelectLocality={setSelectedLocalityId}
              reports={reports}
              subscribedLocalities={subscribedLocalities}
              onToggleAlert={handleToggleAlert}
              alertBusy={alertBusy}
            />

            <UsageAnalysis
              t={t}
              language={language}
              localities={localities}
              logs={usageLogs}
              onAddUsage={handleAddUsage}
              onDeleteUsage={handleDeleteUsage}
            />

            <LeakReporting
              t={t}
              language={language}
              localities={localities}
              reports={reports}
              prefillLocalityId={prefillReportLocalityId}
              onReportSubmitted={handleReportSubmitted}
            />

            <HotspotMap
              t={t}
              language={language}
              localities={localities}
              reports={reports}
              onSelectLocalityForReport={handleSelectLocalityForReport}
            />

            <RainwaterPlanner t={t} language={language} />

            <WaterAssistant t={t} language={language} />

            <FeedbackSection
              t={t}
              localities={localities}
              feedbackList={feedbackList}
              onFeedbackAdded={() => {
                loadAllData();
                showToast('Thank you for sharing feedback!');
              }}
            />
          </>
        )}
      </main>

      <Footer t={t} onOpenLegal={setLegalModalType} />

      <LegalModal type={legalModalType} onClose={() => setLegalModalType(null)} />

      {toast && (
        <div className="toast-bar" role="status">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast('')}
            aria-label="Dismiss message"
            style={{ color: '#5EEAD4', fontWeight: 700 }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
