'use client';

import { Fragment, useState, useMemo, useCallback, useRef, useEffect, type ReactNode } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  ChevronDown,
  Check,
  Pencil,
  RotateCcw,
  Search,
  BookOpen,
  Headphones,
  FileText,
  Hourglass,
  Layers,
  Target,
} from '@/components/ui/icons';
import { useSubjectsStore } from '@/store/subjects-store';
import { useResolvedSubject } from '@/hooks/use-resolved-subject';
import { getChapterNumber, getSubjectDisplayName, getSubjectEnglishTitle, subjectStyle } from '@/lib/subject-display';
import { getChapterWeightage, type ChapterWeightage } from '@/lib/exam-weightage';
import { subjectNotesHref } from '@/lib/routes';
import { FEATURE_FLAGS } from '@/lib/feature-flags';
import { useActivityStore } from '@/store/activity-store';
import { useAudioStore } from '@/store/audio-store';
import { useHydration } from '@/hooks/use-hydration';
import { SubjectDeadlineNote } from '@/components/deadlines/subject-deadline-note';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { EmptyState } from '@/components/shared/empty-state';
import { SubjectSeal } from '@/components/shared/subject-glyph';
import { SharedElement } from '@/components/ui/shared-element';
import { SubjectBanner } from '@/components/brand/subject-art';
import { PageLoader } from '@/components/ui/loading';
import { Reveal } from '@/components/ui/reveal';
import { DragHandle, SORTABLE_ROW, useSortableList } from '@/components/ui/sortable-list';
import { UnderlineTabs } from '@/components/ui/segmented-control';
import { AudioRecorder, AudioNotesList } from '@/components/shared/audio-recorder';
import { AudioAutoplayBar } from '@/components/shared/audio-autoplay-bar';
import { ConfirmModal } from '@/components/shared/confirm-modal';
import { MarksDivider, QuestionTypeTags } from '@/components/shared/exam-weightage';
import { cn, STATUS_CONFIG, getToday, type Tone } from '@/lib/utils';
import type { TopicStatus, Topic, Subtopic, Chapter } from '@/types';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// ---------------------------------------------------------------------------
// Notes parser – extracts sub-sub-topics and metadata from topic.notes
// ---------------------------------------------------------------------------
interface ParsedNotes {
  subSubTopics: string[];
  metadata: { key: string; value: string }[];
}

function parseTopicNotes(notes: string | undefined | null): ParsedNotes {
  if (!notes) return { subSubTopics: [], metadata: [] };

  const subSubTopics: string[] = [];
  const metadata: { key: string; value: string }[] = [];

  const lines = notes.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Metadata lines: **Key:** Value
    const metaMatch = trimmed.match(/^\*\*(.+?):\*\*\s*(.+)$/);
    if (metaMatch) {
      metadata.push({ key: metaMatch[1].trim(), value: metaMatch[2].trim() });
      continue;
    }

    // Sub-sub-topic bullet lines: * Item
    const bulletMatch = trimmed.match(/^\*\s+(.+)$/);
    if (bulletMatch) {
      subSubTopics.push(bulletMatch[1].trim());
      continue;
    }
  }

  return { subSubTopics, metadata };
}

type RevisionFilter = 'all' | 'scheduled' | 'due' | 'not-scheduled';

function matchesTopicFilters(topic: Topic, chapterName: string, query: string, statusFilter: TopicStatus | 'all', importanceFilter: string, revisionFilter: RevisionFilter, today: string) {
  const search = query.trim().toLowerCase();
  const searchMatches = !search || chapterName.toLowerCase().includes(search) || topic.name.toLowerCase().includes(search) || topic.subtopics?.some((sub: { name: string }) => sub.name.toLowerCase().includes(search)) || topic.notes?.toLowerCase().includes(search);
  const statusMatches = statusFilter === 'all' || topic.status === statusFilter;
  const importanceMatches = importanceFilter === 'all' || (importanceFilter === 'not-specified' ? !topic.importance || topic.importance === 'Not Specified' : topic.importance === importanceFilter);
  const hasRevisionSchedule = (topic.status === 'completed' || topic.status === 'revised') && Boolean(topic.nextRevisionDue);
  const revisionDue = hasRevisionSchedule && (topic.nextRevisionDue || '') <= today;
  const revisionMatches = revisionFilter === 'all' || (revisionFilter === 'scheduled' && hasRevisionSchedule) || (revisionFilter === 'due' && revisionDue) || (revisionFilter === 'not-scheduled' && !hasRevisionSchedule);
  return Boolean(searchMatches && statusMatches && importanceMatches && revisionMatches);
}

// ---------------------------------------------------------------------------
// Shared control styles
// ---------------------------------------------------------------------------

/** A status pill that opens a menu: a tag, sized as a control. */
const PILL_TRIGGER = 'tag min-h-9 max-w-full gap-1.5 pl-3.5 pr-2.5 text-xs transition-[filter] duration-300 hover:brightness-95 pointer-coarse:min-h-[2.6rem]';

/**
 * Menus hang from their trigger on wide screens. On phones the trigger's
 * wrapper is not positioned, so the menu aligns to the start of the controls
 * row instead and can never run off the side of the screen.
 */
const MENU_PANEL = 'popover absolute left-0 top-full z-[var(--z-popover)] mt-1.5 w-max min-w-44 max-w-[calc(100vw-3rem)] p-1.5';

// ---------------------------------------------------------------------------
// Inline Editable Text
// ---------------------------------------------------------------------------
interface InlineEditProps {
  value: string;
  onSave: (v: string) => void;
  className?: string;
  inputClassName?: string;
}

function InlineEdit({ value, onSave, className, inputClassName }: InlineEditProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== value) {
      onSave(trimmed);
    } else {
      setDraft(value);
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') {
            setDraft(value);
            setEditing(false);
          }
        }}
        aria-label="Rename"
        className={cn(
          'block rounded-none border-b-2 border-rose bg-transparent px-0 py-0.5 text-ink outline-none',
          inputClassName
        )}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); setDraft(value); setEditing(true); }}
      title="Rename"
      className={cn('group/edit inline-flex max-w-full items-start gap-1.5 text-left', className)}
    >
      <span className="min-w-0 wrap-anywhere">{value}</span>
      <Pencil
        className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-soft opacity-0 transition-opacity duration-300 group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100"
        aria-hidden="true"
      />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Status badge + dropdown
