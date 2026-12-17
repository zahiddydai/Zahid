import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

export interface AdminSession {
  token: string;
  username: string;
  envControlled: boolean;
}

interface AdminAuthViewProps {
  onSuccess: (session: AdminSession) => void;
  onBackToSite: () => void;
}

export function AdminAuthView({ onSuccess, onBackToSite }: AdminAuthViewProps) {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [username, setUsername] = useState('Zahid Hasan');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { setupRequired?: boolean }) => {
        if (active) {
          setSetupRequired(Boolean(data.setupRequired));
        }
      })
      .catch(() => {
        if (active) setError('Unable to reach server authentication status.');
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Enter both username and password.');
      return;
    }

    if (setupRequired) {
      if (password.length < 4) {
        setError('Password must be at least 4 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint = setupRequired ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        username?: string;
        envControlled?: boolean;
        error?: string;
      };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      onSuccess({
        token: data.token,
        username: data.username || username.trim(),
        envControlled: Boolean(data.envControlled),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#F8FAFC] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-amber-400 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Live Website</span>
        </button>

        <div className="rounded-2xl border border-white/10 bg-[#131722] p-7 shadow-2xl space-y-6">
          <div className="space-y-2">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
              {setupRequired ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              {setupRequired ? 'Claim Admin Account' : 'Admin Panel Sign In'}
            </h1>
            <p className="text-xs leading-relaxed text-slate-400">
              {setupRequired
                ? 'Configure your initial administrator credentials to unlock full content editing for your website.'
                : 'Sign in with your administrator username and password to manage your portfolio, posts, and inquiries.'}
            </p>
          </div>

          {loadingStatus ? (
            <div className="space-y-3 py-4">
              <div className="h-10 w-full rounded-xl bg-white/5 animate-pulse" />
              <div className="h-10 w-full rounded-xl bg-white/5 animate-pulse" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="admin-user" className="block text-xs font-medium text-slate-300">
                  Admin Username
                </label>
                <input
                  id="admin-user"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  placeholder="Zahid Hasan"
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="admin-pass" className="block text-xs font-medium text-slate-300">
                  {setupRequired ? 'Create Password' : 'Password'}
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={setupRequired ? 'new-password' : 'current-password'}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {setupRequired && (
                <div className="space-y-1.5">
                  <label htmlFor="admin-pass-confirm" className="block text-xs font-medium text-slate-300">
                    Confirm Password
                  </label>
                  <input
                    id="admin-pass-confirm"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-white/10 bg-[#0B0D12] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              )}

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 text-xs font-bold tracking-wide text-[#0B0D12] transition-opacity hover:from-amber-400 hover:to-orange-500 disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                <span>
                  {submitting
                    ? 'Verifying...'
                    : setupRequired
                      ? 'Save Admin Credentials & Enter'
                      : 'Sign In to Admin Panel'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
