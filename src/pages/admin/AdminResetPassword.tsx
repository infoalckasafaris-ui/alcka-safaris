import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Loader2, ArrowLeft, Check } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useMeta, SITE_NAME } from '@/lib/seo';
import { useSettings } from '@/lib/hooks';

export default function AdminResetPassword() {
  useMeta({ title: 'Set New Password', description: `${SITE_NAME} admin password reset.`, path: '/admin/reset-password', noindex: true });
  const settings = useSettings();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setDone(true);
      setTimeout(() => navigate('/admin'), 2000);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-forest-950 px-5">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          {settings?.logo_url ? (
            <img src={settings.logo_url} alt={SITE_NAME} className="mx-auto h-14 w-14 rounded-full object-cover" />
          ) : (
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold-500 text-forest-950">
              <Compass className="h-7 w-7" />
            </span>
          )}
          <h1 className="mt-5 font-display text-2xl font-bold text-white">Set New Password</h1>
          <p className="mt-1 text-sm text-white/60">{user ? 'Enter your new password below' : 'Choose a new password for your account'}</p>
        </div>

        <form onSubmit={submit} className="rounded-3xl bg-white p-7 shadow-2xl">
          {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{error}</p>}
          {done && <p className="mb-4 rounded-xl bg-forest-50 px-4 py-3 text-sm text-forest-700 ring-1 ring-forest-200">Password updated! Redirecting…</p>}
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">New Password</span>
            <input className="input-lux" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
          </label>
          <button type="submit" disabled={loading} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 py-3.5 text-base font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400 disabled:opacity-60">
            {loading ? <><Loader2 className="h-5 w-5 animate-spin" /> Updating…</> : done ? <><Check className="h-5 w-5" /> Updated</> : 'Update Password'}
          </button>
          <Link to="/admin/login" className="mt-4 flex items-center justify-center gap-1.5 text-sm font-medium text-forest-700 hover:text-forest-900">
            <ArrowLeft className="h-4 w-4" /> Back to login
          </Link>
        </form>
      </div>
    </div>
  );
}
