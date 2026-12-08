import { X } from 'lucide-react';

export function LegalModal({ type, onClose }) {
  if (!type) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Legal and Privacy Information"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 150,
        background: 'rgba(7, 25, 48, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="panel"
        style={{ maxWidth: 680, width: '100%', maxHeight: '85vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
          }}
        >
          <h2 style={{ fontSize: '1.25rem' }}>
            {type === 'privacy'
              ? 'Privacy Policy & Data Protection (India DPDP Act 2023 Context)'
              : type === 'terms'
              ? 'Terms of Use'
              : 'Local Storage, Cookies & Third-Party Disclosures'}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close legal dialog"
          >
            <X size={20} />
          </button>
        </div>

        {type === 'privacy' && (
          <div style={{ display: 'grid', gap: 10, fontSize: '0.9rem' }}>
            <p>
              <strong>Data Minimization:</strong> AquaGrid is designed for civic water
              reporting without mandatory citizen accounts, phone numbers, or Aadhaar/ID
              collection.
            </p>
            <p>
              <strong>What You Submit:</strong> Leakage descriptions, selected Jabalpur
              locality/landmarks, optional issue photographs (max 2 MB), household water
              usage logs, and optional feedback aliases. Please avoid uploading faces,
              vehicle number plates, or private documents in leak photos.
            </p>
            <p>
              <strong>Purpose &amp; Retention:</strong> Submitted reports and usage entries
              are stored solely to display hotspot tracking, calculate usage trends, and
              demonstrate coordinator triage. User-logged usage records can be deleted
              directly from the Usage section.
            </p>
            <p>
              <strong>Indian DPDP Act 2023 Note:</strong> While AquaGrid follows core
              principles of purpose limitation, notice, and data minimization aligned with
              the Digital Personal Data Protection Act, 2023, any production municipal
              deployment requires formal legal counsel review, appointed Data Fiduciary
              grievance contact details, and notified rule compliance.
            </p>
          </div>
        )}

        {type === 'terms' && (
          <div style={{ display: 'grid', gap: 10, fontSize: '0.9rem' }}>
            <p>
              <strong>No Official Municipal Affiliation:</strong> Project AquaGrid is an
              independent hackathon prototype for Jabalpur. It does not represent Jabalpur
              Municipal Corporation (JMC) or PHED, and baseline schedules are clearly
              labelled as demonstration data.
            </p>
            <p>
              <strong>AI Guidance Disclaimer:</strong> Both the AI Water Assistant and Smart
              Leak Detection Assistant provide automated suggestions powered by Google
              Gemini. They are not verified engineering inspections or official emergency
              instructions.
            </p>
            <p>
              <strong>Acceptable Use:</strong> Do not submit false emergency reports,
              abusive content, or unauthorized personal data of third parties.
            </p>
          </div>
        )}

        {type === 'cookies' && (
          <div style={{ display: 'grid', gap: 10, fontSize: '0.9rem' }}>
            <p>
              <strong>Essential Storage Only:</strong> AquaGrid uses zero advertising or
              tracking cookies. An <code>HttpOnly</code> HMAC-signed session cookie is set
              only when a coordinator signs into the Coordinator Portal.
            </p>
            <p>
              <strong>Browser LocalStorage:</strong> Used locally on your device solely for
              saving incomplete offline report drafts, language preference, and anonymous
              locality alert tokens.
            </p>
            <p>
              <strong>Third-Party Services:</strong> When you invoke the AI Water Assistant
              or photo leak analysis, your prompt or uploaded image is transmitted securely
              via server-side API routes to Google’s Gemini API.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
