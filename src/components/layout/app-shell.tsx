'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, LayoutGroup } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import {
  SquaresFour,
  BookOpen,
  CalendarDays,
  Notebook,
  RotateCcw,
  Exam,
  BarChart3,
  Settings,
  DotsThree,
  Lock,
  X,
  type IconType,
} from '@/components/ui/icons';
import { Logo } from '@/components/brand/logo';
import { SiteFooter } from '@/components/layout/site-footer';
import { PAGE_FRAME, RouteOverlay, useRouteMotion } from '@/components/ui/route-loader';
import { AcademicYearMenu, AcademicYearNavSection } from './academic-year-selector';
import { useTimerStore } from '@/store/timer-store';
import { useAuthStore } from '@/store/auth-store';
import { cn } from '@/lib/utils';
import { FEATURE_FLAGS } from '@/lib/feature-flags';

interface NavItem {
  href: string;
  label: string;
  /** Shorter label where space is tight (header and dock). */
  short?: string;
  /** Label for the phone dock, when it differs again. */
  dock?: string;
  icon: IconType;
}

const ALL_NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', dock: 'Today', icon: SquaresFour },
  { href: '/subjects', label: 'Subjects', icon: BookOpen },
  { href: '/planner', label: 'Daily Planner', short: 'Planner', icon: CalendarDays },
  { href: '/notes', label: 'Notes', icon: Notebook },
  { href: '/revisions', label: 'Revisions', dock: 'Revise', icon: RotateCcw },
  { href: '/exams', label: 'Exams', icon: Exam },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

/** Every destination, less any section switched off in lib/feature-flags.ts. */
export const NAV_ITEMS = ALL_NAV_ITEMS.filter((item) => item.href !== '/notes' || FEATURE_FLAGS.notes);

/** The four destinations reached for most; the rest live under "More" in the dock. */
const DOCK_HREFS = ['/dashboard', '/subjects', '/planner', '/revisions'];

const SPRING = { type: 'spring', stiffness: 380, damping: 34, mass: 0.9 } as const;

