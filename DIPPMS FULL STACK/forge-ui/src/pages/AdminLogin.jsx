import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoginForm from '../components/LoginForm';
import '../components/AuthForm.css';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const { login, logout, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    const success = await login(username, password);
    if (!success) return;

    // login() only verifies the credentials — it doesn't know which portal
    // the person came in through. Check the role it fetched from /me/ and
    // reject non-admin accounts from the admin door.
    const saved = JSON.parse(localStorage.getItem('forge_user') || 'null');
    if (!saved?.isAdmin) {
      logout();
      setLocalError('This account does not have admin access. Use the client login instead.');
      return;
    }

    navigate('/dashboard');
  };

  return (
    <div className="auth-shell">
      <div className="auth-card glass-panel aurora-edge is-active">
        <p className="eyebrow">Admin Portal</p>
        <h1 style={{ fontSize: '2rem', marginTop: '0.5rem' }}>Admin log in</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
          Demo credentials — username: <strong>admin</strong>, password: <strong>admin123</strong>
        </p>

        <LoginForm
          username={username}
          setUsername={setUsername}
          password={password}
          setPassword={setPassword}
          onSubmit={handleSubmit}
          error={localError || error}
          submitLabel="Log in as admin"
        />
      </div>
    </div>
  );
}
