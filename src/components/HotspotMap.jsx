import { useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';

// Bounding box for Jabalpur urban wards projection into SVG (0..640 x 0..400)
const LAT_MIN = 23.105;
const LAT_MAX = 23.225;
const LNG_MIN = 79.865;
const LNG_MAX = 80.01;

function projectPoint(lat, lng) {
  const x = ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * 560 + 40;
  const y = 360 - ((lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * 320;
  return { x: Math.round(x), y: Math.round(y) };
}

export function HotspotMap({
  t,
  language,
  localities,
  reports,
  onSelectLocalityForReport,
}) {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedLocId, setSelectedLocId] = useState('adhartal');

  const localityStats = useMemo(() => {
    const filtered = reports.filter(
      (r) => categoryFilter === 'all' || r.category === categoryFilter
    );
    return localities.map((loc) => {
      const list = filtered.filter((r) => r.localityId === loc.id);
      const active = list.filter((r) => r.status !== 'Resolved').length;
      const resolved = list.filter((r) => r.status === 'Resolved').length;
      const citizen = list.filter((r) => !r.isDemo).length;
      const coords = projectPoint(loc.lat, loc.lng);
      return {
        ...loc,
        ...coords,
        reports: list,
        total: list.length,
        active,
        resolved,
        citizen,
      };
    });
  }, [localities, reports, categoryFilter]);

  const activeLocality =
    localityStats.find((l) => l.id === selectedLocId) || localityStats[0];

  return (
    <section id="hotspots" className="section-block">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">{t.hotspots.kicker}</div>
            <h2 className="section-title">{t.hotspots.title}</h2>
            <p className="section-lead">{t.hotspots.lead}</p>
          </div>

          <div style={{ minWidth: 230 }}>
            <label htmlFor="hotspot-cat" className="form-label">
              {t.hotspots.filterCategory}
            </label>
            <select
              id="hotspot-cat"
              className="select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {Object.entries(t.categories).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="panel chunk-map-fade" style={{ padding: 16 }}>
            <svg
              viewBox="0 0 640 400"
              width="100%"
              role="img"
              aria-label="Interactive Jabalpur water problem hotspot map"
              style={{
                background: '#EEF4F3',
                borderRadius: 12,
                border: '1px solid var(--stone-200)',
              }}
            >
              {/* Subtle topographic ward grid */}
              <g stroke="#DCE6E4" strokeWidth="1">
                <line x1="0" y1="100" x2="640" y2="100" />
                <line x1="0" y1="200" x2="640" y2="200" />
                <line x1="0" y1="300" x2="640" y2="300" />
                <line x1="160" y1="0" x2="160" y2="400" />
                <line x1="320" y1="0" x2="320" y2="400" />
                <line x1="480" y1="0" x2="480" y2="400" />
              </g>

              {/* Narmada River stylized basin boundary (south-west sweep) */}
              <path
                d="M 20 352 Q 160 335 280 356 T 590 365"
                fill="none"
                stroke="#64B5C4"
                strokeWidth="10"
                strokeLinecap="round"
                opacity="0.55"
              />
              <text
                x="110"
                y="378"
                fontSize="11"
                fontWeight="600"
                fill="#185A6B"
              >
                Narmada Basin Corridor (Tilwara – Gwarighat)
              </text>

              {/* Locality Nodes */}
              {localityStats.map((loc) => {
                const isSelected = loc.id === activeLocality?.id;
                const hasActive = loc.active > 0;
                const fill =
                  loc.active >= 2
                    ? '#B91C1C'
                    : loc.active === 1
                    ? '#D97706'
                    : '#0D9488';

                return (
                  <g
                    key={loc.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedLocId(loc.id)}
                    tabIndex={0}
                    role="button"
                    aria-label={`${loc.name}: ${loc.active} active reports`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedLocId(loc.id);
                      }
                    }}
                  >
                    {hasActive && (
                      <circle
                        cx={loc.x}
                        cy={loc.y}
                        r={12}
                        fill={fill}
                        opacity="0.35"
                        className="pulse-ring"
                      />
                    )}
                    <circle
                      cx={loc.x}
                      cy={loc.y}
                      r={isSelected ? 12 : 9}
                      fill={fill}
                      stroke="#FFFFFF"
                      strokeWidth={isSelected ? 3 : 2}
                    />
                    {loc.total > 0 && (
                      <text
                        x={loc.x}
                        y={loc.y + 3.5}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="700"
                        fill="#FFFFFF"
                      >
                        {loc.total}
                      </text>
                    )}
                    <text
                      x={loc.x}
                      y={loc.y - 14}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight={isSelected ? '700' : '600'}
                      fill="#0B2545"
                    >
                      {language === 'hi' ? loc.nameHi : loc.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div
              style={{
                display: 'flex',
                gap: 16,
                flexWrap: 'wrap',
                marginTop: 12,
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
              }}
            >
              <span>
                <strong style={{ color: '#B91C1C' }}>●</strong> 2+ Active Issues
              </span>
              <span>
                <strong style={{ color: '#D97706' }}>●</strong> 1 Active Issue
              </span>
              <span>
                <strong style={{ color: '#0D9488' }}>●</strong> 0 Active Issues
              </span>
            </div>
            <p className="form-hint" style={{ marginTop: 6 }}>
              {t.hotspots.clickToPin}
            </p>
          </div>

          {activeLocality && (
            <div className="panel panel-stone">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 14,
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.25rem' }}>
                    {language === 'hi' ? activeLocality.nameHi : activeLocality.name}
                  </h3>
                  <div className="form-hint">
                    Lat {activeLocality.lat}, Lng {activeLocality.lng}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onSelectLocalityForReport(activeLocality.id)}
                >
                  <MapPin size={15} />
                  {t.hero.ctaReport}
                </button>
              </div>

              <div className="grid-2" style={{ marginBottom: 16 }}>
                <div
                  style={{
                    background: 'var(--surface)',
                    padding: 12,
                    borderRadius: 10,
                    border: '1px solid var(--stone-200)',
                  }}
                >
                  <div className="form-hint">{t.hotspots.activeIssues}</div>
                  <strong style={{ fontSize: '1.4rem', color: 'var(--navy-900)' }}>
                    {activeLocality.active}
                  </strong>
                </div>
                <div
                  style={{
                    background: 'var(--surface)',
                    padding: 12,
                    borderRadius: 10,
                    border: '1px solid var(--stone-200)',
                  }}
                >
                  <div className="form-hint">{t.hotspots.resolvedIssues}</div>
                  <strong style={{ fontSize: '1.4rem', color: 'var(--teal-700)' }}>
                    {activeLocality.resolved}
                  </strong>
                </div>
              </div>

              {activeLocality.reports.length === 0 ? (
                <p className="form-hint">
                  No reports recorded for this filter in {activeLocality.name}.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {activeLocality.reports.map((rep) => (
                    <div
                      key={rep.id}
                      style={{
                        background: 'var(--surface)',
                        padding: 12,
                        borderRadius: 10,
                        border: '1px solid var(--stone-200)',
                        fontSize: '0.85rem',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 8,
                          marginBottom: 4,
                        }}
                      >
                        <strong>{rep.id}</strong>
                        <span
                          className={`badge ${
                            rep.isDemo ? 'badge-demo' : 'badge-citizen'
                          }`}
                        >
                          {rep.isDemo ? 'Demo' : 'Citizen-Reported'}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600 }}>
                        {t.categories[rep.category]} · {rep.status}
                      </div>
                      <p style={{ color: 'var(--text-muted)', marginTop: 2 }}>
                        {rep.landmark}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