function formatClock(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

function matches(current: string, href: string) {
  if (href === '/planner') return current === '/planner' || current === '/tasks';
  return current.startsWith(href);
}

/**
 * Tracks the page scroll for the header: `hidden` while scrolling down (the
 * header slides up and out), cleared as soon as the reader scrolls up or is
 * near the top; `scrolled` once the page has left the top, for the compact,
 * more opaque state.
 */
function useHeaderScroll() {
  const [state, setState] = useState({ hidden: false, scrolled: false });

  useEffect(() => {
    const THRESHOLD = 6;
    const TOP_ZONE = 96;
    let lastY = Math.max(0, window.scrollY);
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      const moved = Math.abs(delta) > THRESHOLD;
      setState((prev) => {
        let hidden = prev.hidden;
        if (y < TOP_ZONE) hidden = false;
        else if (delta > THRESHOLD) hidden = true;
        else if (delta < -THRESHOLD) hidden = false;
        const scrolled = y > 8;
        return hidden === prev.hidden && scrolled === prev.scrolled ? prev : { hidden, scrolled };
      });
      // Small movements accumulate, so a slow scroll still counts.
      if (moved || y < TOP_ZONE) lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return state;
}

/** A live chip for a running or paused focus session, linking back to the planner. */
function SessionChip() {
  const isMainRunning = useTimerStore((state) => state.isMainRunning);
  const mainSeconds = useTimerStore((state) => state.mainSeconds);
  const activeTarget = useTimerStore((state) => state.activeTarget);

  if (!isMainRunning && mainSeconds <= 0) return null;

  const title = activeTarget?.title || 'Focus session';
  const state = isMainRunning ? 'In session' : 'Paused';

  return (
    <Link
      href="/planner"
      aria-label={`${state}: ${title}, ${formatClock(mainSeconds)}. Open the planner`}
      title={`${state} · ${title}`}
      className={cn(
        'flex h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-bold transition-transform duration-300 hover:-translate-y-0.5',
        isMainRunning ? 'bg-berry-soft text-berry-ink' : 'bg-gold-soft text-gold-ink',
      )}
    >
      <span className={cn('h-2 w-2 shrink-0 rounded-full bg-current', isMainRunning && 'live-dot')} aria-hidden="true" />
      <span className="num">{formatClock(mainSeconds)}</span>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [optimisticPath, setOptimisticPath] = useState(pathname);
  const [moreOpen, setMoreOpen] = useState(false);
  const logout = useAuthStore((state) => state.logout);

  // Follow real navigation (back/forward, redirects) after an optimistic highlight,
  // and close the menu sheet when the route changes.
  const [syncedPath, setSyncedPath] = useState(pathname);
  if (syncedPath !== pathname) {
    setSyncedPath(pathname);
    setOptimisticPath(pathname);
    setMoreOpen(false);
  }

  // The header tucks away while scrolling down and returns on the way up.
  // It always stays while the menu sheet is open or a page is loading.
  const { hidden: scrolledAway, scrolled } = useHeaderScroll();
  const { phase, move, slowPath } = useRouteMotion(pathname);
  const headerHidden = scrolledAway && !moreOpen && slowPath === null;

  // Sticky toolbars and toasts move up with the header (see `data-header` rules in globals.css).
  useEffect(() => {
    const root = document.documentElement;
    if (headerHidden) root.dataset.header = 'hidden';
    else delete root.dataset.header;
    return () => {
      delete root.dataset.header;
    };
  }, [headerHidden]);

  const isActive = (href: string) => matches(optimisticPath, href);
  const dockItems = NAV_ITEMS.filter((item) => DOCK_HREFS.includes(item.href));
  const moreItems = NAV_ITEMS.filter((item) => !DOCK_HREFS.includes(item.href));
  const moreActive = moreItems.some((item) => isActive(item.href));

  return (
    <div data-phase={phase} data-move={move} className="relative flex min-h-dvh flex-col">
      {/* Soft light behind every page */}
      <div className="wash" aria-hidden="true"><i /><i /><i /></div>

      <a
        href="#main"
        className="btn btn-ink fixed left-4 top-4 z-[var(--z-toast)] -translate-y-24 focus-visible:translate-y-0"
      >
        Skip to content
      </a>

      {/* ------------------------------------------------------------------ */}
      {/* Header: a floating bar. Slides away on scroll down, back on scroll  */}
      {/* up. Full navigation from the `nav` breakpoint.                      */}
      {/* ------------------------------------------------------------------ */}
      <header
        className={cn(
          'sticky top-0 z-[var(--z-navigation)] px-3 pt-3 transition-transform duration-500 ease-out will-change-transform sm:px-5 lg:px-8',
          // Keyboard focus inside the header always brings it back.
          headerHidden && '-translate-y-[calc(100%+0.75rem)] focus-within:translate-y-0',
        )}
      >
        <div
          className={cn(
            'relative mx-auto flex w-full max-w-[87.5rem] items-center gap-2 rounded-full border pl-2.5 pr-2 backdrop-blur-xl h-[3.75rem] transition-[background-color,border-color,box-shadow] duration-500 ease-out sm:gap-3',
            scrolled
              ? 'border-line bg-surface-solid/90 shadow-[0_22px_44px_-22px_rgba(var(--shadow-rgb),0.6)]'
              : 'border-[var(--surface-border)] bg-surface shadow-[var(--shadow-card)]',
          )}
        >
          {/* A hairline of the brand gradient along the top edge */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-[image:var(--grad-brand)] opacity-60 [mask-image:linear-gradient(90deg,transparent,#000_22%,#000_78%,transparent)]"
          />

          <Link
            href="/dashboard"
            onClick={() => setOptimisticPath('/dashboard')}
            aria-label="Athena — Dashboard"
            className="flex shrink-0 items-center rounded-full pr-2 transition-transform duration-300 ease-out hover:-rotate-2 hover:scale-[1.03]"
          >
            <Logo size="sm" />
          </Link>

          <nav aria-label="Primary" className="mx-auto hidden min-w-0 overflow-x-auto scrollbar-none nav:block">
            <LayoutGroup id="header-nav">
              {/* An inset track; the current page is a raised gradient pill that glides between items. */}
              <ul className="flex w-max items-center gap-0.5 rounded-full bg-well p-1 ring-1 ring-inset ring-line">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOptimisticPath(item.href)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'group/nav relative flex h-9 select-none items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors duration-300',
                          active
                            ? 'text-[var(--on-brand)]'
                            : 'text-ink-soft hover:bg-surface-solid hover:text-ink hover:shadow-[0_4px_12px_-6px_rgba(var(--shadow-rgb),0.45)]',
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="header-active"
                            className="absolute inset-0 rounded-full bg-[image:var(--grad-action)] shadow-[0_10px_20px_-10px_rgba(208,69,123,0.9)]"
                            transition={SPRING}
                          />
                        )}
                        <Icon
                          weight={active ? 'fill' : 'regular'}
                          aria-hidden="true"
                          className={cn(
                            'relative z-10 h-[1.05rem] w-[1.05rem] shrink-0 transition-transform duration-300 ease-out group-hover/nav:-translate-y-px group-hover/nav:scale-110',
                            // Below 1440px only the current page shows its icon, so eight labels still fit.
                            !active && 'hidden min-[90rem]:block',
                          )}
                        />
                        <span className="relative z-10">{item.short ?? item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </LayoutGroup>
          </nav>

          <div className="ml-auto flex min-w-0 items-center gap-1.5 nav:ml-0">
            <SessionChip />
            <AcademicYearMenu />
            <button
              type="button"
              onClick={logout}
              aria-label="Lock Athena"
              title="Lock Athena"
              className="btn btn-ghost btn-icon btn-sm hidden h-10 w-10 sm:inline-flex"
            >
              <Lock className="h-[1.15rem] w-[1.15rem]" />
            </button>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Page                                                                */}
      {/* ------------------------------------------------------------------ */}
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <div className={cn(PAGE_FRAME, 'page-stage')}>
          {children}
          <SiteFooter />
        </div>
      </main>

      {/* Stands in for a page that is slow to open */}
      <RouteOverlay path={slowPath} />

      {/* Spacer so content clears the floating dock */}
      <div aria-hidden="true" className="h-[var(--bottom-nav-height)] shrink-0 nav:hidden" />

      {/* ------------------------------------------------------------------ */}
      {/* Dock: phones and tablets                                            */}
      {/* ------------------------------------------------------------------ */}
      <nav
        aria-label="Primary"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[var(--z-navigation)] flex justify-center px-3.5 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] nav:hidden"
      >
        <LayoutGroup id="dock-nav">
          <ul className="pointer-events-auto grid h-[4.25rem] w-full max-w-[30rem] grid-cols-5 items-stretch rounded-full border border-[var(--surface-border)] bg-surface-solid/90 p-1.5 shadow-[0_20px_44px_-16px_rgba(var(--shadow-rgb),0.6)] backdrop-blur-xl">
            {dockItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <li key={item.href} className="min-w-0">
                  <Link
                    href={item.href}
                    onClick={() => setOptimisticPath(item.href)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative flex h-full select-none flex-col items-center justify-center gap-0.5 rounded-full transition-colors duration-300',
                      active ? 'text-rose-ink' : 'text-ink-soft',
                    )}
                  >
                    {active && <motion.span layoutId="dock-active" className="absolute inset-0 rounded-full bg-rose-soft" transition={SPRING} />}
                    <Icon weight={active ? 'fill' : 'regular'} className="relative z-10 h-[1.4rem] w-[1.4rem]" />
                    <span className="relative z-10 truncate text-2xs font-bold leading-none">{item.dock ?? item.short ?? item.label}</span>
                  </Link>
                </li>
              );
            })}
            <li className="min-w-0">
              <button
                type="button"
                onClick={() => setMoreOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={moreOpen}
                className={cn(
                  'relative flex h-full w-full select-none flex-col items-center justify-center gap-0.5 rounded-full transition-colors duration-300',
                  moreActive ? 'text-rose-ink' : 'text-ink-soft',
                )}
              >
                {moreActive && <motion.span layoutId="dock-active" className="absolute inset-0 rounded-full bg-rose-soft" transition={SPRING} />}
                <DotsThree weight="bold" className="relative z-10 h-[1.4rem] w-[1.4rem]" />
                <span className="relative z-10 text-2xs font-bold leading-none">More</span>
              </button>
            </li>
          </ul>
        </LayoutGroup>
      </nav>

      {/* ------------------------------------------------------------------ */}
      {/* "More" sheet                                                        */}
      {/* ------------------------------------------------------------------ */}
      <Dialog.Root open={moreOpen} onOpenChange={setMoreOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="overlay data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in nav:hidden" />
          <Dialog.Content className="dialog fixed inset-x-0 bottom-0 z-[var(--z-modal)] mx-auto flex max-h-[88dvh] w-full max-w-[36rem] flex-col rounded-b-none border-b-0 pb-safe outline-none data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in nav:hidden">
            <span aria-hidden="true" className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-line-strong" />
            <div className="flex items-center justify-between px-6 pb-3 pt-4">
              <Dialog.Title className="display text-2xl text-ink">Menu</Dialog.Title>
              <Dialog.Description className="sr-only">All sections of Athena and the academic year switcher.</Dialog.Description>
              <Dialog.Close className="btn btn-ghost btn-icon btn-sm -mr-2" aria-label="Close menu">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
              <ul className="grid grid-cols-2 gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => {
                          setOptimisticPath(item.href);
                          setMoreOpen(false);
                        }}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex min-h-[3.25rem] items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold transition-colors',
                          active ? 'bg-ink text-paper' : 'text-ink active:bg-well',
                        )}
                      >
                        <Icon weight={active ? 'fill' : 'regular'} className="h-5 w-5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="my-5 border-t border-line" />

              <AcademicYearNavSection onSwitched={() => setMoreOpen(false)} />

              <div className="my-5 border-t border-line" />

              <button type="button" onClick={logout} className="btn btn-outline btn-block">
                <Lock className="h-4 w-4" />
                Lock Athena
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
