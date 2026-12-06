'use client';

import { useState, useMemo, use } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Tag,
  X,
} from '@/components/ui/icons';
import { useSubjectsStore } from '@/store/subjects-store';
import { useResolvedSubject } from '@/hooks/use-resolved-subject';
import { getSubjectEnglishTitle, subjectStyle } from '@/lib/subject-display';
import { useHydration } from '@/hooks/use-hydration';
import { RevisionSubjectHeader } from '@/components/revisions/revision-subject-header';
import { RevisionFilterTabs } from '@/components/revisions/revision-filter-tabs';
import { UnderlineTabs } from '@/components/ui/segmented-control';
import { Reveal } from '@/components/ui/reveal';
import { PageLoader } from '@/components/ui/loading';
import { cn, getRelativeDate, IMPORTANCE_TAG_CONFIG, isOverdue, isToday, type Tone } from '@/lib/utils';
import type { Topic, Chapter } from '@/types';

const EASE = [0.22, 1, 0.36, 1] as const;

// ---------------------------------------------------------------------------
// Topic filter config
// ---------------------------------------------------------------------------
type TopicFilter = 'all' | 'due' | 'revised' | 'not-revised';

const TOPIC_FILTER_OPTIONS: {
  value: TopicFilter;
  label: string;
  countKey: 'all' | 'due' | 'revised' | 'notRevised';
  /** Colour of the tab's count badge while it holds something. */
  tone?: Tone;
}[] = [
  { value: 'all', label: 'All', countKey: 'all' },
  { value: 'due', label: 'Due for Revision', countKey: 'due', tone: 'berry' },
  { value: 'revised', label: 'Revised', countKey: 'revised', tone: 'sage' },
  { value: 'not-revised', label: 'Not Revised', countKey: 'notRevised' },
];

// ---------------------------------------------------------------------------
// Revision counter: minus, the count, plus
// ---------------------------------------------------------------------------
interface RevisionCounterProps {
  revisionCount: number;
  onRevisionChange: (newCount: number) => void;
  /** Name of the chapter, topic or sub-topic being counted (for accessible names). */
  label: string;
  size?: 'sm' | 'md';
  /** The topic is not completed yet: its revisions can only be cleared. */
  locked?: boolean;
  className?: string;
}

function RevisionCounter({
  revisionCount,
  onRevisionChange,
  label,
  size = 'md',
  locked = false,
  className,
}: RevisionCounterProps) {
  return (
    <div
      role="group"
      aria-label={`Revisions for ${label}`}
      className={cn('flex shrink-0 items-center rounded-full border border-line bg-surface-solid p-0.5', className)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onRevisionChange(locked ? 0 : revisionCount - 1);
        }}
        disabled={revisionCount <= 0}
        className="btn btn-ghost btn-icon btn-sm"
        aria-label={locked ? `Clear revisions for ${label}` : `Unmark revision ${revisionCount} for ${label}`}
        title={locked ? 'Clear revisions' : 'One revision fewer'}
      >
        {locked ? (
          <RotateCcw className="h-3.5 w-3.5" weight="bold" />
        ) : (
          <Minus className="h-3.5 w-3.5" weight="bold" />
        )}
      </button>

      <span className={cn('flex items-baseline justify-center gap-1 px-1', size === 'sm' ? 'min-w-7' : 'min-w-14')}>
        <span className={cn('num text-sm font-bold', revisionCount > 0 ? 'text-gold-ink' : 'text-ink-soft')}>
          {revisionCount}
        </span>
        {size === 'md' && (
          <span className="text-2xs font-semibold text-ink-soft">{revisionCount === 1 ? 'rev' : 'revs'}</span>
        )}
        {size === 'sm' && <span className="sr-only">{revisionCount === 1 ? 'revision' : 'revisions'}</span>}
      </span>

      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onRevisionChange(revisionCount + 1);
        }}
        disabled={locked}
        className="btn btn-ghost btn-icon btn-sm"
        aria-label={`Mark revision ${revisionCount + 1} for ${label}`}
        title={locked ? 'Complete this topic in Subjects first' : 'One more revision'}
      >
        <Plus className="h-3.5 w-3.5" weight="bold" />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Revision pips: up to five dots, one filled per revision.
