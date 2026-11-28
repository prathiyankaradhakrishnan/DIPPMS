import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginForm from '../components/LoginForm';
import '../components/AuthForm.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  const { login, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(username, password, otp);
    if (result.success) {
      navigate('/portfolio');
    } else if (result.twoFactorRequired) {
      setTwoFactorRequired(true);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card glass-panel aurora-edge is-active">
        <p className="eyebrow">Welcome back</p>
        <h1 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>Log in</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
          {twoFactorRequired
            ? 'Two-factor authentication is enabled on this account.'
            : 'Log in to view and manage your IP portfolio.'}
        </p>

        <LoginForm
          username={username}
          setUsername={setUsername}
          password={password}
          setPassword={setPassword}
          otp={otp}
          setOtp={setOtp}
          twoFactorRequired={twoFactorRequired}
          onSubmit={handleSubmit}
          error={error}
          submitLabel={twoFactorRequired ? 'Verify & log in' : 'Log in'}
        />

        {twoFactorRequired && (
          <button
            type="button"
            className="btn btn-ghost"
            style={{ marginTop: '0.5rem', width: '100%' }}
            onClick={() => { setTwoFactorRequired(false); setOtp(''); }}
          >
            &larr; Back
          </button>
        )}

        <p className="auth-footnote">
          Don&rsquo;t have an account? <Link to="/register">Create account</Link>
        </p>
      </div>
    </div>
  );
}
