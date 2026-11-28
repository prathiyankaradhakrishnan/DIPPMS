import './LegalDoc.css';

export default function Terms() {
  return (
    <div className="page-container" style={{ maxWidth: 720 }}>
      <p className="eyebrow">Legal</p>
      <h1 style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>Terms and conditions</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
        Placeholder text for development only — replace with reviewed legal copy before launch.
      </p>

      <div className="legal-doc glass-panel">
        <h3><span>01</span> Acceptance of terms</h3>
        <p>By creating an account or using Forge, you agree to these terms in full.</p>

        <h3><span>02</span> Use of the service</h3>
        <p>You agree to use Forge only for lawful purposes and not to misuse or attempt to disrupt the platform.</p>

        <h3><span>03</span> Account responsibility</h3>
        <p>You are responsible for keeping your login credentials secure and for all activity under your account.</p>

        <h3><span>04</span> Limitation of liability</h3>
        <p>Forge is provided as-is, without warranties of any kind, to the extent permitted by law.</p>
      </div>
    </div>
  );
}
