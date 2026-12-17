'use client';

import React, { useEffect, useState } from 'react';

const SESSION_KEY = 'luvko_admin_authed';

export function AdminLoginGate({ children }: { children: React.ReactNode }) {
  const [checked, setChecked] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [setupMsg, setSetupMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      setAuthed(window.sessionStorage.getItem(SESSION_KEY) === '1');
    } catch {
      setAuthed(false);
    } finally {
      setChecked(true);
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSetupMsg(null);
    try {
      const res = await fetch('/api/gas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'checkAdminPin', pin }),
      });
      const data = await res.json();
      if (!res.ok || data?.success === false) {
        const msg = data?.message || 'Incorrect Admin PIN';
        if (String(msg).toLowerCase().includes('not configured')) setNeedsSetup(true);
        throw new Error(msg);
      }
      window.sessionStorage.setItem(SESSION_KEY, '1');
      setAuthed(true);
      setPin('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleSetup() {
    setLoading(true);
    setError(null);
    setSetupMsg(null);
    try {
      const res = await fetch('/api/gas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'setupAdminPin' }),
      });
      const data = await res.json();
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || 'Setup failed');
      }
      setNeedsSetup(false);
      setSetupMsg('Admin PIN initialized. You can now log in with the configured PIN.');
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Setup failed';
      if (String(msg).toLowerCase().includes('invalid action')) {
        setSetupMsg('Run setupAdminPin() once in Apps Script editor (Run ▶), then come back and log in. No redeploy needed.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    try { window.sessionStorage.removeItem(SESSION_KEY); } catch {}
    setAuthed(false);
    setPin('');
  }

  if (!checked) return <div className="min-h-screen bg-forest-ground" />;

  if (!authed) {
    return (
      <div className="min-h-screen bg-forest-ground flex items-center justify-center p-lg">
        <form onSubmit={handleSubmit} className="w-full max-w-md rounded-xl bg-forest-surface border border-forest-outline p-xl flex flex-col gap-md">
          <div className="flex items-center gap-sm">
            <div className="w-10 h-10 rounded-full bg-forest-surface-high border border-warm-gold text-warm-gold flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg icon-filled" aria-hidden="true">lock</span>
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-warm-gold">Admin Login</h1>
              <p className="font-body text-body-md text-on-forest-muted">Enter admin PIN to access the dashboard</p>
            </div>
          </div>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-forest-muted">Admin PIN</span>
            <input
              type="password"
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="rounded-lg bg-forest-sidebar border border-forest-outline text-on-forest-surface px-md py-sm font-body text-body-md focus:border-warm-gold focus:ring-0"
              placeholder="Enter PIN"
            />
          </label>
          {error && <p className="font-body text-body-md text-dark-error">{error}</p>}
          {setupMsg && <p className="font-body text-body-md text-warm-gold">{setupMsg}</p>}
          <button type="submit" disabled={loading} className="mt-sm w-full py-sm rounded-full bg-warm-gold text-on-warm-gold font-label text-label-lg hover:opacity-90 disabled:opacity-60">
            {loading ? 'Checking...' : 'Unlock Admin'}
          </button>
          {needsSetup && (
            <button type="button" onClick={handleSetup} disabled={loading} className="w-full py-sm rounded-full bg-forest-surface-high text-on-forest-surface border border-forest-outline font-label text-label-md hover:bg-forest-sidebar disabled:opacity-60">
              {loading ? 'Setting up...' : 'Initialize Admin PIN (one-time)'}
            </button>
          )}
          <p className="font-body text-body-md text-on-forest-muted text-center">PIN is verified by Google Apps Script. Never stored in frontend code.</p>
        </form>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={logout}
        className="fixed bottom-4 right-4 z-50 px-md py-xs rounded-full bg-forest-surface border border-forest-outline text-on-forest-muted hover:text-warm-gold font-label text-label-md"
      >
        Lock Admin
      </button>
      {children}
    </div>
  );
}
