import { useState } from 'react';
import './InteractiveTimeline.css';

// items: [{ id, title, meta, days, level, label, detail }]
// `level` drives node color (overdue | critical | warning | safe).
export default function InteractiveTimeline({ items, emptyLabel = 'Nothing to show.' }) {
  const [openId, setOpenId] = useState(items[0]?.id ?? null);

  if (!items.length) {
    return <p className="asset-empty">{emptyLabel}</p>;
  }

  return (
    <div className="itl">
      <div className="itl-rail" aria-hidden="true" />
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <div key={item.id} className={`itl-row itl-${item.level}`}>
            <button
              className="itl-node"
              onClick={() => setOpenId(open ? null : item.id)}
              aria-expanded={open}
            >
              <span className="itl-node-dot" />
            </button>

            <div className="itl-content">
              <button className="itl-summary" onClick={() => setOpenId(open ? null : item.id)}>
                <div className="itl-summary-text">
                  <p className="itl-title">{item.title}</p>
                  <p className="itl-meta">{item.meta}</p>
                </div>
                <div className="itl-days">
                  <span className="itl-days-count">{item.days}</span>
                  <span className="itl-days-label">{item.label}</span>
                </div>
                <span className={`itl-chevron ${open ? 'itl-chevron-open' : ''}`}>›</span>
              </button>

              <div className={`itl-detail ${open ? 'itl-detail-open' : ''}`}>
                <div className="itl-detail-inner">{item.detail}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
