import { useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, Droplet, Trash2 } from 'lucide-react';

export function UsageAnalysis({
  t,
  language,
  localities,
  logs,
  onAddUsage,
  onDeleteUsage,
}) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [localityId, setLocalityId] = useState('civil-lines');
  const [householdSize, setHouseholdSize] = useState(4);
  const [drinkingCooking, setDrinkingCooking] = useState(45);
  const [bathing, setBathing] = useState(160);
  const [laundry, setLaundry] = useState(95);
  const [kitchenCleaning, setKitchenCleaning] = useState(80);
  const [outdoorGarden, setOutdoorGarden] = useState(35);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const recentLogs = useMemo(() => logs.slice(0, 7).reverse(), [logs]);

  const metrics = useMemo(() => {
    if (logs.length === 0) {
      return {
        avgDaily: 0,
        avgLpcd: 0,
        weeklyTotal: 0,
        deltaPct: 0,
        highestCategory: 'bathing',
      };
    }
    const latest7 = logs.slice(0, 7);
    const prev7 = logs.slice(7, 14);
    const sum7 = latest7.reduce((acc, l) => acc + l.totalLitres, 0);
    const avgDaily = Math.round(sum7 / latest7.length);
    const avgMembers =
      latest7.reduce((acc, l) => acc + (l.householdSize || 4), 0) / latest7.length;
    const avgLpcd = Math.round(avgDaily / Math.max(1, avgMembers));

    const prevAvg =
      prev7.length > 0
        ? prev7.reduce((acc, l) => acc + l.totalLitres, 0) / prev7.length
        : avgDaily;
    const deltaPct = prevAvg
      ? Math.round(((avgDaily - prevAvg) / prevAvg) * 100)
      : 0;

    const totals = {
      bathing: latest7.reduce((a, l) => a + l.bathing, 0),
      laundry: latest7.reduce((a, l) => a + l.laundry, 0),
      kitchenCleaning: latest7.reduce((a, l) => a + l.kitchenCleaning, 0),
      outdoorGarden: latest7.reduce((a, l) => a + l.outdoorGarden, 0),
      drinkingCooking: latest7.reduce((a, l) => a + l.drinkingCooking, 0),
    };
    const highestCategory = Object.entries(totals).sort((a, b) => b[1] - a[1])[0][0];

    return {
      avgDaily,
      avgLpcd,
      weeklyTotal: sum7,
      deltaPct,
      highestCategory,
    };
  }, [logs]);

  const recommendations = useMemo(() => {
    const isHi = language === 'hi';
    const items = [];

    if (metrics.highestCategory === 'bathing' || metrics.avgLpcd > 135) {
      items.push({
        title: isHi
          ? 'बाथिंग व नल प्रवाह नियंत्रण (एरेटर + बाल्टी)'
          : 'Retrofit tap aerators & shorten shower duration',
        saving: isHi ? '~900–1,400 लीटर/माह बचत' : 'Est. 900–1,400 L/month saved',
        why: isHi
          ? 'आपके लॉग में नहाने व व्यक्तिगत उपयोग की हिस्सेदारी सबसे अधिक है। 6 LPM एरेटर और बाल्टी उपयोग से 35% तक बचत संभव है।'
          : 'Bathing is your highest consumption driver. Low-flow aerators (6 LPM) and bucket bathing cut usage by up to 35%.',
      });
    }

    if (metrics.highestCategory === 'laundry' || logs[0]?.laundry > 100) {
      items.push({
        title: isHi
          ? 'वॉशिंग मशीन केवल फुल लोड पर चलाएं'
          : 'Consolidate laundry to full-load cycles',
        saving: isHi ? '~600 लीटर/माह बचत' : 'Est. 600 L/month saved',
        why: isHi
          ? 'आधे लोड के बजाय सप्ताह में 3–4 पूर्ण लोड चलाने से प्रति सप्ताह 150+ लीटर पानी बचता है।'
          : 'Running full loads instead of frequent half-loads saves 150+ litres weekly and reduces detergent runoff.',
      });
    }

    items.push({
      title: isHi
        ? 'RO रिजेक्ट पानी का घरेलू पुनर्चक्रण'
        : 'Capture RO reject water for mopping & plants',
      saving: isHi ? '~450–750 लीटर/माह बचत' : 'Est. 450–750 L/month saved',
      why: isHi
        ? 'RO प्यूरीफायर प्रति 1 लीटर शुद्ध पानी पर 2–3 लीटर पानी बहाते हैं। इसे बाल्टी में इकट्ठा कर पोंछा व बर्तन पूर्व-धोने में उपयोग करें।'
        : 'Domestic RO units reject 2–3 L per litre purified. Diverting the reject tube to a storage drum replaces fresh tap water for floor mopping.',
    });

    items.push({
      title: isHi
        ? 'छत वर्षा जल से भूजल रिचार्ज (जबलपुर मानसून)'
        : 'Channel monsoon roof runoff to borewell recharge',
      saving: isHi
        ? 'मानसून में 50,000+ लीटर संभावित'
        : '50,000+ L potential per monsoon',
      why: isHi
        ? 'जबलपुर की अच्छी मानसून वर्षा का लाभ उठाकर गर्मियों में बोरवेल स्तर सुरक्षित रखें।'
        : 'Pre-monsoon gutter cleaning and a simple sand-gravel recharge pit protects summer borewell yield.',
    });

    return items;
  }, [language, metrics.highestCategory, metrics.avgLpcd, logs]);

  const maxChartLitres = Math.max(
    150,
    ...recentLogs.map((l) => l.totalLitres)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      await onAddUsage({
        date,
        localityId,
        householdSize: Number(householdSize),
        drinkingCooking: Number(drinkingCooking),
        bathing: Number(bathing),
        laundry: Number(laundry),
        kitchenCleaning: Number(kitchenCleaning),
        outdoorGarden: Number(outdoorGarden),
      });
      setFeedback(t.usage.savedSuccess);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="usage" className="section-block">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">{t.usage.kicker}</div>
            <h2 className="section-title">{t.usage.title}</h2>
            <p className="section-lead">{t.usage.lead}</p>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 32 }}>
          <form className="panel edge-glow" onSubmit={handleSubmit}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: 16 }}>
              {t.usage.logTitle}
            </h3>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="usage-date">
                  {t.usage.date}
                </label>
                <input
                  id="usage-date"
                  type="date"
                  className="input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="usage-locality">
                  {t.usage.locality}
                </label>
                <select
                  id="usage-locality"
                  className="select"
                  value={localityId}
                  onChange={(e) => setLocalityId(e.target.value)}
                >
                  {localities.map((l) => (
                    <option key={l.id} value={l.id}>
                      {language === 'hi' ? l.nameHi : l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="usage-size">
                  {t.usage.householdSize}
                </label>
                <input
                  id="usage-size"
                  type="number"
                  min={1}
                  max={20}
                  className="input"
                  value={householdSize}
                  onChange={(e) => setHouseholdSize(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="usage-drink">
                  {t.usage.drinkingCooking}
                </label>
                <input
                  id="usage-drink"
                  type="number"
                  min={0}
                  max={1000}
                  className="input"
                  value={drinkingCooking}
                  onChange={(e) => setDrinkingCooking(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="usage-bath">
                  {t.usage.bathing}
                </label>
                <input
                  id="usage-bath"
                  type="number"
                  min={0}
                  max={2500}
                  className="input"
                  value={bathing}
                  onChange={(e) => setBathing(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="usage-laundry">
                  {t.usage.laundry}
                </label>
                <input
                  id="usage-laundry"
                  type="number"
                  min={0}
                  max={2000}
                  className="input"
                  value={laundry}
                  onChange={(e) => setLaundry(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="usage-kitchen">
                  {t.usage.kitchenCleaning}
                </label>
                <input
                  id="usage-kitchen"
                  type="number"
                  min={0}
                  max={1500}
                  className="input"
                  value={kitchenCleaning}
                  onChange={(e) => setKitchenCleaning(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="usage-outdoor">
                  {t.usage.outdoorGarden}
                </label>
                <input
                  id="usage-outdoor"
                  type="number"
                  min={0}
                  max={2000}
                  className="input"
                  value={outdoorGarden}
                  onChange={(e) => setOutdoorGarden(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p style={{ color: 'var(--status-alert-fg)', marginBottom: 12, fontSize: '0.88rem' }}>
                {error}
              </p>
            )}
            {feedback && (
              <p
                style={{
                  color: 'var(--status-ok-fg)',
                  marginBottom: 12,
                  fontSize: '0.88rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <CheckCircle2 size={16} />
                {feedback}
              </p>
            )}

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Droplet size={17} />
              {saving ? t.usage.saving : t.usage.saveUsage}
            </button>
          </form>

          <div className="panel">
            <h3 style={{ fontSize: '1.15rem', marginBottom: 16 }}>
              <BarChart3
                size={18}
                style={{ verticalAlign: 'text-bottom', marginRight: 8, color: 'var(--teal-700)' }}
              />
              {t.usage.periodComparison}
            </h3>

            <div className="grid-3" style={{ marginBottom: 22 }}>
              <div className="panel-stone" style={{ padding: 14, borderRadius: 10 }}>
                <div className="form-hint">{t.usage.perCapita}</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                  {metrics.avgLpcd} L
                </div>
                <span
                  className={`badge ${
                    metrics.avgLpcd <= 135 ? 'badge-ok' : 'badge-warn'
                  }`}
                >
                  {metrics.avgLpcd <= 135 ? 'Within 135 LPCD' : 'Above 135 LPCD'}
                </span>
              </div>

              <div className="panel-stone" style={{ padding: 14, borderRadius: 10 }}>
                <div className="form-hint">{t.usage.weeklyTotal}</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                  {metrics.weeklyTotal.toLocaleString()} L
                </div>
                <span className="form-hint">
                  Avg {metrics.avgDaily} L/day
                </span>
              </div>

              <div className="panel-stone" style={{ padding: 14, borderRadius: 10 }}>
                <div className="form-hint">{t.usage.benchmark}</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--teal-700)' }}>
                  135 L
                </div>
                <span className="form-hint">CPHEEO urban ref.</span>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                  fontSize: '0.86rem',
                  fontWeight: 600,
                }}
              >
                <span>{t.usage.trendTitle}</span>
                <span style={{ color: 'var(--text-muted)' }}>
                  Last {recentLogs.length} entries
                </span>
              </div>

              <svg
                viewBox="0 0 560 190"
                width="100%"
                height="190"
                role="img"
                aria-label={t.usage.trendTitle}
                style={{ background: 'var(--stone-50)', borderRadius: 10, padding: 8 }}
              >
                {recentLogs.map((entry, idx) => {
                  const barW = 44;
                  const gap = 28;
                  const x = 28 + idx * (barW + gap);
                  const h = Math.max(12, Math.round((entry.totalLitres / maxChartLitres) * 120));
                  const y = 148 - h;
                  const fill = entry.isDemo ? '#64748B' : '#0D9488';
                  return (
                    <g key={entry.id}>
                      <rect x={x} y={y} width={barW} height={h} rx={5} fill={fill} />
                      <text
                        x={x + barW / 2}
                        y={y - 6}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="600"
                        fill="#0B2545"
                      >
                        {entry.totalLitres}
                      </text>
                      <text
                        x={x + barW / 2}
                        y={168}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#5B6B80"
                      >
                        {entry.date.slice(5)}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div style={{ display: 'flex', gap: 14, marginTop: 8, fontSize: '0.78rem' }}>
                <span>
                  <strong style={{ color: '#0D9488' }}>■</strong> User-Logged
                </span>
                <span>
                  <strong style={{ color: '#64748B' }}>■</strong> Demonstration Baseline
                </span>
              </div>
            </div>

            {logs.some((l) => !l.isDemo) && (
              <div style={{ marginTop: 12 }}>
                <div className="form-hint" style={{ marginBottom: 6 }}>
                  Recent User-Logged Entries
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {logs
                    .filter((l) => !l.isDemo)
                    .slice(0, 3)
                    .map((l) => (
                      <div
                        key={l.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '6px 10px',
                          background: 'var(--teal-50)',
                          borderRadius: 8,
                          fontSize: '0.84rem',
                        }}
                      >
                        <span>
                          <strong>{l.date}</strong> · {l.totalLitres} L ({l.householdSize} pax)
                        </span>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => onDeleteUsage(l.id)}
                          aria-label={`Delete usage entry ${l.date}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="section-kicker">{t.usage.conservationKicker}</div>
          <h3 style={{ fontSize: '1.35rem', marginBottom: 16 }}>
            {t.usage.conservationTitle}
          </h3>
          <div className="grid-2">
            {recommendations.map((rec) => (
              <article key={rec.title} className="panel panel-stone">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                    marginBottom: 8,
                  }}
                >
                  <h4 style={{ fontSize: '1rem' }}>{rec.title}</h4>
                  <span className="badge badge-ok">{rec.saving}</span>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-body)' }}>
                  {rec.why}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
