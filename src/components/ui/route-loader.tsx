'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CoverScreen, PageLoader, type PageLoaderName } from '@/components/ui/loading';
import { isLoaderShowing } from '@/lib/loader-presence';
import { ROUTE_START_EVENT } from '@/lib/routes';
import { liftSharedElements } from '@/lib/shared-elements';

/** The width and gutters every page sits in. Loaders use the same frame, so nothing shifts. */
export const PAGE_FRAME = 'mx-auto w-full max-w-[87.5rem] px-4 pb-10 pt-7 sm:px-6 sm:pt-9 lg:px-9 lg:pt-11';

/** Every page, in the order of the navigation, with its loading screen. Detail pages come first. */
const PAGES: { path: RegExp; page: PageLoaderName; section: number }[] = [
  { path: /^\/dashboard/, page: 'dashboard', section: 0 },
  { path: /^\/subjects\/./, page: 'subject', section: 1 },
  { path: /^\/subjects/, page: 'subjects', section: 1 },
  { path: /^\/(planner|tasks)/, page: 'planner', section: 2 },
  { path: /^\/notes/, page: 'notes', section: 3 },
  { path: /^\/revisions\/./, page: 'revision', section: 4 },
  { path: /^\/revisions/, page: 'revisions', section: 4 },
  { path: /^\/deadlines/, page: 'deadlines', section: 5 },
  { path: /^\/exams/, page: 'exams', section: 6 },
  { path: /^\/analytics/, page: 'analytics', section: 7 },
  { path: /^\/settings/, page: 'settings', section: 8 },
  { path: /^\/stories/, page: 'stories', section: 9 },
  { path: /^\/anatomy/, page: 'anatomy', section: 10 },
];

const pageAt = (path: string) => PAGES.find((entry) => entry.path.test(path));
/** The name of the page at a path. */
export const pageNameAt = (path: string) => pageAt(path)?.page;
const lastPart = (path: string) => decodeURIComponent(path.slice(path.lastIndexOf('/') + 1));

/**
 * Which way a navigation goes: along the menu, into a page's detail, or back out of it.
 * `settle` is a page that arrives under the cover or its loading screen, already in place.
 */
type Move = 'next' | 'previous' | 'deeper' | 'back' | 'settle';

function moveBetween(from: string, to: string): Move | undefined {
  if (to.startsWith(`${from}/`)) return 'deeper';
  if (from.startsWith(`${to}/`)) return 'back';
  const [a, b] = [pageAt(from)?.section, pageAt(to)?.section];
  if (a === undefined || b === undefined || a === b) return undefined;
  return b > a ? 'next' : 'previous';
}

/**
 * A page that opens faster than this needs no loading screen. This is why there are no
 * `loading.tsx` files: Next shows those at once, so they flash on every quick page.
 */
const SHOW_AFTER_MS = 240;
const GIVE_UP_AFTER_MS = 15_000;
/** Long enough for the last staggered entrance, and the meters inside it, to finish. */
const ARRIVE_MS = 1800;

interface RouteMotion {
  phase: 'idle' | 'leaving' | 'arriving';
  move?: Move;
  /** The page being opened, once it has taken long enough to need its loading screen. */
  slowPath: string | null;
}

const IDLE: RouteMotion = { phase: 'idle', slowPath: null };

/**
 * Follows a navigation from click to arrival. The shell puts `phase` and `move` on its root as
 * data attributes; the `data-phase` and `data-move` rules in globals.css do the moving. Under the
 * cover (usePageCover) nothing else moves.
 */
export function useRouteMotion(pathname: string, isCovered: boolean): RouteMotion {
  const [state, setState] = useState<RouteMotion>(IDLE);

  const [arrivedAt, setArrivedAt] = useState(pathname);
  if (arrivedAt !== pathname) {
    setArrivedAt(pathname);
    setState({ phase: 'arriving', move: isCovered || state.slowPath !== null ? 'settle' : state.move, slowPath: null });
  }

  useEffect(() => {
    if (isCovered) return;
    let timer: ReturnType<typeof setTimeout>;
    const onStart = (event: Event) => {
      const path = (event as CustomEvent<string>).detail;
      clearTimeout(timer);
      if (path === pathname) {
        setState(IDLE);
        return;
      }
      const move = moveBetween(pathname, path);
      if (move === 'deeper' || move === 'back') liftSharedElements(lastPart(move === 'deeper' ? path : pathname));
      // Next calls this inside its own transition, which would hold the update back until the
      // new page is ready. A microtask runs outside it, so the old page leaves at once.
      queueMicrotask(() => setState({ phase: 'leaving', move, slowPath: null }));
      timer = setTimeout(() => {
        setState({ phase: 'leaving', move, slowPath: path });
        timer = setTimeout(() => setState(IDLE), GIVE_UP_AFTER_MS);
      }, SHOW_AFTER_MS);
    };
    window.addEventListener(ROUTE_START_EVENT, onStart);
    return () => {
      window.removeEventListener(ROUTE_START_EVENT, onStart);
      clearTimeout(timer);
    };
  }, [pathname, isCovered]);

  useEffect(() => {
    if (state.phase !== 'arriving') return;
    const timer = setTimeout(() => setState(IDLE), ARRIVE_MS);
    return () => clearTimeout(timer);
  }, [state.phase]);

  return state;
}

