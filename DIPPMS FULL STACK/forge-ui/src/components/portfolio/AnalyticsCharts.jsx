import { useMemo } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { useAssets } from '../../context/AssetsContext';
import './AnalyticsCharts.css';

const TYPE_COLORS = ['#c81e3a', '#ff5a3c', '#ff9e44', '#9c1730', '#e08787'];
const STATUS_COLORS = {
  Granted: '#4caf64',
  Registered: '#4caf64',
  Pending: '#ff9e44',
  'Under Review': '#ff9e44',
  Expired: '#c81e3a',
  Abandoned: '#8a6b69',
};

export default function AnalyticsCharts() {
  const { assets } = useAssets();

  const byType = useMemo(() => {
    const counts = {};
    assets.forEach((a) => { counts[a.type] = (counts[a.type] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [assets]);

  const byStatus = useMemo(() => {
    const counts = {};
    assets.forEach((a) => { counts[a.status] = (counts[a.status] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [assets]);

  return (
    <div className="analytics-grid">
      <div className="analytics-card">
        <h3>Assets by type</h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={byType} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
              {byType.map((entry, i) => (
                <Cell key={entry.name} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="chart-legend">
          {byType.map((entry, i) => (
            <span key={entry.name} className="legend-item">
              <span className="legend-dot" style={{ background: TYPE_COLORS[i % TYPE_COLORS.length] }} />
              {entry.name} ({entry.value})
            </span>
          ))}
        </div>
      </div>

      <div className="analytics-card">
        <h3>Assets by status</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={byStatus} layout="vertical" margin={{ left: 10, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
            <XAxis type="number" allowDecimals={false} stroke="var(--text-muted)" fontSize={12} />
            <YAxis type="category" dataKey="name" stroke="var(--text-muted)" fontSize={12} width={90} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--accent-glow)' }} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {byStatus.map((entry) => (
                <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#c81e3a'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const tooltipStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  fontSize: '0.8rem',
  color: 'var(--text-primary)',
};
