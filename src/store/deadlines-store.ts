import { create } from 'zustand';
import type { Deadline, DeadlineInput, DeadlineTick } from '@/types/deadlines';
import { toggleNode } from '@/lib/deadline-progress';
import { useActivityStore } from './activity-store';
import { useSubjectsStore } from './subjects-store';

interface DeadlinesState {
  /** The open year's deadlines. */
  deadlines: Deadline[];
  cacheByYear: Record<string, Deadline[]>;
  /** The last tick of each topic, by topic id. It is what an untick goes back to. */
  ticks: Record<string, DeadlineTick>;
  isLoading: boolean;
  hasFailed: boolean;
  fetchDeadlines: (academicYearId?: string, force?: boolean) => Promise<void>;
  addDeadline: (input: DeadlineInput) => Promise<void>;
  updateDeadline: (id: string, input: DeadlineInput) => Promise<void>;
  deleteDeadline: (id: string) => Promise<void>;
  /** Ticks or unticks one checkbox of a deadline, with everything that follows from it. */
  toggle: (deadlineId: string, nodeId: string) => Promise<void>;
}

const activeYearId = async () => (await import('./academic-year-store')).useAcademicYearStore.getState().activeYearId;

async function send<T>(url: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = (await response.json().catch(() => null)) as { data?: T; error?: string } | null;
  if (!response.ok || !payload) throw new Error(payload?.error || 'Could not save. Please try again.');
  return payload.data as T;
}

const inFlight = new Map<string, Promise<void>>();

/** Ticks save one after another, so two quick changes to a topic can never land in the wrong order. */
let saving: Promise<void> = Promise.resolve();
let unsaved = 0;

export const useDeadlinesStore = create<DeadlinesState>((set, get) => ({
  deadlines: [],
  cacheByYear: {},
  ticks: {},
  // The shell fetches on mount; start loading so nothing says "no deadlines" first.
  isLoading: true,
  hasFailed: false,

  fetchDeadlines: async (academicYearId, force) => {
    const yearId = academicYearId || (await activeYearId());
    const show = async (deadlines: Deadline[]) => {
      if ((await activeYearId()) === yearId) set({ deadlines, isLoading: false, hasFailed: false });
    };
    const cached = get().cacheByYear[yearId];
    if (cached && !force) return show(cached);

    const running = inFlight.get(yearId);
    if (running) return running;
    const request = (async () => {
      try {
        if (!cached && (await activeYearId()) === yearId) set({ isLoading: true });
        const { deadlines, ticks } = await send<{ deadlines: Deadline[]; ticks: DeadlineTick[] }>(`/api/deadlines?academic_year_id=${encodeURIComponent(yearId)}`, 'GET');
        set((state) => ({
          cacheByYear: { ...state.cacheByYear, [yearId]: deadlines },
          ticks: { ...state.ticks, ...Object.fromEntries(ticks.map((tick) => [tick.topicId, tick])) },
        }));
        await show(deadlines);
      } catch (error) {
        console.error('Failed to load deadlines', error);
        if ((await activeYearId()) === yearId) set({ isLoading: false, hasFailed: true });
      } finally {
        inFlight.delete(yearId);
      }
    })();
    inFlight.set(yearId, request);
    return request;
  },

  addDeadline: async (input) => {
    const yearId = await activeYearId();
    const added = await send<Deadline>('/api/deadlines', 'POST', { ...input, academic_year_id: yearId });
    if ((await activeYearId()) === yearId) return set((state) => ({ deadlines: [...state.deadlines, added] }));
    // The year was switched while it saved: it belongs in the other year's list.
    set((state) => ({ cacheByYear: { ...state.cacheByYear, [yearId]: [...(state.cacheByYear[yearId] ?? []), added] } }));
  },

  updateDeadline: async (id, input) => {
    await send(`/api/deadlines/${encodeURIComponent(id)}`, 'PUT', input);
    set((state) => ({ deadlines: state.deadlines.map((deadline) => (deadline.id === id ? { ...deadline, ...input } : deadline)) }));
  },

  deleteDeadline: async (id) => {
    await send(`/api/deadlines/${encodeURIComponent(id)}`, 'DELETE');
    set((state) => ({ deadlines: state.deadlines.filter((deadline) => deadline.id !== id) }));
  },

  toggle: async (deadlineId, nodeId) => {
    const deadline = get().deadlines.find((entry) => entry.id === deadlineId);
    if (!deadline) return;
    const previous = get().ticks;
    const changes = toggleNode(deadline, nodeId, useSubjectsStore.getState().subjects, previous, new Date().toISOString());
    if (changes.length === 0) return;

    useSubjectsStore.getState().applyTopicProgress(changes.map(({ topicId, after }) => ({ topicId, progress: after })));
    set((state) => ({ ticks: { ...state.ticks, ...Object.fromEntries(changes.map((tick) => [tick.topicId, tick])) } }));

    unsaved++;
    const save = saving.then(async () => {
      try {
        await send(`/api/deadlines/${encodeURIComponent(deadlineId)}/ticks`, 'PUT', { ticks: changes });
      } catch (error) {
        console.error('Failed to save ticks', error);
        // Topics ticked again since then have a newer save of their own on the way.
        const undone = changes.filter((tick) => get().ticks[tick.topicId] === tick);
        useSubjectsStore.getState().applyTopicProgress(undone.map(({ topicId, before }) => ({ topicId, progress: before })));
        set((state) => {
          const ticks = { ...state.ticks };
          for (const { topicId } of undone) {
            if (previous[topicId]) ticks[topicId] = previous[topicId];
            else delete ticks[topicId];
          }
          return { ticks };
        });
        window.dispatchEvent(new CustomEvent('add-toast', { detail: { message: 'Could not save that, so it has been put back.', type: 'error' } }));
      } finally {
        unsaved--;
      }
      // The day's totals and the activity list are counted by the server from the saved topics.
      if (unsaved === 0) {
        const { fetchActivities, fetchDailyLogs } = useActivityStore.getState();
        void Promise.all([fetchActivities(deadline.academic_year_id, true), fetchDailyLogs(deadline.academic_year_id, true)]);
      }
    });
    saving = save;
    return save;
  },
}));
