import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RegisterForm from '../components/RegisterForm';
import '../components/AuthForm.css';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(null); // { id, username } once the account exists

  const { register, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await register({ username, email, password, confirmPassword, acceptedTerms });
    setSubmitting(false);

    if (result.success) {
      // Show the newly created client id for a moment, then continue on
      // to the portfolio since register() already logged them in.
      setCreated({ id: result.id, username: result.username });
      setTimeout(() => navigate('/portfolio'), 1200);
    }
  };

  if (created) {
    return (
      <div className="auth-shell">
        <div className="auth-card glass-panel aurora-edge is-active">
          <p className="eyebrow">Account created</p>
          <h1 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>Welcome, {created.username}</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>
            Your client account has been created — client ID{' '}
            <strong>#{created.id}</strong>.
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.75rem' }}>
            Taking you to your portfolio…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-shell">
      <div className="auth-card glass-panel aurora-edge is-active">
        <h1 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>Create your account</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
          Set up a client account to upload and track your own IP assets.
        </p>

        <RegisterForm
          username={username}
          setUsername={setUsername}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          acceptedTerms={acceptedTerms}
          setAcceptedTerms={setAcceptedTerms}
          onSubmit={handleSubmit}
          error={error}
          submitting={submitting}
        />

        <p className="auth-footnote">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
