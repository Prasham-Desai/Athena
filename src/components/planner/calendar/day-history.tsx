'use client';

import type { Task } from '@/types';
import type { CalendarDayDetails, CalendarSubject } from '@/types/insights';
import { useApi } from '@/hooks/use-api';
import { useSettle } from '@/hooks/use-settle';
import { useAcademicYearStore } from '@/store/academic-year-store';
import { BookOpen, CalendarDays, CheckCircle2, Circle, Clock, Exam, Hourglass, ListTodo, RotateCcw, type IconType } from '@/components/ui/icons';
import { SectionLoader } from '@/components/ui/loading';
import { LoadFailed } from '@/components/shared/load-failed';
import { deadlineTitle, type DeadlineView } from '@/lib/deadlines';
import { formatDurationHuman } from '@/lib/study-analytics';
import { subjectStyle } from '@/lib/subject-display';
import { cn, formatCount, formatTime, type Tone } from '@/lib/utils';
import type { DayMarks } from './use-calendar-marks';

function Group({ title, count, icon: Icon, tone, children }: { title: string; count: number; icon: IconType; tone: Tone; children: React.ReactNode }) {
  return (
    <section className={`tone-${tone}`}>
      <h4 className="flex items-center gap-2 font-semibold text-ink">
        <Icon className="h-[1.1rem] w-[1.1rem] shrink-0 text-tone" weight="fill" aria-hidden="true" />
        {title}
        <span className="count">{formatCount(count)}</span>
      </h4>
      <ul className="ledger mt-1.5">{children}</ul>
    </section>
  );
}

/** One line: what it was, a quiet detail under it, and a figure on the right. */
function Row({ lead, title, year, detail, value }: { lead?: React.ReactNode; title: string; year?: string; detail?: string; value?: string }) {
  return (
    <li className="ledger-row items-start gap-3 py-3">
      {lead}
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink wrap-anywhere">{title}</p>
        {(detail || year) && (
          <p className="mt-0.5 text-sm text-ink-soft wrap-anywhere">{[year, detail].filter(Boolean).join(' · ')}</p>
        )}
      </div>
      {value && <p className="num shrink-0 text-sm font-semibold text-ink-soft">{value}</p>}
    </li>
  );
}

const CHAPTERS_SHOWN = 2;

function chapterSummary(chapters: CalendarSubject['chapters']) {
  const names = chapters.slice(0, CHAPTERS_SHOWN).map((chapter) => chapter.name);
  const more = chapters.length - names.length;
  return [...names, ...(more > 0 ? [`${more} more ${more === 1 ? 'chapter' : 'chapters'}`] : [])].join(' · ');
}

const SESSION_NAMES: Record<string, string> = { manual: 'Added by hand', timer: 'Timer', task: 'Task', break: 'Break', 'study-block': 'Study block' };

interface DayHistoryProps {
  date: string;
  marks: DayMarks | undefined;
  /** The open year's tasks on this day, live from the store. */
  tasks: Task[];
  /** The open year's deadlines on this day, with their live progress. */
  deadlines: DeadlineView[];
  className?: string;
}

/**
 * Everything else that happened on a day, from every academic year: exams, deadlines, tasks, topics and
 * revisions, and study time that is not already in the open year's list of logs above it.
 */
