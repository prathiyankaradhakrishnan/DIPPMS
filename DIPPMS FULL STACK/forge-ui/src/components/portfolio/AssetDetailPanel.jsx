import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { StatusBadge } from './Badges';

// Expanded row content: comment thread + manual renewal-approval request +
// AI Document Verification Assistant audit history.
export default function AssetDetailPanel({ asset }) {
  const [comments, setComments] = useState([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  const [approvalAmount, setApprovalAmount] = useState(asset.renewalAmount || '');
  const [approvalNote, setApprovalNote] = useState('');
  const [approvalStatus, setApprovalStatus] = useState('');

  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(true);

  const loadComments = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/assets/${asset.id}/comments/`);
      if (res.ok) setComments(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const loadReports = async () => {
    setReportsLoading(true);
    try {
      const res = await apiFetch(`/assets/${asset.id}/verification-reports/`);
      if (res.ok) setReports(await res.json());
    } finally {
      setReportsLoading(false);
    }
  };

  useEffect(() => { loadComments(); loadReports(); }, [asset.id]);

  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setPosting(true);
    try {
      const res = await apiFetch(`/assets/${asset.id}/comments/`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      });
      if (res.ok) {
        setBody('');
        await loadComments();
      }
    } finally {
      setPosting(false);
    }
  };

  const handleRequestApproval = async (e) => {
    e.preventDefault();
    setApprovalStatus('sending');
    try {
      const res = await apiFetch(`/assets/${asset.id}/request-renewal-approval/`, {
        method: 'POST',
        body: JSON.stringify({ amount: approvalAmount || 0, note: approvalNote }),
      });
      setApprovalStatus(res.ok ? 'sent' : 'error');
      if (res.ok) setApprovalNote('');
    } catch {
      setApprovalStatus('error');
    }
  };

  return (
    <div className="asset-detail-panel">
      <div className="asset-detail-col">
        <h4>Comments</h4>
        {loading ? (
          <p className="asset-no-date">Loading…</p>
        ) : (
          <div className="asset-comment-list">
            {comments.length === 0 && <p className="asset-no-date">No comments yet.</p>}
            {comments.map((c) => (
              <div key={c.id} className="asset-comment">
                <strong>{c.username}</strong>
                <span className="asset-comment-time">{new Date(c.createdAt).toLocaleString()}</span>
                <p>{c.body}</p>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={handlePostComment} className="asset-comment-form">
          <input
            placeholder="Add a comment…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <button className="btn btn-primary" type="submit" disabled={posting || !body.trim()}>
            {posting ? 'Posting…' : 'Post'}
          </button>
        </form>
      </div>

      <div className="asset-detail-col">
        <h4>Request renewal approval</h4>
        <p className="asset-no-date" style={{ marginBottom: '0.5rem' }}>
          Ask finance/admin to approve a renewal payment for this asset.
        </p>
        <form onSubmit={handleRequestApproval} className="asset-approval-form">
          <input
            type="number"
            step="0.01"
            placeholder="Amount"
            value={approvalAmount}
            onChange={(e) => setApprovalAmount(e.target.value)}
          />
          <input
            placeholder="Note (optional)"
            value={approvalNote}
            onChange={(e) => setApprovalNote(e.target.value)}
          />
          <button className="btn btn-ghost" type="submit" disabled={approvalStatus === 'sending'}>
            {approvalStatus === 'sending' ? 'Sending…' : 'Request approval'}
          </button>
        </form>
        {approvalStatus === 'sent' && <p className="asset-comment-time">Request sent.</p>}
        {approvalStatus === 'error' && <p className="auth-error">Could not send the request.</p>}
      </div>

      <div className="asset-detail-col">
        <h4>Verification history</h4>
        <p className="asset-no-date" style={{ marginBottom: '0.5rem' }}>
          Every automatic check the AI Document Verification Assistant has run against
          this asset's document, most recent first.
        </p>
        {(asset.uploaderName || asset.uploadedBy) && (
          <p className="asset-no-date" style={{ marginBottom: '0.75rem' }}>
            Submitted by: <strong>{asset.uploaderName || asset.uploadedBy}</strong>
          </p>
        )}
        {reportsLoading ? (
          <p className="asset-no-date">Loading…</p>
        ) : reports.length === 0 ? (
          <p className="asset-no-date">No verification runs yet.</p>
        ) : (
          <div className="asset-comment-list">
            {reports.map((r) => (
              <div key={r.id} className="asset-comment">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <StatusBadge status={r.result === 'verified' ? 'Verified' : 'Rejected'} />
                  <span className="asset-comment-time">{r.confidence}% confidence</span>
                  <span className="asset-comment-time">{new Date(r.createdAt).toLocaleString()}</span>
                </div>
                <p style={{ marginTop: '0.35rem' }}>{r.reason}</p>
                {r.issues?.length > 0 && (
                  <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.1rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {r.issues.map((issue, i) => <li key={i}>{issue}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
