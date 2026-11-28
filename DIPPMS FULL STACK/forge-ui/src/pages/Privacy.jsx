import './LegalDoc.css';

export default function Privacy() {
  return (
    <div className="page-container" style={{ maxWidth: 720 }}>
      <p className="eyebrow">Legal</p>
      <h1 style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>Privacy policy</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
        Placeholder text for development only — replace with reviewed legal copy before launch.
      </p>

      <div className="legal-doc glass-panel">
        <h3><span>01</span> Data we collect</h3>
        <p>We collect account details you provide, such as your name and email, and basic usage data.</p>

        <h3><span>02</span> How we use your data</h3>
        <p>Your data is used to operate the service, improve it, and communicate important updates.</p>

        <h3><span>03</span> Third-party sharing</h3>
        <p>We do not sell your data. Limited data may be shared with service providers who help us run Forge.</p>

        <h3><span>04</span> Your rights</h3>
        <p>You can request access to, correction of, or deletion of your data at any time.</p>
      </div>
    </div>
  );
}
