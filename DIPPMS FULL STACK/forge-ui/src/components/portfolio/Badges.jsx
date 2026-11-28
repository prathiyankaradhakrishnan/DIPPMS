import { urgencyLevel, URGENCY_LABEL, STATUS_COLOR } from '../../utils/portfolioUtils';
import './Badges.css';

export function StatusBadge({ status }) {
  const level = STATUS_COLOR[status] || 'none';
  return <span className={`badge badge-${level}`}>{status}</span>;
}

export function UrgencyBadge({ expiryDate }) {
  const level = urgencyLevel(expiryDate);
  return <span className={`badge badge-${level}`}>{URGENCY_LABEL[level]}</span>;
}

export function TypeTag({ type }) {
  return <span className="type-tag">{type}</span>;
}
