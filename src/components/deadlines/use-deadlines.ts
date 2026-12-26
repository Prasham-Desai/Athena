'use client';

import { useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useNow } from '@/hooks/use-now';
import { nearestDeadline, viewDeadline, type DeadlineView } from '@/lib/deadlines';
import { useDeadlinesStore } from '@/store/deadlines-store';
import { useSubjectsStore } from '@/store/subjects-store';

/** The open year's deadlines with their progress, and the time to measure them against. */
export function useDeadlines() {
  const { deadlines, ticks, isLoading, hasFailed, fetchDeadlines } = useDeadlinesStore(
    useShallow((state) => ({
      deadlines: state.deadlines,
      ticks: state.ticks,
      isLoading: state.isLoading,
      hasFailed: state.hasFailed,
      fetchDeadlines: state.fetchDeadlines,
    })),
  );
  const subjects = useSubjectsStore((state) => state.subjects);
  const isLoadingSubjects = useSubjectsStore((state) => state.isLoading && state.subjects.length === 0);
  const now = useNow();

  useEffect(() => { void fetchDeadlines(); }, [fetchDeadlines]);

  const views = useMemo(() => deadlines.map((deadline) => viewDeadline(deadline, subjects)), [deadlines, subjects]);
  return { views, ticks, now, isLoading: isLoading || isLoadingSubjects, hasFailed, retry: () => void fetchDeadlines(undefined, true) };
}

/**
 * The nearest deadline. One that is finished while it is on screen stays there, so its last tick can
 * still be undone; `showNext` moves on from it.
 */
export function useNearestDeadline(views: DeadlineView[], now: number) {
  const nearest = nearestDeadline(views, now);
  const [shownId, setShownId] = useState<string>();
  const shown = views.find((view) => view.deadline.id === shownId);
  // Only unfinished deadlines are ever put here, so a finished one was finished on screen.
  const current = shown?.isDone ? shown : nearest;
  if (current?.deadline.id !== shownId) setShownId(current?.deadline.id);
  return { current, next: current?.isDone ? nearest : undefined, showNext: () => setShownId(nearest?.deadline.id) };
}
