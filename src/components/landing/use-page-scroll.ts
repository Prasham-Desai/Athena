'use client';

import { useEffect, useState } from 'react';

/**
 * Tracks the page scroll for the header, exactly as the app shell does:
 * `hidden` while scrolling down (the header slides up and out), cleared as
 * soon as the reader scrolls up or is near the top; `scrolled` once the page
 * has left the top, for the compact, more opaque state.
 */
export function useHeaderScroll() {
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

/**
 * The section being read: the one crossing a line just above the middle of
 * the window. `null` above the first section and below the last.
 * `ids` must be a stable array, in document order.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (!sections.length) return;

    const crossing = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) crossing.add(entry.target.id);
          else crossing.delete(entry.target.id);
        }
        let current: string | null = null;
        for (const id of ids) if (crossing.has(id)) current = id;
        setActive(current);
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}
