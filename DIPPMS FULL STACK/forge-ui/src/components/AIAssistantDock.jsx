import { useState, useMemo, useRef, useEffect } from 'react';
import { useAssets } from '../context/AssetsContext';
import { useAuth } from '../context/AuthContext';
import { urgencyLevel } from '../utils/portfolioUtils';
import { apiFetch } from '../api/client';
import './AIAssistantDock.css';

// A floating dock, always available, that answers portfolio questions.
// It first tries the real backend endpoint (/api/assistant/, which calls
// Claude with the account's live asset data as context). If that's not
// configured or the request fails, it falls back to a handful of canned
// answers computed locally from the same data — so the dock never feels
// broken even before ANTHROPIC_API_KEY is set on the backend.
export default function AIAssistantDock() {
  const { user } = useAuth();
  const { assets } = useAssets();
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState([]);
  const [asking, setAsking] = useState(false);
  const [customQuestion, setCustomQuestion] = useState('');
  const [notConfigured, setNotConfigured] = useState(false);
  const scrollRef = useRef(null);

  const insights = useMemo(() => {
    const critical = assets.filter((a) => ['critical', 'overdue'].includes(urgencyLevel(a.expiryDate)));
    const safe = assets.filter((a) => urgencyLevel(a.expiryDate) === 'safe');
    return { critical, safe, total: assets.length };
  }, [assets]);

  const prompts = [
    { label: 'What needs attention?', key: 'attention' },
    { label: 'Portfolio health', key: 'health' },
    { label: 'Next renewal', key: 'next' },
  ];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [log, asking]);

  if (!user) return null;

  const localAnswer = (key, question) => {
    if (key === 'attention') {
      return insights.critical.length === 0
        ? 'Nothing urgent — every tracked asset is outside its 30‑day renewal window.'
        : `${insights.critical.length} asset${insights.critical.length === 1 ? '' : 's'} ${insights.critical.length === 1 ? 'is' : 'are'} due or overdue for renewal: ${insights.critical.slice(0, 3).map((a) => a.title).join(', ')}${insights.critical.length > 3 ? ', …' : ''}.`;
    }
    if (key === 'health') {
      const pct = insights.total ? Math.round((insights.safe.length / insights.total) * 100) : 0;
      return `${pct}% of your ${insights.total} tracked assets are on track. ${insights.critical.length} need action this quarter.`;
    }
    if (key === 'next') {
      const sorted = [...assets].filter((a) => a.expiryDate).sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
      return sorted.length ? `${sorted[0].title} renews on ${sorted[0].expiryDate}.` : 'No renewal dates are on file yet.';
    }
    return "I can only answer quick-prompt questions right now — try one of the chips below, or ask again once the assistant is fully connected.";
  };

  const ask = async (question, key = null) => {
    setAsking(true);
    setLog((l) => [...l, { question, answer: null, id: Date.now() }]);

    let answer;
    try {
      const res = await apiFetch('/assistant/', {
        method: 'POST',
        body: JSON.stringify({ question }),
      });
      if (res.ok) {
        const data = await res.json();
        answer = data.answer;
        setNotConfigured(data.configured === false);
      } else {
        answer = localAnswer(key, question);
      }
    } catch {
      answer = localAnswer(key, question);
    }

    setLog((l) => {
      const copy = [...l];
      copy[copy.length - 1] = { ...copy[copy.length - 1], answer };
      return copy;
    });
    setAsking(false);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const q = customQuestion.trim();
    if (!q || asking) return;
    setCustomQuestion('');
    ask(q);
  };

  return (
    <div className={`ai-dock ${open ? 'ai-dock-open' : ''}`}>
      {open && (
        <div className="ai-dock-panel glass-panel aurora-edge is-active morph-in">
          <div className="ai-dock-header">
            <div className="ai-dock-avatar" aria-hidden="true">
              <span className="ai-dock-avatar-core" />
            </div>
            <div>
              <p className="ai-dock-title">Forge Assistant</p>
              <p className="ai-dock-subtitle">Live portfolio insight{user?.username ? ` · ${user.username}` : ''}</p>
            </div>
            <button className="ai-dock-close" onClick={() => setOpen(false)} aria-label="Close assistant">✕</button>
          </div>

          <div className="ai-dock-log" ref={scrollRef}>
            {log.length === 0 && (
              <p className="ai-dock-empty">Ask about deadlines, renewals, or portfolio health — answered from your live data.</p>
            )}
            {notConfigured && log.length > 0 && (
              <p className="ai-dock-notice">Running on quick answers — connect ANTHROPIC_API_KEY on the backend for full AI replies.</p>
            )}
            {log.map((entry) => (
              <div key={entry.id} className="ai-dock-entry">
                <p className="ai-dock-question">{entry.question}</p>
                {entry.answer === null ? (
                  <p className="ai-dock-answer ai-dock-answer-loading">
                    <span className="ai-dock-dot" /><span className="ai-dock-dot" /><span className="ai-dock-dot" />
                  </p>
                ) : (
                  <p className="ai-dock-answer">{entry.answer}</p>
                )}
              </div>
            ))}
          </div>

          <div className="ai-dock-prompts">
            {prompts.map((p) => (
              <button key={p.key} className="ai-dock-chip" disabled={asking} onClick={() => ask(p.label, p.key)}>
                {p.label}
              </button>
            ))}
          </div>

          <form className="ai-dock-input-row" onSubmit={handleCustomSubmit}>
            <input
              type="text"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              placeholder="Ask anything about your portfolio…"
              disabled={asking}
              aria-label="Ask the Forge assistant a question"
            />
            <button type="submit" disabled={asking || !customQuestion.trim()} aria-label="Send">↑</button>
          </form>
        </div>
      )}

      <button
        className="ai-dock-toggle"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close Forge assistant' : 'Open Forge assistant'}
        aria-expanded={open}
      >
        <span className="ai-dock-toggle-core" />
        <span className="ai-dock-toggle-ring" />
      </button>
    </div>
  );
}
