import './SkeletonLoader.css';

export function SkeletonLine({ width = '100%', height = 14 }) {
  return <div className="skeleton skeleton-line" style={{ width, height }} />;
}

export function SkeletonStat() {
  return (
    <div className="skeleton-stat glass-panel">
      <div className="skeleton" style={{ width: 48, height: 28, marginBottom: 10 }} />
      <div className="skeleton" style={{ width: '70%', height: 11 }} />
    </div>
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="skeleton-card glass-panel">
      <div className="skeleton" style={{ width: 40, height: 40, borderRadius: '50%', marginBottom: 14 }} />
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="skeleton"
          style={{ width: i === lines - 1 ? '55%' : '90%', height: 11, marginBottom: 8 }}
        />
      ))}
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="skeleton-row">
      <div className="skeleton" style={{ width: 10, height: 10, borderRadius: '50%' }} />
      <div className="skeleton" style={{ flex: 1, height: 12 }} />
      <div className="skeleton" style={{ width: 60, height: 12 }} />
    </div>
  );
}
