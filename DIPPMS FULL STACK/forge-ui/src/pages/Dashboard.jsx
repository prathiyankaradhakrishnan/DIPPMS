import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAssets } from '../context/AssetsContext';
import { urgencyLevel } from '../utils/portfolioUtils';
import HolographicCard from '../components/HolographicCard';
import { SkeletonStat } from '../components/SkeletonLoader';
import ApprovalsPanel from '../components/ApprovalsPanel';
import './Dashboard.css';

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const { assets, loading } = useAssets();

  const active = assets.filter((a) => ['Granted', 'Registered'].includes(a.status)).length;
  const needsAttention = assets.filter((a) => ['critical', 'overdue'].includes(urgencyLevel(a.expiryDate))).length;
  const pending = assets.filter((a) => ['Pending', 'Under Review'].includes(a.status)).length;

  const STATS = [
    { label: 'Total assets', value: assets.length },
    { label: 'Active / registered', value: active },
    { label: 'Need attention', value: needsAttention, accent: needsAttention > 0 },
    { label: 'Pending / under review', value: pending },
  ];

  return (
    <div className="page-container">
      <p className="eyebrow">Dashboard</p>
      <h1 style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>
        Welcome back, {user?.username}
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
        {isAdmin
          ? "Here's a snapshot across every asset uploaded by every user."
          : "Here's a snapshot of the assets you've uploaded."}
      </p>

      <div className="dashboard-head">
        <Link to="/portfolio" className="btn btn-primary">
          Open IP Portfolio →
        </Link>
        {isAdmin && (
          <Link to="/requests" className="btn btn-ghost">
            View client requests →
          </Link>
        )}
      </div>

      {!loading && needsAttention > 0 && (
        <div className="dashboard-insight glass-panel aurora-edge is-active">
          <span className="dashboard-insight-icon" aria-hidden="true" />
          <p>
            <strong>{needsAttention} asset{needsAttention === 1 ? '' : 's'}</strong> need renewal action soon — check the Renewals tab in your portfolio for the full timeline.
          </p>
        </div>
      )}

      <div className="dashboard-stats">
        {loading
          ? STATS.map((s) => <SkeletonStat key={s.label} />)
          : STATS.map((s) => (
            <HolographicCard key={s.label} accent={s.accent ? 'var(--accent)' : undefined}>
              <p className={`dashboard-stat-value ${s.accent ? 'is-accent' : ''}`}>{s.value}</p>
              <p className="dashboard-stat-label">{s.label}</p>
            </HolographicCard>
          ))}
      </div>

      {isAdmin && <ApprovalsPanel />}
    </div>
  );
}
