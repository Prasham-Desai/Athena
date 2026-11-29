'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { Eye, EyeOff, Unlock, Loader2, AlertCircle } from '@/components/ui/icons';
import { LogoBadge } from '@/components/brand/logo';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// The correct password — hard-coded as required.
// ⚠️  This IS visible in the compiled client bundle; this is a lightweight
//     access gate, NOT production-grade authentication.
// ---------------------------------------------------------------------------
const CORRECT_PASSWORD = 'Trafalgar';

// ---------------------------------------------------------------------------
// Inner component (needs useSearchParams — must be inside Suspense)
// ---------------------------------------------------------------------------
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated } = useAuthStore();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // If already authenticated, redirect immediately.
  useEffect(() => {
    if (isAuthenticated) {
      const returnTo = searchParams.get('returnTo');
      const safe = returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/dashboard';
      router.replace(safe);
    }
  }, [isAuthenticated, router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (password === CORRECT_PASSWORD) {
      setLoading(true);
      setError('');
      login();
      // Navigation is handled by the useEffect above once isAuthenticated flips.
    } else {
      setError('Incorrect password. Please try again.');
      setShaking(true);
      setPassword('');
      setTimeout(() => {
        setShaking(false);
        inputRef.current?.focus();
      }, 600);
    }
  };

  return (
    // One screen, never scrolled: the sign-in sits in the middle of the viewport.
    // Only a very short window (a phone on its side) may scroll, so the button stays reachable.
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-paper px-5 text-ink [@media(max-height:26rem)]:items-start [@media(max-height:26rem)]:overflow-y-auto [@media(max-height:26rem)]:py-4">
      <div className="wash" aria-hidden="true"><i /><i /><i /></div>

      <main className="relative z-[1] w-full max-w-md animate-rise">
        <div className={cn('card p-6 sm:p-9 [@media(max-height:40rem)]:p-6', shaking && 'animate-shake')}>
          <div className="mb-7 flex flex-col items-center text-center [@media(max-height:40rem)]:mb-4">
            <LogoBadge size="lg" className="[@media(max-height:40rem)]:h-12 [@media(max-height:40rem)]:w-12" />
            <h1 className="display mt-4 text-4xl [@media(max-height:40rem)]:mt-2.5 [@media(max-height:40rem)]:text-3xl">Athena</h1>
            <p className="display-italic mt-1.5 text-lg text-ink-soft [@media(max-height:34rem)]:hidden">Wisdom in every session</p>
          </div>

          <p className="text-center text-sm text-ink-soft">Enter your password to continue</p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 [@media(max-height:40rem)]:mt-4">
            <label htmlFor="athena-password" className="field-label">
              Password
            </label>
            <div className="relative">
              <input
                id="athena-password"
                ref={inputRef}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                autoComplete="current-password"
                autoFocus
                required
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'login-error' : undefined}
                className="field min-h-[3.25rem] pr-14 text-base"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-well hover:text-ink"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff className="h-[1.15rem] w-[1.15rem]" /> : <Eye className="h-[1.15rem] w-[1.15rem]" />}
              </button>
            </div>

            <div id="login-error" role="alert" aria-live="polite" className="min-h-8 pt-2">
              {error && (
                <p className="field-error mt-0 flex animate-fade items-center gap-1.5">
                  <AlertCircle className="h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
                  {error}
                </p>
              )}
            </div>

            <button type="submit" disabled={loading || !password} className="btn btn-primary btn-lg btn-block mt-1">
              {loading ? (
                <>
                  <Loader2 className="h-[1.15rem] w-[1.15rem] animate-spin" aria-hidden="true" />
                  Unlocking…
                </>
              ) : (
                <>
                  <Unlock className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
                  Unlock
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page export — wraps form in Suspense for useSearchParams
// ---------------------------------------------------------------------------
export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
