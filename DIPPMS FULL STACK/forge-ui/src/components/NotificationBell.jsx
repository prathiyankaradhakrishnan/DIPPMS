import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import './NotificationBell.css';

export default function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const boxRef = useRef(null);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await apiFetch('/notifications/');
      if (res.ok) {
        const data = await res.json();
        setItems(data.results || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (_) { /* fail quiet — bell just stays at last known count */ }
  };

  useEffect(() => {
    if (!user) return;
    load();
    // Poll every 30s so the badge updates without needing a refresh.
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, [user]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const markAllRead = async () => {
    await apiFetch('/notifications/', { method: 'POST', body: JSON.stringify({ action: 'mark_all_read' }) });
    setUnreadCount(0);
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const openNotification = async (n) => {
    if (!n.isRead) {
      await apiFetch(`/notifications/${n.id}/`, { method: 'PATCH', body: JSON.stringify({ isRead: true }) });
      setItems((prev) => prev.map((i) => (i.id === n.id ? { ...i, isRead: true } : i)));
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    setOpen(false);
    if (n.assetId) navigate('/portfolio');
  };

  if (!user) return null;

  return (
    <div className="notification-bell" ref={boxRef}>
      <button className="notification-bell-btn" onClick={() => setOpen((o) => !o)} aria-label="Notifications">
        🔔
        {unreadCount > 0 && <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {open && (
        <div className="notification-dropdown glass-panel morph-in">
          <div className="notification-dropdown-header">
            <span>Notifications</span>
            {unreadCount > 0 && <button className="link-btn" onClick={markAllRead}>Mark all read</button>}
          </div>
          <div className="notification-list">
            {items.length === 0 && <p className="notification-empty">You're all caught up.</p>}
            {items.map((n) => (
              <button
                key={n.id}
                className={`notification-item${n.isRead ? '' : ' unread'}`}
                onClick={() => openNotification(n)}
              >
                <p>{n.message}</p>
                <span>{new Date(n.createdAt).toLocaleString()}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
