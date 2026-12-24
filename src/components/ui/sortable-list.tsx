'use client';

import { useCallback, useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { DotsSixVertical } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

/** How long the handle is held before its row lifts. */
const HOLD_MS = 220;
/** Moving further than this before the row lifts means a scroll or a slip, not a hold. */
const HOLD_SLOP = 10;
const SETTLE_MS = 180;
/** Dragging this close to the top or bottom of the window scrolls the page. */
const SCROLL_EDGE = 96;
const SCROLL_STEP = 14;

/** Classes for each row of a sortable list; the row also needs `data-sort-id`. */
export const SORTABLE_ROW = cn(
  'data-lifted:relative data-lifted:isolate data-lifted:z-10',
  "data-lifted:before:absolute data-lifted:before:-inset-x-2.5 data-lifted:before:inset-y-0 data-lifted:before:-z-10 data-lifted:before:rounded-xl data-lifted:before:border data-lifted:before:border-line-strong data-lifted:before:bg-surface-solid data-lifted:before:shadow-lg data-lifted:before:content-['']"
);

interface Row {
  element: HTMLElement;
  top: number;
  bottom: number;
}

const middle = (row: Row) => (row.top + row.bottom) / 2;

function moved(ids: string[], from: number, to: number): string[] {
  const next = [...ids];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** The list's rows in the order of `ids`, measured from the top of the page. Null while they are out of step. */
function measureRows(list: HTMLElement, ids: string[]): Row[] | null {
  const elements = new Map<string | undefined, HTMLElement>();
  for (const child of list.children) {
    if (child instanceof HTMLElement) elements.set(child.dataset.sortId, child);
  }
  const rows: Row[] = [];
  for (const id of ids) {
    const element = elements.get(id);
    if (!element) return null;
    const box = element.getBoundingClientRect();
    rows.push({ element, top: box.top + window.scrollY, bottom: box.bottom + window.scrollY });
  }
  return rows;
}

/**
 * Reordering by drag handle. Rows are moved with the CSS `translate` property
 * while dragging; React only hears about the new order once the row is dropped.
 */
export function useSortableList(ids: string[], onReorder: (ids: string[]) => void) {
  const listRef = useRef<HTMLUListElement>(null);
  const latest = useRef({ ids, onReorder });
  const cancelDrag = useRef<(() => void) | null>(null);

  useEffect(() => {
    latest.current = { ids, onReorder };
  });
  useEffect(() => () => cancelDrag.current?.(), []);

  const onGrab = useCallback((id: string, event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 || !event.isPrimary || cancelDrag.current) return;

    const handle = event.currentTarget;
    const { pointerId, clientX: startX, clientY: startY } = event;
    const orderedIds = latest.current.ids;
    const from = orderedIds.indexOf(id);
    const startScroll = window.scrollY;
    const settleMs = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : SETTLE_MS;

    let rows: Row[] | null = null;
    let to = from;
    let pointerY = startY;
    let frame = 0;
    let settleTimer = 0;

    const slide = (row: Row, distance: number) => {
      row.element.style.translate = distance ? `0 ${distance}px` : '';
    };

    /** Moves the lifted row under the pointer and the others out of its way. */
    const place = (all: Row[]) => {
      const row = all[from];
      const last = all.length - 1;
      const highest = all[0].top - row.top;
      const lowest = all[last].bottom - row.bottom;
      const wanted = pointerY - startY + window.scrollY - startScroll;
      const distance = Math.min(lowest, Math.max(highest, wanted));

      to = from;
      while (to < last && row.bottom + distance > middle(all[to + 1])) to++;
      while (to > 0 && row.top + distance < middle(all[to - 1])) to--;

      // What the row leaves behind: its height and the gap to its neighbour.
      const space = from < last ? all[from + 1].top - row.top : row.bottom - all[from - 1].bottom;
      all.forEach((other, index) => {
        if (index === from) slide(other, distance);
        else if (index > from && index <= to) slide(other, -space);
        else if (index < from && index >= to) slide(other, space);
        else slide(other, 0);
      });
      return { canGoUp: wanted > highest, canGoDown: wanted < lowest };
    };

    const follow = () => {
      if (!rows) return;
      const { canGoUp, canGoDown } = place(rows);
      if (pointerY < Math.min(SCROLL_EDGE, startY) && canGoUp) {
        window.scrollBy({ top: -SCROLL_STEP, behavior: 'instant' });
      } else if (pointerY > Math.max(window.innerHeight - SCROLL_EDGE, startY) && canGoDown) {
        window.scrollBy({ top: SCROLL_STEP, behavior: 'instant' });
      }
      frame = requestAnimationFrame(follow);
    };

    const lift = () => {
      const measured = listRef.current && measureRows(listRef.current, orderedIds);
      if (!measured || from < 0) return finish();
      rows = measured;
      rows.forEach(({ element }, index) => {
        if (index !== from) element.style.transition = `translate ${settleMs}ms ease-out`;
      });
      rows[from].element.dataset.lifted = '';
      handle.dataset.dragging = '';
      handle.setPointerCapture(pointerId);
      navigator.vibrate?.(10);
      frame = requestAnimationFrame(follow);
    };
    const holdTimer = window.setTimeout(lift, HOLD_MS);

    const stopListening = () => {
      window.clearTimeout(holdTimer);
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', onKeyDown);
    };

    const finish = () => {
      stopListening();
      window.clearTimeout(settleTimer);
      delete handle.dataset.dragging;
      rows?.forEach(({ element }) => {
        element.style.translate = '';
        element.style.transition = '';
        delete element.dataset.lifted;
      });
      cancelDrag.current = null;
    };

    /** Lets the row glide into its slot, then hands over the new order. */
    const drop = (target: number) => {
      stopListening();
      if (!rows) return finish();
      const row = rows[from];
      to = target;
      row.element.style.transition = `translate ${settleMs}ms ease-out`;
      slide(row, to > from ? rows[to].bottom - row.bottom : rows[to].top - row.top);
      if (to === from) rows.forEach((other) => slide(other, 0));
      settleTimer = window.setTimeout(() => {
        // Rendered before the rows are let go, so nothing jumps back for a frame.
        if (to !== from) flushSync(() => latest.current.onReorder(moved(orderedIds, from, to)));
        finish();
      }, settleMs);
    };

    function onPointerMove(move: globalThis.PointerEvent) {
      if (move.pointerId !== pointerId) return;
      pointerY = move.clientY;
      if (!rows && Math.hypot(move.clientX - startX, move.clientY - startY) > HOLD_SLOP) finish();
    }
    function onPointerUp(up: globalThis.PointerEvent) {
      if (up.pointerId !== pointerId) return;
      pointerY = up.clientY;
      if (rows) place(rows);
      drop(to);
    }
    function cancel() {
      drop(from);
    }
    function onKeyDown(key: globalThis.KeyboardEvent) {
      if (key.key === 'Escape') cancel();
    }

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', onKeyDown);
    cancelDrag.current = finish;
  }, []);

  const onStep = useCallback((id: string, step: 1 | -1, handle: HTMLButtonElement) => {
    const { ids: orderedIds, onReorder: reorder } = latest.current;
    const from = orderedIds.indexOf(id);
    const to = from + step;
    if (cancelDrag.current || from < 0 || to < 0 || to >= orderedIds.length) return;
    flushSync(() => reorder(moved(orderedIds, from, to)));
    // Moving the row in the page drops the focus from its handle.
    handle.focus({ preventScroll: true });
    handle.scrollIntoView({ block: 'nearest' });
  }, []);

  return { listRef, onGrab, onStep };
}

interface DragHandleProps {
  id: string;
  name: string;
  /** Where the row is now, from 1. */
  position: number;
  total: number;
  onGrab: (id: string, event: PointerEvent<HTMLButtonElement>) => void;
  onStep: (id: string, step: 1 | -1, handle: HTMLButtonElement) => void;
  className?: string;
}

/** Stops the page scrolling under a finger that is dragging a row. React's own touch listeners cannot. */
function holdPageStill(handle: HTMLButtonElement) {
  const onTouchMove = (event: TouchEvent) => {
    if (handle.dataset.dragging !== undefined && event.cancelable) event.preventDefault();
  };
  handle.addEventListener('touchmove', onTouchMove, { passive: false });
  return () => handle.removeEventListener('touchmove', onTouchMove);
}

/** Six dots: hold and drag, or focus and press the up and down arrow keys. */
export function DragHandle({ id, name, position, total, onGrab, onStep, className }: DragHandleProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    onStep(id, event.key === 'ArrowUp' ? -1 : 1, event.currentTarget);
  };

  return (
    <button
      type="button"
      ref={holdPageStill}
      onPointerDown={(event) => onGrab(id, event)}
      onKeyDown={onKeyDown}
      onContextMenu={(event) => event.preventDefault()}
      aria-label={`Move ${name}, ${position} of ${total}. Use the up and down arrow keys.`}
      title="Hold and drag to reorder"
      className={cn(
        // The ring around the icon widens the touch area to 40px.
        "relative inline-flex h-7 w-7 shrink-0 cursor-grab touch-pan-y select-none items-center justify-center rounded-full text-ink-soft transition-colors duration-300 [-webkit-touch-callout:none] after:absolute after:-inset-2 after:content-[''] hover:bg-well hover:text-ink active:bg-well active:text-ink data-dragging:cursor-grabbing data-dragging:bg-rose-soft data-dragging:text-rose-ink",
        className
      )}
    >
      <DotsSixVertical className="h-5 w-5" weight="bold" aria-hidden="true" />
    </button>
  );
}
