import { useState } from 'react';
import { API_BASE } from '../api/client';
import '../components/AuthForm.css';

export default function Contact() {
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
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card glass-panel aurora-edge is-active" style={{ maxWidth: 460 }}>
        <p className="eyebrow">Get in touch</p>
        <h1 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>Contact us</h1>

        {status === 'sent' ? (
          <p style={{ marginTop: '1.5rem', color: 'var(--accent)' }}>
            Thanks — we&rsquo;ll get back to you soon.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label>Name</label>
              <input type="text" required value={form.name} onChange={handleChange('name')} />
            </div>
            <div className="auth-field">
              <label>Email</label>
              <input type="email" required value={form.email} onChange={handleChange('email')} />
            </div>
            <div className="auth-field">
              <label>Message</label>
              <textarea rows={4} required value={form.message} onChange={handleChange('message')} />
            </div>
            <button type="submit" className="btn btn-primary auth-submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            {status === 'error' && (
              <p className="auth-error">
                Something went wrong — is the Django backend running on port 8000?
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
