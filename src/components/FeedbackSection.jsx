import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { api } from '../utils/apiClient';

export function FeedbackSection({ t, localities, feedbackList, onFeedbackAdded }) {
  const [author, setAuthor] = useState('');
  const [localityId, setLocalityId] = useState('civil-lines');
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.submitFeedback({ author, localityId, comment });
      setAuthor('');
      setComment('');
      onFeedbackAdded(res.entry);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section-block section-alt">
      <div className="container">
        <div className="grid-2">
          <div>
            <h2 className="section-title" style={{ marginBottom: 8 }}>
              <MessageSquare
                size={22}
                style={{ verticalAlign: 'text-bottom', marginRight: 8, color: 'var(--teal-700)' }}
              />
              {t.feedback.title}
            </h2>
            {feedbackList.length === 0 ? (
              <p className="panel panel-stone" style={{ color: 'var(--text-muted)' }}>
                {t.feedback.empty}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {feedbackList.map((item) => (
                  <article key={item.id} className="panel panel-stone" style={{ padding: 14 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {item.author} · <span className="form-hint">{item.localityName}</span>
                    </div>
                    <p style={{ fontSize: '0.88rem', marginTop: 4 }}>{item.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <form className="panel" onSubmit={handleSubmit}>
            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="fb-author">
                  {t.feedback.authorLabel}
                </label>
                <input
                  id="fb-author"
                  type="text"
                  className="input"
                  placeholder={t.feedback.authorPh}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  maxLength={60}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="fb-loc">
                  {t.feedback.localityLabel}
                </label>
                <select
                  id="fb-loc"
                  className="select"
                  value={localityId}
                  onChange={(e) => setLocalityId(e.target.value)}
                >
                  {localities.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fb-comment">
                {t.feedback.commentLabel}
              </label>
              <textarea
                id="fb-comment"
                className="textarea"
                placeholder={t.feedback.commentPh}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                minLength={8}
                maxLength={500}
                required
              />
            </div>

            {error && (
              <p style={{ color: 'var(--status-alert-fg)', fontSize: '0.85rem', marginBottom: 10 }}>
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-outline" disabled={busy}>
              {t.feedback.submit}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
