// In dev this defaults to the local Django server. For a deployed build,
// set VITE_API_BASE (e.g. in a `.env.production` file or your host's env
// vars) to your backend's URL, e.g. https://api.yourdomain.com/api
export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000/api';

async function refreshAccessToken() {
  const refresh = localStorage.getItem('forge_refresh');
  if (!refresh) return false;

  const res = await fetch(`${API_BASE}/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) return false;

  const data = await res.json();
  localStorage.setItem('forge_access', data.access);
  // Refresh-token rotation is on server-side (ROTATE_REFRESH_TOKENS +
  // BLACKLIST_AFTER_ROTATION) — the old refresh token is blacklisted the
  // moment it's used, so the new one returned here MUST replace it or the
  // next refresh attempt will fail with a blacklisted-token error.
  if (data.refresh) localStorage.setItem('forge_refresh', data.refresh);
  return true;
}

// Wraps fetch(): attaches the JWT access token, and if the server says the
// token expired (401), refreshes it once and retries automatically.
export async function apiFetch(path, options = {}) {
  const access = localStorage.getItem('forge_access');
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  // For FormData, let the browser set Content-Type itself (it needs to add
  // the multipart boundary) — setting it manually breaks the upload.
  const headers = { ...(isFormData ? {} : { 'Content-Type': 'application/json' }), ...(options.headers || {}) };
  if (access) headers.Authorization = `Bearer ${access}`;

  let res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers.Authorization = `Bearer ${localStorage.getItem('forge_access')}`;
      res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    }
  }

  return res;
}
