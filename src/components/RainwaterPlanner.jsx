import { useMemo, useState } from 'react';
import { CloudRain } from 'lucide-react';

const SURFACES = [
  { id: 'rcc', labelEn: 'RCC Concrete Terrace (0.85)', labelHi: 'RCC पक्की छत (0.85)', coeff: 0.85 },
  { id: 'metal', labelEn: 'Corrugated Metal / Sheet (0.90)', labelHi: 'धातु / टिन शीट (0.90)', coeff: 0.9 },
  { id: 'tiled', labelEn: 'Sloped Tiled Roof (0.75)', labelHi: 'खपरैल / टाइल छत (0.75)', coeff: 0.75 },
  { id: 'courtyard', labelEn: 'Paved Courtyard (0.65)', labelHi: 'पक्का आंगन (0.65)', coeff: 0.65 },
  { id: 'custom', labelEn: 'Custom Coefficient', labelHi: 'कस्टम गुणांक', coeff: 0.8 },
];

export function RainwaterPlanner({ t, language }) {
  const [area, setArea] = useState(1200);
  const [unit, setUnit] = useState('sqft'); // sqft | sqm
  const [rainfallMode, setRainfallMode] = useState('estimate'); // estimate | verified
  const [verifiedRainfallMm, setVerifiedRainfallMm] = useState(1280);
  const [surfaceId, setSurfaceId] = useState('rcc');
  const [customCoeff, setCustomCoeff] = useState(0.8);
  const [dailyDemandLitres, setDailyDemandLitres] = useState(500);

  const calc = useMemo(() => {
    const safeArea = Math.max(10, Number(area) || 0);
    const areaSqM = unit === 'sqft' ? safeArea * 0.092903 : safeArea;
    const rainfallMm =
      rainfallMode === 'estimate'
        ? 1350
        : Math.max(50, Math.min(4000, Number(verifiedRainfallMm) || 0));

    const surf = SURFACES.find((s) => s.id === surfaceId) || SURFACES[0];
    const coeff =
      surfaceId === 'custom'
        ? Math.max(0.3, Math.min(0.95, Number(customCoeff) || 0.8))
        : surf.coeff;

    const firstFlushEfficiency = 0.85; // accounts for first-flush diversion & filter loss
    const annualLitres = Math.round(
      areaSqM * rainfallMm * coeff * firstFlushEfficiency
    );
    const safeDemand = Math.max(50, Number(dailyDemandLitres) || 500);
    const daysCovered = Math.round(annualLitres / safeDemand);

    const suggestedTankLitres =
      annualLitres > 80000
        ? '10,000 L Sump + Borewell Recharge Pit'
        : annualLitres > 35000
        ? '5,000 L Storage Tank + Sand-Gravel Recharge Pit'
        : '2,000 L Modular Drum + Percolation Trench';

    return {
      areaSqM: areaSqM.toFixed(1),
      rainfallMm,
      coeff,
      firstFlushEfficiency,
      annualLitres,
      daysCovered,
      suggestedTankLitres,
    };
  }, [area, unit, rainfallMode, verifiedRainfallMm, surfaceId, customCoeff, dailyDemandLitres]);

  return (
    <section id="rainwater" className="section-block section-alt">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">{t.rainwater.kicker}</div>
            <h2 className="section-title">{t.rainwater.title}</h2>
            <p className="section-lead">{t.rainwater.lead}</p>
          </div>
        </div>

        <div className="grid-2">
          <div className="panel edge-glow">
            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="rwh-area">
                  {t.rainwater.areaLabel}
                </label>
                <input
                  id="rwh-area"
                  type="number"
                  min={10}
                  max={100000}
                  className="input"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="rwh-unit">
                  {language === 'hi' ? 'इकाई' : 'Unit'}
                </label>
                <select
                  id="rwh-unit"
                  className="select"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                >
                  <option value="sqft">{t.rainwater.unitSqFt}</option>
                  <option value="sqm">{t.rainwater.unitSqM}</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rwh-rain-mode">
                {t.rainwater.rainfallMode}
              </label>
              <select
                id="rwh-rain-mode"
                className="select"
                value={rainfallMode}
                onChange={(e) => setRainfallMode(e.target.value)}
              >
                <option value="estimate">{t.rainwater.modeEstimate}</option>
                <option value="verified">{t.rainwater.modeVerified}</option>
              </select>
            </div>

            {rainfallMode === 'verified' && (
              <div className="form-group">
                <label className="form-label" htmlFor="rwh-rain-mm">
                  {t.rainwater.rainfallMm}
                </label>
                <input
                  id="rwh-rain-mm"
                  type="number"
                  min={50}
                  max={4000}
                  className="input"
                  value={verifiedRainfallMm}
                  onChange={(e) => setVerifiedRainfallMm(e.target.value)}
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="rwh-surface">
                {t.rainwater.surfaceType}
              </label>
              <select
                id="rwh-surface"
                className="select"
                value={surfaceId}
                onChange={(e) => setSurfaceId(e.target.value)}
              >
                {SURFACES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {language === 'hi' ? s.labelHi : s.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {surfaceId === 'custom' && (
              <div className="form-group">
                <label className="form-label" htmlFor="rwh-custom-coeff">
                  {t.rainwater.customCoeff}
                </label>
                <input
                  id="rwh-custom-coeff"
                  type="number"
                  step="0.05"
                  min={0.3}
                  max={0.95}
                  className="input"
                  value={customCoeff}
                  onChange={(e) => setCustomCoeff(e.target.value)}
                />
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="rwh-demand">
                {t.rainwater.householdNeed}
              </label>
              <input
                id="rwh-demand"
                type="number"
                min={50}
                max={10000}
                className="input"
                value={dailyDemandLitres}
                onChange={(e) => setDailyDemandLitres(e.target.value)}
              />
            </div>
          </div>

          <div
            className="panel"
            style={{
              background: 'var(--navy-900)',
              color: '#F7F5F0',
              borderColor: 'var(--navy-800)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                marginBottom: 14,
              }}
            >
              <span
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: '#5EEAD4',
                }}
              >
                <CloudRain
                  size={16}
                  style={{ verticalAlign: 'text-bottom', marginRight: 6 }}
                />
                {t.rainwater.resultTitle}
              </span>
              <span
                className={`badge ${
                  rainfallMode === 'estimate' ? 'badge-warn' : 'badge-ok'
                }`}
              >
                {rainfallMode === 'estimate'
                  ? language === 'hi'
                    ? 'अनुमानित क्षेत्रीय औसत'
                    : 'Estimated Regional Avg'
                  : language === 'hi'
                  ? 'सत्यापित स्थानीय वर्षा'
                  : 'User-Entered Verified Gauge'}
              </span>
            </div>

            <div
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: 'clamp(2rem, 3.6vw, 2.9rem)',
                fontWeight: 700,
                lineHeight: 1.1,
                marginBottom: 4,
              }}
            >
              {calc.annualLitres.toLocaleString()} L
            </div>
            <div style={{ fontSize: '0.88rem', color: '#CBD5E1', marginBottom: 22 }}>
              {t.rainwater.litresPerYear}
            </div>

            <div className="grid-2" style={{ marginBottom: 20 }}>
              <div
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  padding: 14,
                  borderRadius: 10,
                }}
              >
                <div style={{ fontSize: '0.78rem', color: '#CBD5E1' }}>
                  {t.rainwater.daysCovered}
                </div>
                <strong style={{ fontSize: '1.35rem', color: '#5EEAD4' }}>
                  {calc.daysCovered} days
                </strong>
              </div>

              <div
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  padding: 14,
                  borderRadius: 10,
                }}
              >
                <div style={{ fontSize: '0.78rem', color: '#CBD5E1' }}>
                  {t.rainwater.tankRec}
                </div>
                <strong style={{ fontSize: '0.92rem' }}>{calc.suggestedTankLitres}</strong>
              </div>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.06)',
                padding: 14,
                borderRadius: 10,
                fontSize: '0.83rem',
                color: '#E2E8F0',
              }}
            >
              <strong style={{ display: 'block', marginBottom: 6 }}>
                {t.rainwater.formulaTitle}
              </strong>
              <div>
                {calc.areaSqM} m² × {calc.rainfallMm} mm × {calc.coeff} (runoff) ×{' '}
                {calc.firstFlushEfficiency} (first-flush &amp; filter factor) ={' '}
                <strong>{calc.annualLitres.toLocaleString()} litres</strong>
              </div>
              <p style={{ marginTop: 6, color: '#CBD5E1' }}>
                Note: 1 mm of rain on 1 m² equals 1 litre. A 15% loss factor accounts for
                first-flush roof wash and evaporation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
