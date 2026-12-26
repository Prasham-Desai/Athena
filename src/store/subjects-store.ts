import { create } from 'zustand';
import type { Subject, Chapter, Topic, Subtopic, TopicStatus, ImportanceTag } from '@/types';
import type { TopicProgress } from '@/types/deadlines';
import { generateId, getSpacedRepetitionDate, getToday } from '@/lib/utils';

interface SubjectsState {
  subjects: Subject[];
  cacheByYear: Record<string, Subject[]>;
  isLoading: boolean;
  fetchSubjects: (academicYearId?: string, force?: boolean) => Promise<void>;
  addSubject: (name: string, color: string, icon: string) => Promise<void>;
  updateSubject: (id: string, updates: Partial<Omit<Subject, 'id' | 'createdAt'>>) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  addChapter: (subjectId: string, name: string, paper?: string) => Promise<void>;
  updateChapter: (subjectId: string, chapterId: string, updates: Partial<Omit<Chapter, 'id' | 'topics' | 'order'>>) => Promise<void>;
  deleteChapter: (subjectId: string, chapterId: string) => Promise<void>;
  addTopic: (subjectId: string, chapterId: string, name: string) => Promise<void>;
  updateTopic: (subjectId: string, chapterId: string, topicId: string, updates: Partial<Topic>) => Promise<void>;
  deleteTopic: (subjectId: string, chapterId: string, topicId: string) => Promise<void>;
  setTopicStatus: (subjectId: string, chapterId: string, topicId: string, status: TopicStatus) => Promise<void>;
  setAllChapterTopicsStatus: (subjectId: string, chapterId: string, status: TopicStatus) => Promise<void>;
  markTopicRevised: (subjectId: string, chapterId: string, topicId: string) => Promise<void>;
  undoRevision: (subjectId: string, chapterId: string, topicId: string) => Promise<void>;
  setChapterTag: (subjectId: string, chapterId: string, tag: ImportanceTag | null) => Promise<void>;
  setSubtopicStatus: (subjectId: string, chapterId: string, topicId: string, subtopicId: string, status: string, skipParentUpdate?: boolean) => Promise<void>;
  setTopicRevisionCount: (subjectId: string, chapterId: string, topicId: string, count: number) => Promise<void>;
  setChapterRevisionCount: (subjectId: string, chapterId: string, count: number) => Promise<void>;
  setSubtopicRevisionCount: (subjectId: string, chapterId: string, topicId: string, subtopicId: string, count: number) => Promise<void>;
  reorderTopics: (subjectId: string, chapterId: string, orderedIds: string[]) => Promise<void>;
  reorderSubtopics: (subjectId: string, chapterId: string, topicId: string, orderedIds: string[]) => Promise<void>;
  resetAllRevisions: () => Promise<void>;
  setSubjects: (subjects: Subject[]) => void;
  /** Shows new progress on many topics at once. The caller saves it (see deadlines-store). */
  applyTopicProgress: (changes: { topicId: string; progress: TopicProgress }[]) => void;
}

let subjectsFetchId = 0;
const inFlightSubjectsMap = new Map<string, Promise<void>>();

/** `items` in the order of `ids`; any that are not listed stay after them. */
function inOrder<T extends { id: string }>(items: T[], ids: string[]): T[] {
  const places = new Map(ids.map((id, index) => [id, index]));
  const place = (item: T) => places.get(item.id) ?? ids.length;
  return [...items].sort((a, b) => place(a) - place(b));
}

/** The same subjects with new progress on some topics. Whatever holds none of them is left as it was. */
function withProgress(subjects: Subject[], progress: Map<string, TopicProgress>): Subject[] {
  return subjects.map((subject) => {
    if (!subject.chapters.some((chapter) => chapter.topics.some((topic) => progress.has(topic.id)))) return subject;
    return {
      ...subject,
      chapters: subject.chapters.map((chapter) => {
        if (!chapter.topics.some((topic) => progress.has(topic.id))) return chapter;
        return {
          ...chapter,
          topics: chapter.topics.map((topic) => {
            const next = progress.get(topic.id);
            if (!next) return topic;
            const { subtopics, ...fields } = next;
            return {
              ...topic,
              ...fields,
              subtopics: topic.subtopics?.map((sub: Subtopic) => ({ ...sub, status: subtopics[sub.id] ?? sub.status })),
            } as Topic;
          }),
        };
      }),
    };
  });
}

let lastOrderSave: Promise<void> = Promise.resolve();

