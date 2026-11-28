import { useState } from 'react';
import { apiFetch, API_BASE } from '../../api/client';

/**
 * Renders a "View document" control that never exposes a permanent,
 * shareable link. Each click:
 *   1. Calls the authenticated API (JWT required) to mint a signed token
 *      that's valid for ~60 seconds and tied to this asset + this account.
 *   2. Opens that token URL in a new tab.
 * If someone copies the resulting tab's URL and sends it to someone else,
 * or bookmarks it, it stops working within a minute — and the server
 * re-checks that the requesting account still owns the asset (or is
 * admin) every single time the link is used, not just when it was issued.
 */
export default function SecureDocumentButton({ assetId, hasDocument, className = 'link-btn', label = 'View' }) {
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');

  if (!hasDocument) return <span className="asset-no-date">—</span>;

  const handleClick = async () => {
    setOpening(true);
    setError('');
    try {
      const res = await apiFetch(`/assets/${assetId}/document-token/`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || 'Could not open that document.');
        return;
      }
      const { token } = await res.json();
      const url = `${API_BASE}/assets/${assetId}/document/?token=${encodeURIComponent(token)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (_) {
      setError('Could not reach the server.');
    } finally {
      setOpening(false);
    }
  };

  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column' }}>
      <button type="button" className={className} onClick={handleClick} disabled={opening}>
        {opening ? 'Opening…' : label}
      </button>
      {error && (
        <span style={{ fontSize: '0.72rem', color: 'var(--accent)', marginTop: '0.15rem' }}>{error}</span>
      )}
    </span>
  );
}
