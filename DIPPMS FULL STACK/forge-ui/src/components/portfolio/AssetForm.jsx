import { useEffect, useState } from 'react';
import { useAssets } from '../../context/AssetsContext';
import { useAuth } from '../../context/AuthContext';
import { ASSET_TYPES, ASSET_STATUSES } from '../../data/sampleAssets';
import { StatusBadge } from './Badges';
import SecureDocumentButton from './SecureDocumentButton';
import './AssetForm.css';

const emptyForm = {
  title: '',
  type: 'Patent',
  status: 'Pending',
  jurisdiction: '',
  applicationNumber: '',
  owner: '',
  uploaderName: '',
  filingDate: '',
  registrationDate: '',
  expiryDate: '',
  description: '',
};

export default function AssetForm({ editingAsset, onClose }) {
  const { addAsset, updateAsset } = useAssets();
  const { isAdmin } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  // Once a create (or a re-upload with a new document) comes back, the
  // AI Document Verification Assistant has already run server-side and
  // the result is on the returned asset — show it here instead of just
  // silently closing the modal.
  const [verifiedAsset, setVerifiedAsset] = useState(null);

  useEffect(() => {
    setForm(editingAsset ? { ...emptyForm, ...editingAsset } : emptyForm);
    setFile(null);
    setSubmitError('');
    setVerifiedAsset(null);
  }, [editingAsset]);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleFileChange = (e) => setFile(e.target.files?.[0] || null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    // A new asset with no document has nothing for the AI Document
    // Verification Assistant to check — don't even call the server;
    // stop it here with a clear message instead of running "Verifying…"
    // for a submission that can only ever come back rejected.
    if (!editingAsset && !file) {
      setSubmitError('Please attach a supporting document — it\u2019s required to verify this asset.');
      return;
    }
    if (!editingAsset && !form.uploaderName.trim()) {
      setSubmitError('Please enter the name of the person submitting this asset.');
      return;
    }

    setSubmitting(true);

    // Only bother with multipart FormData when there's actually a file to
    // send — plain JSON is simpler for everything else.
    let payload = form;
    if (file) {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value !== null && value !== undefined) fd.append(key, value);
      });
      fd.append('document', file);
      payload = fd;
    }

    try {
      const saved = editingAsset
        ? await updateAsset(editingAsset.id, payload)
        : await addAsset(payload);

      if (!saved) {
        setSubmitError('Something went wrong saving this asset — please try again.');
        return;
      }

      // Show the verification result whenever this request actually
      // submitted a document for review (every new asset, or an edit
      // that re-uploaded one) — otherwise just close like before.
      if (!editingAsset || file) {
        setVerifiedAsset(saved);
      } else {
        onClose();
      }
    } catch (err) {
      setSubmitError(
        'Could not reach the server. Is the Django backend running and reachable at ' +
          'the configured API URL?'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (verifiedAsset) {
    const v = verifiedAsset.verification;
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>Verification result</h3>
            <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
          </div>

          <div className="asset-form" style={{ gap: '0.9rem' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              <strong>{verifiedAsset.title}</strong> ({verifiedAsset.id}) was automatically
              reviewed by the AI Document Verification Assistant — no manual approval is
              needed for this step.
            </p>

            {verifiedAsset.uploaderName && (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
                Submitted by: <strong>{verifiedAsset.uploaderName}</strong>
              </p>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <StatusBadge status={verifiedAsset.status} />
              {v && (
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Confidence: {v.confidence}%
                </span>
              )}
            </div>

            {v?.reason && (
              <p style={{ fontSize: '0.85rem', lineHeight: 1.5 }}>{v.reason}</p>
            )}

            {v?.issues?.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {v.issues.map((issue, i) => <li key={i}>{issue}</li>)}
              </ul>
            )}

            {verifiedAsset.status === 'Rejected' && (
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                You can edit this submission and re-upload a document to trigger another
                automatic check, or contact an admin if you believe this is a mistake.
              </p>
            )}

            <div className="form-actions">
              <button className="btn btn-primary" onClick={onClose}>Done</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{editingAsset ? 'Edit asset' : 'Add new asset'}</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        {!editingAsset && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '-0.5rem', marginBottom: '1rem' }}>
            Upload the supporting document and the AI Document Verification Assistant will
            automatically check it against the details below and set this asset's status —
            no manual admin review needed.
          </p>
        )}

        <form onSubmit={handleSubmit} className="asset-form">
          <label>
            Title
            <input required value={form.title} onChange={handleChange('title')} />
          </label>

          <div className="form-row">
            <label>
              Type
              <select value={form.type} onChange={handleChange('type')}>
                {ASSET_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            {/* Status is decided automatically by the verification assistant on
                first submission. Only an admin editing an already-verified asset
                can override it directly (e.g. to mark something Expired/Abandoned). */}
            {editingAsset && isAdmin ? (
              <label>
                Status
                <select value={form.status} onChange={handleChange('status')}>
                  {ASSET_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
            ) : (
              <label>
                Status
                <span style={{ display: 'flex', alignItems: 'center', height: '2.3rem' }}>
                  {editingAsset ? <StatusBadge status={form.status} /> : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Set automatically after verification
                    </span>
                  )}
                </span>
              </label>
            )}
          </div>

          <label>
            Jurisdiction
            <input required value={form.jurisdiction} onChange={handleChange('jurisdiction')} placeholder="e.g. United States (USPTO)" />
          </label>

          <div className="form-row">
            <label>
              Application number
              <input value={form.applicationNumber} onChange={handleChange('applicationNumber')} />
            </label>
            <label>
              Owner
              <input value={form.owner} onChange={handleChange('owner')} />
            </label>
          </div>

          <div className="form-row form-row-3">
            <label>
              Filing date
              <input type="date" value={form.filingDate || ''} onChange={handleChange('filingDate')} />
            </label>
            <label>
              Registration date
              <input type="date" value={form.registrationDate || ''} onChange={handleChange('registrationDate')} />
            </label>
            <label>
              Expiry / renewal date
              <input type="date" value={form.expiryDate || ''} onChange={handleChange('expiryDate')} />
            </label>
          </div>

          <label>
            Description
            <textarea rows={3} value={form.description} onChange={handleChange('description')} />
          </label>

          <label>
            Uploaded by (your name)
            <input
              required={!editingAsset}
              value={form.uploaderName}
              onChange={handleChange('uploaderName')}
              placeholder="e.g. Priya Sharma"
            />
          </label>

          <label>
            Patent / IP document (soft copy)
            <input
              required={!editingAsset}
              type="file"
              accept=".pdf,.docx,.png,.jpg,.jpeg"
              onChange={handleFileChange}
            />
            {editingAsset?.hasDocument && !file && (
              <span style={{ display: 'block', marginTop: '0.4rem' }}>
                <SecureDocumentButton
                  assetId={editingAsset.id}
                  hasDocument
                  className="link-btn"
                  label="View current document"
                />
              </span>
            )}
            {file && (
              <span style={{ display: 'block', marginTop: '0.4rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Selected: {file.name} — will be automatically re-verified on save.
              </span>
            )}
          </label>

          {submitError && (
            <p className="auth-error" style={{ margin: 0 }}>{submitError}</p>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? (editingAsset ? 'Saving…' : 'Verifying…')
                : (editingAsset ? 'Save changes' : 'Add asset')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
