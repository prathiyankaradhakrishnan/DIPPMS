import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

// Admin/finance-only panel: decide pending manual renewal-approval requests,
// and export the full document-access audit trail as CSV.
export default function ApprovalsPanel() {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/renewal-approvals/');
      if (res.ok) setApprovals(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const decide = async (id, decision) => {
    setBusyId(id);
    try {
      const res = await apiFetch(`/renewal-approvals/${id}/decide/`, {
        method: 'POST',
        body: JSON.stringify({ decision }),
      });
      if (res.ok) await load();
    } finally {
      setBusyId(null);
    }
  };

  const exportAuditLog = async () => {
    const res = await apiFetch('/document-access-logs/export/');
    if (!res.ok) return;
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document-access-audit-log.xlsx';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const pending = approvals.filter((a) => a.status === 'pending');

  return (
    <div className="glass-panel aurora-edge is-active" style={{ padding: '1.25rem', marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Renewal approvals</h3>
        <button className="btn btn-ghost" onClick={exportAuditLog}>Export audit log (Excel)</button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)', marginTop: '0.75rem' }}>Loading…</p>
      ) : pending.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', marginTop: '0.75rem' }}>No pending approval requests.</p>
      ) : (
        <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {pending.map((a) => (
            <div
              key={a.id}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                flexWrap: 'wrap', gap: '0.5rem', padding: '0.6rem 0.8rem',
                background: 'var(--surface-raised)', borderRadius: '8px',
              }}
            >
              <div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: '0.88rem' }}>{a.assetTitle} ({a.assetId})</p>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Requested by {a.requestedBy} · ${a.amount} {a.note ? `· "${a.note}"` : ''}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-primary" disabled={busyId === a.id} onClick={() => decide(a.id, 'approved')}>Approve</button>
                <button className="btn btn-ghost" disabled={busyId === a.id} onClick={() => decide(a.id, 'rejected')}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
