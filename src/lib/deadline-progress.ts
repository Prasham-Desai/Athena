/**
 * What a deadline covers, as a tree of checkboxes, and what ticking one of them does.
 *
 * A topic's progress has one home: the topic itself. Ticking a topic here completes it everywhere,
 * and a topic completed anywhere else shows as ticked here. Subjects and chapters hold nothing of
 * their own; they are ticked when everything under them is.
 */

import type { Subject, Subtopic, Topic } from '@/types';
import type { Deadline, DeadlineItem, DeadlineTick, TopicProgress } from '@/types/deadlines';
import { studyDay } from '@/lib/day';
import { getSpacedRepetitionDate } from '@/lib/utils';

export type DeadlineNodeKind = 'subject' | 'chapter' | 'topic' | 'subtopic';

export interface DeadlineNode {
  /** `subject:<id>`, `chapter:<id>`, `topic:<id>` or `subtopic:<id>`. */
  id: string;
  kind: DeadlineNodeKind;
  name: string;
  subject: Subject;
  children: DeadlineNode[];
  /** Topics under it that are due, and how many of them are done. */
  total: number;
  done: number;
  isDone: boolean;
  /** Some of it is done, but not all. */
  isPartial: boolean;
  /** Set on a topic. */
  topic?: { item: DeadlineItem; topic: Topic };
}

/** Widest first. */
const KINDS: DeadlineNodeKind[] = ['subject', 'chapter', 'topic', 'subtopic'];
const widthOf = (nodeId: string) => KINDS.indexOf(nodeId.slice(0, nodeId.indexOf(':')) as DeadlineNodeKind);

const isFinished = (status: string | undefined) => status === 'completed' || status === 'revised';
const subtopicsOf = (topic: Topic): Subtopic[] => topic.subtopics ?? [];

/** The subtopics that are due: all of the topic's, or the chosen ones that still exist. */
function dueSubtopics(item: DeadlineItem, topic: Topic): Subtopic[] {
  const all = subtopicsOf(topic);
  return item.subtopicIds ? all.filter((sub) => item.subtopicIds!.includes(sub.id)) : all;
}

function isItemDone(item: DeadlineItem, topic: Topic): boolean {
  const chosen = item.subtopicIds ? dueSubtopics(item, topic) : [];
  return chosen.length > 0 ? chosen.every((sub) => isFinished(sub.status)) : isFinished(topic.status);
}

function group(kind: 'subject' | 'chapter', source: { id: string; name: string }, subject: Subject, children: DeadlineNode[]): DeadlineNode {
  const total = children.reduce((sum, child) => sum + child.total, 0);
  const done = children.reduce((sum, child) => sum + child.done, 0);
  const isDone = done === total;
  return {
    id: `${kind}:${source.id}`, kind, name: source.name, subject, children, total, done, isDone,
    isPartial: !isDone && children.some((child) => child.isDone || child.isPartial),
  };
}

function topicNode(item: DeadlineItem, topic: Topic, subject: Subject): DeadlineNode {
  const isDone = isItemDone(item, topic);
  const children = dueSubtopics(item, topic).map((sub): DeadlineNode => {
    const isSubDone = isFinished(sub.status);
    return { id: `subtopic:${sub.id}`, kind: 'subtopic', name: sub.name, subject, children: [], total: 1, done: isSubDone ? 1 : 0, isDone: isSubDone, isPartial: false };
  });
  return {
    id: `topic:${topic.id}`, kind: 'topic', name: topic.name, subject, children, total: 1, done: isDone ? 1 : 0, isDone,
    isPartial: !isDone && children.some((child) => child.isDone),
    topic: { item, topic },
  };
}

