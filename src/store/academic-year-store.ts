import { create } from 'zustand';
import type { AcademicYear } from '@/types';
import { useSubjectsStore } from './subjects-store';
import { useTasksStore } from './tasks-store';
import { usePlannerStore } from './planner-store';
import { useActivityStore } from './activity-store';
import { useExamsStore } from './exams-store';
import { useDeadlinesStore } from './deadlines-store';
import { keepYearCacheInStep } from './year-cache';
import { FEATURE_FLAGS } from '@/lib/feature-flags';

// ---------------------------------------------------------------------------
// localStorage key and helpers
// ---------------------------------------------------------------------------
const LS_YEAR_KEY = 'athena_active_year_id';

function readPersistedYearId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(LS_YEAR_KEY);
  } catch {
    return null;
  }
}

function persistYearId(yearId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LS_YEAR_KEY, yearId);
  } catch {
    // ignore storage quota / security errors
  }
}

interface AcademicYearState {
  years: AcademicYear[];
  activeYearId: string;
  activeYear: AcademicYear | null;
  isLoading: boolean;
  isSwitching: boolean;
  error: string | null;
  fetchAcademicYears: () => Promise<AcademicYear[]>;
  setActiveYearId: (yearId: string) => Promise<void>;
}

// Fallback initial years while fetching from API
const INITIAL_YEARS: AcademicYear[] = [
  { id: 'year_1', name: 'First Year', code: 'first_year', order_index: 1 },
  { id: 'year_2', name: 'Second Year', code: 'second_year', order_index: 2 },
  { id: 'year_3', name: 'Third Year', code: 'third_year', order_index: 3 },
];

// Restore from localStorage if available, otherwise fall back to year_3.
const _restoredYearId = readPersistedYearId() ?? 'year_3';
const _restoredYear =
  INITIAL_YEARS.find((y) => y.id === _restoredYearId) ??
  INITIAL_YEARS.find((y) => y.id === 'year_3')!;

let inFlightYearsPromise: Promise<AcademicYear[]> | null = null;