export function DayHistory({ date, marks, tasks, deadlines, className }: DayHistoryProps) {
  const activeYearId = useAcademicYearStore((state) => state.activeYearId);
  const years = useAcademicYearStore((state) => state.years);
  const { data, failed, isLoading, retry } = useApi<CalendarDayDetails>(marks?.hasMore ? `/api/calendar/${date}` : null);
  const settle = useSettle(isLoading);

  if (!marks?.hasMore && tasks.length === 0 && deadlines.length === 0) return null;

  /** Names the year only when it is not the one that is open. */
  const otherYear = (yearId: string) => (yearId === activeYearId ? undefined : years.find((year) => year.id === yearId)?.name);

  const dayTasks = [
    ...tasks.map(({ id, title, completed }) => ({ id, title, completed, yearId: activeYearId })),
    ...(data?.tasks ?? []).filter((task) => task.yearId !== activeYearId),
  ];

  const dayDeadlines = [
    ...deadlines.map(({ deadline, title, done, total }) => ({ id: deadline.id, title, time: deadline.dueTime, year: undefined, value: `${done} of ${total} done` })),
    ...(data?.deadlines ?? []).filter((deadline) => deadline.yearId !== activeYearId)
      .map(({ id, title, subjects, time, yearId }) => ({ id, title: deadlineTitle(title, subjects), time, year: otherYear(yearId), value: undefined })),
  ].sort((a, b) => a.time.localeCompare(b.time));

  const study = (data?.study ?? []).flatMap(({ yearId, minutes, sessions, blocks }) => {
    const year = otherYear(yearId);
    const isTotalOnly = minutes > 0 && !sessions.some((session) => session.type !== 'break');
    return [
      ...(isTotalOnly ? [{ id: `total-${yearId}`, title: 'Study time', year, detail: 'Only the day’s total was saved', minutes }] : []),
      ...(year
        ? [
            ...sessions.map((session) => ({ id: session.id, title: session.title || 'Study session', year, detail: SESSION_NAMES[session.type], minutes: session.minutes })),
            ...blocks.map((block) => ({ id: block.id, title: block.title, year, detail: block.subject ?? 'Study block', minutes: block.minutes })),
          ]
        : []),
    ];
  });

  const subjectRows = (subjects: CalendarSubject[]) =>
    subjects.map((subject) => (
      <Row
        key={subject.id}
        lead={<span style={subjectStyle(subject.color)} className="mt-[0.45rem] h-2.5 w-2.5 shrink-0 rounded-full bg-subject" aria-hidden="true" />}
        title={subject.name}
        year={otherYear(subject.yearId)}
        detail={chapterSummary(subject.chapters)}
        value={`${formatCount(subject.count)} ${subject.count === 1 ? 'topic' : 'topics'}`}
      />
    ));

  return (
    <div className={cn('space-y-7', className)}>
      {data && data.exams.length > 0 && (
        <Group title="Exams" count={data.exams.length} icon={Exam} tone="berry">
          {data.exams.map((exam) => (
            <Row key={exam.id} title={exam.title} year={otherYear(exam.yearId)} detail={exam.subjects.join(', ')} />
          ))}
        </Group>
      )}

      {dayDeadlines.length > 0 && (
        <Group title="Deadlines" count={dayDeadlines.length} icon={Hourglass} tone="berry">
          {dayDeadlines.map(({ id, title, time, year, value }) => (
            <Row key={id} title={title} year={year} detail={`Due by ${formatTime(time)}`} value={value} />
          ))}
        </Group>
      )}

      {study.length > 0 && (
        <Group title="Study time" count={study.length} icon={Clock} tone="rose">
          {study.map(({ id, minutes, ...row }) => <Row key={id} {...row} value={minutes > 0 ? formatDurationHuman(minutes) : undefined} />)}
        </Group>
      )}

      {dayTasks.length > 0 && (
        <Group title="Tasks" count={dayTasks.length} icon={ListTodo} tone="sage">
          {dayTasks.map((task) => (
            <Row
              key={task.id}
              lead={
                task.completed
                  ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sage" weight="fill" aria-hidden="true" />
                  : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-ink-soft" aria-hidden="true" />
              }
              title={task.title}
              year={otherYear(task.yearId)}
              value={task.completed ? 'Done' : 'Not done'}
            />
          ))}
        </Group>
      )}

      {data && (
        <div className={cn('space-y-7 empty:hidden', settle)}>
          {data.topics.length > 0 && (
            <Group title="Topics completed" count={marks?.topics ?? 0} icon={BookOpen} tone="iris">{subjectRows(data.topics)}</Group>
          )}
          {data.revised.length > 0 && (
            <Group title="Topics revised" count={marks?.revised ?? 0} icon={RotateCcw} tone="gold">{subjectRows(data.revised)}</Group>
          )}
          {data.due.length > 0 && (
            <Group title="Revisions due" count={marks?.due ?? 0} icon={CalendarDays} tone="gold">{subjectRows(data.due)}</Group>
          )}
        </div>
      )}

      {isLoading && <SectionLoader rows={2} />}
      {failed && <LoadFailed onRetry={retry}>The rest of this day could not load.</LoadFailed>}
    </div>
  );
}
