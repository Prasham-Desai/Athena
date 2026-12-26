import type { TopicStatus } from './index';

/** A topic in a deadline. `subtopicIds` is null when the whole topic is due. */
export interface DeadlineItem {
  topicId: string;
  subtopicIds: string[] | null;
}

export interface Deadline {
  id: string;
  academic_year_id: string;
  /** Empty when none was given; show it with `deadlineTitle`. */
  title: string;
  /** YYYY-MM-DD in India. */
  dueDate: string;
  /** HH:MM in India, 24 hours. */
  dueTime: string;
  createdAt: string;
  items: DeadlineItem[];
}

export type DeadlineInput = Pick<Deadline, 'title' | 'dueDate' | 'dueTime' | 'items'>;

/** Everything about a topic that ticking changes, so it can be put back exactly. */
export interface TopicProgress {
  status: TopicStatus;
  completedAt: string | null;
  nextRevisionDue: string | null;
  lastRevised: string | null;
  revisionCount: number;
  /** Each subtopic's status. */
  subtopics: Record<string, string>;
}

/** The last tick or untick of a topic from a deadline. */
export interface DeadlineTick {
  topicId: string;
  deadlineId: string;
  /** The checkbox that was used, e.g. `subject:abc` when the whole subject was ticked. */
  node: string;
  ticked: boolean;
  before: TopicProgress;
  after: TopicProgress;
  at: string;
}
