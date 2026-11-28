import { useState } from 'react';
import './FAQ.css';

const FAQS = [
  { q: 'What is Forge?', a: 'Forge is a workspace for planning and tracking your team\u2019s work in one place.' },
  { q: 'Is there a free plan?', a: 'Yes, every account starts on a free plan with core features included.' },
  { q: 'Can I invite my team?', a: 'Yes, you can invite teammates from your dashboard once you\u2019re logged in.' },
  { q: 'How do I reset my password?', a: 'Use the "Forgot password" link on the login page to receive a reset email.' },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);

  return (
    <div className="page-container">
      <p className="eyebrow">Support</p>
      <h1 style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>Frequently asked questions</h1>

      <div className="faq-list">
        {FAQS.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q} className="faq-item">
              <button
                className="faq-question"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
              >
                {item.q}
                <span className={`faq-icon ${isOpen ? 'faq-icon-open' : ''}`}>+</span>
              </button>
              <div className={`faq-answer ${isOpen ? 'faq-answer-open' : ''}`}>
                <div className="faq-answer-inner">{item.a}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
