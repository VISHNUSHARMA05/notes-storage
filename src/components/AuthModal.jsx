import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Cloud, Copy, Database, LogOut, ShieldCheck, Sparkles, X } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export default function AuthModal({ user, onAuthSuccess, onClose }) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError('');
    setMessage('');

    try {
      if (mode === 'signup') {
        const { data, error: signUpErr } = await supabase.auth.signUp({ email, password });
        if (signUpErr) throw signUpErr;
        if (data?.user && !data.session) {
          setMessage('Account created! Please check your email inbox to confirm your address.');
        } else {
          onAuthSuccess?.();
          onClose();
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) throw signInErr;
        onAuthSuccess?.();
        onClose();
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    setLoading(true);
    await supabase.auth.signOut();
    setLoading(false);
    onClose();
  };

  const envSnippet = `VITE_SUPABASE_URL=https://your-project-id.supabase.co\nVITE_SUPABASE_ANON_KEY=your-supabase-anon-key`;

  const copySnippet = () => {
    navigator.clipboard?.writeText(envSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.93, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 14 }}
        className="w-full max-w-lg rounded-2xl border border-[#D4AF37]/35 bg-[#080F26]/95 p-6 shadow-royal-gold"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#F3D37A]">
              {isSupabaseConfigured ? <Cloud className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                {user
                  ? 'Cloud Sync Connected'
                  : isSupabaseConfigured
                    ? 'Sign In to Notes Storage'
                    : 'Supabase Cloud Setup'}
              </h3>
              <p className="text-xs text-slate-400">
                {isSupabaseConfigured
                  ? 'Sync folders, notes, PDFs, and files across all devices'
                  : 'Currently running in instant local Demo Mode'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mt-5 space-y-4 text-sm text-slate-300">
            <div className="rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 p-3.5 text-xs leading-relaxed text-[#F3D37A]">
              <strong>Demo Mode Active:</strong> You can explore nested 3D folders, upload files,
              write Markdown notes, and test the 3D Dustbin immediately. Changes persist in your
              browser storage.
            </div>

            <div className="space-y-2 text-xs leading-relaxed text-slate-300">
              <p className="flex items-center gap-2 font-semibold text-white">
                <Database className="h-4 w-4 text-blue-400" />
                Enable Multi-Device Cloud Sync in 3 Steps:
              </p>
              <ol className="ml-5 list-decimal space-y-1.5 text-slate-300">
                <li>
                  Create a free Supabase project and execute{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-[#F3D37A]">
                    supabase/schema.sql
                  </code>{' '}
                  in the Supabase SQL Editor.
                </li>
                <li>
                  Add your Project URL &amp; Anon Key to{' '}
                  <code className="rounded bg-white/10 px-1.5 py-0.5 text-blue-300">
                    .env.local
                  </code>{' '}
                  (or Vercel Environment Variables).
                </li>
                <li>Restart the dev server or redeploy on Vercel and sign in!</li>
              </ol>
            </div>

            <div className="relative rounded-xl border border-white/10 bg-[#050814] p-3 font-mono text-xs text-blue-200">
              <pre className="overflow-x-auto">{envSnippet}</pre>
              <button
                type="button"
                onClick={copySnippet}
                className="absolute right-2 top-2 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-300 hover:bg-white/15"
              >
                {copied ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Check className="h-3 w-3" /> Copied
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Copy className="h-3 w-3" /> Copy
                  </span>
                )}
              </button>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-gradient-to-r from-[#F3D37A] to-[#D4AF37] px-5 py-2 text-xs font-bold text-[#050814]"
              >
                Continue Exploring Demo
              </button>
            </div>
          </div>
        ) : user ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4">
              <ShieldCheck className="h-6 w-6 text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-white">{user.email}</p>
                <p className="text-xs text-emerald-300">
                  Encrypted Supabase Auth &amp; Storage active
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
              >
                Close
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 border border-rose-400/40 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/30"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAuth} className="mt-5 space-y-4">
            <div className="flex rounded-xl border border-white/10 bg-[#050814] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`flex-1 rounded-lg py-2 transition ${
                  mode === 'signin' ? 'bg-[#D4AF37] text-[#050814]' : 'text-slate-300'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex-1 rounded-lg py-2 transition ${
                  mode === 'signup' ? 'bg-[#D4AF37] text-[#050814]' : 'text-slate-300'
                }`}
              >
                Create Account
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="w-full rounded-xl border border-white/15 bg-[#050814] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Password</label>
              <input
                required
                minLength={6}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-[#050814] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D4AF37]"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                {error}
              </p>
            )}
            {message && (
              <p className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-200">
                {message}
              </p>
            )}

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-slate-400 underline hover:text-slate-200"
              >
                Stay in Demo Mode
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-gradient-to-r from-[#F3D37A] to-[#D4AF37] px-5 py-2.5 text-xs font-bold text-[#050814] shadow-royal-gold disabled:opacity-50"
              >
                {loading
                  ? 'Please wait...'
                  : mode === 'signin'
                    ? 'Sign In & Sync'
                    : 'Create Study Vault'}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
