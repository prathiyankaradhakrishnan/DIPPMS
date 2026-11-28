import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api/client';
import HolographicCard from '../components/HolographicCard';
import { SkeletonCard } from '../components/SkeletonLoader';

// Admin-only view of every request a client has submitted through the
// public Contact form on the Home page (POST /api/contact/).
export default function ClientRequests() {
  const { isAdmin } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      try {
        const res = await apiFetch('/contact/');
        if (res.ok) {
          setRequests(await res.json());
        } else {
          setError('Could not load client requests from the server.');
        }
      } catch (err) {
        setError('Could not reach the server. Is the Django backend running on port 8000?');
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin]);

  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  return (
    <div className="page-container">
      <p className="eyebrow">Admin</p>
      <h1 style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>Client requests</h1>
      <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
        Everything submitted through the Contact form on the home page.
      </p>

      {loading && (
        <div style={{ marginTop: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <SkeletonCard lines={2} /><SkeletonCard lines={2} />
        </div>
      )}

      {error && (
        <p style={{ color: 'var(--accent)', marginTop: '1.5rem', fontSize: '0.85rem' }}>{error}</p>
      )}

      {!loading && !error && requests.length === 0 && (
        <p style={{ color: 'var(--text-muted)', marginTop: '1.5rem', fontSize: '0.85rem' }}>
          No requests yet.
        </p>
      )}

      {requests.length > 0 && (
        <div style={{ marginTop: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {requests.map((r, i) => (
            <HolographicCard key={`${r.email}-${r.created_at}-${i}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <strong>{r.name}</strong>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                  {new Date(r.created_at).toLocaleString()}
                </span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0.25rem 0 0.75rem' }}>
                {r.email}
              </p>
              <p style={{ margin: 0, lineHeight: 1.6 }}>{r.message}</p>
            </HolographicCard>
          ))}
        </div>
      )}
    </div>
  );
}
