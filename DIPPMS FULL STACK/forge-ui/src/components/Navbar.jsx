import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import './Navbar.css';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/terms', label: 'Terms' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMobile}>Forge<span>.</span></Link>

        <nav className="navbar-links">
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={location.pathname === link.to ? 'active' : ''}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="navbar-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? '☀' : '☾'}
          </button>

          {user ? (
            <>
              {isAdmin && <Link to="/dashboard" className="btn btn-ghost">Dashboard</Link>}
              {isAdmin && <Link to="/requests" className="btn btn-ghost">Requests</Link>}
              <Link to="/portfolio" className="btn btn-ghost">Portfolio</Link>
              <Link to="/security" className="btn btn-ghost">Security</Link>
              <NotificationBell />
              <button className="btn btn-primary" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">Log in</Link>
          )}

          <button
            className="navbar-burger"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="navbar-mobile-menu glass-panel morph-in">
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={location.pathname === link.to ? 'active' : ''}
              onClick={closeMobile}
            >
              {link.label}
            </Link>
          ))}
          <div className="navbar-mobile-divider" />
          {user ? (
            <>
              {isAdmin && <Link to="/dashboard" onClick={closeMobile}>Dashboard</Link>}
              {isAdmin && <Link to="/requests" onClick={closeMobile}>Requests</Link>}
              <Link to="/portfolio" onClick={closeMobile}>Portfolio</Link>
              <Link to="/security" onClick={closeMobile}>Security</Link>
              <button className="btn btn-primary" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <Link to="/login" onClick={closeMobile}>Log in</Link>
          )}
        </div>
      )}
    </header>
  );
}
