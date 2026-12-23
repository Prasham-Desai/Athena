'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Plus,
  Play,
  Edit2,
  Trash2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Link2,
  Timer,
} from '@/components/ui/icons';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
} from 'date-fns';

import { cn, PRIORITY_CONFIG } from '@/lib/utils';
import { formatDurationHuman, calculateMinutesFromRange } from '@/lib/study-analytics';
import { getSubjectDisplayName, subjectStyle } from '@/lib/subject-display';
import type { StudyBlock, Task, DailyLog, StudySession } from '@/types';
import { useTimerStore, type ActiveTimerTarget } from '@/store/timer-store';
import { Skeleton } from '@/components/ui/loading';
import { useSettle } from '@/hooks/use-settle';
import { SectionHeading } from '@/components/ui/section-heading';
import { SegmentedControl } from '@/components/ui/segmented-control';

interface StudyLogsSectionProps {
  studyBlocks: StudyBlock[];
  tasks: Task[];
  subjects: { id: string; name: string; color: string }[];
  dailyLogs?: DailyLog[];
  isLoading?: boolean;
  todayStr: string;
  initialDateStr?: string;
  onOpenLogModal: () => void;
  onEditBlock: (block: StudyBlock) => void;
  onDeleteBlock: (id: string) => void;
  onDeleteSession?: (date: string, sessionId: string) => void;
  onStartFocus: (target: ActiveTimerTarget) => void;
}

const SESSION_TYPE_LABELS: Record<StudySession['type'], string> = {
  manual: 'Manual',
  timer: 'Timer',
  task: 'Task',
  break: 'Break',
  'study-block': 'Study block',
};

const ROW_TRANSITION = { duration: 0.4, ease: [0.22, 1, 0.36, 1] } as const;

/** Calendar and list share one two-column grid; it stacks below tablet width. */
const BODY_GRID = 'grid gap-6 md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:gap-8';