/** Sends one order at a time, so two quick moves can never be saved the wrong way round. */
function saveOrder(url: string, orderedIds: string[]): Promise<void> {
  lastOrderSave = lastOrderSave.catch(() => {}).then(async () => {
    const response = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds }),
    });
    if (!response.ok) throw new Error('Failed');
  });
  return lastOrderSave;
}

function reportOrderNotSaved(error: unknown) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('add-toast', { detail: { message: 'Could not save the new order', type: 'error' } }));
  console.error('Failed to save order', error);
}

export const useSubjectsStore = create<SubjectsState>((set, get) => ({
  subjects: [],
  cacheByYear: {},
  // The shell fetches on mount; start loading so pages never flash an empty state first.
  isLoading: true,

  fetchSubjects: async (academicYearId?: string, force?: boolean) => {
    const activeYearStore = (await import('./academic-year-store')).useAcademicYearStore;
    const yearId = academicYearId || (typeof window !== 'undefined' ? activeYearStore.getState().activeYearId : 'year_3');

    // If cached and not forced, restore cached subjects immediately for instant navigation
    const cached = get().cacheByYear[yearId];
    const isCurrentActive = typeof window !== 'undefined'
      ? activeYearStore.getState().activeYearId === yearId
      : true;

    if (cached && !force) {
      if (isCurrentActive) {
        set({ subjects: cached, isLoading: false });
      }
      return;
    }

    // Reuse in-flight request to eliminate duplicate queries
    if (inFlightSubjectsMap.has(yearId)) {
      return inFlightSubjectsMap.get(yearId);
    }

    const requestId = ++subjectsFetchId;
    if (isCurrentActive && !cached) {
      set({ isLoading: true });
    }

    const fetchPromise = (async () => {
      try {
        const url = yearId ? `/api/subjects?academic_year_id=${yearId}` : '/api/subjects';
        const response = await fetch(url);
        if (response.ok) {
          const { data } = (await response.json()) as { data?: Subject[] };
          const loaded = data || [];
          set((state) => {
            const currentYear = activeYearStore.getState().activeYearId;
            return {
              cacheByYear: { ...state.cacheByYear, [yearId]: loaded },
              subjects: (currentYear === yearId || !currentYear) ? loaded : state.subjects,
            };
          });
        }
      } catch (error) {
        console.error('Failed to fetch subjects', error);
      } finally {
        if (requestId === subjectsFetchId) set({ isLoading: false });
        inFlightSubjectsMap.delete(yearId);
      }
    })();

    inFlightSubjectsMap.set(yearId, fetchPromise);
    return fetchPromise;
  },

  addSubject: async (name, color, icon) => {
    const previousSubjects = get().subjects;
    const yearId = (await import('./academic-year-store')).useAcademicYearStore.getState().activeYearId || 'year_3';
    const newSubject = {
      id: generateId(),
      academicYearId: yearId,
      academic_year_id: yearId,
      name,
      color,
      icon,
      chapters: [],
      createdAt: new Date().toISOString(),
      order: get().subjects.length,
    };
    set((state) => ({ subjects: [...state.subjects, newSubject] }));
    try {
      const response = await fetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSubject),
      });
      if (!response.ok) throw new Error('Failed');
    } catch (error) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to add subject', error);
      throw error;
    }
  },

  updateSubject: async (id, updates) => {
    const previousSubjects = get().subjects;
    set((state) => ({
      subjects: state.subjects.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
    try {
      const response = await fetch(`/api/subjects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed');
    } catch (error) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to update subject', error);
      throw error;
    }
  },

  deleteSubject: async (id) => {
    const previousSubjects = get().subjects;
    set((state) => ({
      subjects: state.subjects.filter((s) => s.id !== id),
    }));
    try {
      const response = await fetch(`/api/subjects/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed');
    } catch (error) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to delete subject', error);
      throw error;
    }
  },

  addChapter: async (subjectId, name, paper = "Paper 1") => {
    const previousSubjects = get().subjects;
    const newChapter = {
      id: generateId(),
      name,
      topics: [],
      order: get().subjects.find((s) => s.id === subjectId)?.chapters.length || 0,
      tag: null,
      estimatedMarks: null,
      paper,
      subject_id: subjectId,
    };
    
    set((state) => ({
      subjects: state.subjects.map((s) =>
        s.id === subjectId ? { ...s, chapters: [...s.chapters, newChapter] } : s
      ),
    }));

    try {
      const response = await fetch('/api/chapters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newChapter),
      });
      if (!response.ok) throw new Error('Failed');
    } catch (error) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to add chapter', error);
      throw error;
    }
  },

  updateChapter: async (subjectId, chapterId, updates) => {
    const previousSubjects = get().subjects;
    set((state) => ({
      subjects: state.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id === chapterId ? { ...c, ...updates } : c
              ),
            }
          : s
      ),
    }));

    try {
      const response = await fetch(`/api/chapters/${chapterId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed');
    } catch (error) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to update chapter', error);
      throw error;
    }
  },

  deleteChapter: async (subjectId, chapterId) => {
    const previousSubjects = get().subjects;
    set((state) => ({
      subjects: state.subjects.map((s) =>
        s.id === subjectId
          ? { ...s, chapters: s.chapters.filter((c) => c.id !== chapterId) }
          : s
      ),
    }));

    try {
      const response = await fetch(`/api/chapters/${chapterId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed');
    } catch (error) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to delete chapter', error);
      throw error;
    }
  },

  addTopic: async (subjectId, chapterId, name) => {
    const previousSubjects = get().subjects;
    const newTopic = {
      id: generateId(),
      name,
      status: 'not-started' as TopicStatus,
      revisionCount: 0,
      lastRevised: null,
      nextRevisionDue: null,
      order: get().subjects.find((s) => s.id === subjectId)?.chapters.find((c) => c.id === chapterId)?.topics.length || 0,
      notes: '',
      completedAt: null,
      chapter_id: chapterId,
    };

    set((state) => ({
      subjects: state.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id === chapterId
                  ? { ...c, topics: [...c.topics, newTopic] }
                  : c
              ),
            }
          : s
      ),
    }));

    try {
      const response = await fetch('/api/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTopic),
      });
      if (!response.ok) throw new Error('Failed');
    } catch (error) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to add topic', error);
      throw error;
    }
  },

  updateTopic: async (subjectId, chapterId, topicId, updates) => {
    const previousSubjects = get().subjects;
    set((state) => ({
      subjects: state.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id === chapterId
                  ? {
                      ...c,
                      topics: c.topics.map((t) =>
                        t.id === topicId ? { ...t, ...updates } : t
                      ),
                    }
                  : c
              ),
            }
          : s
      ),
    }));

    try {
      const response = await fetch(`/api/topics/${topicId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed');
    } catch (error) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to update topic', error);
      throw error;
    }
  },

  deleteTopic: async (subjectId, chapterId, topicId) => {
    const previousSubjects = get().subjects;
    set((state) => ({
      subjects: state.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id === chapterId
                  ? { ...c, topics: c.topics.filter((t) => t.id !== topicId) }
                  : c
              ),
            }
          : s
      ),
    }));

    try {
      const response = await fetch(`/api/topics/${topicId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed');
    } catch (error) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error('Failed to delete topic', error);
      throw error;
    }
  },

  setTopicStatus: async (subjectId, chapterId, topicId, status) => {
    // "Revised" is a revision: it has to be counted and given its next due date.
    if (status === 'revised') return get().markTopicRevised(subjectId, chapterId, topicId);

    const updates = {
      status,
      completedAt: status === 'completed' ? new Date().toISOString() : null,
      nextRevisionDue: status === 'completed' ? getSpacedRepetitionDate(0) : null,
    };

    // Auto check all children
    if (status === 'completed' || status === 'not-started') {
       const substatus = status;
       const subject = get().subjects.find((s) => s.id === subjectId);
       const chapter = subject?.chapters.find((c) => c.id === chapterId);
       const topic = chapter?.topics.find((t) => t.id === topicId);
       if (topic && topic.subtopics) {
         topic.subtopics.forEach((sub) => {
            if (sub.status !== substatus) {
              get().setSubtopicStatus(subjectId, chapterId, topicId, sub.id, substatus, true);
            }
         });
       }
    }

    await get().updateTopic(subjectId, chapterId, topicId, updates);
  },

  markTopicRevised: async (subjectId, chapterId, topicId) => {
    const subject = get().subjects.find((s) => s.id === subjectId);
    const chapter = subject?.chapters.find((c) => c.id === chapterId);
    const topic = chapter?.topics.find((t) => t.id === topicId);
    
    if (!topic) return;

    const wasFinished = topic.status === 'completed' || topic.status === 'revised';
    const updates: Partial<Topic> = {
      status: 'revised',
      revisionCount: (topic.revisionCount || 0) + 1,
      lastRevised: getToday(),
      nextRevisionDue: getSpacedRepetitionDate((topic.revisionCount || 0) + 1),
      // A finished topic keeps the day it was first finished.
      ...(wasFinished ? {} : { completedAt: new Date().toISOString() }),
    };
    await get().updateTopic(subjectId, chapterId, topicId, updates);
  },

  undoRevision: async (subjectId, chapterId, topicId) => {
    const subject = get().subjects.find((s) => s.id === subjectId);
    const chapter = subject?.chapters.find((c) => c.id === chapterId);
    const topic = chapter?.topics.find((t) => t.id === topicId);
    
    if (!topic || topic.revisionCount <= 0) return;

    const newCount = topic.revisionCount - 1;
    const updates: Partial<Topic> = {
      revisionCount: newCount,
      lastRevised: newCount > 0 ? topic.lastRevised : null,
      nextRevisionDue: newCount > 0 ? getSpacedRepetitionDate(newCount) : getSpacedRepetitionDate(0),
      status: newCount === 0 ? 'completed' as TopicStatus : 'revised' as TopicStatus,
    };
    get().updateTopic(subjectId, chapterId, topicId, updates);
  },

  setAllChapterTopicsStatus: async (subjectId, chapterId, status) => {
    const subject = get().subjects.find((s) => s.id === subjectId);
    const chapter = subject?.chapters.find((c) => c.id === chapterId);
    
    if (!chapter) return;

    await Promise.all(chapter.topics.map((topic) => get().setTopicStatus(subjectId, chapterId, topic.id, status)));
  },

  setChapterTag: async (subjectId, chapterId, tag) => {
    get().updateChapter(subjectId, chapterId, { tag });
  },

  setSubtopicStatus: async (subjectId, chapterId, topicId, subtopicId, status, skipParentUpdate = false) => {
    const previousSubjects = get().subjects;
    set((state) => ({
      subjects: state.subjects.map((s) => s.id === subjectId ? {
        ...s, chapters: s.chapters.map((c) => c.id === chapterId ? {
          ...c, topics: c.topics.map((t) => t.id === topicId ? {
            ...t, subtopics: t.subtopics?.map((sub: Subtopic) => sub.id === subtopicId ? {
              ...sub, status
            } : sub)
          } : t)
        } : c)
      } : s)
    }));

    try {
      const response = await fetch(`/api/subtopics/${subtopicId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error('Failed');
    } catch (e) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error(e);
      throw e;
    }

    if (!skipParentUpdate) {
      const subject = get().subjects.find((s) => s.id === subjectId);
      const chapter = subject?.chapters.find((c) => c.id === chapterId);
      const topic = chapter?.topics.find((t) => t.id === topicId);
      if (topic && topic.subtopics) {
        const allCompleted = topic.subtopics.every((sub: Subtopic) => sub.status === 'completed');
        if (allCompleted && topic.status !== 'completed') {
           get().setTopicStatus(subjectId, chapterId, topicId, 'completed');
        } else if (!allCompleted && topic.status === 'completed') {
           get().setTopicStatus(subjectId, chapterId, topicId, 'in-progress');
        }
      }
    }
  },

  setSubjects: (subjects: Subject[]) => {
    const yearId = subjects[0]?.academic_year_id || subjects[0]?.academicYearId;
    set((state) => ({
      subjects,
      cacheByYear: yearId ? { ...state.cacheByYear, [yearId]: subjects } : state.cacheByYear,
    }));
  },

  setTopicRevisionCount: async (subjectId, chapterId, topicId, count) => {
    const subject = get().subjects.find((s) => s.id === subjectId);
    const chapter = subject?.chapters.find((c) => c.id === chapterId);
    const topic = chapter?.topics.find((t) => t.id === topicId);

    const updates: Partial<Topic> = {
      revisionCount: count,
      lastRevised: count > 0 ? getToday() : null, // keep simple string date
      nextRevisionDue: getSpacedRepetitionDate(count),
      status: count > 0 ? 'revised' as TopicStatus : 'completed' as TopicStatus,
    };

    // Auto update all children
    if (topic && topic.subtopics) {
      topic.subtopics.forEach((sub: Subtopic) => {
        if (sub.revisionCount !== count) {
          get().setSubtopicRevisionCount(subjectId, chapterId, topicId, sub.id, count);
        }
      });
    }

    await get().updateTopic(subjectId, chapterId, topicId, updates);
  },

  setChapterRevisionCount: async (subjectId, chapterId, count) => {
    const subject = get().subjects.find((s) => s.id === subjectId);
    const chapter = subject?.chapters.find((c) => c.id === chapterId);
    
    if (chapter && chapter.topics) {
      chapter.topics.forEach((topic) => {
        // We reuse setTopicRevisionCount which internally also handles subtopics
        get().setTopicRevisionCount(subjectId, chapterId, topic.id, count);
      });
    }
  },

  setSubtopicRevisionCount: async (subjectId, chapterId, topicId, subtopicId, count) => {
    const previousSubjects = get().subjects;
    set((state) => ({
      subjects: state.subjects.map((s) => s.id === subjectId ? {
        ...s, chapters: s.chapters.map((c) => c.id === chapterId ? {
          ...c, topics: c.topics.map((t) => t.id === topicId ? {
            ...t, subtopics: t.subtopics?.map((sub: Subtopic) => sub.id === subtopicId ? {
              ...sub, revisionCount: count
            } : sub)
          } : t)
        } : c)
      } : s)
    }));

    try {
      const response = await fetch(`/api/subtopics/${subtopicId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revisionCount: count })
      });
      if (!response.ok) throw new Error('Failed');
    } catch (e) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('add-toast', { detail: { message: 'Action failed', type: 'error' } }));
      console.error(e);
      throw e;
    }
  },

  reorderTopics: async (subjectId, chapterId, orderedIds) => {
    const chapter = get().subjects.find((s) => s.id === subjectId)?.chapters.find((c) => c.id === chapterId);
    if (!chapter) return;

    const arrange = (ids: string[]) => set((state) => ({
      subjects: state.subjects.map((s) => s.id === subjectId ? {
        ...s, chapters: s.chapters.map((c) => c.id === chapterId ? {
          ...c, topics: inOrder(c.topics, ids).map((t, index) => ({ ...t, order: index }))
        } : c)
      } : s)
    }));

    arrange(orderedIds);
    try {
      await saveOrder(`/api/chapters/${chapterId}/topics`, orderedIds);
    } catch (error) {
      arrange(chapter.topics.map((t) => t.id));
      reportOrderNotSaved(error);
    }
  },

  reorderSubtopics: async (subjectId, chapterId, topicId, orderedIds) => {
    const chapter = get().subjects.find((s) => s.id === subjectId)?.chapters.find((c) => c.id === chapterId);
    const subtopics: Subtopic[] | undefined = chapter?.topics.find((t) => t.id === topicId)?.subtopics;
    if (!subtopics) return;

    const arrange = (ids: string[]) => set((state) => ({
      subjects: state.subjects.map((s) => s.id === subjectId ? {
        ...s, chapters: s.chapters.map((c) => c.id === chapterId ? {
          ...c, topics: c.topics.map((t) => t.id === topicId ? {
            ...t, subtopics: inOrder<Subtopic>(t.subtopics ?? [], ids).map((sub, index) => ({ ...sub, order_index: index }))
          } : t)
        } : c)
      } : s)
    }));

    arrange(orderedIds);
    try {
      await saveOrder(`/api/topics/${topicId}/subtopics`, orderedIds);
    } catch (error) {
      arrange(subtopics.map((sub) => sub.id));
      reportOrderNotSaved(error);
    }
  },

  applyTopicProgress: (changes) => {
    const progress = new Map(changes.map((change) => [change.topicId, change.progress]));
    set((state) => ({
      subjects: withProgress(state.subjects, progress),
      cacheByYear: Object.fromEntries(Object.entries(state.cacheByYear).map(([year, subjects]) => [year, withProgress(subjects, progress)])),
    }));
  },

  resetAllRevisions: async () => {
    const previousSubjects = get().subjects;
    
    // Optimistic UI update
    set((state) => ({
      subjects: state.subjects.map(s => ({
        ...s,
        chapters: s.chapters.map(c => ({
          ...c,
          topics: c.topics.map(t => ({
            ...t,
            revisionCount: 0,
            status: t.status === 'revised' ? 'completed' : t.status,
            subtopics: t.subtopics?.map((sub: Subtopic) => ({ ...sub, revisionCount: 0 }))
          }))
        }))
      }))
    }));

    try {
      const yearId = (await import('./academic-year-store')).useAcademicYearStore.getState().activeYearId;
      const response = await fetch('/api/reset-revisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ academic_year_id: yearId }),
      });
      if (!response.ok) throw new Error('Failed');
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('add-toast', { detail: { message: 'All revisions have been reset', type: 'success' } }));
    } catch (e) {
      set({ subjects: previousSubjects });
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('add-toast', { detail: { message: 'Reset failed', type: 'error' } }));
      console.error(e);
      throw e;
    }
  },
}));
