'use client';

import { useLayoutEffect, useRef } from 'react';

/** Where a track's highlight was when it left its last item, kept only until the next item takes over. */
const lastSpots = new WeakMap<Element, { left: number; width: number }>();

/** Sideways position inside the track. Scrolling the page never changes it, so the highlight can't fly up or down. */
function spotIn(track: Element, element: Element) {
  const box = element.getBoundingClientRect();
  return { left: box.left - track.getBoundingClientRect().left + track.scrollLeft, width: box.width };
}

/**
 * The highlight of the current item in a row of tabs. Render it inside that item, and mark the row
 * with `data-highlight-track`: when another item becomes current, it slides there from the last one.
 */
export function SlidingHighlight({ className }: { className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    const track = element?.closest('[data-highlight-track]');
    if (!element || !track) return;

    const from = lastSpots.get(track);
    const to = spotIn(track, element);
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let slide: Animation | undefined;
    if (from?.width && to.width && !isStill) {
      slide = element.animate(
        [
          { transform: `translateX(${from.left - to.left}px)`, width: `${from.width}px` },
          { transform: 'none', width: `${to.width}px` },
        ],
        { duration: 460, easing: 'cubic-bezier(0.3, 1.1, 0.4, 1)' },
      );
    }

    return () => {
      // Even halfway through a slide, the next one sets off from here. The next item reads
      // this in the same update; after that it is out of date.
      lastSpots.set(track, spotIn(track, element));
      slide?.cancel();
      queueMicrotask(() => lastSpots.delete(track));
    };
  }, []);

  return <span ref={ref} aria-hidden="true" className={className} />;
}
