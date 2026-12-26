'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { format, formatDistanceToNow, subDays } from 'date-fns';
import {
  Activity, ArrowRight, Check, CheckCircle2, CheckSquare, Clock3, Exam, Flame,
  ListTodo, Play, Plus, RotateCcw, Settings2, TriangleAlert,
  type IconType,
} from '@/components/ui/icons';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

import { useSubjectsStore } from '@/store/subjects-store';
import { usePlannerStore } from '@/store/planner-store';
import { useTasksStore } from '@/store/tasks-store';
import { useActivityStore } from '@/store/activity-store';
import { useExamsStore } from '@/store/exams-store';
import { useSettingsStore } from '@/store/settings-store';
import { useTimerStore } from '@/store/timer-store';
import { useShallow } from 'zustand/react/shallow';
import { useHydration } from '@/hooks/use-hydration';
import { useSettle } from '@/hooks/use-settle';
import { useToday } from '@/hooks/use-today';
import { calculateDayStudyMetrics, formatDurationHuman } from '@/lib/study-analytics';
import { cn, getRelativeDate, getStreakCount, PRIORITY_CONFIG, CHART_COLORS, type Tone } from '@/lib/utils';
import { getSubjectDisplayName, pigment, subjectStyle } from '@/lib/subject-display';
import { plannerTasksHref, subjectDetailHref } from '@/lib/routes';
import { studyDay } from '@/lib/day';
import { NearestDeadlineCard } from '@/components/deadlines/nearest-deadline-card';
import { AddTaskModal } from '@/components/planner/modals/add-task-modal';
import { EditTaskModal } from '@/components/planner/modals/edit-task-modal';
import { PageLoader, SectionLoader, Skeleton } from '@/components/ui/loading';
import { SectionHeading } from '@/components/ui/section-heading';
import { Reveal } from '@/components/ui/reveal';
import { ProgressRing } from '@/components/shared/progress-ring';
import { SubjectSeal } from '@/components/shared/subject-glyph';
import { TaskDescription } from '@/components/shared/task-description';
import { useActiveYearLabel } from '@/components/layout/academic-year-selector';
import type { Task } from '@/types';

type SubjectSort = 'attention' | 'completion' | 'remaining' | 'revisions' | 'activity';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function dateLabel(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

function timeAgo(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Recently' : formatDistanceToNow(date, { addSuffix: true });
}

function activityDateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Recently' : `${timeAgo(value)} · ${format(date, 'MMM d, h:mm a')}`;
}

function formatClock(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
}

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; payload?: { recorded?: boolean } }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="popover px-3.5 py-2.5">
      <p className="eyebrow">{label}</p>
      <p className="num mt-1 text-sm font-bold text-ink">{payload[0].payload?.recorded ? formatDurationHuman(payload[0].value) : 'No study log recorded'}</p>
    </div>
  );
}

/** Quiet placeholder for a card with nothing in it yet. */
function Blank({ icon: Icon, title, children }: { icon: IconType; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[var(--radius-2xl)] border border-dashed border-line-strong px-5 py-10 text-center">
      <span className="orb tone-sage" aria-hidden="true"><Icon weight="duotone" /></span>
      <p className="mt-4 text-base font-semibold text-ink">{title}</p>
      {children}
    </div>
  );
}

/** One statistic in the row under the greeting; the whole card is a link. */
function StatLink({ href, icon: Icon, tone, value, unit, label, delay, loading = false }: { href: string; icon: IconType; tone: Tone; value: React.ReactNode; unit?: string; label: string; delay: number; loading?: boolean }) {
  return (
    <Reveal delay={delay} className="min-w-0">
      <Link href={href} className={cn('card card-lift group flex h-full min-w-0 items-center gap-4 p-4 sm:p-5', `tone-${tone}`)}>
        <span className="orb" aria-hidden="true"><Icon weight="fill" /></span>
        <span className="min-w-0">
          {loading ? (
            <Skeleton className="my-1 h-7 w-16" />
          ) : (
            <span className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="figure text-3xl text-ink">{value}</span>
              {unit && <span className="text-sm font-semibold text-ink-soft">{unit}</span>}
            </span>
          )}
          <span className="mt-0.5 block text-sm font-semibold text-ink-soft">{label}</span>
        </span>
      </Link>
    </Reveal>
  );
}