// ---------------------------------------------------------------------------
interface StatusSelectProps {
  status: TopicStatus;
  onChange: (s: TopicStatus) => void;
}

function StatusSelect({ status, onChange }: StatusSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const config = STATUS_CONFIG[status];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handler);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div ref={ref} className="min-w-0 md:relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(PILL_TRIGGER, `tag-${config.tone}`)}
      >
        {config.label}
        <ChevronDown
          className={cn('transition-transform duration-300 ease-out', open && 'rotate-180')}
          weight="bold"
          aria-hidden="true"
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
            role="menu"
            aria-label="Topic status"
            className={MENU_PANEL}
          >
            {(Object.keys(STATUS_CONFIG) as TopicStatus[]).map((s) => {
              const c = STATUS_CONFIG[s];
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => { onChange(s); setOpen(false); }}
                  role="menuitemradio"
                  aria-checked={s === status}
                  className={cn('menu-item', `tone-${c.tone}`, s === status && 'bg-well')}
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-tone" aria-hidden="true" />
                  <span className="min-w-0 flex-1">{c.label}</span>
                  {s === status && <Check className="h-3.5 w-3.5 shrink-0" weight="bold" aria-hidden="true" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Importance Select dropdown
// ---------------------------------------------------------------------------
const IMPORTANCE_OPTIONS: { value: string; label: string; tone: Tone }[] = [
  { value: 'Must Know', label: 'Must Know', tone: 'berry' },
  { value: 'Required to Know', label: 'Required to Know', tone: 'gold' },
  { value: 'Desirable to Know', label: 'Desirable to Know', tone: 'iris' },
  { value: 'Nice to Know', label: 'Nice to Know', tone: 'sage' },
  { value: 'Not Specified', label: 'Not Specified', tone: 'neutral' },
];

function ImportanceSelect({ importance, onChange }: { importance?: string | null; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = IMPORTANCE_OPTIONS.find(o => o.value === importance) || IMPORTANCE_OPTIONS[4];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handler);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div ref={ref} className="min-w-0 md:relative">
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(PILL_TRIGGER, `tag-${current.tone}`)}
      >
        {current.label}
        <ChevronDown
          className={cn('transition-transform duration-300 ease-out', open && 'rotate-180')}
          weight="bold"
          aria-hidden="true"
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
            role="menu"
            aria-label="Topic importance"
            className={MENU_PANEL}
          >
            {IMPORTANCE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={(e) => { e.stopPropagation(); onChange(opt.value); setOpen(false); }}
                role="menuitemradio"
                aria-checked={opt.value === current.value}
                className={cn('menu-item', `tone-${opt.tone}`, opt.value === current.value && 'bg-well')}
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-tone" aria-hidden="true" />
                <span className="min-w-0 flex-1">{opt.label}</span>
                {opt.value === current.value && <Check className="h-3.5 w-3.5 shrink-0" weight="bold" aria-hidden="true" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Topic Row
// ---------------------------------------------------------------------------
interface TopicRowProps {
  topic: Topic;
  subjectId: string;
  chapterId: string;
  subjectColor: string;
  isVisible?: boolean;
  /** Moves the topic within its chapter. */
  dragHandle?: ReactNode;
  onPlayGlobal?: (topicId: string, audioId?: string) => void;
}

function TopicRow({ topic, subjectId, chapterId, subjectColor, isVisible = true, dragHandle, onPlayGlobal }: TopicRowProps) {
  const updateTopic = useSubjectsStore((s) => s.updateTopic);
  const setTopicStatus = useSubjectsStore((s) => s.setTopicStatus);
  const markTopicRevised = useSubjectsStore((s) => s.markTopicRevised);
  const deleteTopic = useSubjectsStore((s) => s.deleteTopic);
  const reorderSubtopics = useSubjectsStore((s) => s.reorderSubtopics);
  const addActivity = useActivityStore((s) => s.addActivity);
  const subjects = useSubjectsStore((s) => s.subjects);
  const audioNotes = useAudioStore((s) => s.audioNotes[topic.id]) || [];
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showAudioList, setShowAudioList] = useState(false);

  const hasAudio = audioNotes.length > 0;

  const subjectName = (() => {
    const currentSubject = subjects.find((s) => s.id === subjectId);
    return currentSubject ? getSubjectDisplayName(currentSubject) : '';
  })();
  const isCompleted = topic.status === 'completed' || topic.status === 'revised';

  const completeTopic = async () => {
    try {
      // The day's totals are read back from the server, so the save has to land first.
      await setTopicStatus(subjectId, chapterId, topic.id, 'completed');
      await addActivity({
        type: 'topic-completed',
        description: `Completed "${topic.name}" in ${subjectName}`,
        subjectId,
        color: subjectColor,
      });
    } catch {
      // The store has already undone the change and told the user.
    }
  };

  const handleToggleComplete = () => {
    if (isCompleted) {
      setTopicStatus(subjectId, chapterId, topic.id, 'not-started');
      window.dispatchEvent(
        new CustomEvent('add-toast', { detail: { message: `"${topic.name}" unmarked`, type: 'info' } })
      );
    } else {
      void completeTopic();
      window.dispatchEvent(
        new CustomEvent('add-toast', { detail: { message: `"${topic.name}" completed!`, type: 'success' } })
      );
    }
  };

  const handleStatusChange = (newStatus: TopicStatus) => {
    if (newStatus === topic.status) return;
    if (newStatus === 'revised') {
      handleRevise();
      return;
    }
    if (newStatus === 'completed') void completeTopic();
    else setTopicStatus(subjectId, chapterId, topic.id, newStatus);
    window.dispatchEvent(
      new CustomEvent('add-toast', { detail: { message: `Status updated to "${STATUS_CONFIG[newStatus].label}"`, type: 'success' } })
    );
  };

  const reviseTopic = async () => {
    try {
      // As above: the save has to land before the day's totals are read back.
      await markTopicRevised(subjectId, chapterId, topic.id);
      await addActivity({
        type: 'topic-revised',
        description: `Revised "${topic.name}" in ${subjectName} (×${topic.revisionCount + 1})`,
        subjectId,
        color: subjectColor,
      });
    } catch {
      // The store has already undone the change and told the user.
    }
  };

  const handleRevise = () => {
    void reviseTopic();
    window.dispatchEvent(
      new CustomEvent('add-toast', { detail: { message: `"${topic.name}" marked as revised!`, type: 'success' } })
    );
  };

  const handleDelete = () => {
    setConfirmDelete(true);
  };

  const executeDelete = () => {
    deleteTopic(subjectId, chapterId, topic.id);
    window.dispatchEvent(
      new CustomEvent('add-toast', { detail: { message: `Topic "${topic.name}" deleted.`, type: 'success' } })
    );
  };

  useEffect(() => {
    if (!hasAudio && showAudioList) {
      setShowAudioList(false);
    }
  }, [hasAudio, showAudioList]);

  const parsedNotes = parseTopicNotes(topic.notes);

  const subtopics: Subtopic[] = topic.subtopics ?? [];
  const { listRef: subtopicListRef, onGrab: onSubtopicGrab, onStep: onSubtopicStep } = useSortableList(
    subtopics.map((sub) => sub.id),
    (ids) => void reorderSubtopics(subjectId, chapterId, topic.id, ids),
  );

  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 10, height: 0, paddingTop: 0, paddingBottom: 0, overflow: 'hidden' }}
      transition={{ duration: 0.3, ease: EASE }}
      data-sort-id={topic.id}
      className={cn('min-w-0 py-4 first:border-t first:border-line', SORTABLE_ROW, !isVisible && 'hidden')}
    >
      {/* Row 1: completion check + topic name (full width) */}
      <div className="flex min-w-0 items-start gap-3">
        <button
          type="button"
          onClick={handleToggleComplete}
          className="check mt-0.5"
          data-checked={isCompleted}
          aria-label={isCompleted ? `Unmark ${topic.name} as complete` : `Mark ${topic.name} as complete`}
          aria-pressed={isCompleted}
          title={isCompleted ? 'Unmark completed' : 'Mark as completed'}
        >
          <Check weight="bold" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <InlineEdit
            value={topic.name}
            onSave={(v) => updateTopic(subjectId, chapterId, topic.id, { name: v })}
            className={cn('text-base font-semibold', isCompleted ? 'text-ink-soft' : 'text-ink')}
            inputClassName="w-full text-base font-semibold"
          />
        </div>

        {dragHandle}
      </div>

      {/* Row 2: status, importance, revision and audio controls; delete sits last */}
      <div className="relative mt-3 flex min-w-0 flex-wrap items-center gap-2 sm:ml-10">
        {/* Status selector */}
        <StatusSelect status={topic.status} onChange={handleStatusChange} />
        {/* Importance */}
        <ImportanceSelect
          importance={topic.importance}
          onChange={(v) => updateTopic(subjectId, chapterId, topic.id, { importance: v })}
        />
        {/* Revision count */}
        {topic.revisionCount > 0 && (
          <span className="tag tag-gold num shrink-0" title="Times revised">
            ×{topic.revisionCount}
            <span className="sr-only"> revisions</span>
          </span>
        )}

        {/* Revise button */}
        {isCompleted && (
          <button
            type="button"
            onClick={handleRevise}
            aria-label={`Record a revision for ${topic.name}`}
            className="btn btn-ghost btn-icon btn-sm shrink-0 text-gold-ink hover:bg-gold-soft hover:text-gold-ink"
            title="Mark as revised"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        <AudioRecorder
          topicId={topic.id}
          topicName={topic.name}
          compact={true}
          hideList={true}
          showList={showAudioList}
          onToggleList={(next) => setShowAudioList(typeof next === 'boolean' ? next : !showAudioList)}
          onPlayGlobal={onPlayGlobal ? (audioId?: string) => onPlayGlobal(topic.id, audioId) : undefined}
        />

        {/* Audio Indicator / Toggle */}
        {hasAudio && (
          <button
            type="button"
            onClick={() => setShowAudioList(!showAudioList)}
            aria-pressed={showAudioList}
            className={cn(
              'btn btn-ghost btn-icon btn-sm shrink-0 text-rose-ink',
              showAudioList && 'bg-rose-soft hover:bg-rose-soft hover:text-rose-ink'
            )}
            title={showAudioList ? "Hide audio notes" : `View audio notes (${audioNotes.length})`}
            aria-label={showAudioList ? "Hide audio notes" : `View audio notes (${audioNotes.length})`}
          >
            <Headphones className="h-4 w-4" weight={showAudioList ? 'fill' : 'regular'} aria-hidden="true" />
          </button>
        )}

        {/* Delete button (rightmost) */}
        <button
          type="button"
          onClick={handleDelete}
          aria-label={`Delete topic ${topic.name}`}
          className="btn btn-ghost btn-icon btn-sm ml-auto shrink-0 hover:bg-berry-soft hover:text-berry-ink"
          title="Delete topic"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Audio Notes Tray (expanded full-width underneath topic header) */}
      <AnimatePresence>
        {showAudioList && hasAudio && (
          <div className="min-w-0 sm:ml-10">
            <AudioNotesList
              key={`audio-notes-tray-${topic.id}`}
              topicId={topic.id}
              topicName={topic.name}
              onPlayGlobal={onPlayGlobal ? (audioId?: string) => onPlayGlobal(topic.id, audioId) : undefined}
              onClose={() => setShowAudioList(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Subtopics (Checkpoints) */}
      {subtopics.length > 0 && (
        <div className="mt-4 min-w-0 border-l-2 border-line pl-4 sm:ml-10">
          <p className="eyebrow mb-2.5">Topics</p>
          <ul ref={subtopicListRef} className="space-y-2.5">
            {subtopics.map((sub, index) => {
              const isSubCompleted = sub.status === 'completed';
              const subImportance = IMPORTANCE_OPTIONS.find((option) => option.value === sub.importance) || IMPORTANCE_OPTIONS[4];
              return (
                <li key={sub.id} data-sort-id={sub.id} className={cn('flex min-w-0 items-start gap-2.5', SORTABLE_ROW)}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      useSubjectsStore.getState().setSubtopicStatus(
                        subjectId,
                        chapterId,
                        topic.id,
                        sub.id,
                        isSubCompleted ? 'not-started' : 'completed'
                      );
                    }}
                    className="check mt-0.5 h-5 w-5"
                    data-checked={isSubCompleted}
                    aria-pressed={isSubCompleted}
                    aria-label={isSubCompleted ? `Unmark ${sub.name} as complete` : `Mark ${sub.name} as complete`}
                  >
                    <Check className="h-3 w-3" weight="bold" aria-hidden="true" />
                  </button>
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className={cn(
                      "min-w-0 grow basis-40 text-sm wrap-anywhere",
                      isSubCompleted ? "text-ink-soft line-through decoration-line-strong" : "text-ink"
                    )}>
                      {sub.name}
                    </span>
                    <span className={cn('tag shrink-0', `tag-${subImportance.tone}`)}>{subImportance.label}</span>
                  </div>
                  {subtopics.length > 1 && (
                    <DragHandle
                      id={sub.id}
                      name={sub.name}
                      position={index + 1}
                      total={subtopics.length}
                      onGrab={onSubtopicGrab}
                      onStep={onSubtopicStep}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Sub-sub-topics from notes */}
      {parsedNotes.subSubTopics.length > 0 && (
        <div className="min-w-0 sm:ml-10">
          <div className="sub-subtopic-section">
            {parsedNotes.subSubTopics.map((item, idx) => (
              <div key={idx} className="sub-subtopic-item">
                <span className="sub-subtopic-marker" />
                <span className="sub-subtopic-name">{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metadata from notes (Expected Marks, Weightage, etc.) */}
      {parsedNotes.metadata.length > 0 && (
        <div className="min-w-0 sm:ml-10">
          <div className="topic-metadata">
            {parsedNotes.metadata.map((meta, idx) => (
              <span key={idx} className="topic-meta-tag">
                <span className="topic-meta-key">{meta.key}:</span>
                <span className="topic-meta-value">{meta.value}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={executeDelete}
        title="Delete Topic"
        message={`Are you sure you want to delete "${topic.name}"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </motion.li>
  );
}

// ---------------------------------------------------------------------------
// Chapter Accordion
// ---------------------------------------------------------------------------
interface ChapterAccordionProps {
  chapter: Chapter;
  subjectId: string;
  subjectColor: string;
  /** The chapter's place in its paper, shown on the badge. */
  number: number;
  /** Theory exam question types, for subjects whose syllabus lists them. */
  weightage?: ChapterWeightage | null;
  /** Position in the list as rendered, used to stagger the entrance. */
  revealIndex?: number;
  defaultOpen?: boolean;
  searchQuery?: string;
  statusFilter?: TopicStatus | 'all';
  importanceFilter?: string;
  revisionFilter?: RevisionFilter;
  hasTopicFilters?: boolean;
  isVisible?: boolean;
  onPlayAll?: (playlist: any[], startIndex?: number) => void;
}

function ChapterAccordion({ chapter, subjectId, subjectColor, number, weightage = null, revealIndex = 0, defaultOpen = false, searchQuery = '', statusFilter = 'all', importanceFilter = 'all', revisionFilter = 'all', hasTopicFilters = false, isVisible = true, onPlayAll }: ChapterAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const isOpen = open;
  const [newTopicName, setNewTopicName] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if ((searchQuery || hasTopicFilters) && isVisible) setOpen(true);
  }, [searchQuery, hasTopicFilters, isVisible]);

  const updateChapter = useSubjectsStore((s) => s.updateChapter);
  const deleteChapter = useSubjectsStore((s) => s.deleteChapter);
  const addTopic = useSubjectsStore((s) => s.addTopic);
  const reorderTopics = useSubjectsStore((s) => s.reorderTopics);
  const setAllChapterTopicsStatus = useSubjectsStore((s) => s.setAllChapterTopicsStatus);
  const setChapterTag = useSubjectsStore((s) => s.setChapterTag);
  const addActivity = useActivityStore((s) => s.addActivity);
  const subjects = useSubjectsStore((s) => s.subjects);
  const subjectName = (() => {
    const currentSubject = subjects.find((s) => s.id === subjectId);
    return currentSubject ? getSubjectDisplayName(currentSubject) : '';
  })();

  const fetchAudioNotesForChapter = useAudioStore((s) => s.fetchAudioNotesForChapter);
  const audioNotes = useAudioStore((s) => s.audioNotes);

  useEffect(() => {
    fetchAudioNotesForChapter(chapter.id);
  }, [chapter.id, fetchAudioNotesForChapter]);

  const playlist = useMemo(() => {
    if (!chapter.topics) return [];

    const list: any[] = [];
    chapter.topics.forEach((t: Topic) => {
      const notes = audioNotes[t.id];
      if (notes && notes.length > 0) {
        notes.forEach((note: any, index: number) => {
          list.push({
            topicId: t.id,
            topicName: `${t.name} (Part ${index + 1})`,
            noteId: note.id,
            duration: note.duration_seconds || 0
          });
        });
      }
    });
    return list;
  }, [chapter.topics, audioNotes]);

  const handlePlayGlobal = useCallback((topicId: string, audioId?: string) => {
    let startIndex = playlist.findIndex((p: any) => p.topicId === topicId);
    if (audioId) {
      startIndex = playlist.findIndex((p: any) => p.noteId === audioId);
    }
    if (startIndex >= 0 && onPlayAll) {
      onPlayAll(playlist, startIndex);
    }
  }, [playlist, onPlayAll]);

  const [showTagPicker, setShowTagPicker] = useState(false);
  const tagRef = useRef<HTMLDivElement>(null);

  const [showMarksPicker, setShowMarksPicker] = useState(false);
  const marksRef = useRef<HTMLDivElement>(null);
  const [draftMarks, setDraftMarks] = useState('');

  const chapterTag = chapter.tag;
  const estimatedMarks = chapter.estimatedMarks;

  // Close tag picker on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (tagRef.current && !tagRef.current.contains(e.target as Node)) setShowTagPicker(false);
      if (marksRef.current && !marksRef.current.contains(e.target as Node)) setShowMarksPicker(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowTagPicker(false);
        setShowMarksPicker(false);
      }
    };
    document.addEventListener('pointerdown', handler);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', handler);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const chapterStats = useMemo(() => {
    const total = chapter.topics.length;
    const done = chapter.topics.filter((t) => t.status === 'completed' || t.status === 'revised').length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    const allDone = total > 0 && done === total;
    return { total, done, percent, allDone };
  }, [chapter.topics]);

  const displayedTopics = useMemo(() => {
    const today = getToday();
    return chapter.topics.filter((topic) => matchesTopicFilters(topic, chapter.name, searchQuery, statusFilter, importanceFilter, revisionFilter, today));
  }, [chapter.topics, chapter.name, searchQuery, statusFilter, importanceFilter, revisionFilter]);

  const { listRef: topicListRef, onGrab: onTopicGrab, onStep: onTopicStep } = useSortableList(
    chapter.topics.map((topic) => topic.id),
    (ids) => void reorderTopics(subjectId, chapter.id, ids),
  );
  // A filtered list hides some topics, so a new place in it would be a guess.
  const canReorderTopics = chapter.topics.length > 1 && !searchQuery.trim() && !hasTopicFilters;

  const handleToggleChapter = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (chapter.topics.length === 0) return;

    if (chapterStats.allDone) {
      // Uncheck all — back to not-started
      setAllChapterTopicsStatus(subjectId, chapter.id, 'not-started');
      window.dispatchEvent(
        new CustomEvent('add-toast', { detail: { message: `All topics in "${chapter.name}" unmarked`, type: 'info' } })
      );
    } else {
      // Check all — mark as completed
      setAllChapterTopicsStatus(subjectId, chapter.id, 'completed')
        .then(() => addActivity({
          type: 'topic-completed',
          description: `Completed all topics in "${chapter.name}" (${subjectName})`,
          subjectId,
          color: subjectColor,
          count: chapter.topics.length,
        }))
        .catch(() => { /* The store has already undone the change and told the user. */ });
      window.dispatchEvent(
        new CustomEvent('add-toast', { detail: { message: `All ${chapter.topics.length} topics in "${chapter.name}" completed!`, type: 'success' } })
      );
    }
  };

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTopicName.trim();
    if (!trimmed) return;
    addTopic(subjectId, chapter.id, trimmed);
    setNewTopicName('');
    window.dispatchEvent(
      new CustomEvent('add-toast', { detail: { message: `Topic "${trimmed}" added!`, type: 'success' } })
    );
  };

  const handleDeleteChapter = () => {
    setConfirmDelete(true);
  };

  const executeDeleteChapter = () => {
    deleteChapter(subjectId, chapter.id);
    window.dispatchEvent(
      new CustomEvent('add-toast', { detail: { message: `Chapter "${chapter.name}" deleted.`, type: 'success' } })
    );
  };

  const isPartlyDone = !chapterStats.allDone && chapterStats.done > 0;
  const topicCount = (
    <span className={cn(chapterStats.allDone && 'text-sage-ink')}>
      <span className="num">{chapterStats.done}/{chapterStats.total}</span> {chapterStats.allDone ? 'complete' : 'topics'}
    </span>
  );

  return (
    <Reveal delay={revealIndex < 6 ? revealIndex * 0.05 : 0} className={cn('min-w-0', !isVisible && 'hidden')}>
      <div style={subjectStyle(subjectColor)} className="card min-w-0">
        {/*
          Chapter header, in the same frame however many question types it has.
          Phones: number, question types and caret on one line, the name in full width
          beneath, then progress. From tablet width: the name over its question types,
          with progress and the chapter actions in fixed columns on the right.
          Where the syllabus gives no question types, phones show the topic count there instead.
        */}
        <div className="group/chapter grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 p-4 sm:p-5 md:grid-cols-[auto_minmax(0,1fr)_auto_auto] md:gap-x-4 md:gap-y-2">
          <span
            aria-hidden="true"
            className="num col-start-1 row-start-1 flex h-9 w-9 shrink-0 items-center justify-center self-start rounded-full bg-subject-soft text-xs font-bold text-subject-ink transition-transform duration-500 ease-out group-hover/chapter:-rotate-6 group-hover/chapter:scale-110"
          >
            {String(number).padStart(2, '0')}
          </span>

          <div className={cn('min-w-0 text-left', 'col-span-3 col-start-1 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1', !weightage && 'md:row-span-2')}>
            <InlineEdit
              value={chapter.name}
              onSave={(v) => updateChapter(subjectId, chapter.id, { name: v })}
              className="display text-lg leading-snug text-ink"
              inputClassName="display w-full text-lg"
            />
          </div>

          {weightage ? (
            <QuestionTypeTags weightage={weightage} className="col-start-2 row-start-1 md:row-start-2" />
          ) : (
            <p className="col-start-2 row-start-1 text-sm font-semibold text-ink-soft md:hidden">{topicCount}</p>
          )}

          <button
            type="button"
            onClick={() => setOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls={`chapter-content-${chapter.id}`}
            aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${chapter.name}`}
            className="btn btn-ghost btn-icon btn-sm col-start-3 row-start-1 shrink-0 md:col-start-4 md:row-span-2"
          >
            <motion.span
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="flex"
            >
              <ChevronDown className="h-4 w-4" weight="bold" aria-hidden="true" />
            </motion.span>
          </button>

          {/* Progress and chapter actions: their own line on phones, set apart by a rule */}
          <div className="col-span-3 col-start-1 row-start-3 flex min-w-0 items-center gap-3 border-t border-line pt-3 md:col-span-1 md:col-start-3 md:row-span-2 md:row-start-1 md:border-l md:border-t-0 md:pl-5 md:pt-0">
            {/* Play all audio: first, so it never moves the columns after it */}
            {playlist.length > 0 && (
              <button
                type="button"
                onClick={() => onPlayAll?.(playlist)}
                className="btn btn-ghost btn-icon btn-sm shrink-0 text-rose-ink"
                aria-label={`Play all ${playlist.length} audio notes in ${chapter.name}`}
                title={`Play all ${playlist.length} audio notes in this chapter`}
              >
                <Headphones className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <div className="min-w-0 flex-1 md:w-40 md:flex-none">
              <p className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold text-ink-soft">
                  {!weightage && <span className="md:hidden">Progress</span>}
                  <span className={cn(!weightage && 'max-md:hidden')}>{topicCount}</span>
                </span>
                <span className="figure text-lg leading-none text-ink">
                  {chapterStats.percent}
                  <span className="ml-px text-xs text-ink-soft">%</span>
                </span>
              </p>
              <div
                className="meter mt-1.5"
                role="progressbar"
                aria-label={`${chapterStats.percent}% complete`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={chapterStats.percent}
              >
                <div className="meter-fill meter-fill-subject animate-grow" style={{ width: `${chapterStats.percent}%` }} />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {/* Chapter completion checkbox */}
              <button
                type="button"
                onClick={handleToggleChapter}
                className={cn('check mx-1.5', isPartlyDone && 'border-sage text-sage')}
                data-checked={chapterStats.allDone}
                aria-label={chapterStats.allDone ? `Unmark all topics in ${chapter.name}` : `Complete all topics in ${chapter.name}`}
                title={chapterStats.allDone ? 'Uncheck all topics' : 'Mark all topics as completed'}
              >
                {isPartlyDone ? (
                  <Minus weight="bold" aria-hidden="true" />
                ) : (
                  <Check weight="bold" aria-hidden="true" />
                )}
              </button>

              {/* Delete */}
              <button
                type="button"
                onClick={handleDeleteChapter}
                aria-label={`Delete ${chapter.name}`}
                title="Delete chapter"
                className="btn btn-ghost btn-icon btn-sm hover:bg-berry-soft hover:text-berry-ink"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              id={`chapter-content-${chapter.id}`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1, transitionEnd: { overflow: 'visible' } }}
              exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
              transition={{ duration: 0.45, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-5 sm:px-5">
                {/* From tablet width the topics hang from a rule under the chapter number */}
                <div className="min-w-0 md:ml-4 md:border-l-2 md:border-line md:pl-6">
                  {/* Topic list */}
                  <ul ref={topicListRef} className="ledger">
                    <AnimatePresence initial={false}>
                      {chapter.topics.map((topic, index) => (
                        <TopicRow
                          key={topic.id}
                          topic={topic}
                          subjectId={subjectId}
                          chapterId={chapter.id}
                          subjectColor={subjectColor}
                          isVisible={displayedTopics.some((displayed) => displayed.id === topic.id)}
                          dragHandle={canReorderTopics && (
                            <DragHandle
                              id={topic.id}
                              name={topic.name}
                              position={index + 1}
                              total={chapter.topics.length}
                              onGrab={onTopicGrab}
                              onStep={onTopicStep}
                            />
                          )}
                          onPlayGlobal={handlePlayGlobal}
                        />
                      ))}
                    </AnimatePresence>
                  </ul>

                  {displayedTopics.length === 0 && !searchQuery && !hasTopicFilters && (
                    <p className="border-t border-line py-5 text-center text-sm text-ink-soft">
                      No topics yet. Add one below.
                    </p>
                  )}

                  {/* Add topic form */}
                  <form onSubmit={handleAddTopic} className="flex min-w-0 items-center gap-2.5 border-t border-line pt-4">
                    <input
                      type="text"
                      value={newTopicName}
                      onChange={(e) => setNewTopicName(e.target.value)}
                      placeholder="Add a topic…"
                      aria-label={`Add a topic to ${chapter.name}`}
                      className="field min-w-0 flex-1"
                    />
                    <button
                      type="submit"
                      disabled={!newTopicName.trim()}
                      aria-label="Add topic"
                      title="Add topic"
                      className="btn btn-outline btn-icon shrink-0"
                    >
                      <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
                    </button>
                  </form>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={executeDeleteChapter}
        title="Delete Chapter"
        message={`Are you sure you want to delete "${chapter.name}"? All topics inside it will be deleted. This action cannot be undone.`}
        confirmText="Delete"
      />
    </Reveal>
  );
}

// ---------------------------------------------------------------------------
// Subject Detail Page
// ---------------------------------------------------------------------------
export default function SubjectDetailPage() {
  const hydrated = useHydration();
  const params = useParams();
  const id = params.id as string;

  const subjects = useSubjectsStore((s) => s.subjects);
  const subjectsLoading = useSubjectsStore((s) => s.isLoading);
  const { subject, isResolving: subjectResolving } = useResolvedSubject(id, hydrated);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TopicStatus | 'all'>('all');
  const [importanceFilter, setImportanceFilter] = useState('all');
  const [revisionFilter, setRevisionFilter] = useState<RevisionFilter>('all');
  const [chapterSort, setChapterSort] = useState<'custom' | 'name' | 'progress'>('custom');

  const [activePlaylist, setActivePlaylist] = useState<any[]>([]);
  const [autoplayActive, setAutoplayActive] = useState(false);
  const [autoplayStartIndex, setAutoplayStartIndex] = useState(0);

  const handlePlayAll = useCallback((playlist: any[], startIndex = 0) => {
    setActivePlaylist(playlist);
    setAutoplayStartIndex(startIndex);
    setAutoplayActive(true);
  }, []);

  const availablePapers = useMemo(() => {
    if (!subject) return ["Paper 1"];
    const papers = new Set(subject.chapters.map(c => c.paper || "Paper 1"));
    return Array.from(papers).sort();
  }, [subject]);

  const [activePaper, setActivePaper] = useState<string>("Paper 1");
  const currentPaper = availablePapers.includes(activePaper) ? activePaper : (availablePapers[0] || 'Paper 1');

  const stats = useMemo(() => {
    if (!subject) return { total: 0, completed: 0, revised: 0, inProgress: 0, done: 0, percent: 0 };
    let total = 0, completed = 0, revised = 0, inProgress = 0;
    for (const ch of subject.chapters) {
      if ((ch.paper || "Paper 1") !== currentPaper) continue;
      for (const t of ch.topics) {
        total++;
        if (t.status === 'completed') completed++;
        if (t.status === 'revised') revised++;
        if (t.status === 'in-progress') inProgress++;
      }
    }
    const done = completed + revised;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, completed, revised, inProgress, done, percent };
  }, [subject, currentPaper]);

  const overallStats = useMemo(() => {
    if (!subject) return { chapters: 0, total: 0, done: 0, completed: 0, revised: 0, inProgress: 0, revisions: 0, dueRevisions: 0, percent: 0 };
    let total = 0, completed = 0, revised = 0, inProgress = 0, revisions = 0, dueRevisions = 0;
    const today = getToday();
    for (const chapter of subject.chapters) for (const topic of chapter.topics) {
      total++;
      if (topic.status === 'completed') completed++;
      if (topic.status === 'revised') revised++;
      if (topic.status === 'in-progress') inProgress++;
      revisions += topic.revisionCount || 0;
      if ((topic.status === 'completed' || topic.status === 'revised') && topic.nextRevisionDue && topic.nextRevisionDue <= today) dueRevisions++;
    }
    const done = completed + revised;
    return { chapters: subject.chapters.length, total, done, completed, revised, inProgress, revisions, dueRevisions, percent: total ? Math.round(done / total * 100) : 0 };
  }, [subject]);

  const filteredChapters = useMemo(() => {
    const chapters = subject?.chapters.map((chapter, index) => ({ chapter, index })).filter(({ chapter }) => (chapter.paper || 'Paper 1') === currentPaper) || [];
    if (chapterSort === 'name') chapters.sort((a, b) => a.chapter.name.localeCompare(b.chapter.name));
    if (chapterSort === 'progress') chapters.sort((a, b) => {
      const percent = (chapter: Chapter) => chapter.topics.length ? chapter.topics.filter((topic) => topic.status === 'completed' || topic.status === 'revised').length / chapter.topics.length : 0;
      return percent(b.chapter) - percent(a.chapter) || a.index - b.index;
    });
    return chapters.map(({ chapter }) => chapter);
  }, [subject, currentPaper, chapterSort]);
  const hasTopicFilters = statusFilter !== 'all' || importanceFilter !== 'all' || revisionFilter !== 'all';
  const hasActiveFilters = Boolean(searchQuery.trim()) || hasTopicFilters;
  const matchingChapterIds = useMemo(() => new Set(filteredChapters.filter((chapter) =>
    !hasActiveFilters || chapter.topics.some((topic) => matchesTopicFilters(topic, chapter.name, searchQuery, statusFilter, importanceFilter, revisionFilter, getToday()))
  ).map((chapter) => chapter.id)), [filteredChapters, hasActiveFilters, searchQuery, statusFilter, importanceFilter, revisionFilter]);

  // The first chapter showing in each group of shared marks. Sorting by name or progress mixes
  // the groups up, so the dividers only appear in the syllabus order.
  const marksGroupStarts = useMemo(() => {
    const starts = new Map<string, ChapterWeightage>();
    if (!subject || chapterSort !== 'custom') return starts;
    let current: number[] | null = null;
    for (const chapter of filteredChapters) {
      const weightage = matchingChapterIds.has(chapter.id) ? getChapterWeightage(subject, chapter) : null;
      if (!weightage || weightage.chapters === current) continue;
      current = weightage.chapters;
      starts.set(chapter.id, weightage);
    }
    return starts;
  }, [subject, chapterSort, filteredChapters, matchingChapterIds]);

  // ---------- Loading ----------
  if (!hydrated) {
    return <PageLoader page="subject" subjectId={id} />;
  }

  if (subjectResolving) {
    return <PageLoader page="subject" subjectId={id} />;
  }

  // ---------- Not Found ----------
  if (!subject) {
    return (
      <div className="card mx-auto flex max-w-xl animate-rise flex-col items-center px-6 py-14 text-center sm:py-16">
        <span className="orb orb-lg" aria-hidden="true">
          <BookOpen weight="duotone" />
        </span>
        <h1 className="display mt-5 text-2xl text-ink">Subject not found</h1>
        <p className="mt-2 text-sm text-ink-soft">
          This subject may have been deleted.
        </p>
        <Link href="/subjects" className="btn btn-outline mt-6">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Subjects</span>
        </Link>
      </div>
    );
  }

  const subjectYearId = subject.academicYearId || subject.academic_year_id;
  const englishTitle = getSubjectEnglishTitle(subject);

  // Chapters keep their number however the list is sorted.
  const chapterNumbers = new Map(subject.chapters.map((chapter, index) => [chapter.id, getChapterNumber(chapter, index)]));

  const statCards = [
    {
      title: 'Syllabus complete',
      value: `${overallStats.percent}%`,
      subtitle: `${overallStats.done} of ${overallStats.total} topics`,
      icon: Target,
      tone: 'rose' as Tone,
    },
    {
      title: 'Chapters',
      value: overallStats.chapters,
      subtitle: availablePapers.length > 1 ? `across ${availablePapers.length} papers` : undefined,
      icon: Layers,
      tone: 'iris' as Tone,
    },
    {
      title: 'Topics revised',
      value: overallStats.revised,
      subtitle: undefined,
      icon: RotateCcw,
      tone: 'gold' as Tone,
    },
    {
      title: 'Revisions due',
      value: overallStats.dueRevisions,
      subtitle: `${overallStats.revisions} logged`,
      icon: Hourglass,
      tone: (overallStats.dueRevisions > 0 ? 'berry' : 'sage') as Tone,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        back={{ href: '/subjects', label: 'Back to Subjects' }}
        artSlot={
          <SharedElement name={`art:${subject.id}`} className="block">
            <SubjectBanner name={subject.name} color={subject.color} />
          </SharedElement>
        }
        title={
          <span className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
            <SharedElement name={`seal:${subject.id}`} className="block w-fit shrink-0">
              <SubjectSeal icon={subject.icon} color={subject.color} name={subject.name} size="lg" />
            </SharedElement>
            <span className="min-w-0">{getSubjectDisplayName(subject)}</span>
          </span>
        }
        description={
          <>
            {englishTitle && (
              <span className="display-italic block text-xl text-ink sm:text-2xl">{englishTitle}</span>
            )}
            <span className={cn('block text-base', englishTitle && 'mt-2')}>
              <span className="num">{overallStats.chapters}</span> chapters · <span className="num">{overallStats.total}</span> topics across this subject
            </span>
          </>
        }
      >
        {FEATURE_FLAGS.notes && (
          <Link href={subjectNotesHref(subject.id, subjectYearId)} className="btn btn-outline">
            <FileText className="h-4 w-4" aria-hidden="true" />
            Subject notes
          </Link>
        )}
      </PageHeader>

      {/* Subject at a glance */}
      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {statCards.map((card, index) => (
          <Reveal key={card.title} delay={index * 0.08} className="min-w-0">
            <StatCard
              title={card.title}
              value={card.value}
              subtitle={card.subtitle}
              icon={card.icon}
              tone={card.tone}
              className="h-full max-sm:flex-col max-sm:items-stretch max-sm:gap-3"
            />
          </Reveal>
        ))}
      </div>

      <SubjectDeadlineNote subjectId={subject.id} />

      {/* Paper Tabs */}
      {availablePapers.length > 1 && (
        <UnderlineTabs
          value={currentPaper}
          onChange={setActivePaper}
          options={availablePapers.map((paper) => ({ value: paper, label: paper }))}
          ariaLabel="Subject papers"
        />
      )}

      {/* Search, filters and sort for the chapters below */}
      <Reveal as="section" aria-label="Chapter and topic tools" delay={0.08} className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="search min-w-0 grow basis-full md:basis-64">
            <Search aria-hidden="true" />
            <span className="sr-only">Search chapters and topics</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              // The paper tab above already says which paper is searched; short enough for a 320px phone.
              placeholder="Search chapters & topics"
              className="field"
            />
          </label>
          <select
            aria-label="Filter topic status"
            title="Filter topic status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as TopicStatus | 'all')}
            className="field field-sm w-auto min-w-0 max-w-full grow md:grow-0"
          >
            <option value="all">All statuses</option>
            {(Object.keys(STATUS_CONFIG) as TopicStatus[]).map((status) => <option key={status} value={status}>{STATUS_CONFIG[status].label}</option>)}
          </select>
          <select
            aria-label="Filter topic importance"
            title="Filter topic importance"
            value={importanceFilter}
            onChange={(event) => setImportanceFilter(event.target.value)}
            className="field field-sm w-auto min-w-0 max-w-full grow md:grow-0"
          >
            <option value="all">All importance</option>
            <option>Must Know</option>
            <option>Required to Know</option>
            <option>Desirable to Know</option>
            <option>Nice to Know</option>
            <option value="not-specified">Not Specified</option>
          </select>
          <select
            aria-label="Filter revision state"
            title="Filter revision state"
            value={revisionFilter}
            onChange={(event) => setRevisionFilter(event.target.value as RevisionFilter)}
            className="field field-sm w-auto min-w-0 max-w-full grow md:grow-0"
          >
            <option value="all">All revisions</option>
            <option value="due">Due now</option>
            <option value="scheduled">Scheduled</option>
            <option value="not-scheduled">No schedule</option>
          </select>
          <select
            aria-label="Sort chapters"
            title="Sort chapters"
            value={chapterSort}
            onChange={(event) => setChapterSort(event.target.value as typeof chapterSort)}
            className="field field-sm w-auto min-w-0 max-w-full grow md:grow-0"
          >
            <option value="custom">Original order</option>
            <option value="name">Name A–Z</option>
            <option value="progress">Completion</option>
          </select>
        </div>
        <div className="mt-4 flex flex-col justify-between gap-x-6 gap-y-1 border-t border-line pt-4 text-sm text-ink-soft sm:flex-row sm:items-center">
          <span><span className="num">{filteredChapters.length}</span> chapters in {currentPaper}</span>
          <span><span className="num">{stats.done}/{stats.total}</span> topics complete in {currentPaper} (<span className="num">{stats.percent}%</span>)</span>
        </div>
      </Reveal>

      {/* Chapters list. A new key per paper, so its chapters make their own entrance. */}
      <div key={currentPaper} className="flex flex-col gap-4">
        {filteredChapters.length === 0 || (hasActiveFilters && matchingChapterIds.size === 0) ? (
          <EmptyState
            icon={BookOpen}
            title={searchQuery || hasTopicFilters ? 'No matching chapters or topics' : `No chapters yet in ${currentPaper}`}
            description={searchQuery || hasTopicFilters ? 'Try adjusting the search or clearing one of the filters.' : 'Add your first chapter to start organising topics.'}
          />
        ) : (
          filteredChapters.map((ch, idx) => {
            const marksGroup = marksGroupStarts.get(ch.id);
            return (
              <Fragment key={ch.id}>
                {marksGroup && <Reveal className="mt-4 first:mt-0"><MarksDivider weightage={marksGroup} /></Reveal>}
                <ChapterAccordion
                  chapter={ch}
                  subjectId={subject.id}
                  subjectColor={subject.color}
                  number={chapterNumbers.get(ch.id) ?? idx + 1}
                  weightage={getChapterWeightage(subject, ch)}
                  revealIndex={idx}
                  defaultOpen={idx === 0 && (!hasActiveFilters || matchingChapterIds.has(ch.id))}
                  searchQuery={searchQuery}
                  statusFilter={statusFilter}
                  importanceFilter={importanceFilter}
                  revisionFilter={revisionFilter}
                  hasTopicFilters={hasTopicFilters}
                  isVisible={matchingChapterIds.has(ch.id)}
                  onPlayAll={handlePlayAll}
                />
              </Fragment>
            );
          })
        )}
      </div>

      {/* Keeps the last chapter clear of the player while it is open */}
      {autoplayActive && <div aria-hidden="true" className="h-24 sm:h-16" />}

      <AudioAutoplayBar
        playlist={activePlaylist}
        isActive={autoplayActive}
        onClose={() => setAutoplayActive(false)}
        startIndex={autoplayStartIndex}
      />
    </div>
  );
}
