'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PageLoader, type PageLoaderName } from '@/components/ui/loading';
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
  { path: /^\/exams/, page: 'exams', section: 5 },
  { path: /^\/analytics/, page: 'analytics', section: 6 },
  { path: /^\/settings/, page: 'settings', section: 7 },
  { path: /^\/stories/, page: 'stories', section: 8 },
  { path: /^\/anatomy/, page: 'anatomy', section: 9 },
];

const pageAt = (path: string) => PAGES.find((entry) => entry.path.test(path));
const lastPart = (path: string) => decodeURIComponent(path.slice(path.lastIndexOf('/') + 1));

/**
 * Which way a navigation goes: along the menu, into a page's detail, or back out of it.
 * `settle` is a page that arrives under its loading screen, so it is already in place.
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
 * data attributes; the `data-phase` and `data-move` rules in globals.css do the moving.
 */
export function useRouteMotion(pathname: string): RouteMotion {
  const [state, setState] = useState<RouteMotion>(IDLE);

  const [arrivedAt, setArrivedAt] = useState(pathname);
  if (arrivedAt !== pathname) {
    setArrivedAt(pathname);
    setState({ phase: 'arriving', move: state.slowPath === null ? state.move : 'settle', slowPath: null });
  }

  useEffect(() => {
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
  }, [pathname]);

  useEffect(() => {
    if (state.phase !== 'arriving') return;
    const timer = setTimeout(() => setState(IDLE), ARRIVE_MS);
    return () => clearTimeout(timer);
  }, [state.phase]);

  return state;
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
