'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckSquare,
  Plus,
  Play,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  Search,
  Check,
  CheckCircle2,
  ChevronDown,
} from '@/components/ui/icons';
import { cn, getRelativeDate, PRIORITY_CONFIG } from '@/lib/utils';
import { getSubjectDisplayName, subjectStyle } from '@/lib/subject-display';
import { isInPeriod, studyDay } from '@/lib/day';
import type { Priority, Task, TaskCategory, StudyBlock } from '@/types';
import { useShallow } from 'zustand/react/shallow';
import { useTaskListStore, type TaskListChoices } from '@/store/task-list-store';
import { useTimerStore, type ActiveTimerTarget } from '@/store/timer-store';
import { SectionLoader } from '@/components/ui/loading';
import { useSettle } from '@/hooks/use-settle';
import { SectionHeading } from '@/components/ui/section-heading';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { EmptyState } from '@/components/shared/empty-state';
import { TaskDescription } from '@/components/shared/task-description';

type StatusFilter = TaskListChoices['status'];

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

const CATEGORY_OPTIONS: { value: TaskCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All Categories' },
  { value: 'study', label: 'Study' },
  { value: 'assignment', label: 'Assignment' },
  { value: 'revision', label: 'Revision' },
  { value: 'exam-prep', label: 'Exam Prep' },
  { value: 'other', label: 'Other' },
];

