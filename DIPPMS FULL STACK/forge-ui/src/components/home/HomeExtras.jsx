import { useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE } from '../../api/client';
import './HomeExtras.css';

// 3. Stats section
export function StatsSection() {
  const stats = [
    { value: '12,000+', label: 'Assets tracked' },
    { value: '480+', label: 'Teams onboard' },
    { value: '99.9%', label: 'Uptime' },
    { value: '24/7', label: 'Deadline monitoring' },
  ];
  return (
    <section className="home-section stats-section">
      <div className="page-container">
        <div className="stats-row">
          {stats.map((s) => (
            <div className="stat-block" key={s.label}>
              <p className="stat-block-value">{s.value}</p>
              <p className="stat-block-label">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// 4. How it works
export function HowItWorks({ onWatch }) {
  const steps = [
    { n: '01', title: 'Register your assets', text: 'Add patents, trademarks, and copyrights to your registry in minutes.' },
    { n: '02', title: 'Track every deadline', text: 'Renewal dates surface automatically, sorted by urgency.' },
    { n: '03', title: 'See the full picture', text: 'Analytics show your portfolio\u2019s health at a glance.' },
  ];
  return (
    <section className="home-section">
      <div className="page-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <p className="eyebrow">How it works</p>
            <h2 className="section-title">From filing to renewal, in one place</h2>
          </div>
          {onWatch && (
            <button type="button" className="btn btn-primary" onClick={onWatch}>
              ▶ Watch how it works
            </button>
          )}
        </div>
        <div className="steps-row">
          {steps.map((s) => (
            <div className="step-block" key={s.n}>
              <span className="step-number">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// 5. Testimonials
export function Testimonials() {
  const quotes = [
    { text: 'We stopped missing trademark renewals the week we switched to Forge.', name: 'Priya N.', role: 'IP Counsel' },
    { text: 'The analytics view is the first thing I check every Monday.', name: 'Daniel K.', role: 'Operations Lead' },
  ];
  return (
    <section className="home-section testimonials-section">
      <div className="page-container">
        <p className="eyebrow">What teams say</p>
        <h2 className="section-title">Trusted by IP-conscious teams</h2>
        <div className="quotes-row">
          {quotes.map((q) => (
            <blockquote className="quote-block" key={q.name}>
              <p>&ldquo;{q.text}&rdquo;</p>
              <footer>{q.name} · {q.role}</footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

// 6. Pricing preview
export function PricingPreview() {
  const plans = [
    { name: 'Starter', price: '$0', desc: 'Up to 10 assets', cta: 'Start free' },
    { name: 'Team', price: '$29/mo', desc: 'Unlimited assets, renewals', cta: 'Start trial', highlight: true },
    { name: 'Enterprise', price: 'Contact us', desc: 'Custom limits & support', cta: 'Talk to us' },
  ];
  return (
    <section className="home-section">
      <div className="page-container">
        <p className="eyebrow">Pricing</p>
        <h2 className="section-title">Simple plans, no surprises</h2>
        <div className="pricing-row">
          {plans.map((p) => (
            <div className={`pricing-block ${p.highlight ? 'pricing-highlight' : ''}`} key={p.name}>
              <h3>{p.name}</h3>
              <p className="pricing-price">{p.price}</p>
              <p className="pricing-desc">{p.desc}</p>
              <button className={`btn ${p.highlight ? 'btn-primary' : 'btn-ghost'}`}>{p.cta}</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// 7. Trusted by / logo strip
export function TrustedBy() {
  const names = ['Northwind Legal', 'Atlas IP Group', 'Meridian Labs', 'Beacon & Co.', 'Solace Partners'];
  return (
    <section className="home-section trusted-section">
      <div className="page-container">
        <p className="trusted-label">Trusted by teams at</p>
        <div className="trusted-row">
          {names.map((n) => (
            <span className="trusted-name" key={n}>{n}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

// 8. Newsletter signup form
export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Demo-only: no backend endpoint wired up yet for newsletter signups.
    setSubmitted(true);
  };

  return (
    <section className="home-section newsletter-section">
      <div className="page-container newsletter-inner">
        <div>
          <p className="eyebrow">Stay in the loop</p>
          <h2 className="section-title">Get renewal deadline tips in your inbox</h2>
          <p className="newsletter-sub">One email a month. No spam, unsubscribe anytime.</p>
        </div>

        {submitted ? (
          <p className="newsletter-success">Thanks — you're on the list.</p>
        ) : (
          <form className="newsletter-form" onSubmit={handleSubmit}>
            <input
              type="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Subscribe</button>
          </form>
        )}
      </div>
    </section>
  );
}

// 8b. Contact form (public — posts straight to /api/contact/, no login needed)
export function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch(`${API_BASE}/contact/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus('sent');
        setForm({ name: '', email: '', message: '' });
      } else {
        setStatus('error');
      }
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <section className="home-section" id="contact">
      <div className="page-container" style={{ maxWidth: 560 }}>
        <p className="eyebrow">Get in touch</p>
        <h2 className="section-title">Have a question? Send us a message</h2>

        {status === 'sent' ? (
          <p style={{ marginTop: '1.5rem', color: 'var(--accent)' }}>
            Thanks — we&rsquo;ll get back to you soon.
          </p>
        ) : (
          <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-row">
              <label style={{ flex: 1 }}>
                <span style={contactLabelStyle}>Name</span>
                <input
                  style={contactInputStyle}
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange('name')}
                />
              </label>
              <label style={{ flex: 1 }}>
                <span style={contactLabelStyle}>Email</span>
                <input
                  style={contactInputStyle}
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange('email')}
                />
              </label>
            </div>
            <label>
              <span style={contactLabelStyle}>Message</span>
              <textarea
                rows={4}
                required
                style={{ ...contactInputStyle, resize: 'vertical' }}
                value={form.message}
                onChange={handleChange('message')}
              />
            </label>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            {status === 'error' && (
              <p style={{ color: 'var(--accent)', fontSize: '0.85rem' }}>
                Something went wrong — is the Django backend running on port 8000?
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}

const contactLabelStyle = {
  display: 'block',
  fontSize: '0.85rem',
  color: 'var(--text-secondary)',
  marginBottom: '0.4rem',
};

const contactInputStyle = {
  width: '100%',
  padding: '0.7rem 0.9rem',
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--surface-raised)',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-body)',
  fontSize: '0.9rem',
};

// 9. FAQ teaser
export function FaqTeaser() {
  const items = [
    { q: 'Is there a free plan?', a: 'Yes — every account starts free with up to 10 tracked assets.' },
    { q: 'Can I invite my team?', a: 'Yes, from your dashboard once you\u2019re logged in.' },
  ];
  return (
    <section className="home-section">
      <div className="page-container">
        <p className="eyebrow">Questions</p>
        <h2 className="section-title">Quick answers</h2>
        <div className="faq-teaser-row">
          {items.map((i) => (
            <div className="faq-teaser-block" key={i.q}>
              <h3>{i.q}</h3>
              <p>{i.a}</p>
            </div>
          ))}
        </div>
        <Link to="/faq" className="btn btn-ghost" style={{ marginTop: '1.5rem', display: 'inline-block' }}>
          View all FAQs →
        </Link>
      </div>
    </section>
  );
}

// 10. Final CTA banner
export function FinalCta() {
  return (
    <section className="home-section cta-section">
      <div className="page-container cta-inner">
        <h2 className="section-title" style={{ marginBottom: '0.5rem' }}>
          Ready to see your whole portfolio in one place?
        </h2>
        <p className="newsletter-sub" style={{ marginBottom: '1.5rem' }}>
          Set up your first asset in under five minutes.
        </p>
        <Link to="/login" className="btn btn-primary">Get started free</Link>
      </div>
    </section>
  );
}
