import { ArrowRight, Bot, Droplets, MapPin } from 'lucide-react';

export function Hero({ t, summary, health, onJumpSection }) {
  return (
    <section id="top" className="hero-section">
      <div className="container hero-grid">
        <div>
          <div className="hero-eyebrow">
            <Droplets size={16} aria-hidden="true" />
            <span>{t.hero.eyebrow}</span>
          </div>

          <h1 className="hero-headline">{t.hero.headline}</h1>
          <p className="hero-sub">{t.hero.sub}</p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onJumpSection('report')}
            >
              {t.hero.ctaReport}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onJumpSection('supply')}
            >
              <MapPin size={17} aria-hidden="true" />
              {t.hero.ctaSupply}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onJumpSection('assistant')}
            >
              <Bot size={17} aria-hidden="true" />
              {t.hero.ctaAi}
            </button>
          </div>

          <div className="hero-facts">
            <div>
              <div className="hero-fact-val">{t.hero.fact1Val}</div>
              <div className="hero-fact-lbl">{t.hero.fact1Lbl}</div>
            </div>
            <div>
              <div className="hero-fact-val">{t.hero.fact2Val}</div>
              <div className="hero-fact-lbl">{t.hero.fact2Lbl}</div>
            </div>
            <div>
              <div className="hero-fact-val">{t.hero.fact3Val}</div>
              <div className="hero-fact-lbl">{t.hero.fact3Lbl}</div>
            </div>
          </div>
        </div>

        <aside className="hero-visual-panel" aria-label={t.hero.cardTitle}>
          <div className="hero-shape-morph" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: '#5EEAD4',
                  fontWeight: 700,
                }}
              >
                {t.hero.cardTitle}
              </span>
              <span className="badge badge-ok">
                {health?.aiConfigured ? 'Gemini Ready' : 'Fallback Mode'}
              </span>
            </div>

            <p style={{ fontSize: '0.88rem', color: '#CBD5E1', marginBottom: 20 }}>
              {t.hero.cardSub}
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  borderRadius: 10,
                  padding: 14,
                }}
              >
                <div style={{ fontSize: '1.55rem', fontWeight: 700 }}>
                  {summary?.activeCount ?? '—'}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#CBD5E1' }}>
                  {t.hero.cardActiveReports}
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  borderRadius: 10,
                  padding: 14,
                }}
              >
                <div style={{ fontSize: '1.55rem', fontWeight: 700, color: '#5EEAD4' }}>
                  {summary?.citizenCount ?? 0}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#CBD5E1' }}>
                  {t.hero.cardCitizenReports}
                </div>
              </div>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.06)',
                borderRadius: 10,
                padding: 14,
                fontSize: '0.82rem',
                color: '#E2E8F0',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{t.hero.cardDemoReports}</span>
                <strong>{summary?.demoCount ?? 4}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <span>{t.hero.cardStorage}</span>
                <strong style={{ textAlign: 'right' }}>
                  {health?.storage?.label || 'Checking...'}
                </strong>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
