import { createContext, useContext, useState } from 'react';
import { API_BASE, apiFetch } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('forge_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [error, setError] = useState('');

  const register = async ({ username, email, password, confirmPassword, acceptedTerms }) => {
    try {
      const res = await fetch(`${API_BASE}/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, confirmPassword, acceptedTerms }),
      });

      const data = await res.json();

      if (!res.ok) {
        // DRF returns field errors as { field: ["message"] } — surface the
        // first one it finds so the form has something readable to show.
        const firstError = Object.values(data)?.[0];
        setError(Array.isArray(firstError) ? firstError[0] : 'Could not create that account.');
        return { success: false };
      }

      setError('');
      // Account created — log the new client straight in so they land on
      // their portfolio without having to re-enter their credentials.
      const loggedIn = await login(username, password);
      return { success: true, id: data.id, username: data.username, loggedIn };
    } catch (err) {
      setError('Could not reach the server. Is the Django backend running on port 8000?');
      return { success: false };
    }
  };

  // Returns one of: { success: true } | { success: false, twoFactorRequired: true } | { success: false }
  // Callers (Login page) check twoFactorRequired to decide whether to show
  // the OTP field and call login() again with the code filled in — this
  // never triggers an extra step for accounts that haven't enabled 2FA.
  const login = async (username, password, otp = '') => {
    try {
      const res = await fetch(`${API_BASE}/token/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.twoFactorRequired) {
          setError(otp ? 'Invalid two-factor code.' : '');
          return { success: false, twoFactorRequired: true };
        }
        setError('Incorrect username or password.');
        return { success: false };
      }

      localStorage.setItem('forge_access', data.access);
      localStorage.setItem('forge_refresh', data.refresh);

      // Ask the backend who this account actually is (admin/role, 2FA
      // status) so the UI can show/hide controls accordingly — this is
      // never decided on the frontend alone.
      let userData = { username, isAdmin: false, role: 'client', is2FAEnabled: false };
      try {
        const meRes = await fetch(`${API_BASE}/me/`, {
          headers: { Authorization: `Bearer ${data.access}` },
        });
        if (meRes.ok) {
          const me = await meRes.json();
          userData = {
            username: me.username,
            isAdmin: !!me.isAdmin,
            role: me.role || 'client',
            is2FAEnabled: !!me.is2FAEnabled,
          };
        }
      } catch (_) {
        // If /me/ can't be reached, fall back to a non-admin client role —
        // safer than assuming elevated access.
      }

      localStorage.setItem('forge_user', JSON.stringify(userData));
      setUser(userData);
      setError('');
      return { success: true };
    } catch (err) {
      setError('Could not reach the server. Is the Django backend running on port 8000?');
      return { success: false };
    }
  };

  const refreshMe = async () => {
    try {
      const res = await apiFetch('/me/');
      if (!res.ok) return;
      const me = await res.json();
      const userData = {
        username: me.username,
        isAdmin: !!me.isAdmin,
        role: me.role || 'client',
        is2FAEnabled: !!me.is2FAEnabled,
      };
      localStorage.setItem('forge_user', JSON.stringify(userData));
      setUser(userData);
    } catch (_) {
      // Leave the existing cached user in place if this fails.
    }
  };

  const logout = () => {
    localStorage.removeItem('forge_user');
    localStorage.removeItem('forge_access');
    localStorage.removeItem('forge_refresh');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAdmin: !!user?.isAdmin,
      role: user?.role || 'client',
      is2FAEnabled: !!user?.is2FAEnabled,
      login, register, logout, refreshMe, error,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