export const useAcademicYearStore = create<AcademicYearState>((set, get) => ({
  years: INITIAL_YEARS,
  activeYearId: _restoredYearId,
  activeYear: _restoredYear,
  isLoading: true,
  isSwitching: false,
  error: null,

  fetchAcademicYears: async () => {
    if (inFlightYearsPromise) {
      return inFlightYearsPromise;
    }

    set({ isLoading: true, error: null });
    inFlightYearsPromise = (async () => {
      try {
        const response = await fetch('/api/academic-years');
        if (!response.ok) throw new Error('Failed to load academic years');
        
        const payload: any = await response.json();
        const apiYears: AcademicYear[] = payload.data || [];
        // Keep locally known years available while older databases catch up with
        // their migrations, while still accepting any additional server years.
        const yearsById = new Map(INITIAL_YEARS.map((year) => [year.id, year]));
        for (const year of apiYears) {
          yearsById.set(year.id, { ...yearsById.get(year.id), ...year });
        }
        const list = [...yearsById.values()].sort((left, right) => left.order_index - right.order_index);
        
        if (list.length > 0) {
          // Resolve Third Year dynamically (used as final fallback only)
          const thirdYear = 
            list.find((y) => y.code === 'third_year' || y.name.toLowerCase().includes('third')) ||
            list.find((y) => y.order_index === 3) ||
            list[list.length - 1];

          // Honour the persisted / in-memory selection if it exists in the
          // freshly-fetched list; fall back to Third Year only when the stored
          // value is unknown (e.g. first-ever visit or stale id).
          const currentActiveId = get().activeYearId;
          const targetYear = (currentActiveId && list.some(y => y.id === currentActiveId))
            ? list.find(y => y.id === currentActiveId)!
            : thirdYear;

          set({
            years: list,
            activeYearId: targetYear.id,
            activeYear: targetYear,
            isLoading: false,
          });

          return list;
        }
        
        set({ isLoading: false });
        return list;
      } catch (err: any) {
        console.error('Error fetching academic years:', err);
        set({ isLoading: false, error: err.message });
        return INITIAL_YEARS;
      } finally {
        inFlightYearsPromise = null;
      }
    })();

    return inFlightYearsPromise;
  },

  setActiveYearId: async (yearId: string) => {
    if (get().activeYearId === yearId && !get().isSwitching) return;

    const targetYear = get().years.find((y) => y.id === yearId) || null;
    set({ activeYearId: yearId, activeYear: targetYear, isSwitching: true });

    // Persist the manual selection so ordinary reloads restore it.
    persistYearId(yearId);

    // Instant Cache Swapping:
    // If the destination year has cached data in stores, display it immediately without blanking the screen!
    const cachedSubjects = useSubjectsStore.getState().cacheByYear?.[yearId];
    useSubjectsStore.setState({
      subjects: cachedSubjects || [],
      isLoading: !cachedSubjects,
    });

    const cachedTasks = useTasksStore.getState().cacheByYear?.[yearId];
    useTasksStore.setState({
      tasks: cachedTasks || [],
      isLoading: !cachedTasks,
    });

    const cachedBlocks = usePlannerStore.getState().cacheByYear?.[yearId];
    usePlannerStore.setState({
      studyBlocks: cachedBlocks || [],
      isLoading: !cachedBlocks,
    });

    const cachedActivities = useActivityStore.getState().activitiesByYear?.[yearId];
    const cachedLogs = useActivityStore.getState().dailyLogsByYear?.[yearId];
    useActivityStore.setState({
      activities: cachedActivities || [],
      dailyLogs: cachedLogs || [],
      isLoadingActivities: !cachedActivities,
      isLoadingDailyLogs: !cachedLogs,
    });

    const cachedExams = useExamsStore.getState().cacheByYear?.[yearId];
    useExamsStore.setState({
      exams: cachedExams || [],
      isLoading: !cachedExams,
      error: null,
    });

    const cachedDeadlines = useDeadlinesStore.getState().cacheByYear?.[yearId];
    useDeadlinesStore.setState({
      deadlines: cachedDeadlines || [],
      isLoading: !cachedDeadlines,
      hasFailed: false,
    });

    try {
      // Notes only reloads while the section is switched on (lib/feature-flags.ts).
      let reloadNotes: Promise<unknown> = Promise.resolve();
      if (FEATURE_FLAGS.notes) {
        const { useNotesStore } = await import('./notes-store');
        const cachedNotes = useNotesStore.getState().cacheByYear?.[yearId];
        useNotesStore.setState({
          notes: cachedNotes || [],
          activeSubjectId: null,
          isLoading: !cachedNotes,
          error: null,
        });
        reloadNotes = useNotesStore.getState().fetchNotes(yearId);
      }

      // Fetch or revalidate in background without blocking interaction
      await Promise.allSettled([
        useSubjectsStore.getState().fetchSubjects(yearId),
        useTasksStore.getState().fetchTasks(yearId),
        usePlannerStore.getState().fetchStudyBlocks(yearId),
        useActivityStore.getState().fetchActivities(yearId),
        useActivityStore.getState().fetchDailyLogs(yearId),
        useExamsStore.getState().fetchExams(yearId),
        useDeadlinesStore.getState().fetchDeadlines(yearId),
        reloadNotes,
      ]);
    } catch (error) {
      console.error('Failed to reload data for academic year', yearId, error);
    } finally {
      set({ isSwitching: false });
    }
  },
}));

const getActiveYearId = () => useAcademicYearStore.getState().activeYearId;
keepYearCacheInStep(useSubjectsStore, 'subjects', 'cacheByYear', getActiveYearId);
keepYearCacheInStep(useTasksStore, 'tasks', 'cacheByYear', getActiveYearId);
keepYearCacheInStep(usePlannerStore, 'studyBlocks', 'cacheByYear', getActiveYearId);
keepYearCacheInStep(useExamsStore, 'exams', 'cacheByYear', getActiveYearId);
keepYearCacheInStep(useDeadlinesStore, 'deadlines', 'cacheByYear', getActiveYearId);
keepYearCacheInStep(useActivityStore, 'activities', 'activitiesByYear', getActiveYearId);
keepYearCacheInStep(useActivityStore, 'dailyLogs', 'dailyLogsByYear', getActiveYearId);
