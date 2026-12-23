'use client';

import { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds to wait before the section settles. Keep stagger steps small (0.05–0.08). */
  delay?: number;
  as?: 'div' | 'section' | 'li' | 'article';
  id?: string;
  'aria-labelledby'?: string;
  'aria-label'?: string;
}

/** `load`: on screen when the page opened. `scroll`: scrolled into view. `skip`: show it at once. */
type Entrance = 'load' | 'scroll' | 'skip';

const MAX_DELAY = { load: 0.36, scroll: 0.16 };
/** Pixels per millisecond. Faster than this and an entrance would only be seen as a gap. */
const FAST_SCROLL = 1.8;
/** An element that stops just inside the bottom edge enters anyway after this. */
const EDGE_WAIT_MS = 350;

const waiting = new Map<Element, { placed: boolean; enter: (entrance: Entrance) => void }>();
/** `edge` sees an element as its first pixel appears, `inner` once it is properly in view. */
let edge: IntersectionObserver | null = null;
let inner: IntersectionObserver | null = null;
let lastY = 0;
let lastScroll = 0;
let speed = 0;

function trackSpeed() {
  const now = performance.now();
  // After a pause the first event covers one jump, so count it as a short step.
  speed = Math.abs(window.scrollY - lastY) / Math.max(1, Math.min(now - lastScroll, 50));
  lastY = window.scrollY;
  lastScroll = now;
}

const isFast = () => performance.now() - lastScroll < 120 && speed > FAST_SCROLL;

function onEdge(entries: IntersectionObserverEntry[]) {
  for (const { target, isIntersecting, boundingClientRect: box } of entries) {
    const item = waiting.get(target);
    if (!item || box.height === 0) continue;
    if (isIntersecting) {
      if (!item.placed) item.enter('load');
      // Scrolling back up to something that was jumped over: it should already be there.
      else if (isFast() || box.top < 0) item.enter('skip');
      else setTimeout(() => waiting.get(target)?.enter('scroll'), EDGE_WAIT_MS);
    }
    // Already scrolled past, e.g. after going back to a long page.
    else if (box.bottom <= 0) item.enter('skip');
    item.placed = true;
  }
}

function onInner(entries: IntersectionObserverEntry[]) {
  for (const { target, isIntersecting } of entries) {
    const item = waiting.get(target);
    if (isIntersecting && item?.placed) item.enter(isFast() ? 'skip' : 'scroll');
  }
}

/** One pair of observers and one scroll listener serve every Reveal on the page. */
function watch(element: Element, enter: (entrance: Entrance) => void) {
  if (!edge || !inner) {
    edge = new IntersectionObserver(onEdge);
    inner = new IntersectionObserver(onInner, { rootMargin: '0px 0px -12% 0px' });
    lastY = window.scrollY;
    window.addEventListener('scroll', trackSpeed, { passive: true });
  }
  waiting.set(element, { placed: false, enter });
  edge.observe(element);
  inner.observe(element);
  return () => {
    waiting.delete(element);
    edge?.unobserve(element);
    inner?.unobserve(element);
    if (waiting.size > 0) return;
    edge?.disconnect();
    inner?.disconnect();
    edge = inner = null;
    window.removeEventListener('scroll', trackSpeed);
  };
}

/**
 * Scroll reveal: a section or card rises into place, once, as it is scrolled into view.
 * Meters and drawn lines inside it wait for that moment too. Content scrolled past quickly,
 * or already above the viewport, appears at once, so there is never a gap to wait for. The
 * styles, and the reduced-motion version, are the `data-reveal` rules in globals.css.
 *
 * Do not wrap live, stateful UI (recorders, players, timers, open editors,
 * canvases) — reveal the card around them instead.
 */
export function Reveal({ children, className, delay = 0, as = 'div', ...rest }: RevealProps) {
  const Component = as as 'div';
  const ref = useRef<HTMLDivElement>(null);
  const [entrance, setEntrance] = useState<Entrance | null>(null);
  const isWaiting = entrance === null;

  useEffect(() => {
    if (!isWaiting || !ref.current) return;
    return watch(ref.current, setEntrance);
  }, [isWaiting]);

  return (
    <Component
      ref={ref}
      data-reveal={entrance ?? 'wait'}
      style={entrance === 'load' || entrance === 'scroll' ? { animationDelay: `${Math.min(delay, MAX_DELAY[entrance])}s` } : undefined}
      className={className}
      {...rest}
    >
      {children}
    </Component>
  );
}
