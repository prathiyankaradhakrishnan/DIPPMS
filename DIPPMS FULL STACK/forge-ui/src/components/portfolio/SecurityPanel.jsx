import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import './SecurityPanel.css';

const ACTION_LABEL = {
  token_issued: 'Link generated',
  viewed: 'Document opened',
  denied: 'Access denied',
};

export default function SecurityPanel() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await apiFetch('/document-access-logs/');
      if (res.ok) setLogs(await res.json());
      setLoading(false);
    })();
  }, []);

  const denied = logs.filter((l) => l.action === 'denied').length;

  return (
    <div className="glass-panel security-panel">
      <div className="security-header">
        <div>
          <p className="eyebrow" style={{ marginBottom: '0.35rem' }}>Document access audit</p>
          <h3 style={{ fontSize: '1.3rem' }}>Every open, link issue, and denied attempt</h3>
        </div>
        <span className={`security-status-pill ${denied > 0 ? 'security-alert' : ''}`}>
          {denied} denied attempt{denied === 1 ? '' : 's'}
        </span>
      </div>
      <p className="security-panel-copy">
        Every document uses a signed link that expires 60 seconds after it's issued and is
        re-checked against the account's access rights each time it's opened — nothing here is a
        permanent URL. This feed is that system's audit trail.
      </p>

      {loading ? (
        <div className="security-skeleton">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton-line" />)}
        </div>
      ) : (
        <div className="security-log-list">
          {logs.map((l) => (
            <div key={l.id} className={`security-log-row security-log-${l.action}`}>
              <span className="security-log-dot" />
              <div className="security-log-body">
                <p className="security-log-title">
                  {ACTION_LABEL[l.action] || l.action} — {l.assetTitle} <span className="asset-id">{l.assetId}</span>
                </p>
                <p className="security-log-meta">
                  {l.username} · {l.ipAddress || 'unknown IP'} · {new Date(l.accessedAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
          {logs.length === 0 && <p className="asset-empty">No document access recorded yet.</p>}
        </div>
      )}
    </div>
  );
}
