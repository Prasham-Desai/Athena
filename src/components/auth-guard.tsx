'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { useHydration } from '@/hooks/use-hydration';

// TEMP(art-preview): the illustration review route is public in development only. Removed before hand-off.
const PUBLIC_ROUTES = process.env.NODE_ENV === 'development' ? ['/login', '/art-preview'] : ['/login'];

/**
 * AuthGuard
 *
 * Wraps all application content and redirects unauthenticated visitors to /login.
 * The `returnTo` query parameter carries the originally requested path so the
 * user is returned there after a successful login.
 *
 * On public routes (e.g. /login), renders only `{children}` — without the
 * sidebar, DataSeeder, or other app-shell components — so the login page gets
 * a clean, full-screen canvas.
 *
 * On protected routes, renders `null` until authentication is confirmed,
 * preventing any flash of protected content.
 */
export function AuthGuard({ children, shell }: { children: React.ReactNode; shell: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  // The auth flag lives in localStorage, so the server always renders the
  // signed-out state. Wait for hydration before trusting it to avoid a mismatch.
  const hydrated = useHydration();
  const pathname = usePathname();
  const router = useRouter();

  const isPublic = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  );

  useEffect(() => {
    if (!isAuthenticated && !isPublic) {
      const encoded = encodeURIComponent(pathname);
      router.replace(`/login?returnTo=${encoded}`);
    }
  }, [isAuthenticated, isPublic, pathname, router]);

  // Public route (login): render the page without the app shell.
  if (isPublic) return <>{children}</>;

  // Protected route but not yet authenticated → show nothing (blank screen)
  // while the redirect is happening to prevent content flash.
  if (!hydrated || !isAuthenticated) return null;

  // Authenticated: render the full app shell + current page.
  return <>{shell}</>;
}
