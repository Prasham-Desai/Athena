'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { useHydration } from '@/hooks/use-hydration';
import { BootScreen } from '@/components/ui/loading';

const PUBLIC_ROUTES = ['/login'];

/**
 * AuthGuard
 *
 * Wraps all application content and redirects unauthenticated visitors to /login.
 * The `returnTo` query parameter carries the originally requested path so the
 * user is returned there after a successful login.
 *
 * On public routes (the landing page at `/` and /login), renders only `{children}` — without the
 * sidebar, DataSeeder, or other app-shell components — so the login page gets
 * a clean, full-screen canvas.
 *
 * On protected routes, renders `null` until this browser is marked as logged in,
 * then confirms the session with the server on opening and on returning to the
 * tab, so an expired session leads to the login page instead of failed requests.
 */
export function AuthGuard({ children, shell }: { children: React.ReactNode; shell: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const checkSession = useAuthStore((s) => s.checkSession);
  // The auth flag lives in localStorage, so the server always renders the
  // signed-out state. Wait for hydration before trusting it to avoid a mismatch.
  const hydrated = useHydration();
  const pathname = usePathname();
  const router = useRouter();

  // The site root is the public landing page; everything under it is the app.
  const isPublic = pathname === '/' || PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  );

  useEffect(() => {
    if (!isAuthenticated && !isPublic) {
      const encoded = encodeURIComponent(pathname);
      router.replace(`/login?returnTo=${encoded}`);
    }
  }, [isAuthenticated, isPublic, pathname, router]);

  useEffect(() => {
    if (!isAuthenticated || isPublic) return;

    const checkWhenVisible = () => {
      if (document.visibilityState === 'visible') void checkSession();
    };
    checkWhenVisible();
    document.addEventListener('visibilitychange', checkWhenVisible);
    return () => document.removeEventListener('visibilitychange', checkWhenVisible);
  }, [isAuthenticated, isPublic, checkSession]);

  // Public route (login): render the page without the app shell.
  if (isPublic) return <>{children}</>;

  // Protected route but not yet authenticated → show the start-up screen, never
  // the content, while the app starts or the redirect is happening.
  if (!hydrated || !isAuthenticated) return <BootScreen />;

  // Authenticated: render the full app shell + current page.
  return <>{shell}</>;
}
