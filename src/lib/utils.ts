import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { DAY_MS, studyDay } from "./day";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

/** Today's date in India; it changes at midnight IST (see lib/day.ts). */
export function getToday(): string {
  return studyDay();
}

export function getTomorrow(): string {
  return getDaysFromNow(1);
}

export function getDaysFromNow(days: number): string {
  return studyDay(Date.now() + days * DAY_MS);
}

export function isOverdue(date: string | null): boolean {
  if (!date) return false;
  return new Date(date) < new Date(getToday());
}

export function isToday(date: string | null): boolean {
  if (!date) return false;
  return date === getToday();
}

export function getRelativeDate(date: string): string {
  const today = new Date(getToday());
  const target = new Date(date);
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 0 && diffDays <= 7) return `In ${diffDays} days`;
  if (diffDays < 0) return `${Math.abs(diffDays)} days ago`;
  return formatDate(date);
}

export function getSpacedRepetitionDate(revisionCount: number): string {
  // Spaced repetition intervals: 1, 3, 7, 14, 30, 60 days
  const intervals = [1, 3, 7, 14, 30, 60];
  const interval = intervals[Math.min(revisionCount, intervals.length - 1)];
  return getDaysFromNow(interval);
}

export function getStudyMinutes(startTime: string, endTime: string): number {
  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  return (endH * 60 + endM) - (startH * 60 + startM);
}

export function getStreakCount(dailyLogs: { date: string; studyMinutes: number }[]): number {
  const today = getToday();
  const sorted = [...dailyLogs]
    .filter(l => l.studyMinutes > 0)
    .sort((a, b) => b.date.localeCompare(a.date));
  
  if (sorted.length === 0) return 0;
  
  let streak = 0;
  const checkDate = new Date(today); // midnight UTC, stepped in UTC: plain calendar days
  
  // Check if today has a log, if not start from yesterday
  if (sorted[0]?.date !== today) {
    checkDate.setUTCDate(checkDate.getUTCDate() - 1);
    if (sorted[0]?.date !== checkDate.toISOString().split('T')[0]) {
      return 0;
    }
  }
  
  for (const log of sorted) {
    const expected = checkDate.toISOString().split('T')[0];
    if (log.date === expected) {
      streak++;
      checkDate.setUTCDate(checkDate.getUTCDate() - 1);
    } else if (log.date < expected) {
      break;
    }
  }
  
  return streak;
}

// Subject colours offered when creating a subject: jewel and blossom tones
// that sit well on the Rosé palette in both themes.
export const SUBJECT_COLORS = [
  '#d0457b', // rose
  '#b23a7a', // mulberry
  '#8c5ad6', // iris
  '#5b6fd6', // periwinkle
  '#3f8fb8', // lake
  '#2f9c8f', // teal
  '#4c8c74', // sage
  '#7a9a3f', // olive
  '#c9982f', // gold
  '#e8743b', // persimmon
  '#d9553f', // coral
  '#8a6a7a', // dusk
];

export const SUBJECT_ICONS = [
  'BookOpen', 'Calculator', 'Atom', 'Globe', 'Code', 'Palette',
  'Music', 'FlaskConical', 'Scale', 'Languages', 'Brain', 'Lightbulb',
  'GraduationCap', 'Microscope', 'Compass', 'PenTool',
];

/**
 * Tone names map to the `tag-{tone}` / `tone-{tone}` classes and the colour utilities:
 *   sage — done, on track, low         gold — revision, streak, caution, medium
 *   berry — urgent, overdue, high      iris — in progress, information
 *   rose — brand accent                neutral — not started, inactive
 * `color` is a hex for charts and inline styles; `bg` / `text` / `border` are utility classes.
 */
export type Tone = 'rose' | 'sage' | 'gold' | 'berry' | 'iris' | 'neutral';

export const PRIORITY_CONFIG = {
  low: { label: 'Low', tone: 'sage' as Tone, color: '#4c8c74', bg: 'bg-sage-soft', text: 'text-sage-ink' },
  medium: { label: 'Medium', tone: 'gold' as Tone, color: '#c9982f', bg: 'bg-gold-soft', text: 'text-gold-ink' },
  high: { label: 'High', tone: 'berry' as Tone, color: '#d0457b', bg: 'bg-berry-soft', text: 'text-berry-ink' },
  urgent: { label: 'Urgent', tone: 'berry' as Tone, color: '#c42a4e', bg: 'bg-berry-soft', text: 'text-berry-ink' },
};

export const STATUS_CONFIG = {
  'not-started': { label: 'Not Started', tone: 'neutral' as Tone, color: '#9a8a9e', bg: 'bg-well', text: 'text-ink-soft' },
  'in-progress': { label: 'In Progress', tone: 'iris' as Tone, color: '#7566dc', bg: 'bg-iris-soft', text: 'text-iris-ink' },
  'completed': { label: 'Completed', tone: 'sage' as Tone, color: '#4c8c74', bg: 'bg-sage-soft', text: 'text-sage-ink' },
  'revised': { label: 'Revised', tone: 'gold' as Tone, color: '#c9982f', bg: 'bg-gold-soft', text: 'text-gold-ink' },
};

export const IMPORTANCE_TAG_CONFIG: Record<string, { label: string; description: string; tone: Tone; bg: string; text: string; border: string }> = {
  'low':       { label: 'Low',       description: 'Low weightage',    tone: 'neutral', bg: 'bg-well',       text: 'text-ink-soft',  border: 'border-line-strong' },
  'med':       { label: 'Medium',    description: 'Medium weightage', tone: 'iris',    bg: 'bg-iris-soft',  text: 'text-iris-ink',  border: 'border-iris/40' },
  'high':      { label: 'High',      description: 'High weightage',   tone: 'gold',    bg: 'bg-gold-soft',  text: 'text-gold-ink',  border: 'border-gold/45' },
  'very-high': { label: 'Very High', description: 'Must know topics', tone: 'berry',   bg: 'bg-berry-soft', text: 'text-berry-ink', border: 'border-berry/45' },
};

/** Theme-aware colours for charts (Recharts accepts CSS variables in SVG attributes). */
/** 5056 as "5,056". */
export const formatCount = (value: number) => value.toLocaleString('en-IN');

export const CHART_COLORS = {
  ink: 'var(--ink)',
  soft: 'var(--ink-soft)',
  faint: 'var(--ink-faint)',
  grid: 'var(--line)',
  plum: 'var(--plum)',
  rose: 'var(--rose)',
  coral: 'var(--coral)',
  sage: 'var(--sage)',
  gold: 'var(--gold)',
  berry: 'var(--berry)',
  iris: 'var(--iris)',
  surface: 'var(--surface-solid)',
} as const;
