import { useEffect, useState } from 'react';
import './HowItWorksModal.css';

// Animated in-app "walkthrough" that plays like a short explainer video —
// auto-advancing slides with play/pause/skip, no actual video file needed.
// Structured as Problem -> Objective -> Solution, contrasting manual
// spreadsheet/email tracking against Forge's automated flow.
const SLIDES = [
  {
    tag: 'The problem',
    title: 'IP portfolios get tracked in spreadsheets and inboxes',
    body: "Renewal dates live in someone's calendar reminders. Documents get emailed around. A missed trademark deadline can mean losing the mark entirely.",
    visual: 'problem',
  },
  {
    tag: 'The problem',
    title: 'Manual maintenance doesn\u2019t scale',
    body: 'One person checking a spreadsheet every Monday works for 10 assets. It breaks down at 100 — across jurisdictions, owners, and renewal cycles.',
    visual: 'manual',
  },
  {
    tag: 'Our objective',
    title: 'One system of record, zero missed deadlines',
    body: 'Forge exists to put every patent, trademark, copyright, and other IP asset in one place — with renewal risk visible before it becomes urgent.',
    visual: 'objective',
  },
  {
    tag: 'Our solution',
    title: 'Upload once, Forge tracks the rest',
    body: 'Add an asset with its expiry date. Forge surfaces what needs attention, sorted by urgency — automatically, every time you log in.',
    visual: 'dashboard',
  },
  {
    tag: 'Our solution',
    title: 'Request it, approve it, done',
    body: 'Request a renewal payment for any asset and finance or an admin approves it in a click — a clear, auditable trail instead of a chase over email.',
    visual: 'approval',
  },
  {
    tag: 'Our solution',
    title: 'See it, don\u2019t chase it',
    body: 'Notifications, comments, and an audit trail keep your whole team aligned — everything that used to live in email now lives in one feed.',
    visual: 'team',
  },
];

const SLIDE_DURATION = 5000;

function SlideVisual({ kind }) {
  // Small self-contained illustrations per slide — no external images needed.
  if (kind === 'problem') {
    return (
      <svg viewBox="0 0 200 140" className="hiw-visual">
        <rect x="20" y="20" width="160" height="100" rx="10" className="hiw-v-surface" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x="35" y={40 + i * 25} width="130" height="14" rx="4" className="hiw-v-line" />
        ))}
        <circle cx="150" cy="35" r="10" className="hiw-v-alert" />
        <text x="150" y="39" textAnchor="middle" className="hiw-v-alert-text">!</text>
      </svg>
    );
  }
  if (kind === 'manual') {
    return (
      <svg viewBox="0 0 200 140" className="hiw-visual">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={20 + i * 42} y="50" width="32" height="42" rx="4" className="hiw-v-card" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
        <rect x="20" y="20" width="160" height="10" rx="5" className="hiw-v-line" />
      </svg>
    );
  }
  if (kind === 'objective') {
    return (
      <svg viewBox="0 0 200 140" className="hiw-visual">
        <circle cx="100" cy="70" r="45" className="hiw-v-ring" />
        <circle cx="100" cy="70" r="8" className="hiw-v-core" />
        {[0, 1, 2, 3, 4].map((i) => {
          const angle = (i / 5) * Math.PI * 2;
          const x = 100 + Math.cos(angle) * 45;
          const y = 70 + Math.sin(angle) * 45;
          return <circle key={i} cx={x} cy={y} r="5" className="hiw-v-node" style={{ animationDelay: `${i * 0.1}s` }} />;
        })}
      </svg>
    );
  }
  if (kind === 'dashboard') {
    return (
      <svg viewBox="0 0 200 140" className="hiw-visual">
        <rect x="20" y="20" width="160" height="100" rx="10" className="hiw-v-surface" />
        <rect x="32" y="32" width="45" height="30" rx="5" className="hiw-v-stat" />
        <rect x="83" y="32" width="45" height="30" rx="5" className="hiw-v-stat" style={{ animationDelay: '0.1s' }} />
        <rect x="134" y="32" width="34" height="30" rx="5" className="hiw-v-stat" style={{ animationDelay: '0.2s' }} />
        <rect x="32" y="72" width="136" height="10" rx="4" className="hiw-v-line" />
        <rect x="32" y="90" width="100" height="10" rx="4" className="hiw-v-line" />
      </svg>
    );
  }
  if (kind === 'approval') {
    return (
      <svg viewBox="0 0 200 140" className="hiw-visual">
        <rect x="45" y="25" width="80" height="100" rx="8" className="hiw-v-surface" />
        <rect x="58" y="42" width="54" height="8" rx="3" className="hiw-v-line" />
        <rect x="58" y="60" width="54" height="8" rx="3" className="hiw-v-line" />
        <rect x="58" y="78" width="34" height="8" rx="3" className="hiw-v-line" />
        <circle cx="140" cy="95" r="24" className="hiw-v-core" />
        <path d="M129 95 L137 103 L152 86" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  // team
  return (
    <svg viewBox="0 0 200 140" className="hiw-visual">
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={70 + i * 30} cy="60" r="14" className="hiw-v-avatar" style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
      <rect x="40" y="90" width="120" height="14" rx="7" className="hiw-v-line" />
      <circle cx="165" cy="35" r="9" className="hiw-v-bell" />
    </svg>
  );
}

export default function HowItWorksModal({ onClose }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progressKey, setProgressKey] = useState(0);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
      setProgressKey((k) => k + 1);
    }, SLIDE_DURATION);
    return () => clearTimeout(t);
  }, [index, playing]);

  const goTo = (i) => {
    setIndex(i);
    setProgressKey((k) => k + 1);
  };

  const slide = SLIDES[index];

  return (
    <div className="hiw-overlay" onClick={onClose}>
      <div className="hiw-modal glass-panel aurora-edge is-active" onClick={(e) => e.stopPropagation()}>
        <button className="hiw-close" onClick={onClose} aria-label="Close">✕</button>

        <div className="hiw-progress-row">
          {SLIDES.map((_, i) => (
            <button key={i} className="hiw-progress-track" onClick={() => goTo(i)} aria-label={`Go to slide ${i + 1}`}>
              <span
                className={`hiw-progress-fill ${i < index ? 'is-complete' : ''} ${i === index ? 'is-active' : ''}`}
                style={i === index ? { animationPlayState: playing ? 'running' : 'paused' } : undefined}
                key={i === index ? progressKey : undefined}
              />
            </button>
          ))}
        </div>

        <div className="hiw-body">
          <div className="hiw-visual-wrap morph-in" key={index}>
            <SlideVisual kind={slide.visual} />
          </div>
          <div className="hiw-text-wrap morph-in" key={`text-${index}`}>
            <p className="eyebrow">{slide.tag}</p>
            <h2 className="hiw-title">{slide.title}</h2>
            <p className="hiw-body-text">{slide.body}</p>
          </div>
        </div>

        <div className="hiw-controls">
          <button className="btn btn-ghost" onClick={() => goTo((index - 1 + SLIDES.length) % SLIDES.length)}>← Back</button>
          <button className="btn btn-ghost hiw-play-btn" onClick={() => setPlaying((p) => !p)}>
            {playing ? '⏸ Pause' : '▶ Play'}
          </button>
          <button className="btn btn-primary" onClick={() => goTo((index + 1) % SLIDES.length)}>
            {index === SLIDES.length - 1 ? 'Restart' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
