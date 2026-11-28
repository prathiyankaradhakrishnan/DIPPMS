import { useState, useRef, useLayoutEffect } from 'react';
import { useAssets } from '../context/AssetsContext';
import { useAuth } from '../context/AuthContext';
import AssetTable from '../components/portfolio/AssetTable';
import RenewalTracker from '../components/portfolio/RenewalTracker';
import AnalyticsCharts from '../components/portfolio/AnalyticsCharts';
import AssetForm from '../components/portfolio/AssetForm';
import SecurityPanel from '../components/portfolio/SecurityPanel';
import HolographicCard from '../components/HolographicCard';
import { SkeletonStat, SkeletonRow } from '../components/SkeletonLoader';
import { urgencyLevel } from '../utils/portfolioUtils';
import './Portfolio.css';

export default function Portfolio() {
  const { assets, loading, error } = useAssets();
  const { isAdmin } = useAuth();
  const TABS = ['Overview', 'Registry', 'Renewals', ...(isAdmin ? ['Security'] : [])];
  const [tab, setTab] = useState('Overview');
  const [formOpen, setFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const tabRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  useLayoutEffect(() => {
    const el = tabRefs.current[tab];
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [tab, TABS.length]);

  const critical = assets.filter((a) => ['critical', 'overdue'].includes(urgencyLevel(a.expiryDate))).length;
  const active = assets.filter((a) => ['Granted', 'Registered'].includes(a.status)).length;

  const openAdd = () => { setEditingAsset(null); setFormOpen(true); };
  const openEdit = (asset) => { setEditingAsset(asset); setFormOpen(true); };
  const closeForm = () => setFormOpen(false);

  return (
    <>
      <section className="portfolio-banner">
        <div className="portfolio-banner-content">
          <p className="eyebrow">IP portfolio</p>
          <h1 style={{ fontSize: '2.2rem', marginTop: '0.5rem', color: '#fff8f6' }}>
            Every patent, trademark, and filing — in one registry
          </h1>
        </div>
      </section>

      <div className="page-container">
        <div className="portfolio-header">
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {isAdmin
                ? 'Admin view — every asset uploaded by every user, with full edit and delete access.'
                : 'You\u2019re seeing only the assets you\u2019ve uploaded. Editing and deleting are admin-only.'}
            </p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>+ {isAdmin ? 'Add asset' : 'Upload asset'}</button>
        </div>

        <div className="portfolio-stats">
          {loading ? (
            <>
              <SkeletonStat /><SkeletonStat /><SkeletonStat />
            </>
          ) : (
            <>
              <HolographicCard className="stat-pill">
                <span className="stat-value">{assets.length}</span>
                <span className="stat-label">Total assets</span>
              </HolographicCard>
              <HolographicCard className="stat-pill">
                <span className="stat-value">{active}</span>
                <span className="stat-label">Active / registered</span>
              </HolographicCard>
              <HolographicCard className="stat-pill stat-pill-alert" accent={critical > 0 ? 'var(--accent)' : undefined}>
                <span className="stat-value">{critical}</span>
                <span className="stat-label">Need attention</span>
              </HolographicCard>
            </>
          )}
        </div>

        {error && (
          <p style={{ color: 'var(--accent)', marginTop: '1.5rem', fontSize: '0.9rem' }}>
            {error}
          </p>
        )}
        {loading && (
          <p style={{ color: 'var(--text-muted)', marginTop: '1.5rem', fontSize: '0.9rem' }}>
            Loading assets…
          </p>
        )}

        <div className="portfolio-tabs">
          <span
            className="portfolio-tab-indicator"
            style={{ left: indicator.left, width: indicator.width }}
            aria-hidden="true"
          />
          {TABS.map((t) => (
            <button
              key={t}
              ref={(el) => { tabRefs.current[t] = el; }}
              className={`portfolio-tab ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="portfolio-tab-content morph-in" key={tab}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <SkeletonRow /><SkeletonRow /><SkeletonRow />
            </div>
          ) : (
            <>
              {tab === 'Overview' && <AnalyticsCharts />}
              {tab === 'Registry' && <AssetTable onEdit={openEdit} />}
              {tab === 'Renewals' && <RenewalTracker />}
              {tab === 'Security' && isAdmin && <SecurityPanel />}
            </>
          )}
        </div>

        {formOpen && <AssetForm editingAsset={editingAsset} onClose={closeForm} />}
      </div>
    </>
  );
}
