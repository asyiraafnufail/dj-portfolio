'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, KeyRound, Lock, Mail } from 'lucide-react';
import { createClient } from '@/src/lib/supabase/client';
import ThemeToggle from '@/src/components/ThemeToggle';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMessage(error.message || 'Failed to sign in. Check your email & password.');
      setLoading(false);
      return;
    }

    router.push('/admin');
    router.refresh();
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-12 text-[var(--foreground)] transition-colors duration-200">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm rounded-2xl border border-[var(--hairline-strong)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-tone)]">
            <Lock className="h-5 w-5" />
          </div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-tone)]">
            CANKZ Studio Desk
          </span>
          <h1 className="mt-1.5 font-display text-xl font-bold tracking-tight text-[var(--foreground)] sm:text-2xl">
            Control Panel Login
          </h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Sign in to manage tracks, venues, archive photos, and press kit links.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-xs font-medium text-red-600 dark:text-red-300">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-[var(--hairline-strong)] bg-[var(--background)] py-2.5 pl-10 pr-3.5 text-sm text-[var(--foreground)] placeholder-[var(--muted)]/60 outline-none transition-colors focus:border-[var(--accent-border)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
              Password
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[var(--hairline-strong)] bg-[var(--background)] py-2.5 pl-10 pr-3.5 text-sm text-[var(--foreground)] placeholder-[var(--muted)]/60 outline-none transition-colors focus:border-[var(--accent-border)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-xl bg-[var(--cta-bg)] py-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[var(--cta-fg)] transition-colors hover:bg-[var(--cta-hover)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t border-[var(--hairline)] pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--accent-tone)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
