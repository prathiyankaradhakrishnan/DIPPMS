import { Fragment, useMemo, useState } from 'react';
import { useAssets } from '../../context/AssetsContext';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../api/client';
import { ASSET_TYPES, ASSET_STATUSES } from '../../data/sampleAssets';
import { StatusBadge, TypeTag, UrgencyBadge } from './Badges';
import SecureDocumentButton from './SecureDocumentButton';
import AssetDetailPanel from './AssetDetailPanel';
import './AssetTable.css';

export default function AssetTable({ onEdit }) {
  const { assets, deleteAsset, refetch } = useAssets();
  const { isAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const filtered = useMemo(() => {
    return assets.filter((a) => {
      const matchesSearch =
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        a.applicationNumber.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === 'All' || a.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [assets, search, typeFilter, statusFilter]);

  const toggleSelected = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    setSelected((prev) => (prev.length === filtered.length ? [] : filtered.map((a) => a.id)));
  };

  const runBulkAction = async (action) => {
    if (selected.length === 0) return;
    if (action === 'archive' && !window.confirm(`Archive ${selected.length} asset(s)?`)) return;
    setBulkBusy(true);
    try {
      const res = await apiFetch('/assets/bulk/', {
        method: 'POST',
        body: JSON.stringify({ action, ids: selected }),
      });
      if (res.ok) {
        setSelected([]);
        await refetch?.();
      }
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div>
      <div className="asset-filters">
        <input
          className="asset-search"
          placeholder="Search by title or application number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option>All</option>
          {ASSET_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>All</option>
          {ASSET_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {selected.length > 0 && (
        <div className="asset-bulk-bar glass-panel">
          <span>{selected.length} selected</span>
          <button className="btn btn-ghost" disabled={bulkBusy} onClick={() => runBulkAction('renew')}>Renew</button>
          <button className="btn btn-ghost" disabled={bulkBusy} onClick={() => runBulkAction('archive')}>Archive</button>
          <button className="link-btn" onClick={() => setSelected([])}>Clear</button>
        </div>
      )}

      <div className="asset-table-wrap">
        <table className="asset-table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selected.length === filtered.length}
                  onChange={toggleSelectAll}
                />
              </th>
              <th>Asset</th>
              <th>Type</th>
              <th>Status</th>
              <th>Jurisdiction</th>
              <th>Uploaded by</th>
              <th>Expiry / Renewal</th>
              <th>Document</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <Fragment key={a.id}>
                <tr key={a.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.includes(a.id)}
                      onChange={() => toggleSelected(a.id)}
                    />
                  </td>
                  <td>
                    <p className="asset-title">{a.title}</p>
                    <p className="asset-id">{a.id} · {a.applicationNumber}</p>
                  </td>
                  <td><TypeTag type={a.type} /></td>
                  <td><StatusBadge status={a.status} /></td>
                  <td className="asset-jurisdiction">{a.jurisdiction}</td>
                  <td className="asset-jurisdiction">
                    {a.uploaderName || a.uploadedBy || <span className="asset-no-date">—</span>}
                  </td>
                  <td>
                    {a.expiryDate ? (
                      <>
                        <p className="asset-date">{a.expiryDate}</p>
                        <UrgencyBadge expiryDate={a.expiryDate} />
                      </>
                    ) : (
                      <span className="asset-no-date">—</span>
                    )}
                  </td>
                  <td>
                    <SecureDocumentButton assetId={a.id} hasDocument={a.hasDocument} />
                  </td>
                  <td className="asset-row-actions">
                    <button className="link-btn" onClick={() => setExpandedId(expandedId === a.id ? null : a.id)}>
                      {expandedId === a.id ? 'Hide' : 'Details'}
                    </button>
                    {isAdmin && (
                      <>
                        <button className="link-btn" onClick={() => onEdit(a)}>Edit</button>
                        <button className="link-btn link-btn-danger" onClick={() => deleteAsset(a.id)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
                {expandedId === a.id && (
                  <tr key={`${a.id}-detail`}>
                    <td colSpan={9} style={{ padding: 0 }}>
                      <AssetDetailPanel asset={a} />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="asset-empty">No assets match your filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
