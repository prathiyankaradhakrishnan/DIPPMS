import { useMemo } from 'react';
import { useAssets } from '../../context/AssetsContext';
import { daysUntil, urgencyLevel, URGENCY_LABEL } from '../../utils/portfolioUtils';
import { TypeTag } from './Badges';
import InteractiveTimeline from '../InteractiveTimeline';

export default function RenewalTracker() {
  const { assets } = useAssets();

  const upcoming = useMemo(() => {
    return assets
      .filter((a) => a.expiryDate && a.status !== 'Abandoned')
      .map((a) => ({ ...a, days: daysUntil(a.expiryDate), level: urgencyLevel(a.expiryDate) }))
      .sort((a, b) => a.days - b.days)
      .map((a) => ({
        id: a.id,
        title: a.title,
        meta: `${a.jurisdiction} · ${a.applicationNumber}`,
        days: a.days < 0 ? `${Math.abs(a.days)}d overdue` : `${a.days}d`,
        label: URGENCY_LABEL[a.level],
        level: a.level,
        detail: (
          <>
            <p style={{ margin: '0 0 0.5rem' }}>
              <TypeTag type={a.type} /> · renews <strong>{a.expiryDate}</strong>
            </p>
            {a.description && <p style={{ margin: 0 }}>{a.description}</p>}
          </>
        ),
      }));
  }, [assets]);

  return (
    <InteractiveTimeline items={upcoming} emptyLabel="No upcoming renewals." />
  );
}
