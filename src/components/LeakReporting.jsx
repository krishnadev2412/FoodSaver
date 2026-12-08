import { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  CloudOff,
  FileText,
  Search,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  api,
  loadOfflineDrafts,
  saveOfflineDrafts,
} from '../utils/apiClient';

const CATEGORIES = [
  'pipeline_leakage',
  'overflowing_tank',
  'public_wastage',
  'damaged_infrastructure',
  'supply_disruption',
  'other',
];

function getStatusBadge(status) {
  if (status === 'Resolved') return 'badge badge-ok';
  if (status === 'In progress') return 'badge badge-warn';
  if (status === 'Under review') return 'badge badge-info';
  return 'badge badge-alert';
}

export function LeakReporting({
  t,
  language,
  localities,
  reports,
  prefillLocalityId,
  onReportSubmitted,
}) {
  const [category, setCategory] = useState('pipeline_leakage');
  const [localityId, setLocalityId] = useState(prefillLocalityId || 'adhartal');
  const [landmark, setLandmark] = useState('');
  const [description, setDescription] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState(null);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const [submitState, setSubmitState] = useState('idle'); // idle | submitting | done
  const [lastCreatedId, setLastCreatedId] = useState('');
  const [formError, setFormError] = useState('');

  const [drafts, setDrafts] = useState(() => loadOfflineDrafts());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [provenanceFilter, setProvenanceFilter] = useState('all');

  // Sync when user clicks a locality from HotspotMap
  const effectiveLocalityId =
    prefillLocalityId && prefillLocalityId !== localityId
      ? prefillLocalityId
      : localityId;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setFormError('');
    setAiSuggestion(null);
    if (!file) {
      setImageDataUrl(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFormError('Only JPEG, PNG, or WebP images are permitted.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFormError('Selected photo exceeds 2 MB limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageDataUrl(typeof reader.result === 'string' ? reader.result : null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzePhoto = async () => {
    if (!imageDataUrl) return;
    setAnalyzing(true);
    setFormError('');
    try {
      const res = await api.analyzeLeakPhoto({
        imageDataUrl,
        language,
      });
      setAiSuggestion(res);
      if (CATEGORIES.includes(res.suggestedCategory)) {
        setCategory(res.suggestedCategory);
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const saveDraft = () => {
    const draft = {
      draftId: `DRF-${Date.now().toString(36).toUpperCase()}`,
      category,
      localityId: effectiveLocalityId,
      landmark,
      description,
      imageDataUrl,
      savedAt: new Date().toISOString(),
    };
    const next = [draft, ...drafts].slice(0, 10);
    setDrafts(next);
    saveOfflineDrafts(next);
  };

  const removeDraft = (draftId) => {
    const next = drafts.filter((d) => d.draftId !== draftId);
    setDrafts(next);
    saveOfflineDrafts(next);
  };

  const submitPayload = async (payload, fromDraftId = null) => {
    setSubmitState('submitting');
    setFormError('');
    try {
      const res = await api.submitReport(payload);
      setSubmitState('done');
      setLastCreatedId(res.report.id);
      if (fromDraftId) {
        removeDraft(fromDraftId);
      } else {
        setLandmark('');
        setDescription('');
        setImageDataUrl(null);
        setAiSuggestion(null);
      }
      onReportSubmitted(res.report);
      setTimeout(() => setSubmitState('idle'), 2800);
    } catch (err) {
      setSubmitState('idle');
      if (!navigator.onLine || err.name === 'TypeError') {
        if (!fromDraftId) saveDraft();
        setFormError(
          'Network unavailable — your report was automatically preserved in Saved Offline Drafts.'
        );
      } else {
        setFormError(err.message);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const loc = localities.find((l) => l.id === effectiveLocalityId);
    await submitPayload({
      category,
      localityId: effectiveLocalityId,
      landmark,
      description,
      lat: loc?.lat,
      lng: loc?.lng,
      imageDataUrl,
      aiAssessment: aiSuggestion
        ? {
            suggestedCategory: aiSuggestion.suggestedCategory,
            summary: aiSuggestion.summary,
            mode: aiSuggestion.mode,
          }
        : null,
    });
  };

  const filteredReports = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (provenanceFilter === 'citizen' && r.isDemo) return false;
      if (provenanceFilter === 'demo' && !r.isDemo) return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.localityName.toLowerCase().includes(q) ||
        r.landmark.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
  }, [reports, searchTerm, statusFilter, provenanceFilter]);

  return (
    <section id="report" className="section-block section-alt">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">{t.report.kicker}</div>
            <h2 className="section-title">{t.report.title}</h2>
            <p className="section-lead">{t.report.lead}</p>
          </div>
        </div>

        <div className="grid-2">
          <div>
            <form className="panel edge-glow" onSubmit={handleSubmit}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: 16 }}>
                {t.report.formTitle}
              </h3>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="rep-category">
                    {t.report.category}
                  </label>
                  <select
                    id="rep-category"
                    className="select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {t.categories[c]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rep-locality">
                    {t.report.locality}
                  </label>
                  <select
                    id="rep-locality"
                    className="select"
                    value={effectiveLocalityId}
                    onChange={(e) => setLocalityId(e.target.value)}
                  >
                    {localities.map((l) => (
                      <option key={l.id} value={l.id}>
                        {language === 'hi' ? `${l.nameHi} (${l.name})` : l.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="rep-landmark">
                  {t.report.landmark}
                </label>
                <input
                  id="rep-landmark"
                  type="text"
                  className="input"
                  placeholder={t.report.landmarkPh}
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  maxLength={140}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="rep-desc">
                  {t.report.description}
                </label>
                <textarea
                  id="rep-desc"
                  className="textarea"
                  placeholder={t.report.descriptionPh}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  minLength={10}
                  maxLength={1000}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="rep-photo">
                  <Camera
                    size={15}
                    style={{ verticalAlign: 'text-bottom', marginRight: 6 }}
                  />
                  {t.report.photo}
                </label>
                <input
                  id="rep-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="input"
                  style={{ padding: 8 }}
                />
              </div>

              {imageDataUrl && (
                <div
                  style={{
                    marginBottom: 16,
                    padding: 12,
                    background: 'var(--stone-50)',
                    borderRadius: 10,
                    border: '1px solid var(--stone-200)',
                  }}
                >
                  <img
                    src={imageDataUrl}
                    alt="Uploaded water issue preview"
                    className="blur-up"
                    style={{
                      width: '100%',
                      maxHeight: 210,
                      objectFit: 'cover',
                      borderRadius: 8,
                      marginBottom: 10,
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-teal btn-sm"
                    disabled={analyzing}
                    onClick={handleAnalyzePhoto}
                  >
                    <Sparkles size={15} />
                    {analyzing ? t.report.analyzingPhoto : t.report.analyzePhoto}
                  </button>

                  {aiSuggestion && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: 10,
                        background: 'var(--surface)',
                        borderRadius: 8,
                        border: '1px solid rgba(13,148,136,0.35)',
                        fontSize: '0.84rem',
                      }}
                    >
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>
                        {t.report.aiSuggestionTitle}:{' '}
                        <span className="badge badge-info">
                          {t.categories[aiSuggestion.suggestedCategory]}
                        </span>
                      </div>
                      <p style={{ marginBottom: 4 }}>{aiSuggestion.summary}</p>
                      <p className="form-hint">{aiSuggestion.disclaimer}</p>
                    </div>
                  )}
                </div>
              )}

              {formError && (
                <p
                  role="alert"
                  style={{
                    color: 'var(--status-alert-fg)',
                    fontSize: '0.88rem',
                    marginBottom: 12,
                  }}
                >
                  {formError}
                </p>
              )}

              {lastCreatedId && (
                <div
                  role="status"
                  style={{
                    background: 'var(--status-ok-bg)',
                    color: 'var(--status-ok-fg)',
                    padding: '10px 14px',
                    borderRadius: 8,
                    marginBottom: 12,
                    fontSize: '0.88rem',
                    fontWeight: 600,
                  }}
                >
                  Reference ID: <strong>{lastCreatedId}</strong> — saved and visible in tracker.
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitState === 'submitting'}
                >
                  {submitState === 'submitting' ? (
                    <>
                      <span className="spinner-circle" aria-hidden="true" />
                      {t.report.submittingBtn}
                    </>
                  ) : submitState === 'done' ? (
                    <>
                      <Check size={17} className="check-pop" />
                      {t.report.submittedBtn}
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      {t.report.submitBtn}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={saveDraft}
                  disabled={!description.trim() && !landmark.trim()}
                >
                  <CloudOff size={16} />
                  {t.report.saveDraftBtn}
                </button>
              </div>
            </form>

            {drafts.length > 0 && (
              <div className="panel panel-stone" style={{ marginTop: 18 }}>
                <h4 style={{ fontSize: '0.98rem', marginBottom: 10 }}>
                  {t.report.draftsTitle} ({drafts.length})
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {drafts.map((d) => (
                    <div
                      key={d.draftId}
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--stone-200)',
                        borderRadius: 8,
                        padding: 10,
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 10,
                        alignItems: 'center',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ fontSize: '0.82rem' }}>
                        <strong>{t.categories[d.category]}</strong> · {d.localityId}
                        <div className="form-hint">
                          {d.description.slice(0, 60) || d.landmark || 'Draft'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-teal btn-sm"
                          onClick={() => submitPayload(d, d.draftId)}
                        >
                          {t.report.retryDraft}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => removeDraft(d.draftId)}
                          aria-label={t.report.deleteDraft}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="panel">
            <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>
              <FileText
                size={18}
                style={{ verticalAlign: 'text-bottom', marginRight: 7, color: 'var(--teal-700)' }}
              />
              {t.report.trackerTitle}
            </h3>

            <div className="form-group">
              <label htmlFor="track-search" className="sr-only">
                {t.report.trackSearchPh}
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                />
                <input
                  id="track-search"
                  type="search"
                  className="input"
                  style={{ paddingLeft: 36 }}
                  placeholder={t.report.trackSearchPh}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row-2" style={{ marginBottom: 16 }}>
              <select
                aria-label={t.report.allStatuses}
                className="select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">{t.report.allStatuses}</option>
                {Object.keys(t.statuses).map((st) => (
                  <option key={st} value={st}>
                    {t.statuses[st]}
                  </option>
                ))}
              </select>

              <select
                aria-label={t.report.allProvenance}
                className="select"
                value={provenanceFilter}
                onChange={(e) => setProvenanceFilter(e.target.value)}
              >
                <option value="all">{t.report.allProvenance}</option>
                <option value="citizen">{t.report.citizenOnly}</option>
                <option value="demo">{t.report.demoOnly}</option>
              </select>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                maxHeight: 540,
                overflowY: 'auto',
                paddingRight: 4,
              }}
            >
              {filteredReports.length === 0 ? (
                <p className="form-hint">No matching reports found.</p>
              ) : (
                filteredReports.map((rep) => (
                  <article
                    key={rep.id}
                    style={{
                      border: '1px solid var(--stone-200)',
                      borderRadius: 10,
                      padding: 13,
                      background: rep.isDemo ? 'var(--stone-50)' : 'var(--surface)',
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
                      <strong style={{ fontSize: '0.9rem', color: 'var(--navy-900)' }}>
                        {rep.id}
                      </strong>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span className={getStatusBadge(rep.status)}>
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
                      {t.categories[rep.category] || rep.category} · {rep.localityName}
                    </div>
                    <p style={{ fontSize: '0.84rem', marginBottom: 6 }}>
                      {rep.description}
                    </p>
                    {rep.imageDataUrl && (
                      <img
                        src={rep.imageDataUrl}
                        alt={`Evidence for ${rep.id}`}
                        style={{
                          width: 110,
                          height: 70,
                          objectFit: 'cover',
                          borderRadius: 6,
                          marginBottom: 6,
                        }}
                      />
                    )}
                    {rep.coordinatorNote && (
                      <div
                        style={{
                          fontSize: '0.8rem',
                          background: 'var(--teal-50)',
                          padding: '6px 9px',
                          borderRadius: 6,
                          color: 'var(--teal-700)',
                        }}
                      >
                        <strong>Coordinator Note:</strong> {rep.coordinatorNote}
                      </div>
                    )}
                    <div className="form-hint" style={{ marginTop: 4 }}>
                      {rep.landmark} · {new Date(rep.createdAt).toLocaleString()}
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