/** The deadline's subjects, in syllabus order, each with its chapters, topics and subtopics that are due. */
export function buildDeadlineTree(deadline: Pick<Deadline, 'items'>, subjects: Subject[]): DeadlineNode[] {
  const items = new Map(deadline.items.map((item) => [item.topicId, item]));
  return subjects.flatMap((subject) => {
    const chapters = subject.chapters.flatMap((chapter) => {
      const topics = chapter.topics.flatMap((topic) => {
        const item = items.get(topic.id);
        return item ? [topicNode(item, topic, subject)] : [];
      });
      return topics.length ? [group('chapter', chapter, subject, topics)] : [];
    });
    return chapters.length ? [group('subject', subject, subject, chapters)] : [];
  });
}

export function findNode(nodes: DeadlineNode[], id: string): DeadlineNode | undefined {
  for (const node of nodes) {
    const found = node.id === id ? node : findNode(node.children, id);
    if (found) return found;
  }
  return undefined;
}

/** Every topic node under these nodes. */
export function topicsUnder(nodes: DeadlineNode[]): DeadlineNode[] {
  return nodes.flatMap((node) => (node.topic ? [node] : topicsUnder(node.children)));
}

/* -------------------------------------------------------------------------- */
/* Ticking                                                                     */
/* -------------------------------------------------------------------------- */

function progressOf(topic: Topic): TopicProgress {
  return {
    status: topic.status,
    completedAt: topic.completedAt ?? null,
    nextRevisionDue: topic.nextRevisionDue ?? null,
    lastRevised: topic.lastRevised ?? null,
    revisionCount: topic.revisionCount || 0,
    subtopics: Object.fromEntries(subtopicsOf(topic).map((sub) => [sub.id, sub.status || 'not-started'])),
  };
}

/** Whether the topic is still as the tick left it, with nothing changed on another page since. */
function isUntouchedSince(tick: DeadlineTick, now: TopicProgress): boolean {
  const { after } = tick;
  return (
    after.status === now.status &&
    after.completedAt === now.completedAt &&
    after.revisionCount === now.revisionCount &&
    Object.entries(now.subtopics).every(([id, status]) => (after.subtopics[id] ?? status) === status)
  );
}

/** Sets some subtopics, then the topic's own status to match them. */
function withSubtopics(progress: TopicProgress, ids: string[], status: 'completed' | 'not-started', at: string): TopicProgress {
  const subtopics = { ...progress.subtopics, ...Object.fromEntries(ids.map((id) => [id, status])) };
  const statuses = Object.values(subtopics);
  if (statuses.every(isFinished)) return isFinished(progress.status) ? { ...progress, subtopics } : completed({ ...progress, subtopics }, at);
  return {
    ...progress,
    subtopics,
    status: statuses.some(isFinished) ? 'in-progress' : 'not-started',
    ...(isFinished(progress.status) ? { completedAt: null, nextRevisionDue: null } : {}),
  };
}

/** The same change as completing the topic on its subject page. */
function completed(progress: TopicProgress, at: string): TopicProgress {
  return {
    ...progress,
    status: 'completed',
    completedAt: at,
    nextRevisionDue: getSpacedRepetitionDate(0),
    subtopics: Object.fromEntries(Object.keys(progress.subtopics).map((id) => [id, 'completed'])),
  };
}

function cleared(progress: TopicProgress): TopicProgress {
  return {
    ...progress,
    status: 'not-started',
    completedAt: null,
    nextRevisionDue: null,
    subtopics: Object.fromEntries(Object.keys(progress.subtopics).map((id) => [id, 'not-started'])),
  };
}

/** The topic with this progress, for asking whether the item would count as done. */
function wouldBeDone({ item, topic }: { item: DeadlineItem; topic: Topic }, progress: TopicProgress): boolean {
  return isItemDone(item, {
    ...topic,
    status: progress.status,
    subtopics: subtopicsOf(topic).map((sub) => ({ ...sub, status: progress.subtopics[sub.id] ?? sub.status })),
  });
}

/** Ticking again on the day it was unticked brings back the day it was really finished. */
function ticked(entry: { item: DeadlineItem; topic: Topic }, tick: DeadlineTick | undefined, at: string): TopicProgress {
  const now = progressOf(entry.topic);
  if (tick && !tick.ticked && studyDay(tick.at) === studyDay(at) && isUntouchedSince(tick, now) && wouldBeDone(entry, tick.before)) return tick.before;
  if (!entry.item.subtopicIds) return completed(now, at);
  const ids = dueSubtopics(entry.item, entry.topic).map((sub) => sub.id);
  return ids.length ? withSubtopics(now, ids, 'completed', at) : completed(now, at);
}

