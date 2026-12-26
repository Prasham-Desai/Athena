/** Shapes returned by /api/overview, /api/calendar and /api/visits. */

export interface YearOverview {
  id: string;
  name: string;
  topics: number;
  revised: number;
  completed: number;
  inProgress: number;
  /** Every revision ever counted, not the number of topics revised. */
  revisions: number;
  due: number;
  tasks: number;
  tasksDone: number;
  studyMinutes: number;
  studyDays: number;
}

export interface Overview {
  years: YearOverview[];
  library: {
    subjects: number;
    chapters: number;
    topics: number;
    subtopics: number;
    audioNotes: number;
    audioSeconds: number;
    stories: number;
    sessions: number;
    studyBlocks: number;
    tasks: number;
    exams: number;
    deadlines: number;
  };
  studyDays: number;
  bestDay: { date: string; minutes: number } | null;
  /** Every month from the first with study time to the last (YYYY-MM). */
  months: { month: string; minutes: number }[];
  /** Monday first. */
  weekdays: number[];
  /** Minutes by the hour a timed session started, midnight first. */
  hours: number[];
  timedSessions: number;
  importance: { label: string; total: number; done: number }[];
  /** Finished topics revised never, once, twice, and three times or more. */
  revisionDepth: [number, number, number, number];
  oldestDue: string | null;
}

/** What one academic year holds on one day. */
export interface CalendarDay {
  date: string;
  yearId: string;
  minutes: number;
  blocks: number;
  tasks: number;
  tasksDone: number;
  topics: number;
  revised: number;
  due: number;
  exams: number;
  deadlines: number;
}

export interface CalendarSubject {
  id: string;
  name: string;
  color: string | null;
  yearId: string;
  count: number;
  chapters: { name: string; count: number }[];
}

export interface CalendarDayDetails {
  study: {
    yearId: string;
    minutes: number;
    sessions: { id: string; title: string | null; type: string; minutes: number }[];
    blocks: { id: string; title: string; subject: string | null; minutes: number }[];
  }[];
  tasks: { id: string; title: string; completed: boolean; yearId: string }[];
  exams: { id: string; title: string; subjects: string[]; yearId: string }[];
  /** `time` is HH:MM in India. */
  deadlines: { id: string; title: string; time: string; subjects: string[]; yearId: string }[];
  topics: CalendarSubject[];
  revised: CalendarSubject[];
  due: CalendarSubject[];
}

export type VisitDevice = 'phone' | 'tablet' | 'computer';

export interface VisitSummary {
  /** The first day counted. */
  since: string | null;
  total: number;
  /** The last 30 days, oldest first, including days without a visit. */
  days: { date: string; visits: number }[];
  /** These three cover the same 30 days. */
  pages: { page: string; visits: number }[];
  devices: { device: VisitDevice; visits: number }[];
  hours: number[];
}
