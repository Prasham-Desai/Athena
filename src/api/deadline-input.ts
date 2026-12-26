import type { DeadlineInput, DeadlineItem, DeadlineTick, TopicProgress } from '@/types/deadlines';

const isText = (value: unknown): value is string => typeof value === 'string' && value !== '';
const isTextOrNull = (value: unknown) => value === null || typeof value === 'string';
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const NODE = /^(subject|chapter|topic|subtopic):.+$/;
const STATUSES = ['not-started', 'in-progress', 'completed', 'revised', 'pending'];
const TITLE_LENGTH = 120;

function isItem(value: unknown): value is DeadlineItem {
  if (!isRecord(value) || !isText(value.topicId)) return false;
  return value.subtopicIds === null || (Array.isArray(value.subtopicIds) && value.subtopicIds.length > 0 && value.subtopicIds.every(isText));
}

/** The deadline in a request, or the reason it cannot be saved. */
export function readDeadlineInput(body: unknown): DeadlineInput | string {
  if (!isRecord(body)) return 'Nothing to save.';
  const { title, dueDate, dueTime, items } = body;
  if (typeof dueDate !== 'string' || !DATE.test(dueDate)) return 'Choose a date.';
  if (typeof dueTime !== 'string' || !TIME.test(dueTime)) return 'Choose a time.';
  if (!Array.isArray(items) || items.length === 0) return 'Choose at least one topic.';
  if (!items.every(isItem)) return 'Some of the chosen topics could not be read.';
  return { title: typeof title === 'string' ? title.trim().slice(0, TITLE_LENGTH) : '', dueDate, dueTime, items };
}

function isProgress(value: unknown): value is TopicProgress {
  return (
    isRecord(value) &&
    STATUSES.includes(value.status as string) &&
    isTextOrNull(value.completedAt) &&
    isTextOrNull(value.nextRevisionDue) &&
    isTextOrNull(value.lastRevised) &&
    Number.isInteger(value.revisionCount) &&
    (value.revisionCount as number) >= 0 &&
    isRecord(value.subtopics) &&
    Object.values(value.subtopics).every((status) => STATUSES.includes(status as string))
  );
}

export function isTick(value: unknown, deadlineId: string): value is DeadlineTick {
  return (
    isRecord(value) &&
    value.deadlineId === deadlineId &&
    isText(value.topicId) &&
    isText(value.node) &&
    NODE.test(value.node) &&
    typeof value.ticked === 'boolean' &&
    isText(value.at) &&
    isProgress(value.before) &&
    isProgress(value.after)
  );
}