export default function DashboardPage() {
  const hydrated = useHydration();
  const today = useToday();
  const yearLabel = useActiveYearLabel();
  const { subjects, isLoading: subjectsLoading } = useSubjectsStore();
  const { tasks, isLoading: tasksLoading, addTask, updateTask } = useTasksStore();
  const { studyBlocks, isLoading: blocksLoading } = usePlannerStore();
  const { activities, isLoadingActivities: activitiesLoading, dailyLogs, isLoadingDailyLogs: logsLoading, addActivity } = useActivityStore();
  const { exams, fetchExams, isLoading: examsLoading } = useExamsStore();
  const { settings } = useSettingsStore();
  // Select only these fields: the store's idle tick changes `lastTick` every second.
  const { isMainRunning, mainSeconds, activeTarget, startTargetSession, toggleMain } = useTimerStore(
    useShallow((state) => ({
      isMainRunning: state.isMainRunning,
      mainSeconds: state.mainSeconds,
      activeTarget: state.activeTarget,
      startTargetSession: state.startTargetSession,
      toggleMain: state.toggleMain,
    })),
  );
  const [subjectSort, setSubjectSort] = useState<SubjectSort>('attention');
  const [showAddTask, setShowAddTask] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => { void fetchExams(); }, [fetchExams]);

  const allTopics = useMemo(() => subjects.flatMap((subject) => subject.chapters.flatMap((chapter) =>
    chapter.topics.map((topic) => ({ ...topic, subjectId: subject.id, subjectName: subject.name, subjectColor: subject.color, chapterName: chapter.name }))
  )), [subjects]);
  const totalTopics = allTopics.length;
  const completedTopics = allTopics.filter((topic) => topic.status === 'completed' || topic.status === 'revised').length;
  const completionPercent = totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0;
  const streak = useMemo(() => getStreakCount(dailyLogs), [dailyLogs]);

  const todayLog = dailyLogs.find((log) => log.date === today);
  const todaySessions = useMemo(() => todayLog?.sessions || [], [todayLog]);
  const todayMetrics = useMemo(() => calculateDayStudyMetrics({ date: today, studyBlocks, sessions: todaySessions, tasks }), [today, studyBlocks, todaySessions, tasks]);
  const studyMinutes = todayMetrics.actualStudyMinutes;
  const goalMinutes = Math.max(0, Number(settings.dailyStudyGoalHours) || 0) * 60;
  // Today's study time comes from the logs and the planner blocks; hold the figures until both are in.
  const studyLoading = logsLoading || blocksLoading;
  const settleTasks = useSettle(tasksLoading);
  const settleSubjects = useSettle(subjectsLoading);
  const settleAttention = useSettle(tasksLoading || subjectsLoading);
  const settleActivity = useSettle(activitiesLoading);
  const settleStudy = useSettle(studyLoading);
  const goalPercent = goalMinutes ? Math.min(100, Math.round((studyMinutes / goalMinutes) * 100)) : 0;
  const focusTasks = useMemo(() => tasks.filter((task) => !task.completed && task.date === today), [tasks, today]);
  const completedToday = useMemo(() => tasks.filter((task) => task.completed && studyDay(task.completedAt) === today).length, [tasks, today]);
  const finishedFocusTasks = useMemo(() => tasks.filter((task) => task.completed && task.date === today), [tasks, today]);
  const recentActivities = useMemo(() => {
    const seen = new Set<string>();
    return [...activities].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).filter((activity) => {
      const key = `${activity.type}:${activity.description}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 6);
  }, [activities]);

  const blockByTaskId = useMemo(() => {
    const map = new Map<string, (typeof studyBlocks)[number]>();
    studyBlocks.forEach((block) => {
      const taskId = block.taskId || block.task_id;
      if (taskId && !map.has(taskId)) map.set(taskId, block);
    });
    return map;
  }, [studyBlocks]);
  const subjectById = useMemo(() => new Map(subjects.map((subject) => [subject.id, subject])), [subjects]);
  const subjectForTask = (task: Task) => {
    const block = blockByTaskId.get(task.id);
    return block ? subjectById.get(block.subjectId) : undefined;
  };

  const revisionQueue = useMemo(() => allTopics.filter((topic) =>
    (topic.status === 'completed' || topic.status === 'revised') && topic.revisionCount > 0 && topic.nextRevisionDue && topic.nextRevisionDue <= today
  ).sort((a, b) => (a.nextRevisionDue || '').localeCompare(b.nextRevisionDue || '')).map((topic) => ({ kind: 'revision' as const, topic })), [allTopics, today]);
  const overdueTasks = useMemo(() => tasks.filter((task) => !task.completed && task.date && task.date < today).sort((a, b) => a.date.localeCompare(b.date)), [tasks, today]);
  const upcomingTasks = useMemo(() => tasks.filter((task) => !task.completed && task.date && task.date >= today).sort((a, b) => a.date.localeCompare(b.date) || (['urgent', 'high', 'medium', 'low'].indexOf(a.priority) - ['urgent', 'high', 'medium', 'low'].indexOf(b.priority))).slice(0, 5), [tasks, today]);

  const subjectProgress = useMemo(() => {
    const recentSubjectIds = new Map<string, number>();
    activities.forEach((activity) => {
      if (activity.subjectId) recentSubjectIds.set(activity.subjectId, Math.max(recentSubjectIds.get(activity.subjectId) || 0, new Date(activity.timestamp).getTime() || 0));
    });
    dailyLogs.flatMap((log) => log.sessions || []).forEach((session) => {
      if (session.studyBlockId) {
        const block = studyBlocks.find((entry) => entry.id === session.studyBlockId);
        if (block) recentSubjectIds.set(block.subjectId, Math.max(recentSubjectIds.get(block.subjectId) || 0, new Date(session.endTime).getTime()));
      }
    });
    return subjects.map((subject) => {
      const topics = subject.chapters.flatMap((chapter) => chapter.topics);
      const done = topics.filter((topic) => topic.status === 'completed' || topic.status === 'revised').length;
      const dueRevisions = topics.filter((topic) => (topic.status === 'completed' || topic.status === 'revised') && topic.revisionCount > 0 && topic.nextRevisionDue && topic.nextRevisionDue <= today).length;
      const remaining = topics.length - done;
      return { subject, total: topics.length, done, remaining, dueRevisions, percent: topics.length ? Math.round(done / topics.length * 100) : 0, lastStudied: recentSubjectIds.get(subject.id) || 0 };
    }).sort((a, b) => {
      if (subjectSort === 'completion') return b.percent - a.percent;
      if (subjectSort === 'remaining') return b.remaining - a.remaining;
      if (subjectSort === 'revisions') return b.dueRevisions - a.dueRevisions;
      if (subjectSort === 'activity') return b.lastStudied - a.lastStudied;
      return (b.dueRevisions - a.dueRevisions) || (b.remaining - a.remaining);
    });
  }, [subjects, today, subjectSort, dailyLogs, studyBlocks, activities]);

  const chartData = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = subDays(new Date(`${today}T12:00:00`), 6 - index);
    const dateKey = format(date, 'yyyy-MM-dd');
    const log = dailyLogs.find((entry) => entry.date === dateKey);
    const metrics = calculateDayStudyMetrics({ date: dateKey, studyBlocks, sessions: log?.sessions || [], tasks });
    return { date: dateKey, day: format(date, 'EEE'), minutes: metrics.actualStudyMinutes, recorded: Boolean(log || studyBlocks.some((block) => block.date === dateKey)) };
  }), [today, dailyLogs, studyBlocks, tasks]);
  const weeklyTotal = chartData.reduce((sum, day) => sum + day.minutes, 0);
  const activeDays = chartData.filter((day) => day.minutes > 0).length;
  const hasWeeklyHistory = chartData.some((day) => day.minutes > 0);

  const attentionItems = useMemo(() => [
    ...overdueTasks.map((task) => ({ key: `task-${task.id}`, title: task.title, detail: `Overdue · ${getRelativeDate(task.date)}`, href: plannerTasksHref(), urgent: true, task })),
    ...revisionQueue.map(({ topic }) => ({ key: `revision-${topic.id}`, title: topic.name, detail: `${topic.subjectName} · ${topic.nextRevisionDue === today ? 'Revision due today' : `Overdue · ${getRelativeDate(topic.nextRevisionDue || today)}`}`, href: `/revisions/${topic.subjectId}`, urgent: topic.nextRevisionDue !== today, task: undefined })),
  ].slice(0, 5), [overdueTasks, revisionQueue, today]);

  const nextExam = [...exams].filter((exam) => !exam.completed && exam.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];

  const startTaskSession = (task: Task) => {
    const target = { type: 'task' as const, id: task.id, taskId: task.id, title: task.title, subjectId: subjectForTask(task)?.id };
    if (isMainRunning) {
      window.location.assign(plannerTasksHref());
      return;
    }
    if (activeTarget?.taskId === task.id && mainSeconds > 0) toggleMain();
    else startTargetSession(target);
  };

  const toggleComplete = async (task: Task) => {
    const completed = !task.completed;
    await updateTask(task.id, { completed, completedAt: completed ? new Date().toISOString() : null });
    if (completed) {
      await addActivity({ type: 'task-completed', description: `Completed "${task.title}"`, color: '#4c8c74' });
      window.dispatchEvent(new CustomEvent('add-toast', { detail: { message: `Completed “${task.title}”`, type: 'success' } }));
    }
  };

  if (!hydrated) return <PageLoader page="dashboard" />;

  const scheduledCount = finishedFocusTasks.length + focusTasks.length;
  const sessionActive = isMainRunning || mainSeconds > 0;

  return (
    <div className="w-full space-y-6 sm:space-y-8">
      {/* ------------------------------------------------------------------ */}
      {/* Greeting and the day at a glance                                    */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-10">
        <div className="min-w-0 px-1 py-2">
          <p className="eyebrow animate-rise text-gold-ink">
            {yearLabel ? `${yearLabel} · ` : ''}<time dateTime={today}>{dateLabel(today)}</time>
          </p>
          <h1 className="display mt-4 animate-rise text-hero text-ink [animation-delay:80ms]">
            {greeting()},
            <span className="display-italic text-brand block">ready when you are.</span>
          </h1>
          <p className="mt-5 max-w-xl animate-rise text-lg text-ink-soft [animation-delay:160ms]">
            {focusTasks.length
              ? `${focusTasks.length} task${focusTasks.length === 1 ? '' : 's'} planned today. Let's make the first one count.`
              : 'A clear plan makes it easier to begin. Review your scheduled tasks or organize your study plan.'}
          </p>
          <div className="mt-7 flex animate-rise flex-col gap-3 [animation-delay:240ms] sm:flex-row sm:flex-wrap">
            <Link href="/planner" className="btn btn-primary btn-lg min-w-0">
              {isMainRunning ? (
                <>
                  <span className="live-dot" aria-hidden="true" />
                  <span className="truncate">Manage {activeTarget?.title || 'session'} · {formatDurationHuman(Math.floor(mainSeconds / 60))}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" weight="fill" />
                  <span>Open study planner</span>
                </>
              )}
            </Link>
            <button type="button" onClick={() => setShowAddTask(true)} className="btn btn-outline btn-lg">
              <ListTodo className="h-[1.15rem] w-[1.15rem]" />
              Add task
            </button>
          </div>
        </div>

        <aside aria-label="Daily study goal" className="min-w-0 animate-rise [animation-delay:200ms]">
          <div className="card card-lift grid min-w-0 items-center gap-6 p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:p-7">
          <div className="justify-self-center">
            <ProgressRing
              value={goalMinutes && !studyLoading ? goalPercent : 0}
              size={176}
              strokeWidth={12}
              label={goalMinutes && !studyLoading ? `${goalPercent}%` : '—'}
              sublabel="of daily goal"
            />
          </div>
          <div className="min-w-0 text-center sm:text-left">
            <p className="eyebrow">Daily study goal</p>
            {studyLoading ? (
              <div role="status" className="mt-2 space-y-2.5">
                <span className="sr-only">Loading today&apos;s study time</span>
                <Skeleton className="mx-auto h-8 w-40 sm:mx-0" />
                <Skeleton className="mx-auto h-4 w-52 sm:mx-0" />
              </div>
            ) : (
              <>
                <p className="display mt-2 text-2xl text-ink sm:text-[1.7rem]">
                  <span className="num">{formatDurationHuman(studyMinutes)}</span> of{' '}
                  <span className="num">{goalMinutes ? formatDurationHuman(goalMinutes) : 'not set'}</span>
                </p>
                <p className="mt-1.5 text-sm text-ink-soft">
                  {goalMinutes
                    ? goalPercent >= 100
                      ? 'Daily goal reached. Great work.'
                      : `${formatDurationHuman(goalMinutes - studyMinutes)} left to reach your goal`
                    : 'Set your daily target in settings to track goal progress.'}
                </p>
              </>
            )}
            <dl className="mt-5 grid grid-cols-2 gap-2.5 text-left">
              <div className="well px-3.5 py-3">
                <dd className="figure text-2xl text-ink">{tasksLoading ? <Skeleton className="my-1 h-6 w-10" /> : completedToday}</dd>
                <dt className="mt-0.5 text-xs font-semibold text-ink-soft">Tasks done today</dt>
              </div>
              <div className="well px-3.5 py-3">
                <dd className="figure text-2xl text-ink">
                  {subjectsLoading ? <Skeleton className="my-1 h-6 w-12" /> : <>{completionPercent}<span className="text-[0.65em] text-ink-soft">%</span></>}
                </dd>
                <dt className="mt-0.5 text-xs font-semibold text-ink-soft">Syllabus complete</dt>
              </div>
            </dl>
            <Link href="/settings" className="link-quiet mt-4 text-xs"><Settings2 className="h-3.5 w-3.5" />Adjust daily goal</Link>
          </div>
          </div>
        </aside>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Four numbers that matter                                            */}
      {/* ------------------------------------------------------------------ */}
      <section aria-label="Overview" className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        <StatLink href="/analytics" icon={Flame} tone="gold" value={streak} unit="days" label="Study streak" delay={0} loading={logsLoading} />
        <StatLink href="/subjects" icon={CheckCircle2} tone="sage" value={completedTopics} unit={`/ ${totalTopics}`} label="Topics complete" delay={0.06} loading={subjectsLoading} />
        <StatLink
          href="/exams"
          icon={Exam}
          tone="berry"
          value={nextExam ? getRelativeDate(nextExam.date) : '—'}
          label={examsLoading && !exams.length ? 'Next exam' : nextExam ? `Next exam · ${nextExam.title}` : 'No upcoming exam'}
          delay={0.12}
          loading={examsLoading && !exams.length}
        />
        <StatLink href="/revisions" icon={RotateCcw} tone="iris" value={revisionQueue.length} unit={revisionQueue.length === 1 ? 'topic' : 'topics'} label="Revisions due" delay={0.18} loading={subjectsLoading} />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* The nearest deadline                                                */}
      {/* ------------------------------------------------------------------ */}
      <Reveal as="section" aria-label="Nearest deadline">
        <NearestDeadlineCard />
      </Reveal>

      {/* ------------------------------------------------------------------ */}
      {/* Today's plan and the live session                                   */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid gap-6 lg:grid-cols-12">
        <Reveal className="card min-w-0 p-5 sm:p-7 lg:col-span-7">
          <SectionHeading
            id="focus-heading"
            title="Today's Focus"
            description="Your planned work, ready when you are."
            action={<Link href={plannerTasksHref()} className="link-quiet">All tasks <ArrowRight className="h-3.5 w-3.5" /></Link>}
          />

          {tasksLoading ? <SectionLoader rows={3} /> : focusTasks.length || finishedFocusTasks.length ? (
            <ul className={cn('ledger', settleTasks)} aria-labelledby="focus-heading">
              {[...focusTasks, ...finishedFocusTasks].slice(0, 6).map((task) => {
                const subject = subjectForTask(task);
                const isActive = activeTarget?.taskId === task.id || (activeTarget?.type === 'task' && activeTarget.id === task.id);
                const priority = PRIORITY_CONFIG[task.priority as keyof typeof PRIORITY_CONFIG];
                return (
                  <li key={task.id} className="ledger-row ledger-row-hover flex-wrap sm:flex-nowrap">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={task.completed}
                      onClick={() => void toggleComplete(task)}
                      aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
                      className="check"
                    >
                      <Check weight="bold" />
                    </button>
                    <div className="min-w-0 flex-1 basis-[12rem]">
                      <p className={cn('text-base font-semibold wrap-anywhere', task.completed ? 'text-ink-faint line-through' : 'text-ink')}>{task.title}</p>
                      {task.description && (
                        <TaskDescription text={task.description} taskTitle={task.title} className="mt-0.5" />
                      )}
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-ink-soft">
                        {subject && (
                          <span className="flex items-center gap-1.5" style={subjectStyle(subject.color)}>
                            <span className="h-2 w-2 shrink-0 rounded-full bg-subject" aria-hidden="true" />
                            {getSubjectDisplayName(subject)}
                          </span>
                        )}
                        {!subject && <span className="capitalize">{task.category.replace('-', ' ')}</span>}
                        {task.estimatedMinutes && <span className="num">{task.estimatedMinutes} min</span>}
                        <span>{task.completed ? 'Completed' : isActive ? 'In progress' : 'Up next'}</span>
                      </p>
                    </div>
                    {!task.completed && (
                      <div className="flex shrink-0 items-center gap-2 pl-[2.65rem] sm:pl-0">
                        <span className={cn('tag', `tag-${priority?.tone || 'neutral'}`)}>{priority?.label || task.priority}</span>
                        <button
                          type="button"
                          onClick={() => startTaskSession(task)}
                          className={cn('btn btn-sm', isActive ? 'btn-ink' : 'btn-outline')}
                        >
                          {isActive ? 'Active' : activeTarget?.taskId === task.id && !isMainRunning ? 'Resume' : 'Start'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTask(task)}
                          className="btn btn-ghost btn-sm"
                          aria-label={`Open ${task.title}`}
                        >
                          Open
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <Blank icon={CheckCircle2} title="No tasks scheduled for today">
              <p className="mt-1.5 max-w-xs text-sm text-ink-soft">Add a task to give your next study session a clear finish line.</p>
              <button type="button" onClick={() => setShowAddTask(true)} className="btn btn-primary mt-5">
                <Plus className="h-4 w-4" weight="bold" />
                Schedule a task
              </button>
            </Blank>
          )}

          <p className="mt-5 border-t border-line pt-4 text-sm text-ink-soft">
            <span className="num font-bold text-ink">{finishedFocusTasks.length}</span> of <span className="num font-bold text-ink">{scheduledCount}</span> scheduled tasks complete
          </p>
        </Reveal>

        {/* The live session: the one jewel on the page */}
        <Reveal delay={0.08} className="card-jewel flex min-w-0 flex-col p-6 sm:p-7 lg:col-span-5">
          <p className="eyebrow flex items-center gap-2 text-white/80">
            <span className={cn('h-2 w-2 shrink-0 rounded-full bg-current', isMainRunning && 'live-dot')} aria-hidden="true" />
            {sessionActive ? (isMainRunning ? 'Focus session' : 'Session paused') : 'Focus session'}
          </p>

          {sessionActive ? (
            <>
              <p className="figure num mt-5 text-[clamp(3rem,2rem+4vw,4.75rem)] text-white" aria-label={`Elapsed ${formatClock(mainSeconds)}`}>
                {formatClock(mainSeconds)}
              </p>
              <p className="mt-2 text-base text-white/85 wrap-anywhere">{activeTarget?.title || 'General study session'}</p>
            </>
          ) : (
            <>
              <h2 className="display mt-5 text-3xl text-white sm:text-4xl">Ready to focus?</h2>
              <p className="mt-2.5 max-w-sm text-base text-white/85">
                Start a task from today&apos;s list, or open the planner to begin a focus session.
              </p>
            </>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-2.5">
            <div className="rounded-[var(--radius-2xl)] bg-white/12 px-4 py-3">
              <dt className="text-xs font-semibold text-white/75">Studied today</dt>
              <dd className="figure mt-1 text-2xl text-white">{formatDurationHuman(studyMinutes)}</dd>
            </div>
            <div className="rounded-[var(--radius-2xl)] bg-white/12 px-4 py-3">
              <dt className="text-xs font-semibold text-white/75">Left to goal</dt>
              <dd className="figure mt-1 text-2xl text-white">{goalMinutes ? formatDurationHuman(Math.max(0, goalMinutes - studyMinutes)) : '—'}</dd>
            </div>
          </dl>

          <div className="mt-auto pt-6">
            <Link href="/planner" className="btn btn-white btn-lg btn-block">
              {sessionActive ? 'Manage session' : 'Open study planner'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Subjects                                                            */}
      {/* ------------------------------------------------------------------ */}
      <Reveal as="section" aria-labelledby="subjects-heading" className="card p-5 sm:p-7">
        <SectionHeading
          id="subjects-heading"
          title="Subject progress"
          description={<><span className="num font-bold text-ink">{completedTopics}</span> of <span className="num font-bold text-ink">{totalTopics}</span> topics complete · revision work is tracked separately</>}
          action={
            <>
              <label className="flex items-center">
                <span className="sr-only">Sort subjects</span>
                <select
                  aria-label="Sort subjects"
                  value={subjectSort}
                  onChange={(event) => setSubjectSort(event.target.value as SubjectSort)}
                  className="field field-sm w-auto"
                >
                  <option value="attention">Needs attention</option>
                  <option value="completion">Most complete</option>
                  <option value="remaining">Most topics left</option>
                  <option value="revisions">Revisions due</option>
                  <option value="activity">Recently studied</option>
                </select>
              </label>
              <Link href="/subjects" className="link-quiet">View syllabus <ArrowRight className="h-3.5 w-3.5" /></Link>
            </>
          }
        />

        {subjectsLoading ? (
          <div className="grid gap-x-11 gap-y-2 lg:grid-cols-2">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="my-3 h-14 w-full" />)}</div>
        ) : subjectProgress.length ? (
          <ul className={cn('grid gap-x-11 lg:grid-cols-2', settleSubjects)}>
            {subjectProgress.map(({ subject, total, done, remaining, dueRevisions, percent }) => (
              <li key={subject.id} style={subjectStyle(subject.color)} className="min-w-0 border-b border-line">
                <Link
                  href={subjectDetailHref(subject.id)}
                  className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-[var(--radius-lg)] px-1 py-4 transition-[padding,background-color] duration-500 ease-out hover:bg-well hover:px-3"
                >
                  <SubjectSeal icon={subject.icon} color={subject.color} name={subject.name} className="row-span-2 self-start" />
                  <h3 className="display min-w-0 text-lg leading-snug text-ink wrap-anywhere">{getSubjectDisplayName(subject)}</h3>
                  <span className="figure row-span-2 self-start text-2xl text-ink">
                    {percent}<span className="text-[0.6em] text-ink-soft">%</span>
                  </span>
                  <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className="meter min-w-[4rem] flex-1" aria-hidden="true">
                      <span className="meter-fill meter-fill-subject block" style={{ width: `${percent}%` }} />
                    </span>
                    <span className="num text-xs font-semibold text-ink-soft">{done} / {total}</span>
                    <span className={cn('text-xs font-semibold', dueRevisions ? 'text-gold-ink' : 'text-ink-faint')}>
                      {dueRevisions ? `${dueRevisions} revision${dueRevisions === 1 ? '' : 's'} due` : `${remaining} remaining`}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Blank icon={ListTodo} title="No subjects yet">
            <Link href="/subjects" className="link-quiet mt-3">Add subjects <ArrowRight className="h-3.5 w-3.5" /></Link>
          </Blank>
        )}
      </Reveal>

      {/* ------------------------------------------------------------------ */}
      {/* What needs attention, and what is next                              */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Reveal className="card min-w-0 p-5 sm:p-7">
          <SectionHeading
            title="Needs Attention"
            description="Overdue tasks and scheduled revisions, ordered by urgency"
            action={<Link href="/revisions" className="link-quiet">Revision queue <ArrowRight className="h-3.5 w-3.5" /></Link>}
          />
          {tasksLoading || subjectsLoading ? <SectionLoader rows={3} /> : attentionItems.length ? (
            <ul className={cn('ledger', settleAttention)}>
              {attentionItems.map((item) => (
                <li key={item.key} className={cn('ledger-row group flex-wrap gap-y-2.5 sm:flex-nowrap', item.urgent ? 'tone-berry' : 'tone-gold')}>
                  <span className="orb orb-sm self-start" aria-hidden="true">
                    {item.urgent ? <TriangleAlert weight="fill" /> : <RotateCcw weight="bold" />}
                  </span>
                  <div className="min-w-0 flex-1 basis-0">
                    <p className="text-base font-semibold text-ink wrap-anywhere">{item.title}</p>
                    <p className="mt-0.5 text-sm text-ink-soft wrap-anywhere">{item.detail}</p>
                  </div>
                  {/* Phones: the Complete action takes its own line under the text, so the title keeps the width */}
                  {item.task && (
                    <div className="order-last w-full pl-[3.5rem] sm:order-none sm:w-auto sm:shrink-0 sm:pl-0">
                      <button type="button" onClick={() => void toggleComplete(item.task!)} className="btn btn-outline btn-sm">Complete</button>
                    </div>
                  )}
                  <Link href={item.href} aria-label={`Open ${item.title}`} className="btn btn-ghost btn-icon btn-sm shrink-0 self-start sm:self-center">
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Blank icon={CheckCircle2} title="You're up to date">
              <p className="mt-1.5 max-w-xs text-sm text-ink-soft">No overdue tasks or scheduled revisions need attention.</p>
            </Blank>
          )}
        </Reveal>

        <Reveal delay={0.08} className="card min-w-0 p-5 sm:p-7">
          <SectionHeading
            title="Upcoming tasks"
            description="What is planned next, with higher priority first"
            action={<Link href={plannerTasksHref()} className="link-quiet">All tasks <ArrowRight className="h-3.5 w-3.5" /></Link>}
          />
          {tasksLoading ? <SectionLoader rows={3} /> : upcomingTasks.length ? (
            <ul className={cn('ledger', settleTasks)}>
              {upcomingTasks.map((task) => {
                const priority = PRIORITY_CONFIG[task.priority as keyof typeof PRIORITY_CONFIG];
                const subject = subjectForTask(task);
                return (
                  <li key={task.id} className="ledger-row">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={false}
                      onClick={() => void toggleComplete(task)}
                      aria-label={`Complete ${task.title}`}
                      className="check"
                    >
                      <Check weight="bold" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-ink wrap-anywhere">{task.title}</p>
                      <p className="mt-0.5 text-sm text-ink-soft wrap-anywhere">
                        {subject ? `${getSubjectDisplayName(subject)} · ` : ''}{getRelativeDate(task.date)}{task.estimatedMinutes ? ` · ${task.estimatedMinutes} min` : ''}
                      </p>
                      {/* Phones: the priority sits under the details so the title keeps the width */}
                      <span className={cn('tag mt-1.5 sm:hidden', `tag-${priority?.tone || 'neutral'}`)}>{priority?.label || task.priority}</span>
                    </div>
                    <span className={cn('tag hidden shrink-0 sm:inline-flex', `tag-${priority?.tone || 'neutral'}`)}>{priority?.label || task.priority}</span>
                    <button type="button" onClick={() => setEditingTask(task)} aria-label={`Edit ${task.title}`} className="btn btn-ghost btn-icon btn-sm shrink-0">
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Blank icon={CheckSquare} title="No upcoming tasks">
              <button type="button" onClick={() => setShowAddTask(true)} className="link-quiet mt-3">Schedule a task <ArrowRight className="h-3.5 w-3.5" /></button>
            </Blank>
          )}
        </Reveal>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* The week, and the record of what was done                           */}
      {/* ------------------------------------------------------------------ */}
      <section className="grid gap-6 lg:grid-cols-12">
        <Reveal className="card min-w-0 p-5 sm:p-7 lg:col-span-7">
          <SectionHeading
            title="Weekly productivity"
            description="Recorded study time · last 7 days"
            action={<Link href="/analytics" className="link-quiet">Analytics <ArrowRight className="h-3.5 w-3.5" /></Link>}
          />
          {logsLoading || blocksLoading ? <Skeleton className="h-56 w-full" /> : !hasWeeklyHistory ? (
            <Blank icon={Activity} title="No study sessions recorded this week">
              <p className="mt-1.5 max-w-xs text-sm text-ink-soft">Start a focus session to see your weekly progress.</p>
            </Blank>
          ) : (
            <>
              <dl className={cn('mb-4 flex flex-wrap gap-x-10 gap-y-3', settleStudy)}>
                <div><dd className="figure text-3xl text-ink">{formatDurationHuman(weeklyTotal)}</dd><dt className="mt-0.5 text-sm font-semibold text-ink-soft">total this week</dt></div>
                <div><dd className="figure text-3xl text-ink">{activeDays} <span className="text-[0.6em] text-ink-soft">/ 7</span></dd><dt className="mt-0.5 text-sm font-semibold text-ink-soft">active days</dt></div>
              </dl>
              <div className={cn('h-48 w-full min-w-0 sm:h-56', settleStudy)}>
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                  <AreaChart data={chartData} margin={{ top: 10, right: 6, left: -14, bottom: 0 }}>
                    <defs>
                      <linearGradient id="dashboardStudyFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--rose)" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="var(--rose)" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="dashboardStudyLine" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="var(--plum)" />
                        <stop offset="55%" stopColor="var(--rose)" />
                        <stop offset="100%" stopColor="var(--coral)" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 5" vertical={false} />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: CHART_COLORS.soft, fontWeight: 600 }} />
                    <YAxis axisLine={false} tickLine={false} width={46} tick={{ fontSize: 12, fill: CHART_COLORS.soft }} tickFormatter={(value: number) => value >= 60 ? `${(value / 60).toFixed(value % 60 ? 1 : 0)}h` : `${value}m`} />
                    <Tooltip content={<ChartTooltip />} cursor={{ stroke: CHART_COLORS.rose, strokeOpacity: 0.35, strokeDasharray: '3 4' }} />
                    <Area type="monotone" dataKey="minutes" stroke="url(#dashboardStudyLine)" strokeWidth={3.5} strokeLinecap="round" fill="url(#dashboardStudyFill)" activeDot={{ r: 5, fill: CHART_COLORS.rose, stroke: CHART_COLORS.surface, strokeWidth: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </Reveal>

        <Reveal delay={0.08} className="card min-w-0 p-5 sm:p-7 lg:col-span-5">
          <SectionHeading title="Recent activity" description="Latest study milestones and updates" />
          {activitiesLoading ? <SectionLoader rows={4} /> : recentActivities.length ? (
            <ol className={settleActivity}>
              {recentActivities.map((activity, index) => (
                <li key={activity.id} className="flex gap-4">
                  <div className="flex flex-col items-center" aria-hidden="true">
                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-well" style={{ backgroundColor: pigment(activity.color) }} />
                    {index < recentActivities.length - 1 && <span className="my-1.5 w-px flex-1 bg-line" />}
                  </div>
                  <div className="min-w-0 pb-5">
                    <p className="text-sm font-semibold leading-snug text-ink wrap-anywhere">{activity.description}</p>
                    <p className="num mt-1 text-xs text-ink-soft">{activityDateLabel(activity.timestamp)}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <Blank icon={Clock3} title="No activity recorded yet">
              <p className="mt-1.5 max-w-xs text-sm text-ink-soft">Completed tasks and study milestones will show here.</p>
            </Blank>
          )}
        </Reveal>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Closing line                                                        */}
      {/* ------------------------------------------------------------------ */}
      <Reveal className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:px-7">
        <div className="flex items-baseline gap-3">
          <span className="figure text-4xl text-ink">{completionPercent}<span className="text-[0.55em] text-ink-soft">%</span></span>
          <span className="eyebrow">Syllabus completion</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="meter meter-lg" role="progressbar" aria-label="Syllabus completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={completionPercent}>
            <div className="meter-fill" style={{ width: `${completionPercent}%` }} />
          </div>
          <p className="mt-2 text-sm text-ink-soft">Revisions are scheduled independently from topic completion.</p>
        </div>
        <Link href="/subjects" className="link-quiet shrink-0 self-start sm:self-center">View syllabus <ArrowRight className="h-3.5 w-3.5" /></Link>
      </Reveal>

      <AddTaskModal open={showAddTask} initialDate={today} onClose={() => setShowAddTask(false)} onAddTask={addTask} />
      <EditTaskModal open={!!editingTask} task={editingTask} onClose={() => setEditingTask(null)} />
    </div>
  );
}
