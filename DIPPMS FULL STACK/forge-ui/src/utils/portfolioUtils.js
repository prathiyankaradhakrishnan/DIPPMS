export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - now) / (1000 * 60 * 60 * 24));
}

export function urgencyLevel(dateStr) {
  const days = daysUntil(dateStr);
  if (days === null) return 'none';
  if (days < 0) return 'overdue';
  if (days <= 30) return 'critical';
  if (days <= 90) return 'warning';
  return 'safe';
}

export const URGENCY_LABEL = {
  overdue: 'Overdue',
  critical: 'Critical',
  warning: 'Upcoming',
  safe: 'On track',
  none: 'No deadline',
};

export const STATUS_COLOR = {
  Granted: 'safe',
  Registered: 'safe',
  Verified: 'safe',
  Pending: 'warning',
  'Under Review': 'warning',
  Rejected: 'overdue',
  Expired: 'overdue',
  Abandoned: 'none',
};
