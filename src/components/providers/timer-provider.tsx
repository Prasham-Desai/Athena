'use client';

import { useEffect } from 'react';
import { takeSegmentFromEarlierDay, useTimerStore } from '@/store/timer-store';
import { useActivityStore } from '@/store/activity-store';

const LS_SAVED_SEGMENT_KEY = 'athena-midnight-saved-segment';

/** True for the first tab to ask about a segment, so several open tabs save it once. */
function claimSegment(startTime: string): boolean {
  try {
    if (window.localStorage.getItem(LS_SAVED_SEGMENT_KEY) === startTime) return false;
    window.localStorage.setItem(LS_SAVED_SEGMENT_KEY, startTime);
  } catch {
    // Storage unavailable: saving twice is better than losing the time.
  }
  return true;
}

/**
 * Runs the timer. When the day changes (midnight in India) the timer starts
 * over at zero; a segment still running then is saved to the day it was
 * studied on, up to midnight, before it is cleared.
 */
function runTimer() {
  const segment = takeSegmentFromEarlierDay(useTimerStore.getState());
  useTimerStore.getState().tick();
  if (!segment || !claimSegment(segment.session.startTime)) return;

  useActivityStore
    .getState()
    .addStudySession(segment.date, segment.session)
    .then(() => {
      window.dispatchEvent(
        new CustomEvent('add-toast', {
          detail: { message: `New day. Saved ${segment.session.durationMinutes} min from before midnight`, type: 'success' },
        }),
      );
    })
    .catch(() => {
      // addStudySession has already rolled back and told the user.
    });
}

export function TimerProvider() {
  useEffect(() => {
    // Straight away too, so yesterday's time is never on screen after a reload.
    runTimer();
    const interval = setInterval(runTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  return null;
}
