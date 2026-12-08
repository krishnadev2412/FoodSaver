import { Bell, BellRing, Clock, Info, Waves } from 'lucide-react';

function getStatusBadgeClass(status) {
  if (status === 'Normal') return 'badge badge-ok';
  if (status === 'Low Pressure') return 'badge badge-warn';
  if (status === 'Reported Disruption') return 'badge badge-alert';
  return 'badge badge-info';
}

export function SupplyMonitor({
  t,
  language,
  localities,
  selectedLocalityId,
  onSelectLocality,
  reports,
  subscribedLocalities,
  onToggleAlert,
  alertBusy,
}) {
  const selected =
    localities.find((l) => l.id === selectedLocalityId) || localities[0];

  const localityReports = reports
    .filter((r) => r.localityId === selected?.id && r.status !== 'Resolved')
    .slice(0, 4);

  const isSubscribed = subscribedLocalities.includes(selected?.id);

  if (!selected) return null;

  const statusText = selected.effectiveStatus || selected.demoStatus;
  const tankPct = Math.max(15, Math.min(100, Number(selected.demoTankLevelPct || 65)));

  return (
    <section id="supply" className="section-block section-alt">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">{t.supply.kicker}</div>
            <h2 className="section-title">{t.supply.title}</h2>
            <p className="section-lead">{t.supply.lead}</p>
          </div>

          <div style={{ minWidth: 260, flex: '0 1 320px' }}>
            <label htmlFor="supply-locality-select" className="form-label">
              {t.supply.selectLocality}
            </label>
            <select
              id="supply-locality-select"
              className="select"
              value={selected.id}
              onChange={(e) => onSelectLocality(e.target.value)}
            >
              {localities.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {language === 'hi' ? `${loc.nameHi} (${loc.name})` : loc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            background: '#FEF7E6',
            border: '1px solid #F2D28B',
            borderRadius: 10,
            padding: '12px 16px',
            marginBottom: 24,
            fontSize: '0.88rem',
            color: '#6D4300',
          }}
          role="note"
        >
          <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>{t.supply.demoWarning}</span>
        </div>

        <div className="grid-2">
          <div className="panel edge-glow">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 12,
                flexWrap: 'wrap',
                marginBottom: 16,
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.3rem' }}>
                  {language === 'hi' ? selected.nameHi : selected.name}
                </h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {language === 'hi' ? selected.zoneHi : selected.zone}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className={getStatusBadgeClass(statusText)}>{statusText}</span>
                <span className="badge badge-demo">
                  {selected.statusProvenance === 'coordinator_demo'
                    ? 'Coordinator-Updated (Demo)'
                    : 'Demonstration Data'}
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gap: 14, marginBottom: 20 }}>
              <div>
                <div className="form-hint" style={{ marginBottom: 2 }}>
                  {t.supply.sourceLbl}
                </div>
                <div style={{ fontWeight: 600 }}>
                  <Waves
                    size={15}
                    style={{ verticalAlign: 'text-bottom', marginRight: 6, color: 'var(--teal-700)' }}
                    aria-hidden="true"
                  />
                  {language === 'hi' ? selected.sourceLabelHi : selected.sourceLabel}
                </div>
              </div>

              <div>
                <div className="form-hint" style={{ marginBottom: 2 }}>
                  {t.supply.windowLbl}
                </div>
                <div style={{ fontWeight: 600 }}>
                  <Clock
                    size={15}
                    style={{ verticalAlign: 'text-bottom', marginRight: 6, color: 'var(--teal-700)' }}
                    aria-hidden="true"
                  />
                  {selected.demoWindow}
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.82rem',
                    marginBottom: 6,
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>{t.supply.storageLbl}</span>
                  <strong>{tankPct}% (Demo)</strong>
                </div>
                <div
                  className="battery-meter"
                  role="progressbar"
                  aria-valuenow={tankPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={t.supply.storageLbl}
                >
                  <div
                    className="battery-meter-fill"
                    style={{ width: `${tankPct}%` }}
                  />
                </div>
              </div>

              {selected.advisoryOverride ? (
                <div
                  style={{
                    background: 'var(--teal-50)',
                    border: '1px solid rgba(13,148,136,0.3)',
                    borderRadius: 8,
                    padding: 12,
                    fontSize: '0.88rem',
                  }}
                >
                  <strong>{t.supply.expectedRestLbl}:</strong>{' '}
                  {selected.advisoryOverride.advisory || 'Updated by coordinator.'}
                  {selected.advisoryOverride.expectedRestoration && (
                    <div style={{ marginTop: 4, color: 'var(--teal-700)', fontWeight: 600 }}>
                      ETA: {selected.advisoryOverride.expectedRestoration}
                    </div>
                  )}
                </div>
              ) : (
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  {language === 'hi' ? selected.demoAdvisoryHi : selected.demoAdvisory}
                </p>
              )}
            </div>

            <button
              type="button"
              className={`btn ${isSubscribed ? 'btn-teal' : 'btn-outline'}`}
              disabled={alertBusy}
              onClick={() => onToggleAlert(selected.id, !isSubscribed)}
            >
              {isSubscribed ? <BellRing size={17} /> : <Bell size={17} />}
              {isSubscribed ? t.supply.alertSubscribed : t.supply.alertSubscribe}
            </button>
          </div>

          <div className="panel panel-stone">
            <h3 style={{ fontSize: '1.1rem', marginBottom: 14 }}>
              {t.supply.recentDisruptions}
            </h3>

            {localityReports.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                {t.supply.noDisruptions}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {localityReports.map((rep) => (
                  <article
                    key={rep.id}
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--stone-200)',
                      borderRadius: 10,
                      padding: 14,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        flexWrap: 'wrap',
                        marginBottom: 6,
                      }}
                    >
                      <strong style={{ fontSize: '0.88rem' }}>{rep.id}</strong>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span className="badge badge-info">
                          {t.statuses[rep.status] || rep.status}
                        </span>
                        <span
                          className={`badge ${
                            rep.isDemo ? 'badge-demo' : 'badge-citizen'
                          }`}
                        >
                          {rep.isDemo ? 'Demo' : 'Citizen-Reported'}
                        </span>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 600, marginBottom: 4 }}>
                      {t.categories[rep.category] || rep.category} · {rep.landmark}
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      {rep.description}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
