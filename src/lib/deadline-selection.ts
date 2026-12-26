import type { Subject, Subtopic, Topic } from '@/types';
import type { DeadlineItem } from '@/types/deadlines';

/** The topics chosen for a deadline. A topic maps to null when all of it is due, or to the chosen subtopics. */
export type Selection = ReadonlyMap<string, ReadonlySet<string> | null>;

export type Chosen = 'all' | 'some' | 'none';

export const selectionFrom = (items: DeadlineItem[]): Selection =>
  new Map(items.map((item) => [item.topicId, item.subtopicIds && new Set(item.subtopicIds)]));

/** In syllabus order, leaving out topics that no longer exist. */
export const itemsFrom = (selection: Selection, subjects: Subject[]): DeadlineItem[] =>
  subjects.flatMap((subject) => subject.chapters).flatMap((chapter) => chapter.topics).flatMap((topic) => {
    const chosen = selection.get(topic.id);
    return chosen === undefined ? [] : [{ topicId: topic.id, subtopicIds: chosen && [...chosen] }];
  });

export function chosenOf(selection: Selection, topics: Topic[]): Chosen {
  let whole = 0;
  let partly = 0;
  for (const topic of topics) {
    const chosen = selection.get(topic.id);
    if (chosen === null) whole++;
    else if (chosen) partly++;
  }
  if (whole + partly === 0) return 'none';
  return whole === topics.length ? 'all' : 'some';
}

/** Chooses all of these topics, or none of them if they were all chosen already. */
export function toggleTopics(selection: Selection, topics: Topic[]): Selection {
  const next = new Map(selection);
  const isRemoving = chosenOf(selection, topics) === 'all';
  for (const topic of topics) {
    if (isRemoving) next.delete(topic.id);
    else next.set(topic.id, null);
  }
  return next;
}

export function toggleSubtopic(selection: Selection, topic: Topic, subtopicId: string): Selection {
  const all = ((topic.subtopics ?? []) as Subtopic[]).map((sub) => sub.id);
  const current = selection.get(topic.id);
  const chosen = new Set(current === null ? all : current);
  if (!chosen.delete(subtopicId)) chosen.add(subtopicId);

  const next = new Map(selection);
  if (chosen.size === 0) next.delete(topic.id);
  else next.set(topic.id, chosen.size === all.length ? null : chosen);
  return next;
}
