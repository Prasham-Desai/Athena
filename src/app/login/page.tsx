'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { Eye, EyeOff, Unlock, Loader2, AlertCircle } from '@/components/ui/icons';
import { Logo, LogoBadge } from '@/components/brand/logo';
import { FrontispieceArt } from '@/components/brand/art';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// The correct password — hard-coded as required.
// ⚠️  This IS visible in the compiled client bundle; this is a lightweight
//     access gate, NOT production-grade authentication.
// ---------------------------------------------------------------------------
const CORRECT_PASSWORD = 'Trafalgar';

const SECTIONS = ['Subjects', 'Daily Planner', 'Notes', 'Revisions', 'Exams', 'Analytics'];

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
      const safe = returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/';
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
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-paper text-ink">
      <div className="wash" aria-hidden="true"><i /><i /><i /></div>

      <div className="relative z-[1] mx-auto grid min-h-full w-full max-w-[84rem] items-center gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 lg:px-12 lg:py-12">
        {/* ---------------------------------------------------------------- */}
        {/* Frontispiece                                                      */}
        {/* ---------------------------------------------------------------- */}
        <section aria-hidden="true" className="hidden min-w-0 lg:block">
          <div className="animate-rise">
            <Logo size="lg" />
          </div>
          <p className="display mt-10 animate-rise text-hero text-ink [animation-delay:100ms]">
            Wisdom in
            <span className="display-italic text-brand block">every session.</span>
          </p>
          <p className="mt-5 max-w-md animate-rise text-lg text-ink-soft [animation-delay:180ms]">
            Subjects, revisions, daily planning and analytics — the whole syllabus kept in one place.
          </p>
          <div className="mt-2 max-w-[30rem] animate-rise [animation-delay:260ms]">
            <FrontispieceArt />
          </div>
          <ul className="mt-2 flex animate-rise flex-wrap gap-2 [animation-delay:340ms]">
            {SECTIONS.map((section) => (
              <li key={section} className="tag tag-rose">{section}</li>
            ))}
          </ul>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Gate                                                              */}
        {/* ---------------------------------------------------------------- */}
        <main className="mx-auto w-full max-w-md animate-rise [animation-delay:120ms]">
          <div className={cn('card p-6 sm:p-9', shaking && 'animate-shake')}>
            {/* Brand, shown here on small screens where the frontispiece is hidden */}
            <div className="mb-8 flex flex-col items-center text-center lg:hidden">
              <LogoBadge size="lg" />
              <h1 className="display mt-4 text-4xl">Athena</h1>
              <p className="display-italic mt-1.5 text-lg text-ink-soft">Wisdom in every session</p>
            </div>

            <div className="hidden lg:block">
              <p className="eyebrow text-gold-ink">Welcome back</p>
              <h1 className="display mt-3 text-4xl">Unlock Athena</h1>
            </div>

            <p className="text-sm text-ink-soft lg:mt-3 lg:text-base">Enter your password to continue</p>

            <form onSubmit={handleSubmit} noValidate className="mt-6">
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
