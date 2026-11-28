import { useEffect, useRef } from 'react';
import './AnimatedBackground.css';

// Floating molten shards drifting through the scene — position/size/depth/kind
// are hand-tuned so nothing lines up in an obvious grid.
const SHARDS = [
  { size: 90, top: '6%', left: '8%', depth: 0.5, delay: '0s', duration: '24s', kind: 'diamond' },
  { size: 150, top: '14%', left: '84%', depth: 1.1, delay: '-6s', duration: '30s', kind: 'ring' },
  { size: 56, top: '58%', left: '4%', depth: 0.35, delay: '-11s', duration: '19s', kind: 'diamond' },
  { size: 110, top: '70%', left: '76%', depth: 0.9, delay: '-15s', duration: '27s', kind: 'hex' },
  { size: 40, top: '36%', left: '48%', depth: 0.25, delay: '-4s', duration: '17s', kind: 'diamond' },
  { size: 170, top: '2%', left: '42%', depth: 1.35, delay: '-2s', duration: '34s', kind: 'ring' },
  { size: 66, top: '84%', left: '32%', depth: 0.55, delay: '-18s', duration: '22s', kind: 'hex' },
  { size: 34, top: '46%', left: '90%', depth: 0.3, delay: '-9s', duration: '16s', kind: 'diamond' },
];

export default function AnimatedBackground() {
  const sceneRef = useRef(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;

    let frame = null;
    const onMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        scene.style.setProperty('--mx', x.toFixed(3));
        scene.style.setProperty('--my', y.toFixed(3));
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="forge-bg" aria-hidden="true">
      <div className="forge-bg-scene" ref={sceneRef}>
        <div className="forge-glow" />
        <div className="forge-banner forge-banner-a" />
        <div className="forge-banner forge-banner-b" />
        {SHARDS.map((s, i) => (
          <span
            key={i}
            className={`forge-shard forge-shard-${s.kind}`}
            style={{
              width: s.size,
              height: s.size,
              top: s.top,
              left: s.left,
              animationDelay: s.delay,
              animationDuration: s.duration,
            }}
          />
        ))}
      </div>
    </div>
  );
}
