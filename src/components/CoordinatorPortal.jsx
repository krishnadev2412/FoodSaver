import { useMemo, useState } from 'react';
import { Lock, LogOut, ShieldCheck } from 'lucide-react';
import { api } from '../utils/apiClient';

const STATUS_OPTIONS = ['Submitted', 'Under review', 'In progress', 'Resolved'];
const SUPPLY_OPTIONS = ['Normal', 'Low Pressure', 'Reported Disruption', 'Maintenance'];

export function CoordinatorPortal({
  t,
  authenticated,
  onAuthChange,
  reports,
  localities,
  usageSummary,
  onDataUpdated,
}) {
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [draftNotes, setDraftNotes] = useState({});
  const [draftStatuses, setDraftStatuses] = useState({});
  const [savingId, setSavingId] = useState('');

  const [advLocalityId, setAdvLocalityId] = useState('adhartal');
  const [advStatus, setAdvStatus] = useState('Low Pressure');
  const [advMessage, setAdvMessage] = useState('');
  const [advEta, setAdvEta] = useState('');
  const [advSavedMsg, setAdvSavedMsg] = useState('');

  const analytics = useMemo(() => {
    const byCategory = {};
    const byLocality = {};
    let resolved = 0;
    let citizenCount = 0;
    for (const r of reports) {
      byCategory[r.category] = (byCategory[r.category] || 0) + 1;
      byLocality[r.localityName] = (byLocality[r.localityName] || 0) + 1;
      if (r.status === 'Resolved') resolved += 1;
      if (!r.isDemo) citizenCount += 1;
    }
    return {
      total: reports.length,
      resolved,
      citizenCount,
      topLocality:
        Object.entries(byLocality).sort((a, b) => b[1] - a[1])[0]?.[0] || '—',
      byCategory,
    };
  }, [reports]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError('');
    try {
      await api.loginCoordinator(passcode);
      setPasscode('');
      onAuthChange(true);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await api.logoutCoordinator();
    onAuthChange(false);
  };

  const handleSaveReport = async (rep) => {
    setSavingId(rep.id);
    try {
      await api.updateReportStatus(rep.id, {
        status: draftStatuses[rep.id] || rep.status,
        coordinatorNote:
          draftNotes[rep.id] !== undefined
            ? draftNotes[rep.id]
            : rep.coordinatorNote || '',
      });
      await onDataUpdated();
    } catch (err) {
      setAuthError(err.message);
      if (err.status === 401) onAuthChange(false);
    } finally {
      setSavingId('');
    }
  };

  const handlePublishAdvisory = async (e) => {
    e.preventDefault();
    setAdvSavedMsg('');
    try {
      await api.publishAdvisory({
        localityId: advLocalityId,
        status: advStatus,
        advisory: advMessage,
        expectedRestoration: advEta,
      });
      setAdvSavedMsg('Locality supply advisory published.');
      await onDataUpdated();
    } catch (err) {
      setAuthError(err.message);
      if (err.status === 401) onAuthChange(false);
    }
  };

  return (
    <section className="section-block">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">{t.coordinator.kicker}</div>
            <h1 className="section-title">{t.coordinator.title}</h1>
            <p className="section-lead">{t.coordinator.lead}</p>
          </div>
          {authenticated && (
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              <LogOut size={16} />
              {t.coordinator.signOut}
            </button>
          )}
        </div>

        {!authenticated ? (
          <form
            className="panel edge-glow"
            style={{ maxWidth: 480 }}
            onSubmit={handleLogin}
          >
            <h2 style={{ fontSize: '1.2rem', marginBottom: 10 }}>
              <Lock
                size={18}
                style={{ verticalAlign: 'text-bottom', marginRight: 7, color: 'var(--teal-700)' }}
              />
              {t.coordinator.loginTitle}
            </h2>
            <p className="form-hint" style={{ marginBottom: 14 }}>
              {t.coordinator.demoHint}
            </p>
            <div className="form-group">
              <label htmlFor="coord-passcode" className="form-label">
                {t.coordinator.passcodeLabel}
              </label>
              <input
                id="coord-passcode"
                type="password"
                className="input"
                placeholder={t.coordinator.passcodePh}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                required
              />
            </div>
            {authError && (
              <p
                role="alert"
                style={{
                  color: 'var(--status-alert-fg)',
                  fontSize: '0.88rem',
                  marginBottom: 12,
                }}
              >
                {authError}
              </p>
            )}
            <button type="submit" className="btn btn-primary" disabled={authBusy}>
              <ShieldCheck size={17} />
              {t.coordinator.signIn}
            </button>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div className="panel panel-stone">
              <h2 style={{ fontSize: '1.1rem', marginBottom: 14 }}>
                {t.coordinator.analyticsTitle}
              </h2>
              <div className="grid-3">
                <div className="panel" style={{ padding: 14 }}>
                  <div className="form-hint">Total Reports (Citizen / Demo)</div>
                  <strong style={{ fontSize: '1.45rem' }}>
                    {analytics.total}{' '}
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      ({analytics.citizenCount} citizen)
                    </span>
                  </strong>
                </div>
                <div className="panel" style={{ padding: 14 }}>
                  <div className="form-hint">Resolved Reports</div>
                  <strong style={{ fontSize: '1.45rem', color: 'var(--teal-700)' }}>
                    {analytics.resolved} / {analytics.total}
                  </strong>
                </div>
                <div className="panel" style={{ padding: 14 }}>
                  <div className="form-hint">Most Reported Locality &amp; Usage Logs</div>
                  <strong style={{ fontSize: '1.15rem' }}>
                    {analytics.topLocality} · {usageSummary?.citizenCount ?? 0} user logs
                  </strong>
                </div>
              </div>
            </div>

            <form className="panel" onSubmit={handlePublishAdvisory}>
              <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>
                {t.coordinator.publishAdvisory}
              </h2>
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="adv-loc">
                    Locality
                  </label>
                  <select
                    id="adv-loc"
                    className="select"
                    value={advLocalityId}
                    onChange={(e) => setAdvLocalityId(e.target.value)}
                  >
                    {localities.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="adv-status">
                    Supply Status
                  </label>
                  <select
                    id="adv-status"
                    className="select"
                    value={advStatus}
                    onChange={(e) => setAdvStatus(e.target.value)}
                  >
                    {SUPPLY_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="adv-msg">
                    Advisory Note
                  </label>
                  <input
                    id="adv-msg"
                    type="text"
                    className="input"
                    placeholder="e.g., Feeder valve inspection underway"
                    value={advMessage}
                    onChange={(e) => setAdvMessage(e.target.value)}
                    maxLength={300}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="adv-eta">
                    Expected Restoration (only when verified)
                  </label>
                  <input
                    id="adv-eta"
                    type="text"
                    className="input"
                    placeholder="e.g., Today 06:00 PM (Demo)"
                    value={advEta}
                    onChange={(e) => setAdvEta(e.target.value)}
                    maxLength={120}
                  />
                </div>
              </div>

              {advSavedMsg && (
                <p style={{ color: 'var(--status-ok-fg)', marginBottom: 10, fontSize: '0.88rem' }}>
                  {advSavedMsg}
                </p>
              )}

              <button type="submit" className="btn btn-teal">
                {t.coordinator.publishAdvisory}
              </button>
            </form>

            <div className="panel">
              <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>
                {t.coordinator.manageReports}
              </h2>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID &amp; Source</th>
                      <th>Locality &amp; Issue</th>
                      <th>Status</th>
                      <th>Coordinator Note</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((rep) => (
                      <tr key={rep.id}>
                        <td>
                          <strong>{rep.id}</strong>
                          <div>
                            <span
                              className={`badge ${
                                rep.isDemo ? 'badge-demo' : 'badge-citizen'
                              }`}
                            >
                              {rep.isDemo ? 'Demo' : 'Citizen'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <strong>{rep.localityName}</strong>
                          <div style={{ fontSize: '0.82rem' }}>
                            {t.categories[rep.category]}
                          </div>
                          <div className="form-hint">{rep.description}</div>
                        </td>
                        <td>
                          <select
                            aria-label={`Status for ${rep.id}`}
                            className="select"
                            style={{ minWidth: 140 }}
                            value={draftStatuses[rep.id] || rep.status}
                            onChange={(e) =>
                              setDraftStatuses((prev) => ({
                                ...prev,
                                [rep.id]: e.target.value,
                              }))
                            }
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input
                            aria-label={`Coordinator note for ${rep.id}`}
                            type="text"
                            className="input"
                            style={{ minWidth: 200 }}
                            value={
                              draftNotes[rep.id] !== undefined
                                ? draftNotes[rep.id]
                                : rep.coordinatorNote || ''
                            }
                            onChange={(e) =>
                              setDraftNotes((prev) => ({
                                ...prev,
                                [rep.id]: e.target.value,
                              }))
                            }
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={savingId === rep.id}
                            onClick={() => handleSaveReport(rep)}
                          >
                            {savingId === rep.id ? '...' : t.coordinator.saveStatus}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
