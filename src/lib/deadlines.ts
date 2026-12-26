import { format, parseISO } from 'date-fns';
import type { Subject } from '@/types';
import type { Deadline, DeadlineTick } from '@/types/deadlines';
import { studyMoment, toMs } from '@/lib/day';
import { buildDeadlineTree, topicsUnder, type DeadlineNode } from '@/lib/deadline-progress';
import { formatTime } from '@/lib/utils';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const dueAt = (deadline: Pick<Deadline, 'dueDate' | 'dueTime'>) => studyMoment(deadline.dueDate, deadline.dueTime);

/** "Wed, 30 Dec · 8:00 PM"; the year is only named when it is not this one. */
export function formatDue({ dueDate, dueTime }: Pick<Deadline, 'dueDate' | 'dueTime'>): string {
  const isThisYear = dueDate.slice(0, 4) === String(new Date().getFullYear());
  return `${format(parseISO(dueDate), isThisYear ? 'EEE, d MMM' : 'EEE, d MMM yyyy')} · ${formatTime(dueTime)}`;
}

/** The name it was given, or the subjects it covers. */
export function deadlineTitle(title: string, subjectNames: string[]): string {
  if (title.trim()) return title.trim();
  if (subjectNames.length === 0) return 'Deadline';
  if (subjectNames.length <= 2) return subjectNames.join(' and ');
  return `${subjectNames[0]} and ${subjectNames.length - 1} more`;
}

export interface TimePart {
  value: number;
  unit: string;
}

/** A length of time as its two largest useful parts: days and hours, hours and minutes, or minutes. */
export function timeParts(ms: number): TimePart[] {
  const length = Math.abs(ms);
  const part = (value: number, unit: string) => ({ value, unit: value === 1 ? unit : `${unit}s` });
  const days = Math.floor(length / DAY);
  const hours = Math.floor((length % DAY) / HOUR);
  const minutes = Math.floor((length % HOUR) / MINUTE);
  if (days > 0) return hours > 0 ? [part(days, 'day'), part(hours, 'hour')] : [part(days, 'day')];
  if (hours > 0) return minutes > 0 ? [part(hours, 'hour'), part(minutes, 'minute')] : [part(hours, 'hour')];
  return [part(Math.max(1, minutes), 'minute')];
}

/** "2 days 4 hours left", or "Overdue by 3 hours". */
export function timeLeftLabel(due: number, now: number): string {
  const length = timeParts(due - now).map(({ value, unit }) => `${value} ${unit}`).join(' ');
  return due > now ? `${length} left` : `Overdue by ${length}`;
}

/** `finished` is done, but nothing says when. */
export type DeadlineState = 'open' | 'overdue' | 'on-time' | 'late' | 'finished';

/** A deadline with everything needed to show it. */
export interface DeadlineView {
  deadline: Deadline;
  title: string;
  tree: DeadlineNode[];
  due: number;
  total: number;
  done: number;
  percent: number;
  isDone: boolean;
}

export function viewDeadline(deadline: Deadline, subjects: Subject[]): DeadlineView {
  const tree = buildDeadlineTree(deadline, subjects);
  const total = tree.reduce((sum, node) => sum + node.total, 0);
  const done = tree.reduce((sum, node) => sum + node.done, 0);
  return {
    deadline,
    title: deadlineTitle(deadline.title, tree.map((node) => node.name)),
    tree,
    due: dueAt(deadline),
    total,
    done,
    // Rounded down, so 100% always means everything.
    percent: total ? Math.floor((done / total) * 100) : 0,
    isDone: total > 0 && done === total,
  };
}

/** When the last of it was finished, or null when that was not recorded. */
function finishedAt({ tree }: DeadlineView, ticks: Record<string, DeadlineTick>): number | null {
  const moments = topicsUnder(tree).flatMap(({ topic }) => {
    const at = topic!.topic.completedAt ?? ticks[topic!.topic.id]?.at;
    const ms = at ? toMs(at) : NaN;
    return Number.isNaN(ms) ? [] : [ms];
  });
  return moments.length ? Math.max(...moments) : null;
}

export function deadlineState(view: DeadlineView, ticks: Record<string, DeadlineTick>, now: number): DeadlineState {
  if (!view.isDone) return view.due > now ? 'open' : 'overdue';
  if (view.due > now) return 'on-time';
  const at = finishedAt(view, ticks);
  if (at === null) return 'finished';
  return at <= view.due ? 'on-time' : 'late';
}

/** The next unfinished deadline still ahead, or else the one missed most recently. */
export function nearestDeadline(views: DeadlineView[], now: number): DeadlineView | undefined {
  const unfinished = views.filter((view) => !view.isDone && view.total > 0).sort((a, b) => a.due - b.due);
  return unfinished.find((view) => view.due > now) ?? unfinished.at(-1);
}
