import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { endOfStudyDay, studyDay } from '@/lib/day';
import type { StudySession } from '@/types';

export interface ActiveTimerTarget {
  type: 'general' | 'task' | 'study-block';
  id?: string;
  title: string;
  taskId?: string;
  studyBlockId?: string;
  subjectId?: string;
}

interface TimerState {
  // Main Stopwatch
  isMainRunning: boolean;
  mainSeconds: number;
  mainStartTime: string | null;
  lastTick: number; // timestamp to calculate elapsed time when away
  
  // Target binding
  activeTarget: ActiveTimerTarget | null;

  // Fields for segment tracking
  segmentStartTime: string | null;
  lastPauseTime: string | null;
  
  // Actions
  toggleMain: () => void;
  resetMain: () => void;
  setMainSeconds: (s: number) => void;
  setActiveTarget: (target: ActiveTimerTarget | null) => void;
  startTargetSession: (target: ActiveTimerTarget) => void;
  
  setSegmentStartTime: (time: string | null) => void;
  setLastPauseTime: (time: string | null) => void;
  
  // Tick action to be called regularly (e.g. from a global provider)
  tick: () => void;
}

/**
 * The running segment, if it began on an earlier study day than `now`: the part
 * up to that day's midnight, ready to be saved to that day. Null otherwise.
 * Paused time is not included; it was saved when the timer was paused.
 */
export function takeSegmentFromEarlierDay(
  { isMainRunning, segmentStartTime, activeTarget }: Pick<TimerState, 'isMainRunning' | 'segmentStartTime' | 'activeTarget'>,
  now = Date.now(),
): { date: string; session: Omit<StudySession, 'id'> } | null {
  if (!isMainRunning || !segmentStartTime) return null;
  const date = studyDay(segmentStartTime);
  if (!date || date >= studyDay(now)) return null;

  const end = endOfStudyDay(segmentStartTime);
  const durationMinutes = Math.round((end - Date.parse(segmentStartTime)) / 60000);
  if (durationMinutes < 1) return null;

  return {
    date,
    session: {
      startTime: segmentStartTime,
      endTime: new Date(end).toISOString(),
      durationMinutes,
      type: !activeTarget || activeTarget.type === 'general' ? 'timer' : activeTarget.type,
      title: activeTarget?.title || 'Stopwatch Session',
      taskId: activeTarget?.taskId,
      studyBlockId: activeTarget?.studyBlockId,
    },
  };
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      isMainRunning: false,
      mainSeconds: 0,
      mainStartTime: null,
      lastTick: Date.now(),
      activeTarget: null,
      segmentStartTime: null,
      lastPauseTime: null,

      toggleMain: () => set((state) => {
        const nextState = !state.isMainRunning;
        const now = new Date().toISOString();
        return {
          isMainRunning: nextState,
          mainStartTime: nextState && !state.mainStartTime ? now : state.mainStartTime,
          segmentStartTime: nextState ? now : null,
          lastPauseTime: !nextState ? now : null,
          lastTick: Date.now(),
        };
      }),

      setActiveTarget: (target) => set({ activeTarget: target }),

      startTargetSession: (target) => {
        const now = new Date().toISOString();
        set({
          activeTarget: target,
          isMainRunning: true,
          mainStartTime: now,
          segmentStartTime: now,
          lastPauseTime: null,
          mainSeconds: 0,
          lastTick: Date.now(),
        });
      },

      resetMain: () => set({ 
        isMainRunning: false, 
        mainSeconds: 0, 
        mainStartTime: null, 
        lastTick: Date.now(),
        activeTarget: null,
        segmentStartTime: null,
        lastPauseTime: null,
      }),
      
      setMainSeconds: (s) => set({ mainSeconds: s }),
      setSegmentStartTime: (time) => set({ segmentStartTime: time }),
      setLastPauseTime: (time) => set({ lastPauseTime: time }),

      tick: () => {
        const now = Date.now();
        set((state) => {
          // The timer starts over at midnight in India.
          const isNewDay = studyDay(now) !== studyDay(state.lastTick);

          if (isNewDay) {
            return {
              isMainRunning: false,
              mainSeconds: 0,
              lastTick: now,
              mainStartTime: null,
              activeTarget: null,
              segmentStartTime: null,
              lastPauseTime: null,
            };
          }

          if (!state.isMainRunning) {
            return { lastTick: now };
          }

          const deltaSeconds = Math.floor((now - state.lastTick) / 1000);
          if (deltaSeconds <= 0) return {}; // Wait for at least 1 second

          let newMainSeconds = state.mainSeconds;

          if (state.isMainRunning) {
            newMainSeconds += deltaSeconds;
          }

          // Return updated state
          return {
            mainSeconds: newMainSeconds,
            lastTick: now - ((now - state.lastTick) % 1000), // Keep fractional remainder
          };
        });
      }
    }),
    {
      name: 'study-tracker-timer',
      partialize: (state) => ({
        isMainRunning: state.isMainRunning,
        mainSeconds: state.mainSeconds,
        mainStartTime: state.mainStartTime,
        lastTick: state.lastTick,
        activeTarget: state.activeTarget,
        segmentStartTime: state.segmentStartTime,
        lastPauseTime: state.lastPauseTime,
      }),
    }
  )
);
