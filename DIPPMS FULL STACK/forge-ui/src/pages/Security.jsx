import { useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import '../components/AuthForm.css';

export default function Security() {
  const { is2FAEnabled, refreshMe } = useAuth();

  const [setupData, setSetupData] = useState(null); // { secret, provisioningUri }
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const startSetup = async () => {
    setBusy(true);
    setMessage('');
    try {
      const res = await apiFetch('/2fa/setup/', { method: 'POST' });
      if (res.ok) setSetupData(await res.json());
      else setMessage('Could not start 2FA setup.');
    } finally {
      setBusy(false);
    }
  };

  const verifySetup = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const res = await apiFetch('/2fa/verify/', { method: 'POST', body: JSON.stringify({ otp }) });
      if (res.ok) {
        setMessage('Two-factor authentication is now enabled.');
        setSetupData(null);
        setOtp('');
        await refreshMe();
      } else {
        const data = await res.json();
        setMessage(data.detail || 'Invalid code.');
      }
    } finally {
      setBusy(false);
    }
  };

  const disable2FA = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const res = await apiFetch('/2fa/disable/', { method: 'POST', body: JSON.stringify({ password }) });
      if (res.ok) {
        setMessage('Two-factor authentication has been disabled.');
        setPassword('');
        await refreshMe();
      } else {
        const data = await res.json();
        setMessage(data.detail || 'Could not disable 2FA.');
      }
    } finally {
      setBusy(false);
    }
  };

  const downloadDataExport = async () => {
    const res = await apiFetch('/account/data-export/');
    if (!res.ok) { setMessage('Could not export your data.'); return; }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-data-export.json';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const requestDeletion = async () => {
    if (!window.confirm('Request account/data deletion? An admin will review and follow up — this does not delete anything immediately.')) return;
    const res = await apiFetch('/account/request-deletion/', { method: 'POST' });
    setMessage(res.ok ? 'Deletion request submitted. An admin will follow up.' : 'Could not submit the request.');
  };

  return (
    <div className="auth-shell" style={{ maxWidth: '640px' }}>
      <div className="auth-card glass-panel aurora-edge is-active" style={{ width: '100%' }}>
        <p className="eyebrow">Account security</p>
        <h1 style={{ fontSize: '1.8rem', marginTop: '0.5rem' }}>Security &amp; privacy</h1>

        <section style={{ marginTop: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem' }}>Two-factor authentication</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Status: <strong>{is2FAEnabled ? 'Enabled' : 'Disabled'}</strong>
          </p>

          {!is2FAEnabled && !setupData && (
            <button className="btn btn-primary" onClick={startSetup} disabled={busy}>
              {busy ? 'Starting…' : 'Set up 2FA'}
            </button>
          )}

          {setupData && (
            <form onSubmit={verifySetup} className="auth-form" style={{ marginTop: '0.75rem' }}>
              <p style={{ fontSize: '0.85rem' }}>
                Scan this in your authenticator app (Google Authenticator, Authy, 1Password…), or enter the secret manually:
              </p>
              <p style={{
                fontFamily: 'monospace', fontSize: '0.9rem', padding: '0.6rem',
                background: 'var(--surface-raised)', borderRadius: '8px', wordBreak: 'break-all',
              }}>
                {setupData.secret}
              </p>
              <div className="auth-field">
                <label>Enter the 6-digit code to confirm</label>
                <input value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} inputMode="numeric" required />
              </div>
              <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>
                {busy ? 'Verifying…' : 'Enable 2FA'}
              </button>
            </form>
          )}

          {is2FAEnabled && (
            <form onSubmit={disable2FA} className="auth-form" style={{ marginTop: '0.75rem' }}>
              <div className="auth-field">
                <label>Enter your password to disable 2FA</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-ghost auth-submit" disabled={busy}>
                {busy ? 'Disabling…' : 'Disable 2FA'}
              </button>
            </form>
          )}
        </section>

        <section style={{ marginTop: '2rem' }}>
          <h3 style={{ fontSize: '1rem' }}>Your data</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Download everything Forge holds about your account, or request deletion.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <button className="btn btn-ghost" onClick={downloadDataExport}>Export my data</button>
            <button className="btn btn-ghost" onClick={requestDeletion}>Request deletion</button>
          </div>
        </section>

        {message && <p className="auth-footnote" style={{ marginTop: '1.25rem' }}>{message}</p>}
      </div>
    </div>
  );
}