function unticked(entry: { item: DeadlineItem; topic: Topic }, tick: DeadlineTick | undefined, at: string): TopicProgress {
  const now = progressOf(entry.topic);
  // Finished by its last subtopic: unticking the topic clears them all, not only that one.
  const wasTickedWhole = tick && !tick.node.startsWith('subtopic:');
  if (wasTickedWhole && tick.ticked && isUntouchedSince(tick, now) && !wouldBeDone(entry, tick.before)) return tick.before;
  if (!entry.item.subtopicIds) return cleared(now);
  const ids = dueSubtopics(entry.item, entry.topic).map((sub) => sub.id);
  return ids.length ? withSubtopics(now, ids, 'not-started', at) : cleared(now);
}

/**
 * The topics a group's untick puts back. Undoing a group tick must return to the progress from
 * before it, so only the topics that tick changed go back: 2 of 3 done, subject ticked, subject
 * unticked is 2 of 3 again. A wider tick counts too, so after ticking a subject by mistake one of
 * its chapters can be undone alone. With no such tick to undo, everything under the group clears.
 */
function topicsToUntick(deadlineId: string, node: DeadlineNode, topics: DeadlineNode[], ticks: Record<string, DeadlineTick>): DeadlineNode[] {
  const tickedBy = (test: (tick: DeadlineTick) => boolean) =>
    topics.filter(({ topic }) => {
      const tick = ticks[topic!.topic.id];
      return tick?.ticked && isUntouchedSince(tick, progressOf(topic!.topic)) && test(tick);
    });
  const own = tickedBy((tick) => tick.node === node.id && tick.deadlineId === deadlineId);
  if (own.length) return own;
  const wider = tickedBy((tick) => tick.node === node.id || widthOf(tick.node) < widthOf(node.id));
  return wider.length ? wider : topics;
}

/** What using one checkbox changes: one entry per topic, with its progress before and after. */
export function toggleNode(
  deadline: Pick<Deadline, 'id' | 'items'>,
  nodeId: string,
  subjects: Subject[],
  ticks: Record<string, DeadlineTick>,
  at: string,
): DeadlineTick[] {
  const tree = buildDeadlineTree(deadline, subjects);
  const node = findNode(tree, nodeId);
  if (!node) return [];
  const change = (topic: Topic, isTicked: boolean, after: TopicProgress): DeadlineTick => ({
    topicId: topic.id, deadlineId: deadline.id, node: nodeId, ticked: isTicked, before: progressOf(topic), after, at,
  });

  if (node.kind === 'subtopic') {
    const parent = topicsUnder(tree).find((entry) => entry.children.some((child) => child.id === nodeId))!;
    const { topic } = parent.topic!;
    const subtopicId = nodeId.slice(nodeId.indexOf(':') + 1);
    const now = progressOf(topic);
    const last = ticks[topic.id];
    const wasThisBox = last?.node === nodeId && last.ticked === node.isDone && isUntouchedSince(last, now);
    // The same box again puts the topic back; a completed day only comes back on the day it was cleared.
    const isUndo = wasThisBox && (node.isDone || studyDay(last.at) === studyDay(at));
    return [change(topic, !node.isDone, isUndo ? last.before : withSubtopics(now, [subtopicId], node.isDone ? 'not-started' : 'completed', at))];
  }

  const topics = topicsUnder([node]);
  if (node.isDone) {
    return topicsToUntick(deadline.id, node, topics, ticks).map(({ topic }) => change(topic!.topic, false, unticked(topic!, ticks[topic!.topic.id], at)));
  }
  return topics.filter((entry) => !entry.isDone).map(({ topic }) => change(topic!.topic, true, ticked(topic!, ticks[topic!.topic.id], at)));
}