// Decorative — the counter beside them carries the number.
// ---------------------------------------------------------------------------
const PIP_SLOTS = [0, 1, 2, 3, 4];

function RevisionPips({ count, className }: { count: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('flex shrink-0 items-center gap-1', className)}>
      {PIP_SLOTS.map((slot) => (
        <span
          key={slot}
          className={cn(
            'h-2 w-2 rounded-full transition-colors duration-500 ease-out',
            slot < count ? 'bg-gold' : 'bg-line-strong',
          )}
        />
      ))}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Topic Row
// ---------------------------------------------------------------------------
interface TopicRowProps {
  topic: Topic;
  subjectId: string;
  chapterId: string;
}

function TopicRow({ topic, subjectId, chapterId }: TopicRowProps) {
  const setTopicRevisionCount = useSubjectsStore((s) => s.setTopicRevisionCount);
  const setSubtopicRevisionCount = useSubjectsStore((s) => s.setSubtopicRevisionCount);

  const isRevisable = topic.status === 'completed' || topic.status === 'revised';

  const importance = topic.importance ? IMPORTANCE_TAG_CONFIG[topic.importance] : undefined;
  const hasDueDate = isRevisable && !!topic.nextRevisionDue;
  const dueToday = hasDueDate && isToday(topic.nextRevisionDue);
  const overdue = hasDueDate && isOverdue(topic.nextRevisionDue);
  const hasRevisions = topic.revisionCount > 0;

  return (
    <li className="group/topic min-w-0 py-4 first:border-t first:border-line">
      {/* Topic: name, status and dates on the left; its counter on the right (under the name on phones) */}
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              'text-base font-semibold wrap-anywhere transition-colors duration-300 group-hover/topic:text-subject-ink',
              isRevisable ? 'text-ink' : 'text-ink-soft',
            )}
          >
            {topic.name}
          </p>

          {(overdue || dueToday || hasRevisions || importance) && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {overdue ? (
                <span className="tag tag-berry">
                  <AlertCircle weight="fill" aria-hidden="true" />
                  Overdue
                </span>
              ) : dueToday ? (
                <span className="tag tag-gold">
                  <Clock weight="fill" aria-hidden="true" />
                  Due today
                </span>
              ) : hasRevisions ? (
                <span className="tag tag-sage">
                  <CheckCircle2 weight="fill" aria-hidden="true" />
                  Revised
                </span>
              ) : null}

              {importance && (
                <span className={cn('tag', `tag-${importance.tone}`)} title={importance.description}>
                  <Tag aria-hidden="true" />
                  {importance.label}
                </span>
              )}
            </div>
          )}

          {(topic.lastRevised || (hasDueDate && !dueToday) || !isRevisable) && (
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
              {topic.lastRevised && (
                <span>
                  Last revised{' '}
                  <span className="num font-semibold text-ink">{getRelativeDate(topic.lastRevised)}</span>
                </span>
              )}

              {hasDueDate && !dueToday && topic.nextRevisionDue && (
                <span>
                  {overdue ? 'Due' : 'Next due'}{' '}
                  <span className="num font-semibold text-ink">{getRelativeDate(topic.nextRevisionDue)}</span>
                </span>
              )}

              {!isRevisable && (
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Complete in Subjects first
                </span>
              )}
            </p>
          )}
        </div>

        <RevisionCounter
          className="self-end sm:self-start"
          label={topic.name}
          locked={!isRevisable}
          revisionCount={topic.revisionCount}
          onRevisionChange={(count) => {
            if (isRevisable || count === 0) {
              setTopicRevisionCount(subjectId, chapterId, topic.id, count);
            }
          }}
        />
      </div>

      {/* Subtopics: nested under the topic, each with its own counter */}
      {topic.subtopics && topic.subtopics.length > 0 && (
        <div className="mt-3 min-w-0 border-l-2 border-line pl-4">
          <p className="eyebrow mb-1">Subtopics</p>
          <ul>
            {topic.subtopics.map((sub) => (
              <li key={sub.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 py-1">
                <span className="min-w-0 grow basis-40 text-sm text-ink-soft wrap-anywhere">{sub.name}</span>
                <RevisionCounter
                  size="sm"
                  className="ml-auto"
                  label={sub.name}
                  locked={!isRevisable}
                  revisionCount={sub.revisionCount || 0}
                  onRevisionChange={(count) => {
                    if (isRevisable || count === 0) {
                      setSubtopicRevisionCount(subjectId, chapterId, topic.id, sub.id, count);
                    }
                  }}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

// ---------------------------------------------------------------------------
// Chapter Accordion
// ---------------------------------------------------------------------------
interface ChapterAccordionProps {
  chapter: Chapter;
  subjectId: string;
  /** The chapter's place in its paper, shown on the badge. */
  number: number;
  defaultOpen?: boolean;
}

function ChapterAccordion({ chapter, subjectId, number, defaultOpen = false }: ChapterAccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const setChapterRevisionCount = useSubjectsStore((s) => s.setChapterRevisionCount);

  const chapterRevisionCount = useMemo(() => {
    if (chapter.topics.length === 0) return 0;
    return Math.min(...chapter.topics.map((t) => t.revisionCount || 0));
  }, [chapter.topics]);

  const panelId = `revision-chapter-panel-${chapter.id}`;

  // The chapter's figures, counted the way the page counts its filter tabs.
  const topicCount = chapter.topics.length;
  let revisedCount = 0;
  let dueCount = 0;
  chapter.topics.forEach((t) => {
    const isRevisable = t.status === 'completed' || t.status === 'revised';
    if (!isRevisable) return;
    if (t.nextRevisionDue && (isOverdue(t.nextRevisionDue) || isToday(t.nextRevisionDue))) dueCount++;
    if ((t.revisionCount || 0) > 0) revisedCount++;
  });
  const revisedPercent = topicCount > 0 ? Math.round((revisedCount / topicCount) * 100) : 0;

  return (
    <div className="card min-w-0">
      {/*
        Chapter header.
        Phones: number, figures and caret on the first line; the name gets the full
        width beneath, then the progress meter and the whole-chapter counter.
        From tablet width: number · name over figures and meter · counter · caret, in one row.
      */}
      <div className="group/chapter grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 p-4 sm:p-5 md:grid-cols-[auto_minmax(0,1fr)_auto_auto] md:gap-x-5 md:gap-y-2">
        <span
          aria-hidden="true"
          className="num col-start-1 row-start-1 flex h-9 w-9 items-center justify-center rounded-full bg-subject-soft text-xs font-bold text-subject-ink transition-transform duration-500 ease-out group-hover/chapter:-rotate-6 group-hover/chapter:scale-110 md:row-span-3 md:self-start"
        >
          {String(number).padStart(2, '0')}
        </span>

        <h3 className="col-span-3 col-start-1 row-start-2 min-w-0 md:col-span-1 md:col-start-2 md:row-start-1 md:self-end">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls={isOpen ? panelId : undefined}
            className="block w-full text-left"
          >
            <span className="display text-lg leading-snug text-ink wrap-anywhere">
              {chapter.name}
            </span>
          </button>
        </h3>

        {/* Figures for the topics listed: how many, how many revised, how many due */}
        <div className="col-start-2 row-start-1 min-w-0 md:row-start-2 md:self-start">
          {/* Phones: one short line beside the number; the due count only when something is due */}
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft sm:hidden">
            <span>
              <span className="num">{revisedCount}/{topicCount}</span> revised
            </span>
            {dueCount > 0 && (
              <span className="tag tag-berry">
                <AlertCircle weight="fill" aria-hidden="true" />
                <span className="num">{dueCount} due</span>
              </span>
            )}
          </p>
          <p className="hidden flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-soft sm:flex">
            <span>
              <span className="num">{topicCount}</span> topic{topicCount === 1 ? '' : 's'}
            </span>
            <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-line-strong" />
            <span>
              <span className="num">{revisedCount}</span> revised
            </span>
            {dueCount > 0 ? (
              <span className="tag tag-berry">
                <AlertCircle weight="fill" aria-hidden="true" />
                <span className="num">{dueCount} due</span>
              </span>
            ) : (
              <>
                <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-line-strong" />
                <span>
                  <span className="num">0</span> due
                </span>
              </>
            )}
          </p>
        </div>

        <div className="col-span-3 col-start-1 row-start-3 flex min-w-0 items-center gap-3 md:col-span-1 md:col-start-2 md:row-start-3 md:mt-1 md:max-w-sm">
          <div
            className="meter min-w-10 flex-1"
            role="progressbar"
            aria-label={`${revisedCount} of ${topicCount} topics revised in ${chapter.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={revisedPercent}
          >
            <div className="meter-fill meter-fill-subject animate-grow" style={{ width: `${revisedPercent}%` }} />
          </div>
          <span className="num w-10 shrink-0 text-right text-xs font-bold text-ink-soft">{revisedPercent}%</span>
        </div>

        {/* Whole-chapter revisions */}
        <div className="col-span-3 col-start-1 row-start-4 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 md:col-span-1 md:col-start-3 md:row-span-3 md:row-start-1 md:grid-cols-[auto_auto] md:justify-items-end md:self-center">
          {/* Under 360px the label takes its own line so it never breaks in two */}
          <p className="eyebrow max-[22.5rem]:col-span-2 md:col-span-2">Chapter revisions</p>
          <RevisionPips count={chapterRevisionCount} className="col-start-1 row-start-2" />
          <RevisionCounter
            className="col-start-2 row-span-2 row-start-1 max-[22.5rem]:row-span-1 max-[22.5rem]:row-start-2 md:row-span-1 md:row-start-2"
            label={chapter.name}
            revisionCount={chapterRevisionCount}
            onRevisionChange={(count) => {
              setChapterRevisionCount(subjectId, chapter.id, count);
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="btn btn-ghost btn-icon btn-sm col-start-3 row-start-1 md:col-start-4 md:row-span-3 md:self-center"
          aria-label={isOpen ? 'Collapse chapter' : 'Expand chapter'}
          aria-expanded={isOpen}
          aria-controls={isOpen ? panelId : undefined}
        >
          <motion.span
            className="flex"
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <ChevronDown className="h-4 w-4" weight="bold" aria-hidden="true" />
          </motion.span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 sm:px-5 sm:pb-5">
              {/* From tablet width the topics hang from a rule under the chapter number */}
              <div className="min-w-0 md:ml-4 md:border-l-2 md:border-line md:pl-6">
                {chapter.topics.length === 0 ? (
                  <p className="border-t border-line py-6 text-center text-sm text-ink-soft">
                    No topics matching the current filter.
                  </p>
                ) : (
                  <ul className="ledger">
                    {chapter.topics.map((topic) => (
                      <TopicRow key={topic.id} topic={topic} subjectId={subjectId} chapterId={chapter.id} />
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page Component
// ---------------------------------------------------------------------------
export default function RevisionSubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const hydrated = useHydration();

  const { subject, isResolving: subjectResolving } = useResolvedSubject(id, hydrated);

  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('all');

  // Paper bifurcation (matching /subjects/[id])
  const availablePapers = useMemo(() => {
    if (!subject) return ['Paper 1'];
    const papers = new Set(subject.chapters.map((c) => c.paper || 'Paper 1'));
    return Array.from(papers).sort();
  }, [subject]);

  const [activePaper, setActivePaper] = useState<string>('Paper 1');
  const currentPaper = availablePapers.includes(activePaper) ? activePaper : (availablePapers[0] || 'Paper 1');

  // Chapters belonging to the selected paper
  const paperChapters = useMemo(() => {
    if (!subject) return [];
    return subject.chapters.filter((c) => (c.paper || 'Paper 1') === currentPaper);
  }, [subject, currentPaper]);

  // Topic filter counts for the current paper
  const filterCounts = useMemo(() => {
    let all = 0, due = 0, revised = 0, notRevised = 0;
    paperChapters.forEach((ch) => {
      ch.topics.forEach((t) => {
        all++;
        const isRevisable = t.status === 'completed' || t.status === 'revised';
        if (isRevisable) {
          const hasRevisions = (t.revisionCount || 0) > 0;
          const isTopicDue = t.nextRevisionDue && (isOverdue(t.nextRevisionDue) || isToday(t.nextRevisionDue));
          if (isTopicDue) due++;
          if (hasRevisions) revised++;
          if (!hasRevisions) notRevised++;
        } else {
          notRevised++;
        }
      });
    });
    return { all, due, revised, notRevised };
  }, [paperChapters]);

  // Filtered chapters & topics based on paper, search, and topic filter
  const filteredChapters = useMemo(() => {
    if (!paperChapters.length) return [];
    const query = searchQuery.trim().toLowerCase();

    return paperChapters.map((ch) => {
      const filteredTopics = ch.topics.filter((t) => {
        // Topic status filter
        if (topicFilter === 'due') {
          const isRevisable = t.status === 'completed' || t.status === 'revised';
          if (!isRevisable || !t.nextRevisionDue || (!isOverdue(t.nextRevisionDue) && !isToday(t.nextRevisionDue))) {
            return false;
          }
        } else if (topicFilter === 'revised') {
          if (!t.revisionCount || t.revisionCount === 0) return false;
        } else if (topicFilter === 'not-revised') {
          if (t.revisionCount && t.revisionCount > 0) return false;
        }

        // Search query check
        if (query) {
          const matchesName = t.name.toLowerCase().includes(query);
          const matchesSub = t.subtopics?.some((sub) => sub.name.toLowerCase().includes(query));
          return matchesName || matchesSub;
        }

        return true;
      });

      // If search matches chapter name, include all topics that match the status filter
      if (query && ch.name.toLowerCase().includes(query)) {
        const topicsMatchingFilter = ch.topics.filter((t) => {
          if (topicFilter === 'due') {
            const isRevisable = t.status === 'completed' || t.status === 'revised';
            return isRevisable && t.nextRevisionDue && (isOverdue(t.nextRevisionDue) || isToday(t.nextRevisionDue));
          } else if (topicFilter === 'revised') {
            return (t.revisionCount || 0) > 0;
          } else if (topicFilter === 'not-revised') {
            return !t.revisionCount || t.revisionCount === 0;
          }
          return true;
        });

        if (topicsMatchingFilter.length > 0) {
          return { ...ch, topics: topicsMatchingFilter };
        }
      }

      if (filteredTopics.length > 0) {
        return { ...ch, topics: filteredTopics };
      }

      return null;
    }).filter(Boolean) as Chapter[];
  }, [paperChapters, searchQuery, topicFilter]);

  if (!hydrated || subjectResolving) {
    return <PageLoader label="Loading revision details" variant="detail" />;
  }

  if (!subject) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <span aria-hidden="true" className="orb orb-lg mb-5 animate-float">
          <BookOpen weight="duotone" />
        </span>
        <h1 className="display text-2xl text-ink">Subject not found</h1>
        <Link href="/revisions" className="btn btn-outline mt-6">
          <ArrowLeft className="h-4 w-4" />
          Return to Revisions
        </Link>
      </div>
    );
  }

  const englishTitle = getSubjectEnglishTitle(subject);
  const filtersActive = Boolean(searchQuery) || topicFilter !== 'all';
  const hasPapers = availablePapers.length > 1;

  // Chapters keep the number of their place in the paper, whatever the filter shows.
  const chapterNumbers = new Map<string, number>();
  for (const chapter of paperChapters) chapterNumbers.set(chapter.id, chapterNumbers.size + 1);

  return (
    <div className="space-y-6 sm:space-y-8">
      <RevisionSubjectHeader
        subject={subject}
        englishTitle={englishTitle}
        counts={filterCounts}
        paperLabel={hasPapers ? currentPaper : undefined}
      />

      {/* Papers, search and topic filter. Stays under the site header while the chapters scroll
          (except on very short screens, where it would crowd them out). Kept tight on phones,
          where every sticky line costs reading room. */}
      <Reveal delay={0.08} className="sticky top-header z-20 [@media(max-height:34rem)]:static">
        <div className="card bg-surface-solid p-2 sm:p-4">
          {/* Paper tabs — paper-wise bifurcation following the subjects page convention */}
          {hasPapers && (
            <UnderlineTabs
              value={currentPaper}
              onChange={setActivePaper}
              options={availablePapers.map((paper) => ({ value: paper, label: paper }))}
              layoutId="revisionPaperTab"
              ariaLabel="Subject papers"
              className="mb-2 px-2 sm:mb-3"
            />
          )}

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Search topics */}
            <div className="search min-w-0 grow basis-52 lg:max-w-md">
              <Search aria-hidden="true" />
              <input
                type="text"
                aria-label="Search topics or subtopics"
                placeholder="Search topics & subtopics"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn('field', searchQuery && 'pr-11')}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="btn btn-ghost btn-icon btn-sm absolute right-1 top-1/2 -translate-y-1/2"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Topic status filter: tabs with their counts; scrolls in its own track on phones */}
            <RevisionFilterTabs
              value={topicFilter}
              onChange={setTopicFilter}
              options={TOPIC_FILTER_OPTIONS.map((opt) => ({
                value: opt.value,
                label: opt.label,
                count: filterCounts[opt.countKey],
                tone: opt.tone,
              }))}
              layoutId="revision-topic-filter-active-pill"
              ariaLabel="Filter topics by revision status"
              className="lg:ml-auto"
            />
          </div>
        </div>
      </Reveal>

      {/* Chapters & topics */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${currentPaper}-${topicFilter}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.25, ease: EASE }}
          style={subjectStyle(subject.color)}
          // keyboard focus scrolls a control clear of the sticky toolbar, not under it
          className="space-y-4 gpu-smooth sm:space-y-5 [&_button]:scroll-mt-44 md:[&_button]:scroll-mt-48 lg:[&_button]:scroll-mt-36"
        >
          {filteredChapters.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[var(--radius-3xl)] border border-dashed border-line-strong px-6 py-14 text-center sm:py-16">
              <span aria-hidden="true" className="orb orb-lg mb-5 animate-float">
                <Search weight="duotone" />
              </span>
              <h2 className="display text-2xl text-ink">No topics found</h2>
              <p className="mt-2 max-w-sm text-sm text-ink-soft wrap-anywhere">
                {filtersActive
                  ? 'Try adjusting your search query or topic filter.'
                  : `No chapters or topics found in ${currentPaper}.`}
              </p>
              {filtersActive && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setTopicFilter('all');
                  }}
                  className="btn btn-outline mt-6"
                >
                  <X className="h-4 w-4" />
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            filteredChapters.map((chapter, index) => (
              <Reveal key={chapter.id} delay={Math.min(index, 5) * 0.06}>
                <ChapterAccordion
                  chapter={chapter}
                  subjectId={subject.id}
                  number={chapterNumbers.get(chapter.id) ?? index + 1}
                  defaultOpen={filteredChapters.length === 1 || searchQuery.length > 0 || topicFilter !== 'all'}
                />
              </Reveal>
            ))
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