export function StudyLogsSection({
  studyBlocks,
  tasks,
  subjects,
  dailyLogs = [],
  isLoading = false,
  todayStr,
  initialDateStr,
  onOpenLogModal,
  onEditBlock,
  onDeleteBlock,
  onDeleteSession,
  onStartFocus,
}: StudyLogsSectionProps) {
  // Calendar and date selection state
  const settle = useSettle(isLoading);

  const initialDate = useMemo(() => {
    // If today has logs, default to today. Otherwise, if there are blocks, we can still default to today but calendar lets user click any dot!
    return new Date((initialDateStr || todayStr) + 'T00:00:00');
  }, [initialDateStr, todayStr]);

  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [viewMonth, setViewMonth] = useState<Date>(initialDate);
  const [viewMode, setViewMode] = useState<'selected' | 'all'>('selected');

  useEffect(() => {
    if (!initialDateStr) return;
    const requestedDate = new Date(`${initialDateStr}T00:00:00`);
    if (Number.isNaN(requestedDate.getTime())) return;
    setSelectedDate(requestedDate);
    setViewMonth(requestedDate);
    setViewMode('selected');
  }, [initialDateStr]);

  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');

  // Subject and task lookup maps
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const taskMap = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);

  // Sets for quick calendar dot lookups
  const taskDates = useMemo(() => {
    const set = new Set<string>();
    for (const t of tasks) {
      if (t.date) set.add(t.date);
    }
    return set;
  }, [tasks]);

  const studyDates = useMemo(() => {
    const set = new Set<string>();
    for (const b of studyBlocks) {
      if (b.date) set.add(b.date);
    }
    for (const l of dailyLogs) {
      if (l.sessions && l.sessions.length > 0) set.add(l.date);
    }
    return set;
  }, [studyBlocks, dailyLogs]);

  // Calendar dates computation
  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calendarDays = eachDayOfInterval({ start: calStart, end: calEnd });
  const dayNames = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  // Filter study blocks based on viewMode ('selected' vs 'all')
  const displayedBlocks = useMemo(() => {
    if (viewMode === 'all') {
      return [...studyBlocks].sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (b.startTime || '').localeCompare(a.startTime || '');
      });
    }
    return studyBlocks
      .filter((b) => b.date === selectedDateStr)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  }, [studyBlocks, viewMode, selectedDateStr]);

  // Additional standalone sessions from dailyLogs on this date
  const standaloneSessions = useMemo(() => {
    if (viewMode === 'all') {
      // Find sessions not already represented as study blocks
      return dailyLogs
        .flatMap((l) =>
          (l.sessions || [])
            .filter((s) => !studyBlocks.some((b) => b.id === s.id || b.id === s.taskId))
            .map((s) => ({ ...s, date: l.date }))
        )
        .sort((a, b) => b.date.localeCompare(a.date));
    }

    const dayLog = dailyLogs.find((l) => l.date === selectedDateStr);
    if (!dayLog || !dayLog.sessions) return [];
    return dayLog.sessions
      .filter((s) => !studyBlocks.some((b) => b.id === s.id || b.id === s.taskId))
      .map((s) => ({ ...s, date: selectedDateStr }));
  }, [dailyLogs, studyBlocks, viewMode, selectedDateStr]);

  // Total duration in minutes
  const totalRecordedMinutes = useMemo(() => {
    const blockMinutes = displayedBlocks.reduce((acc, b) => {
      return acc + (b.durationMinutes ?? calculateMinutesFromRange(b.startTime, b.endTime));
    }, 0);
    const sessionMinutes = standaloneSessions.reduce((acc, s) => {
      return acc + (s.durationMinutes || 0);
    }, 0);
    return blockMinutes + sessionMinutes;
  }, [displayedBlocks, standaloneSessions]);

  // Display only: which study block the focus timer is bound to.
  const activeTarget = useTimerStore((state) => state.activeTarget);
  const isMainRunning = useTimerStore((state) => state.isMainRunning);

  const handleSelectDate = (day: Date) => {
    setSelectedDate(day);
    setViewMode('selected');
    if (!isSameMonth(day, viewMonth)) {
      setViewMonth(day);
    }
  };

  const handleJumpToday = () => {
    const today = new Date(todayStr + 'T00:00:00');
    setSelectedDate(today);
    setViewMonth(today);
    setViewMode('selected');
  };

  return (
    <section className="card min-w-0 p-5 sm:p-7" aria-labelledby="planner-logs-heading">
      <SectionHeading
        id="planner-logs-heading"
        title={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            Study Blocks &amp; Logs
            <span className="tag tag-neutral num font-sans tracking-normal">
              {isLoading ? 'Loading' : `${studyBlocks.length} ${studyBlocks.length === 1 ? 'record' : 'records'}`}
            </span>
          </span>
        }
        description="Interactive date selector, verified timer sessions, and study history"
        action={
          <button type="button" onClick={onOpenLogModal} className="btn btn-outline btn-sm">
            <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
            Log Study Time
          </button>
        }
      />

      {isLoading ? (
        <div role="status" aria-busy="true" className={BODY_GRID}>
          <span className="sr-only">Loading study logs and calendar</span>
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : (
        <div className={cn(BODY_GRID, 'items-start', settle)}>
          {/* ------------------------------------------------------------------ */}
          {/* Calendar: pick the date whose logs are listed                        */}
          {/* ------------------------------------------------------------------ */}
          <div className="well min-w-0 p-3 sm:p-4">
            {/* Month Navigation */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setViewMonth((m) => subMonths(m, 1))}
                className="btn btn-ghost btn-icon btn-sm shrink-0"
                title="Previous Month"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <h3 className="display min-w-0 text-center text-lg text-ink" aria-live="polite">
                {format(viewMonth, 'MMMM yyyy')}
              </h3>
              <button
                type="button"
                onClick={() => setViewMonth((m) => addMonths(m, 1))}
                className="btn btn-ghost btn-icon btn-sm shrink-0"
                title="Next Month"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Day of Week Headers */}
            <div className="mb-1 grid grid-cols-7 gap-1 text-center" aria-hidden="true">
              {dayNames.map((d) => (
                <div key={d} className="py-1 text-xs font-bold text-ink-soft">
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day) => {
                const dayStr = format(day, 'yyyy-MM-dd');
                const inMonth = isSameMonth(day, viewMonth);
                const isSelected = isSameDay(day, selectedDate) && viewMode === 'selected';
                const isTodayDate = isSameDay(day, new Date(todayStr + 'T00:00:00'));
                const hasTasks = taskDates.has(dayStr);
                const hasStudy = studyDates.has(dayStr);

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => handleSelectDate(day)}
                    aria-pressed={isSelected}
                    aria-current={isTodayDate ? 'date' : undefined}
                    aria-label={`${format(day, 'EEEE, d MMMM yyyy')}${hasStudy ? ', has study logs' : ''}${hasTasks ? ', has tasks' : ''}`}
                    className={cn(
                      'num flex min-h-11 min-w-0 flex-col items-center justify-center rounded-xl text-sm transition-colors duration-300',
                      isSelected
                        ? 'bg-ink font-bold text-paper'
                        : isTodayDate
                        ? 'bg-rose-soft font-bold text-rose-ink'
                        : inMonth
                        ? 'font-medium text-ink hover:bg-surface-solid'
                        : 'text-ink-soft hover:bg-surface-solid hover:text-ink',
                    )}
                  >
                    <span className="leading-none">{format(day, 'd')}</span>

                    {/* Activity marks: a filled dot for study logs, a ring for tasks */}
                    <span className="mt-1 flex h-1.5 items-center gap-1" aria-hidden="true">
                      {hasStudy && (
                        <span
                          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', isSelected ? 'bg-paper' : 'bg-rose')}
                          title="Study logs on this date"
                        />
                      )}
                      {hasTasks && (
                        <span
                          className={cn(
                            'h-1.5 w-1.5 shrink-0 rounded-full border-[1.5px]',
                            isSelected ? 'border-paper' : 'border-sage',
                          )}
                          title="Tasks scheduled on this date"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Calendar Legend & Quick Jump */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line pt-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-rose" aria-hidden="true" />
                  <span>Study Logs</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 shrink-0 rounded-full border-2 border-sage" aria-hidden="true" />
                  <span>Tasks</span>
                </span>
              </div>

              <button type="button" onClick={handleJumpToday} className="btn btn-outline btn-sm shrink-0">
                Today
              </button>
            </div>
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* Records for the chosen date (or every date)                          */}
          {/* ------------------------------------------------------------------ */}
          <div className="min-w-0">
            {/* Controls Bar */}
            <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
              <div className="min-w-0">
                <h3 className="display text-xl text-ink wrap-anywhere">
                  {viewMode === 'all'
                    ? 'All Study Records'
                    : format(selectedDate, 'EEEE, d MMMM yyyy')}
                </h3>
                <p className="mt-1 text-sm text-ink-soft">
                  {viewMode === 'all'
                    ? `Showing all historical and active study logs`
                    : isSameDay(selectedDate, new Date(todayStr + 'T00:00:00'))
                    ? 'Today’s study activities'
                    : 'Selected date from calendar'}
                </p>
              </div>

              <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2.5">
                <SegmentedControl
                  value={viewMode}
                  onChange={setViewMode}
                  options={[
                    { value: 'selected', label: 'Selected Date' },
                    { value: 'all', label: 'All Dates', count: studyBlocks.length },
                  ]}
                  layoutId="planner-logs-view"
                  ariaLabel="Study logs shown"
                />

                <span className="tag tag-rose num">Total: {formatDurationHuman(totalRecordedMinutes)}</span>
              </div>
            </div>

            {/* Records List */}
            {displayedBlocks.length === 0 && standaloneSessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[var(--radius-3xl)] border border-dashed border-line-strong px-6 py-12 text-center">
                <span aria-hidden="true" className="orb orb-lg mb-5 animate-float">
                  <BookOpen weight="duotone" />
                </span>
                <h4 className="display text-2xl text-ink wrap-anywhere">
                  {viewMode === 'all'
                    ? 'No study time logged yet'
                    : `No study logs for ${format(selectedDate, 'MMM d, yyyy')}`}
                </h4>
                <p className="mt-2 max-w-sm text-sm text-ink-soft">
                  {studyBlocks.length > 0 && viewMode === 'selected'
                    ? `You have ${studyBlocks.length} study ${studyBlocks.length === 1 ? 'log' : 'logs'} on other dates. Click any date with a dot on the calendar or view all.`
                    : 'Add a retrospective study log if you studied without starting the timer, or focus on a topic now.'}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  {studyBlocks.length > 0 && viewMode === 'selected' && (
                    <button type="button" onClick={() => setViewMode('all')} className="btn btn-outline">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      View All {studyBlocks.length} Logs
                    </button>
                  )}
                  <button type="button" onClick={onOpenLogModal} className="btn btn-primary">
                    <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
                    Log Study Time
                  </button>
                </div>
              </div>
            ) : (
              <ul className="ledger min-w-0">
                <AnimatePresence initial={false}>
                  {/* 1. Study Blocks */}
                  {displayedBlocks.map((block) => {
                    const subject = subjectMap.get(block.subjectId);
                    const pCfg = PRIORITY_CONFIG[block.priority || 'medium'] ?? PRIORITY_CONFIG.medium;
                    const durationMins =
                      block.durationMinutes ?? calculateMinutesFromRange(block.startTime, block.endTime);
                    const linkedTask = block.taskId || block.task_id ? taskMap.get((block.taskId || block.task_id)!) : null;
                    const isActive =
                      activeTarget?.type === 'study-block' &&
                      (activeTarget.studyBlockId === block.id || activeTarget.id === block.id);
                    const durationTag = <span className="tag tag-rose num">{formatDurationHuman(durationMins)}</span>;

                    return (
                      <motion.li
                        key={block.id}
                        layout="position"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={ROW_TRANSITION}
                        // The right padding gives back what the hover slide adds on the left,
                        // so wrapped titles never re-flow under the pointer.
                        className="ledger-row ledger-row-hover flex-wrap gap-x-4 gap-y-2.5 pr-3 [&:hover]:pr-1"
                      >
                        {/* Time, title and details */}
                        <div className="flex min-w-0 flex-1 basis-60 items-start gap-3 sm:gap-4">
                          <div className="num w-12 shrink-0 pt-0.5 text-sm font-bold text-ink">
                            {block.startTime && block.endTime ? (
                              <>
                                <span className="block">{block.startTime}</span>
                                <span className="sr-only"> to </span>
                                <span className="block font-medium text-ink-soft">{block.endTime}</span>
                              </>
                            ) : (
                              <span className="font-medium text-ink-soft">
                                <span aria-hidden="true">—</span>
                                <span className="sr-only">No time recorded</span>
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-base font-semibold text-ink wrap-anywhere">{block.title}</p>

                            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-ink-soft">
                              {subject && (
                                <span className="flex min-w-0 items-center gap-1.5" style={subjectStyle(subject.color)}>
                                  <span className="h-2 w-2 shrink-0 rounded-full bg-subject" aria-hidden="true" />
                                  <span className="wrap-anywhere">{getSubjectDisplayName(subject)}</span>
                                </span>
                              )}

                              <span className={cn('tag', `tag-${pCfg.tone}`)}>{pCfg.label}</span>

                              {viewMode === 'all' && (
                                <span className="num flex items-center gap-1.5">
                                  <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  {block.date}
                                </span>
                              )}

                              {linkedTask && (
                                <span className="flex min-w-0 items-center gap-1.5">
                                  <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  <span className="wrap-anywhere">Task: {linkedTask.title}</span>
                                </span>
                              )}

                              {/* On phones the duration sits with the details; from `sm` it moves beside the actions */}
                              <span className="inline-flex sm:hidden">{durationTag}</span>
                            </div>

                            {block.notes && (
                              <p className="mt-1.5 line-clamp-2 text-sm text-ink-soft wrap-anywhere">{block.notes}</p>
                            )}
                          </div>
                        </div>

                        {/* Duration and actions: drop under the text when the row is narrow */}
                        <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-1.5">
                          <span className="mr-1 hidden sm:inline-flex">{durationTag}</span>

                          <button
                            type="button"
                            onClick={() =>
                              onStartFocus({
                                type: 'study-block',
                                id: block.id,
                                studyBlockId: block.id,
                                title: block.title,
                                subjectId: block.subjectId,
                              })
                            }
                            title={isActive ? 'The timer is tracking this topic' : 'Start Timer for this topic'}
                            aria-pressed={isActive}
                            className={cn('btn btn-sm shrink-0', isActive ? 'btn-ink' : 'btn-outline')}
                          >
                            {isActive && isMainRunning ? (
                              <span className="live-dot text-coral" aria-hidden="true" />
                            ) : (
                              <Play className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
                            )}
                            {isActive ? 'Active' : 'Start'}
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditBlock(block)}
                            title="Edit study log"
                            aria-label={`Edit ${block.title}`}
                            className="btn btn-ghost btn-icon btn-sm shrink-0"
                          >
                            <Edit2 className="h-4 w-4" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteBlock(block.id)}
                            title="Delete study log"
                            aria-label={`Delete ${block.title}`}
                            className="btn btn-ghost btn-icon btn-sm shrink-0 hover:bg-berry-soft hover:text-berry-ink"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </motion.li>
                    );
                  })}

                  {/* 2. Standalone Timer/Task Sessions from dailyLogs */}
                  {standaloneSessions.map((session) => (
                    <motion.li
                      key={session.id}
                      layout="position"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={ROW_TRANSITION}
                      className="group ledger-row flex-wrap gap-x-4 gap-y-2.5"
                    >
                      <div className="flex min-w-0 flex-1 basis-40 items-start gap-3 sm:gap-4">
                        <span className="flex w-12 shrink-0">
                          <span
                            className={cn('orb orb-sm', session.type === 'break' ? 'tone-gold' : 'tone-iris')}
                            aria-hidden="true"
                          >
                            <Timer weight="fill" />
                          </span>
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="text-base font-semibold text-ink wrap-anywhere">
                            {session.title || 'Timer Session'}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-ink-soft">
                            <span className="tag tag-neutral">{SESSION_TYPE_LABELS[session.type] ?? 'Timer'}</span>
                            {viewMode === 'all' && (
                              <span className="num flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                                {session.date}
                              </span>
                            )}
                            <span>
                              Duration:{' '}
                              <span className="num font-semibold text-ink">{session.durationMinutes || 0} mins</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {onDeleteSession && (
                        <button
                          type="button"
                          onClick={() => onDeleteSession(session.date || selectedDateStr, session.id)}
                          title="Delete session"
                          aria-label={`Delete ${session.title || 'Timer Session'}`}
                          className="btn btn-ghost btn-icon btn-sm ml-auto shrink-0 hover:bg-berry-soft hover:text-berry-ink"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
