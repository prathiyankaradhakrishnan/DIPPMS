export default function About() {
  return (
    <div className="page-container">
      <p className="eyebrow">About</p>
      <h1 style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>
        Why we built <span className="aurora-text">Forge</span>
      </h1>
      <div className="glass-panel" style={{ maxWidth: 640, marginTop: '1.5rem', padding: '1.75rem 2rem' }}>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
          Forge started as an internal tool for a small team that was tired of
          switching between five different apps to get one piece of work done.
          We built something simpler, kept what mattered, and cut everything else.
        </p>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginTop: '1rem', marginBottom: 0 }}>
          Today Forge is used by teams who want a single, focused place to
          plan and track their work without the overhead.
        </p>
      </div>
    </div>
  );
}
