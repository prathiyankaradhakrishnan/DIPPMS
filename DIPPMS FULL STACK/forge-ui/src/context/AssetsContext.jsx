import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from './AuthContext';

const AssetsContext = createContext(null);

export function AssetsProvider({ children }) {
  const { user } = useAuth();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/assets/');
      if (res.ok) {
        setAssets(await res.json());
        setError('');
      } else {
        setError('Could not load assets from the server.');
      }
    } catch (err) {
      setError('Could not reach the server. Is the Django backend running on port 8000?');
    } finally {
      setLoading(false);
    }
  };

  // Only fetch once someone is logged in; clear the list on logout.
  useEffect(() => {
    if (user) fetchAssets();
    else setAssets([]);
  }, [user]);

  const addAsset = async (asset) => {
    // Returns the created asset (which already carries the AI Document
    // Verification Assistant's result in its `verification` field — the
    // check runs synchronously on the server before this response comes
    // back) on success, or null on failure.
    const body = asset instanceof FormData ? asset : JSON.stringify(asset);
    const res = await apiFetch('/assets/', { method: 'POST', body });
    if (res.ok) {
      const created = await res.json();
      setAssets((prev) => [created, ...prev]);
      return created;
    }
    setError('Could not save the new asset.');
    return null;
  };

  const updateAsset = async (id, updates) => {
    const body = updates instanceof FormData ? updates : JSON.stringify(updates);
    const res = await apiFetch(`/assets/${id}/`, { method: 'PATCH', body });
    if (res.ok) {
      const updated = await res.json();
      setAssets((prev) => prev.map((a) => (a.id === id ? updated : a)));
      return updated;
    }
    setError('Could not save changes to that asset.');
    return null;
  };

  const deleteAsset = async (id) => {
    const res = await apiFetch(`/assets/${id}/`, { method: 'DELETE' });
    if (res.ok) {
      setAssets((prev) => prev.filter((a) => a.id !== id));
      return true;
    }
    setError('Could not delete that asset.');
    return false;
  };

  return (
    <AssetsContext.Provider
      value={{ assets, addAsset, updateAsset, deleteAsset, loading, error, refetch: fetchAssets }}
    >
      {children}
    </AssetsContext.Provider>
  );
}

export const useAssets = () => useContext(AssetsContext);
