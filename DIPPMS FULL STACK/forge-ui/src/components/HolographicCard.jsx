import { useRef } from 'react';
import './HolographicCard.css';

// A glass card that tilts toward the cursor and casts a holographic sheen.
// `accent` lets callers tint the corner glow (e.g. by urgency level).
export default function HolographicCard({ children, className = '', accent, as: Tag = 'div', ...rest }) {
  const ref = useRef(null);

  const handleMove = (e) => {
    const card = ref.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -6;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 6;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
    card.style.setProperty('--holo-x', `${(x / rect.width) * 100}%`);
    card.style.setProperty('--holo-y', `${(y / rect.height) * 100}%`);
  };

  const handleLeave = () => {
    const card = ref.current;
    if (!card) return;
    card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) translateZ(0)';
  };

  return (
    <Tag
      ref={ref}
      className={`holo-card ${className}`}
      style={accent ? { '--holo-accent': accent } : undefined}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...rest}
    >
      <span className="holo-card-bracket holo-card-bracket-tl" />
      <span className="holo-card-bracket holo-card-bracket-br" />
      <div className="holo-card-sheen" />
      <div className="holo-card-body">{children}</div>
    </Tag>
  );
}