/* -------------------------------------------------------------------------- */
/* The cover between two sections                                              */
/* -------------------------------------------------------------------------- */

/** Coming over the old page. Only then does the next page start to open, so the swap is never seen. */
const COVER_MS = 380;
/** Long enough to read where you are going, however fast the page is. */
const HOLD_MS = 320;
const LIFT_MS = 620;
/** A page still loading its data after this shows its own loading screen instead. */
const COVER_WAIT_MS = 4000;
const GLIDE = [0.65, 0, 0.2, 1] as const;

interface Cover {
  path: string;
  /** When it has finished coming over the old page. */
  coveredAt: number;
  isLifting: boolean;
}

/** Whether a link leaves for another section. Pages inside one section hand over to each other instead. */
function leavesSection(from: string, to: string) {
  const [a, b] = [pageAt(from)?.section, pageAt(to)?.section];
  return a !== undefined && b !== undefined && a !== b;
}

/**
 * Moving to another section, a cover comes up over the old page, names the new one, and lifts
 * once that page is ready. `onClickCapture` goes on the shell, so it sees every link inside it.
 */
export function usePageCover(pathname: string) {
  const router = useRouter();
  const [cover, setCover] = useState<Cover | null>(null);
  const opening = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(opening.current), []);

  const onClickCapture = (event: React.MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (!link?.href || link.origin !== window.location.origin || link.hasAttribute('download')) return;
    if (link.target && link.target !== '_self') return;

    if (!leavesSection(pathname, link.pathname)) {
      // Back to where we still are, before the next page opened
      clearTimeout(opening.current);
      setCover((current) => current && { ...current, isLifting: true });
      return;
    }

    event.preventDefault();
    const href = link.pathname + link.search + link.hash;
    const now = performance.now();
    const coveredAt = cover && !cover.isLifting ? cover.coveredAt : now + COVER_MS;
    router.prefetch(href);
    setCover({ path: link.pathname, coveredAt, isLifting: false });
    clearTimeout(opening.current);
    opening.current = setTimeout(() => router.push(href), Math.max(0, coveredAt - now));
  };

  useEffect(() => {
    if (!cover || cover.isLifting) return;
    const startedAt = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const isReady =
        pathname === cover.path &&
        now >= cover.coveredAt + HOLD_MS &&
        (!isLoaderShowing() || now - startedAt > COVER_WAIT_MS);
      if (isReady || now - startedAt > GIVE_UP_AFTER_MS) setCover({ ...cover, isLifting: true });
    }, 40);
    return () => clearInterval(timer);
  }, [cover, pathname]);

  return {
    onClickCapture,
    isCovered: cover !== null && !cover.isLifting,
    isLifting: cover?.isLifting ?? false,
    coverPath: cover && !cover.isLifting ? cover.path : null,
    onLifted: () => setCover((current) => (current?.isLifting ? null : current)),
  };
}

/** The cover itself: up from below, and away over the top. The header and dock stay above it. */
export function PageCover({ path, onLifted }: { path: string | null; onLifted: () => void }) {
  const isReduced = useReducedMotion();
  const entry = path === null ? undefined : pageAt(path);
  return (
    <AnimatePresence onExitComplete={onLifted}>
      {path !== null && entry && (
        <motion.div
          key="page-cover"
          initial={isReduced ? { opacity: 0 } : { y: '100%' }}
          animate={isReduced ? { opacity: 1 } : { y: 0 }}
          exit={isReduced ? { opacity: 0, transition: { duration: 0.2 } } : { y: '-100%', transition: { duration: LIFT_MS / 1000, ease: GLIDE } }}
          transition={{ duration: (isReduced ? 200 : COVER_MS) / 1000, ease: GLIDE }}
          className="page-cover"
        >
          <div className="wash" aria-hidden="true"><i /><i /><i /></div>
          <CoverScreen key={path} page={entry.page} subjectId={lastPart(path)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Covers the old page, under the header, while a slow page is on its way. The old page stays
 * in place beneath it, so the browser still remembers where it was scrolled to.
 */
export function RouteOverlay({ path }: { path: string | null }) {
  const entry = path === null ? undefined : pageAt(path);
  return (
    <AnimatePresence>
      {path !== null && entry && (
        <motion.div
          key="route-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="fixed inset-0 z-30 overflow-hidden bg-paper pt-[4.5rem]"
        >
          {/* The same light as behind every page, so the colour does not change */}
          <div className="wash" aria-hidden="true"><i /><i /><i /></div>
          <div className={PAGE_FRAME}>
            <PageLoader page={entry.page} subjectId={lastPart(path)} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
