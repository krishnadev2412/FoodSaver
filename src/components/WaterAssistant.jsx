import { useState } from 'react';
import { Bot, RotateCcw, Send, Sparkles } from 'lucide-react';
import { api } from '../utils/apiClient';

function cleanInlineLatex(str) {
  return str
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\$([^$\n]+)\$/g, '$1')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\mathbf\{([^}]*)\}/g, '$1')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\approx/g, '≈')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥');
}

function renderFormattedReply(text) {
  return String(text || '')
    .split('\n')
    .map((line, lineIdx) => {
      let cleaned = cleanInlineLatex(line)
        .replace(/^#{1,4}\s*/, '')
        .replace(/^\*\s+/, '• ')
        .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1$2');
      const parts = cleaned.split(/(\*\*[^*]+\*\*)/g);
      return (
        <span key={lineIdx} style={{ display: 'block', minHeight: cleaned ? undefined : 8 }}>
          {parts.map((part, pIdx) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={pIdx}>{part.slice(2, -2)}</strong>
            ) : (
              part
            )
          )}
        </span>
      );
    });
}

export function WaterAssistant({ t, language }) {
  const starterChips =
    language === 'hi'
      ? [
          '1,200 वर्ग फीट छत से कितना वर्षा जल मिल सकता है?',
          'घर में छिपे पानी के रिसाव की जांच कैसे करें?',
          'RO के बेकार पानी का उपयोग कैसे करें?',
        ]
      : [
          'How much rainwater can a 1,200 sq ft Jabalpur roof harvest?',
          'How do I check for hidden household water leaks?',
          'Practical ways to cut daily water use below 135 LPCD?',
        ];

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendPrompt = async (textToSend) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    const userMsg = { role: 'user', text: clean };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const res = await api.askAssistant({
        message: clean,
        history: messages.slice(-6),
        language,
      });
      setMessages([
        ...nextHistory,
        {
          role: 'model',
          text: res.reply,
          mode: res.mode,
          followUps: res.followUps || [],
        },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="assistant" className="section-block">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">{t.assistant.kicker}</div>
            <h2 className="section-title">{t.assistant.title}</h2>
            <p className="section-lead">{t.assistant.lead}</p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setMessages([]);
                setError('');
              }}
            >
              <RotateCcw size={15} />
              {t.assistant.clear}
            </button>
          )}
        </div>

        <div className="panel edge-glow" style={{ maxWidth: 920 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 18,
            }}
          >
            {starterChips.map((chip) => (
              <button
                key={chip}
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => sendPrompt(chip)}
                disabled={loading}
              >
                <Sparkles size={14} style={{ color: 'var(--teal-700)' }} />
                {chip}
              </button>
            ))}
          </div>

          <div
            aria-live="polite"
            style={{
              background: 'var(--stone-50)',
              border: '1px solid var(--stone-200)',
              borderRadius: 12,
              padding: 16,
              minHeight: 240,
              maxHeight: 420,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              marginBottom: 16,
            }}
          >
            {messages.length === 0 ? (
              <div
                style={{
                  margin: 'auto',
                  textAlign: 'center',
                  maxWidth: 460,
                  color: 'var(--text-muted)',
                  fontSize: '0.92rem',
                }}
              >
                <Bot
                  size={28}
                  style={{ color: 'var(--teal-700)', marginBottom: 8 }}
                />
                <p>
                  {language === 'hi'
                    ? 'जल संरक्षण, घरेलू बचत, वर्षा जल संचयन या रिसाव रोकथाम से जुड़ा कोई भी प्रश्न पूछें।'
                    : 'Ask any question on water conservation, rainwater harvesting, household savings, or leak prevention.'}
                </p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '86%',
                    background:
                      msg.role === 'user' ? 'var(--navy-900)' : 'var(--surface)',
                    color: msg.role === 'user' ? '#ffffff' : 'var(--text-strong)',
                    border:
                      msg.role === 'user' ? 'none' : '1px solid var(--stone-200)',
                    borderRadius: 12,
                    padding: '10px 14px',
                    fontSize: '0.92rem',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {msg.role === 'model' ? renderFormattedReply(msg.text) : msg.text}
                  {msg.role === 'model' && (
                    <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span className="badge badge-demo">
                        {msg.mode === 'gemini' ? 'Gemini AI' : 'Offline Water Guide'}
                      </span>
                      {(msg.followUps || []).map((fu) => (
                        <button
                          key={fu}
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{
                            border: '1px solid var(--stone-200)',
                            minHeight: 28,
                            fontSize: '0.78rem',
                          }}
                          onClick={() => sendPrompt(fu)}
                        >
                          {fu}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  background: 'var(--surface)',
                  border: '1px solid var(--stone-200)',
                  borderRadius: 12,
                  padding: '8px 14px',
                }}
                aria-label="Assistant is typing"
              >
                <div className="typing-dots">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>

          {error && (
            <p
              role="alert"
              style={{
                color: 'var(--status-alert-fg)',
                fontSize: '0.86rem',
                marginBottom: 10,
              }}
            >
              {error}
            </p>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
          >
            <label htmlFor="ai-chat-input" className="sr-only">
              {t.assistant.placeholder}
            </label>
            <input
              id="ai-chat-input"
              type="text"
              className="input"
              style={{ flex: '1 1 260px' }}
              placeholder={t.assistant.placeholder}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1500}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || input.trim().length < 2}
            >
              <Send size={16} />
              {t.assistant.send}
            </button>
          </form>

          <p className="form-hint" style={{ marginTop: 10 }}>
            {t.assistant.disclaimer}
          </p>
        </div>
      </div>
    </section>
  );
}
