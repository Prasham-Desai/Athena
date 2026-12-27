import { create } from 'zustand';
import type { ActivityEntry, DailyLog, StudySession } from '@/types';
import { generateId, getToday } from '@/lib/utils';
import { editedSessionTimes, type SessionChanges } from '@/lib/study-analytics';

interface ActivityState {
  activities: ActivityEntry[];
  dailyLogs: DailyLog[];
  activitiesByYear: Record<string, ActivityEntry[]>;
  dailyLogsByYear: Record<string, DailyLog[]>;
  isLoadingActivities: boolean;
  isLoadingDailyLogs: boolean;
  fetchActivities: (academicYearId?: string, force?: boolean) => Promise<void>;
  fetchDailyLogs: (academicYearId?: string, force?: boolean) => Promise<void>;
  addActivity: (activity: Omit<ActivityEntry, 'id' | 'timestamp'>) => Promise<void>;
  addDailyLog: (log: DailyLog) => Promise<void>;
  updateDailyLog: (date: string, updates: Partial<DailyLog>) => Promise<void>;
  getDailyLog: (date: string) => DailyLog | undefined;
  addStudySession: (date: string, session: Omit<StudySession, 'id'>) => Promise<void>;
  /** Changes a session logged on `date`. Fails with a message to show when it could not be saved. */
  updateStudySession: (date: string, sessionId: string, changes: SessionChanges) => Promise<void>;
  removeStudySession: (date: string, sessionId: string) => Promise<void>;
  setActivities: (activities: ActivityEntry[]) => void;
  setDailyLogs: (logs: DailyLog[]) => void;
}

async function getActiveYearId(): Promise<string> {
  if (typeof window === 'undefined') return 'year_3';
  return (await import('./academic-year-store')).useAcademicYearStore.getState().activeYearId || 'year_3';
}

let dailyLogsRequest = 0;
const newestDailyLogs = new Map<string, number>();

/**
 * Loads one year's daily logs and hands them to that year only, so a reply that lands after
 * a year switch never shows under the wrong year. An older, slower reply is dropped rather
 * than replacing newer totals.
 */
async function refreshDailyLogs(yearId: string) {
  const request = ++dailyLogsRequest;
  const response = await fetch(`/api/daily-logs?academic_year_id=${yearId}`);
  if (!response.ok) return;

  const payload = (await response.json()) as { data?: DailyLog[] };
  const logs = payload?.data;
  if (!logs || request < (newestDailyLogs.get(yearId) ?? 0)) return;
  newestDailyLogs.set(yearId, request);

  const activeYearId = await getActiveYearId();
  useActivityStore.setState((state) => ({
    dailyLogsByYear: { ...state.dailyLogsByYear, [yearId]: logs },
    dailyLogs: activeYearId === yearId ? logs : state.dailyLogs,
  }));
}

let activitiesFetchId = 0;
let dailyLogsFetchId = 0;
const inFlightActivitiesMap = new Map<string, Promise<void>>();
const inFlightDailyLogsMap = new Map<string, Promise<void>>();