const DUE_OPTIONS: { value: TaskListChoices['due']; label: string }[] = [
  { value: 'all', label: 'All Dates' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];

const SORT_OPTIONS: { value: TaskListChoices['sort']; label: string }[] = [
  { value: 'due', label: 'Sort: Due Date' },
  { value: 'priority', label: 'Sort: Priority' },
  { value: 'newest', label: 'Sort: Newest' },
];

const PRIORITY_ORDER: Priority[] = ['urgent', 'high', 'medium', 'low'];

const byPriority = (a: Task, b: Task) =>
  PRIORITY_ORDER.indexOf(a.priority || 'medium') - PRIORITY_ORDER.indexOf(b.priority || 'medium');

/** Soonest first for tasks still to do, latest first for finished ones; tasks without a due date go last. */
const byDueDate = (a: Task, b: Task) =>
  a.completed ? (b.date || '').localeCompare(a.date || '') : (a.date || '9999').localeCompare(b.date || '9999');

const CATEGORY_LABELS = Object.fromEntries(
  CATEGORY_OPTIONS.map((option) => [option.value, option.label]),
) as Record<string, string>;

type TaskWithLegacyFields = Task & { completed_at?: string | null };

type SubjectSummary = { id: string; name: string; color: string };

const NO_SUBJECTS: SubjectSummary[] = [];
const NO_BLOCKS: StudyBlock[] = [];

const ROW_TRANSITION = { duration: 0.4, ease: [0.22, 1, 0.36, 1] } as const;

interface TasksSectionProps {
  tasks: Task[];
  isLoading?: boolean;
  todayStr: string;
  /** Opens with every unfinished task for this visit, leaving the remembered choices as they are. */
  openWithAll?: boolean;
  /** Optional: with `studyBlocks`, shows the subject a task is linked to. */
  subjects?: SubjectSummary[];
  studyBlocks?: StudyBlock[];
  onOpenAddTaskModal: () => void;
  onToggleTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onStartFocus: (target: ActiveTimerTarget) => void;
}

export function TasksSection({
  tasks,
  isLoading = false,
  todayStr,
  openWithAll = false,
  subjects = NO_SUBJECTS,
  studyBlocks = NO_BLOCKS,
  onOpenAddTaskModal,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onStartFocus,
}: TasksSectionProps) {
  const { choose: remember, ...remembered } = useTaskListStore(useShallow((state) => state));
  const [thisVisit, setThisVisit] = useState<Partial<TaskListChoices>>(
    openWithAll ? { status: 'active', due: 'all', category: 'all' } : {},
  );
  const { status: statusFilter, due: dueFilter, category: categoryFilter, sort: sortOrder } = { ...remembered, ...thisVisit };
  const [searchQuery, setSearchQuery] = useState('');
  const [displayLimit, setDisplayLimit] = useState(15);

  const choose = (choice: Partial<TaskListChoices>, limit = 15) => {
    remember(choice);
    setThisVisit((current) => ({ ...current, ...choice }));
    setDisplayLimit(limit);
    // From here on a reload should bring back the choice, not the link that opened the list.
    if (openWithAll) window.history.replaceState(null, '', '/planner#tasks');
  };

  const settle = useSettle(isLoading);

  const filteredTasks = useMemo(() => {
    const list = tasks.filter((task) => {
      // Status
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;

      // Due date
      if (dueFilter !== 'all' && !isInPeriod(task.date, dueFilter, todayStr)) return false;

      // Category
      if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(q);
        const matchesDesc = (task.description || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc) return false;
      }

      return true;
    });

    const compareCompletedTasks = (a: TaskWithLegacyFields, b: TaskWithLegacyFields) => {
      const compDateA = studyDay(a.completedAt || a.completed_at || '');
      const compDateB = studyDay(b.completedAt || b.completed_at || '');

      // 1. More recently completed calendar day first (e.g. today before earlier dates)
      const compDateDiff = compDateB.localeCompare(compDateA);
      if (compDateDiff !== 0) return compDateDiff;

      // 2. If completed on the same date (e.g. bulk completed), the task with the later curriculum/study date is on top
      const taskDateA = (a.date || '').slice(0, 10);
      const taskDateB = (b.date || '').slice(0, 10);
      const taskDateDiff = taskDateB.localeCompare(taskDateA);
      if (taskDateDiff !== 0) return taskDateDiff;

      // 3. Exact completedAt timestamp descending
      const compAtA = a.completedAt || a.completed_at || '';
      const compAtB = b.completedAt || b.completed_at || '';
      const compAtDiff = compAtB.localeCompare(compAtA);
      if (compAtDiff !== 0) return compAtDiff;

      // 4. Fallback to createdAt descending
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    };

    if (sortOrder !== 'newest') {
      // Finished tasks stay below the ones still to do; each choice settles the other's ties
      return [...list].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return sortOrder === 'priority' ? byPriority(a, b) || byDueDate(a, b) : byDueDate(a, b) || byPriority(a, b);
      });
    }

    if (statusFilter === 'completed') {
      // Latest completed tasks on top, older ones at the bottom
      return [...list].sort(compareCompletedTasks);
    }

    if (statusFilter === 'all') {
      // Active tasks first; for completed tasks, latest completed on top
      return [...list].sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        if (a.completed) {
          return compareCompletedTasks(a, b);
        }
        return 0;
      });
    }

    return list;
  }, [tasks, statusFilter, dueFilter, todayStr, categoryFilter, sortOrder, searchQuery]);

  const displayedTasks = useMemo(() => {
    return filteredTasks.slice(0, displayLimit);
  }, [filteredTasks, displayLimit]);

  const hasMore = filteredTasks.length > displayLimit;

  // Display only: the subject of the study block a task is linked to, if any.
  const subjectByTaskId = useMemo(() => {
    const subjectById = new Map(subjects.map((subject) => [subject.id, subject]));
    const map = new Map<string, SubjectSummary>();
    studyBlocks.forEach((block) => {
      const linkedTaskId = block.taskId || block.task_id;
      const subject = subjectById.get(block.subjectId);
      if (linkedTaskId && subject && !map.has(linkedTaskId)) map.set(linkedTaskId, subject);
    });
    return map;
  }, [subjects, studyBlocks]);

  // Display only: which task the focus timer is bound to.
  const activeTarget = useTimerStore((state) => state.activeTarget);
  const isMainRunning = useTimerStore((state) => state.isMainRunning);

  const statusCounts: Record<StatusFilter, number> = {
    all: tasks.length,
    active: tasks.filter((t) => !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
  };
  // The counts ride inside the label so they can step aside on phones, where
  // three labels and three counts do not fit one row; the heading shows the count there.
  const statusOptions = STATUS_TABS.map((tab) => ({
    value: tab.value,
    label: (
      <span className="inline-flex items-center gap-1.5">
        {tab.label}
        {!isLoading && <span className="count hidden sm:inline-flex">{statusCounts[tab.value]}</span>}
      </span>
    ),
    ariaLabel: isLoading ? tab.label : `${tab.label}, ${statusCounts[tab.value]} tasks`,
  }));

  return (
    <section className="card h-full min-w-0 p-5 sm:p-7" aria-labelledby="planner-tasks-heading">
      <SectionHeading
        id="planner-tasks-heading"
        title={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            Tasks
            {!isLoading && (
              <span className="count font-sans tracking-normal">
                <span className="sr-only">Showing </span>
                {filteredTasks.length}
              </span>
            )}
          </span>
        }
        description="Actionable outcomes, priorities, and study goals"
        action={
          <button type="button" onClick={onOpenAddTaskModal} className="btn btn-outline btn-sm">
            <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
            Add Task
          </button>
        }
      />

      {/* Filter Toolbar */}
      <div className="mb-3 flex min-w-0 flex-wrap items-center gap-2.5">
        <SegmentedControl
          value={statusFilter}
          onChange={(status) => choose({ status })}
          options={statusOptions}
          ariaLabel="Filter tasks by status"
        />

        <select
          value={dueFilter}
          onChange={(e) => choose({ due: e.target.value as TaskListChoices['due'] })}
          aria-label="Filter tasks by due date"
          className="field field-sm w-auto min-w-0 max-w-full grow basis-[8.2rem] sm:grow-0 sm:basis-auto"
        >
          {DUE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => choose({ category: e.target.value as TaskListChoices['category'] }, 8)}
          aria-label="Filter tasks by category"
          className="field field-sm w-auto max-w-full grow sm:grow-0"
        >
          {CATEGORY_OPTIONS.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) => choose({ sort: e.target.value as TaskListChoices['sort'] })}
          aria-label="Sort tasks"
          className="field field-sm w-auto max-w-full grow sm:grow-0"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <div className="search min-w-[6.5rem] flex-[99] sm:min-w-[13rem]">
          <Search aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search…"
            aria-label="Search tasks"
            className="field field-sm"
          />
        </div>
      </div>

      {/* Task List */}
      {isLoading ? (
        <SectionLoader rows={4} />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks match your filter"
          description={
            dueFilter !== 'all'
              ? `No matching tasks are due ${DUE_OPTIONS.find((option) => option.value === dueFilter)?.label.toLowerCase()}. Choose All Dates to see the rest.`
              : statusFilter === 'active'
              ? 'All active tasks are complete! Add a new task to continue.'
              : 'Try selecting a different status or category filter.'
          }
          actionLabel="Add Task"
          onAction={onOpenAddTaskModal}
          className="mt-2"
        />
      ) : (
        <>
          <ul className={cn('ledger min-w-0', settle)}>
            <AnimatePresence initial={false}>
              {displayedTasks.map((task) => {
                const pCfg = PRIORITY_CONFIG[task.priority || 'medium'] ?? PRIORITY_CONFIG.medium;
                const isDueToday = task.date === todayStr;
                const subject = subjectByTaskId.get(task.id);
                const isActive =
                  activeTarget?.type === 'task' && (activeTarget.taskId === task.id || activeTarget.id === task.id);
                const priorityTag = <span className={cn('tag', `tag-${pCfg.tone}`)}>{pCfg.label}</span>;

                return (
                  <motion.li
                    key={task.id}
                    layout="position"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={ROW_TRANSITION}
                    // The right padding gives back what the hover slide adds on the left,
                    // so wrapped titles never re-flow under the pointer (mouse only; touch has no hover slide).
                    className="ledger-row ledger-row-hover flex-wrap gap-x-4 gap-y-3 pr-3 hover:pr-1"
                  >
                    {/* Check, title and details */}
                    <div className="flex min-w-0 flex-1 basis-60 items-start gap-4">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={task.completed}
                        aria-label={task.completed ? `Mark ${task.title} incomplete` : `Mark ${task.title} completed`}
                        onClick={() => onToggleTask(task.id)}
                        title={task.completed ? 'Mark incomplete' : 'Mark completed'}
                        className="check mt-0.5"
                      >
                        <Check weight="bold" aria-hidden="true" />
                      </button>

                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'text-base font-semibold wrap-anywhere',
                            task.completed ? 'text-ink-soft line-through decoration-line-strong' : 'text-ink',
                          )}
                        >
                          {task.title}
                        </p>

                        {task.description && (
                          <TaskDescription text={task.description} taskTitle={task.title} className="mt-1" />
                        )}

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-ink-soft">
                          {subject && (
                            <span className="flex min-w-0 items-center gap-1.5" style={subjectStyle(subject.color)}>
                              <span className="h-2 w-2 shrink-0 rounded-full bg-subject" aria-hidden="true" />
                              <span className="wrap-anywhere">{getSubjectDisplayName(subject)}</span>
                            </span>
                          )}

                          <span>{CATEGORY_LABELS[task.category] ?? task.category}</span>

                          {task.date &&
                            (isDueToday && !task.completed ? (
                              <span className="tag tag-gold">
                                <Calendar aria-hidden="true" />
                                Due Today
                              </span>
                            ) : (
                              <span className="flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span className="num">{getRelativeDate(task.date)}</span>
                              </span>
                            ))}

                          {task.completed && task.actualMinutes ? (
                            <span className="flex items-center gap-1.5 font-semibold text-sage-ink">
                              <CheckCircle2 className="h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
                              <span className="num">Studied {task.actualMinutes}m</span>
                            </span>
                          ) : task.estimatedMinutes ? (
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span className="num">Est: {task.estimatedMinutes}m</span>
                            </span>
                          ) : null}

                          {/* On phones the priority sits with the details; from `sm` it moves beside the actions */}
                          <span className="inline-flex sm:hidden">{priorityTag}</span>
                        </div>
                      </div>
                    </div>

                    {/*
                      Priority and actions. Phones: a full line under the text, lined up with the
                      title, Start on the left and edit/delete on the right. Wider: a cluster on
                      the right that drops under the text only when the row runs out of room.
                    */}
                    <div className="flex w-full min-w-0 items-center gap-1.5 pl-[2.65rem] sm:ml-auto sm:w-auto sm:max-w-full sm:flex-wrap sm:justify-end sm:pl-0">
                      <span className="mr-1 hidden sm:inline-flex">{priorityTag}</span>

                      {!task.completed && (
                        <button
                          type="button"
                          onClick={() =>
                            onStartFocus({
                              type: 'task',
                              id: task.id,
                              taskId: task.id,
                              title: task.title,
                            })
                          }
                          title={isActive ? 'The timer is tracking this task' : 'Start Timer for this task'}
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
                      )}

                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        title="Edit task"
                        aria-label={`Edit ${task.title}`}
                        className="btn btn-ghost btn-icon btn-sm ml-auto shrink-0 sm:ml-0"
                      >
                        <Edit2 className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        title="Delete task"
                        aria-label={`Delete ${task.title}`}
                        className="btn btn-ghost btn-icon btn-sm shrink-0 hover:bg-berry-soft hover:text-berry-ink"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {/* Show More Button if tasks exceed limit */}
          {hasMore && (
            <div className="mt-4 flex justify-center border-t border-line pt-5">
              <button
                type="button"
                onClick={() => setDisplayLimit((prev) => prev + 12)}
                className="btn btn-outline btn-sm"
              >
                Show More ({filteredTasks.length - displayLimit} remaining)
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
