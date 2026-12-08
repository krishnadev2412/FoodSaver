export function Footer({ t, onOpenLegal }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 24,
            flexWrap: 'wrap',
            marginBottom: 24,
          }}
        >
          <div style={{ maxWidth: 460 }}>
            <strong style={{ fontSize: '1.15rem', color: '#FFFFFF' }}>
              Project AquaGrid · Jabalpur
            </strong>
            <p style={{ fontSize: '0.86rem', color: '#BAC8D9', marginTop: 6 }}>
              Civic water security, household conservation intelligence, and rainwater
              harvesting planning for Jabalpur, Madhya Pradesh. Demonstration baseline data
              is separated from citizen-submitted records.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.86rem' }}>
            <button
              type="button"
              style={{ color: '#8EE3D8', textDecoration: 'underline' }}
              onClick={() => onOpenLegal('privacy')}
            >
              {t.legal.privacy}
            </button>
            <button
              type="button"
              style={{ color: '#8EE3D8', textDecoration: 'underline' }}
              onClick={() => onOpenLegal('terms')}
            >
              {t.legal.terms}
            </button>
            <button
              type="button"
              style={{ color: '#8EE3D8', textDecoration: 'underline' }}
              onClick={() => onOpenLegal('cookies')}
            >
              {t.legal.cookies}
            </button>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: 16,
            fontSize: '0.8rem',
            color: '#9CB0C9',
          }}
        >
          © {new Date().getFullYear()} Project AquaGrid Prototype. Built for Jabalpur Water
          Security &amp; Resource Management Challenge.
        </div>
      </div>
    </footer>
  );
}