export const useActivityStore = create<ActivityState>()((set, get) => ({
  activities: [],
  dailyLogs: [],
  activitiesByYear: {},
  dailyLogsByYear: {},
  // The shell fetches on mount; start loading so pages never flash an empty state first.
  isLoadingActivities: true,
  isLoadingDailyLogs: true,

  fetchActivities: async (academicYearId?: string, force?: boolean) => {
    const activeYearStore = (await import('./academic-year-store')).useAcademicYearStore;
    const yearId = academicYearId || (typeof window !== 'undefined' ? activeYearStore.getState().activeYearId : 'year_3');

    const cached = get().activitiesByYear[yearId];
    const isCurrentActive = typeof window !== 'undefined'
      ? activeYearStore.getState().activeYearId === yearId
      : true;

    if (cached && !force) {
      if (isCurrentActive) {
        set({ activities: cached, isLoadingActivities: false });
      }
      return;
    }

    // A request already running may have been answered before the latest save, so a forced load
    // waits for it and then loads again, sharing that newer request with anyone else waiting.
    if (force) await inFlightActivitiesMap.get(yearId);
    if (inFlightActivitiesMap.has(yearId)) {
      return inFlightActivitiesMap.get(yearId);
    }

    const requestId = ++activitiesFetchId;
    if (isCurrentActive && !cached) {
      set({ isLoadingActivities: true });
    }

    const promise = (async () => {
      try {
        const url = yearId ? `/api/activities?academic_year_id=${yearId}` : '/api/activities';
        const response = await fetch(url);
        if (!response.ok) return;

        const payload = (await response.json()) as { data?: ActivityEntry[] };
        if (payload?.data) {
          const loaded = payload.data as ActivityEntry[];
          set((state) => {
            const currentYear = activeYearStore.getState().activeYearId;
            return {
              activitiesByYear: { ...state.activitiesByYear, [yearId]: loaded },
              activities: (currentYear === yearId || !currentYear) ? loaded : state.activities,
            };
          });
        }
      } catch (error) {
        console.error('Failed to fetch activities', error);
      } finally {
        if (requestId === activitiesFetchId) set({ isLoadingActivities: false });
        inFlightActivitiesMap.delete(yearId);
      }
    })();

    inFlightActivitiesMap.set(yearId, promise);
    return promise;
  },

  fetchDailyLogs: async (academicYearId?: string, force?: boolean) => {
    const activeYearStore = (await import('./academic-year-store')).useAcademicYearStore;
    const yearId = academicYearId || (typeof window !== 'undefined' ? activeYearStore.getState().activeYearId : 'year_3');

    const cached = get().dailyLogsByYear[yearId];
    const isCurrentActive = typeof window !== 'undefined'
      ? activeYearStore.getState().activeYearId === yearId
      : true;

    if (cached && !force) {
      if (isCurrentActive) {
        set({ dailyLogs: cached, isLoadingDailyLogs: false });
      }
      return;
    }

    // A request already running may have been answered before the latest save, so a forced load
    // waits for it and then loads again, sharing that newer request with anyone else waiting.
    if (force) await inFlightDailyLogsMap.get(yearId);
    if (inFlightDailyLogsMap.has(yearId)) {
      return inFlightDailyLogsMap.get(yearId);
    }

    const requestId = ++dailyLogsFetchId;
    if (isCurrentActive && !cached) {
      set({ isLoadingDailyLogs: true });
    }

    const promise = (async () => {
      try {
        await refreshDailyLogs(yearId);
      } catch (error) {
        console.error('Failed to fetch daily logs', error);
      } finally {
        if (requestId === dailyLogsFetchId) set({ isLoadingDailyLogs: false });
        inFlightDailyLogsMap.delete(yearId);
      }
    })();

    inFlightDailyLogsMap.set(yearId, promise);
    return promise;
  },

  addActivity: async (activity) => {
    const previousActivities = get().activities;
    const isDynamicType = ['topic-completed', 'task-completed', 'study-block-completed'].includes(activity.type);

    if (isDynamicType) {
      // The server builds these entries, and the day's counts, from what was just saved. Without
      // `force` this would put back the copies from page load and lose the minutes logged since.
      const activeYearId = await getActiveYearId();
      await Promise.all([get().fetchActivities(activeYearId, true), get().fetchDailyLogs(activeYearId, true)]);
      return;
    }

    const yearId = (await import('./academic-year-store')).useAcademicYearStore.getState().activeYearId || 'year_3';
    const optimisticActivity: ActivityEntry = {
      ...activity,
      id: generateId(),
      academicYearId: yearId,
      academic_year_id: yearId,
      timestamp: new Date().toISOString(),
    };

    set((state) => ({
      activities: [optimisticActivity, ...state.activities].slice(0, 100),
    }));

    try {
      const response = await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(optimisticActivity),
      });
      if (!response.ok) throw new Error('Failed');
    } catch (error) {
      set({ activities: previousActivities });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to save activity', error);
      throw error;
    }
  },

  addDailyLog: async (log) => {
    const previousDailyLogs = get().dailyLogs;
    const yearId = (await import('./academic-year-store')).useAcademicYearStore.getState().activeYearId || 'year_3';
    const logWithYear = { ...log, academicYearId: yearId, academic_year_id: yearId };

    set((state) => ({
      dailyLogs: [...state.dailyLogs.filter((entry) => entry.date !== log.date), logWithYear],
    }));

    try {
      const response = await fetch('/api/daily-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: log.date, updates: logWithYear, academicYearId: yearId }),
      });
      if (!response.ok) throw new Error('Failed');
      await refreshDailyLogs(yearId);
    } catch (error) {
      set({ dailyLogs: previousDailyLogs });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to save daily log', error);
      throw error;
    }
  },

  updateDailyLog: async (date, updates) => {
    const yearId = await getActiveYearId();
    const previousDailyLogs = get().dailyLogs;
    const current = get().dailyLogs.find((entry) => entry.date === date);
    const merged = current
      ? { ...current, ...updates }
      : {
          date,
          studyMinutes: 0,
          topicsCompleted: 0,
          tasksCompleted: 0,
          revisionsCompleted: 0,
          ...updates,
        };

    set((state) => {
      const existing = state.dailyLogs.find((entry) => entry.date === date);
      if (existing) {
        return {
          dailyLogs: state.dailyLogs.map((entry) => (entry.date === date ? merged : entry)),
        };
      }

      return {
        dailyLogs: [...state.dailyLogs, merged],
      };
    });

    try {
      const response = await fetch('/api/daily-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, updates }),
      });
      if (!response.ok) throw new Error('Failed');
      await refreshDailyLogs(yearId);
    } catch (error) {
      set({ dailyLogs: previousDailyLogs });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to update daily log', error);
      throw error;
    }
  },

  addStudySession: async (date, session) => {
    const previousDailyLogs = get().dailyLogs;
    
    // Recalculate duration from actual start/end times (same logic as server)
    const startMs = new Date(session.startTime).getTime();
    const endMs = new Date(session.endTime).getTime();
    const correctDuration = (!isNaN(startMs) && !isNaN(endMs) && endMs > startMs)
      ? Math.max(1, Math.round((endMs - startMs) / 60000))
      : (session.durationMinutes || 0);
    
    const newSession: StudySession = { ...session, id: generateId(), durationMinutes: correctDuration };
    const existing = get().dailyLogs.find((entry) => entry.date === date);

    set((state) => {
      const nextLogs = state.dailyLogs.filter((entry) => entry.date !== date);
      const isBreak = newSession.type === 'break';
      const addedMinutes = isBreak ? 0 : newSession.durationMinutes;
      
      const nextLog = existing
        ? {
            ...existing,
            studyMinutes: (Number(existing.studyMinutes) || 0) + addedMinutes,
            sessions: [...(existing.sessions || []), newSession],
          }
        : {
            date,
            studyMinutes: addedMinutes,
            topicsCompleted: 0,
            tasksCompleted: 0,
            revisionsCompleted: 0,
            sessions: [newSession],
          };

      return {
        dailyLogs: [...nextLogs, nextLog].sort((a, b) => a.date.localeCompare(b.date)),
      };
    });

    try {
      const yearId = (await import('./academic-year-store')).useAcademicYearStore.getState().activeYearId || 'year_3';
      const response = await fetch('/api/study-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, session: { ...newSession, academicYearId: yearId }, academicYearId: yearId }),
      });
      if (!response.ok) throw new Error('Failed');
      await refreshDailyLogs(yearId);
    } catch (error) {
      set({ dailyLogs: previousDailyLogs });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to save study session', error);
      throw error;
    }
  },

  updateStudySession: async (date, sessionId, changes) => {
    const yearId = await getActiveYearId();
    const previousDailyLogs = get().dailyLogs;
    const session = previousDailyLogs.find((entry) => entry.date === date)?.sessions?.find((entry) => entry.id === sessionId);
    if (!session) throw new Error('This study time is no longer there. Please reload the page.');

    const times = editedSessionTimes(session, date, changes);
    const edited: StudySession = { ...session, ...times, title: changes.title, durationMinutes: changes.minutes };
    const removed = session.type === 'break' ? 0 : Number(session.durationMinutes) || 0;
    const added = session.type === 'break' ? 0 : changes.minutes;

    set((state) => {
      const days = state.dailyLogs.some((entry) => entry.date === changes.date)
        ? state.dailyLogs
        : [...state.dailyLogs, { date: changes.date, studyMinutes: 0, topicsCompleted: 0, tasksCompleted: 0, revisionsCompleted: 0, sessions: [] }]
            .sort((a, b) => a.date.localeCompare(b.date));
      return {
        dailyLogs: days.map((entry) => {
          const sessions = entry.sessions || [];
          const total = Number(entry.studyMinutes) || 0;
          if (entry.date === date && date === changes.date) {
            return { ...entry, studyMinutes: Math.max(0, total - removed) + added, sessions: sessions.map((item) => (item.id === sessionId ? edited : item)) };
          }
          if (entry.date === date) return { ...entry, studyMinutes: Math.max(0, total - removed), sessions: sessions.filter((item) => item.id !== sessionId) };
          if (entry.date === changes.date) return { ...entry, studyMinutes: total + added, sessions: [...sessions, edited] };
          return entry;
        }),
      };
    });

    try {
      const response = await fetch('/api/study-sessions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: sessionId, date: changes.date, title: changes.title, ...times }),
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
    } catch (error) {
      set({ dailyLogs: previousDailyLogs });
      console.error('Failed to update study session', error);
      throw new Error('Could not save the change. Please try again.');
    }
    // Saved: the day's totals and the activity list are counted by the server from the sessions.
    await Promise.all([refreshDailyLogs(yearId), get().fetchActivities(yearId, true)]).catch((error) => console.error('Failed to refresh study time', error));
  },

  removeStudySession: async (date, sessionId) => {
    const yearId = await getActiveYearId();
    const previousDailyLogs = get().dailyLogs;
    const existing = get().dailyLogs.find((entry) => entry.date === date);
    const sessionToRemove = existing?.sessions?.find((session) => session.id === sessionId);

    if (!existing || !sessionToRemove) return;

    set((state) => ({
      dailyLogs: state.dailyLogs.map((entry) => {
        if (entry.date !== date) return entry;

        const currentTotal = Number(entry.studyMinutes) || 0;
        const isBreak = sessionToRemove.type === 'break';
        const deduct = isBreak ? 0 : (Number(sessionToRemove.durationMinutes) || 0);

        return {
          ...entry,
          studyMinutes: Math.max(0, currentTotal - deduct),
          sessions: (entry.sessions || []).filter((session) => session.id !== sessionId),
        };
      }),
    }));

    try {
      const response = await fetch(`/api/study-sessions?id=${encodeURIComponent(sessionId)}&date=${encodeURIComponent(date)}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete study session');
      }

      await refreshDailyLogs(yearId);
    } catch (error) {
      set({ dailyLogs: previousDailyLogs });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to delete study session', error);
      throw error;
    }
  },

  getDailyLog: (date) => get().dailyLogs.find((entry) => entry.date === date),

  setActivities: (activities) => {
    const yearId = activities[0]?.academic_year_id || activities[0]?.academicYearId;
    set((state) => ({
      activities,
      activitiesByYear: yearId ? { ...state.activitiesByYear, [yearId]: activities } : state.activitiesByYear,
    }));
  },
  setDailyLogs: (logs) => {
    const yearId = logs[0]?.academic_year_id || logs[0]?.academicYearId;
    set((state) => ({
      dailyLogs: logs,
      dailyLogsByYear: yearId ? { ...state.dailyLogsByYear, [yearId]: logs } : state.dailyLogsByYear,
    }));
  },
}));
