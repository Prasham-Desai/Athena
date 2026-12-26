'use client';

import { useMemo } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from '@/components/ui/icons';
import { LoadFailed } from '@/components/shared/load-failed';
import { formatDurationHuman } from '@/lib/study-analytics';
import { cn, formatCount } from '@/lib/utils';
import type { DayMarks } from './use-calendar-marks';

const DAY_NAMES = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** Filled marks are things done; rings are things planned or due; diamonds are exams and deadlines. */
const MARKS: { key: string; label: string; shape: string; selected: string; count: (day: DayMarks) => number }[] = [
  { key: 'study', label: 'Study time', shape: 'rounded-full bg-rose', selected: 'bg-paper', count: (day) => (day.hasStudy ? 1 : 0) },
  { key: 'topics', label: 'Topics completed', shape: 'rounded-full bg-iris', selected: 'bg-paper', count: (day) => day.topics },
  { key: 'revised', label: 'Topics revised', shape: 'rounded-full bg-gold', selected: 'bg-paper', count: (day) => day.revised },
  { key: 'tasks', label: 'Tasks', shape: 'rounded-full border-[1.5px] border-sage', selected: 'border-paper', count: (day) => day.tasks },
  { key: 'due', label: 'Revisions due', shape: 'rounded-full border-[1.5px] border-gold', selected: 'border-paper', count: (day) => day.due },
  { key: 'exams', label: 'Exams', shape: 'rotate-45 rounded-[1px] bg-berry', selected: 'bg-paper', count: (day) => day.exams },
  { key: 'deadlines', label: 'Deadlines', shape: 'rotate-45 rounded-[1px] border-[1.5px] border-berry', selected: 'border-paper', count: (day) => day.deadlines },
];

interface MonthCalendarProps {
  viewMonth: Date;
  onViewMonth: (month: Date) => void;
  /** YYYY-MM-DD, or null while every date is listed. */
  selected: string | null;
  today: string;
  marks: Map<string, DayMarks>;
  /** Set when activity from the rest of the database could not load. */
  onRetry?: () => void;
  onSelect: (day: Date) => void;
  onToday: () => void;
}

/** A month at a glance: what was studied, finished and revised each day, and what is due. */
export function MonthCalendar({ viewMonth, onViewMonth, selected, today, marks, onRetry, onSelect, onToday }: MonthCalendarProps) {
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 1 }),
  });

  const monthKey = format(viewMonth, 'yyyy-MM');
  const totals = useMemo(() => {
    const inMonth = [...marks].filter(([date]) => date.startsWith(monthKey)).map(([, day]) => day);
    const minutes = inMonth.reduce((sum, day) => sum + day.minutes, 0);
    return MARKS.map((mark) => ({
      ...mark,
      total: mark.key === 'study' ? formatDurationHuman(minutes) : formatCount(inMonth.reduce((sum, day) => sum + mark.count(day), 0)),
    }));
  }, [marks, monthKey]);

  return (
    <div className="well min-w-0 p-3 sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onViewMonth(subMonths(viewMonth, 1))}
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
          onClick={() => onViewMonth(addMonths(viewMonth, 1))}
          className="btn btn-ghost btn-icon btn-sm shrink-0"
          title="Next Month"
          aria-label="Next month"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1 text-center" aria-hidden="true">
        {DAY_NAMES.map((name) => (
          <div key={name} className="py-1 text-xs font-bold text-ink-soft">{name}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const date = format(day, 'yyyy-MM-dd');
          const isSelected = date === selected;
          const isToday = date === today;
          const dayMarks = marks.get(date);
          const shown = dayMarks ? MARKS.filter((mark) => mark.count(dayMarks) > 0) : [];
          const spoken = shown.map((mark) =>
            mark.key === 'study' ? `studied ${formatDurationHuman(dayMarks!.minutes)}` : `${mark.label.toLowerCase()}: ${mark.count(dayMarks!)}`,
          );

          return (
            <button
              key={date}
              type="button"
              onClick={() => onSelect(day)}
              aria-pressed={isSelected}
              aria-current={isToday ? 'date' : undefined}
              aria-label={[format(day, 'EEEE, d MMMM yyyy'), ...spoken].join(', ')}
              className={cn(
                'num flex min-h-[3.5rem] min-w-0 flex-col items-center rounded-xl pt-2.5 text-sm transition-colors duration-300',
                isSelected
                  ? 'bg-ink font-bold text-paper'
                  : isToday
                  ? 'bg-rose-soft font-bold text-rose-ink'
                  : isSameMonth(day, viewMonth)
                  ? 'font-medium text-ink hover:bg-surface-solid'
                  : 'text-ink-soft hover:bg-surface-solid hover:text-ink',
              )}
            >
              <span className="leading-none">{format(day, 'd')}</span>
              {/* Up to three marks in a row, so all seven fit a phone */}
              <span className="mt-1.5 flex w-[26px] flex-wrap content-start justify-center gap-[3px]" aria-hidden="true">
                {shown.map((mark) => (
                  <span key={mark.key} className={cn('h-[6px] w-[6px] shrink-0', mark.shape, isSelected && mark.selected)} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 border-t border-line pt-3.5">
        <div className="flex items-center justify-between gap-3">
          <h4 className="eyebrow">In {format(viewMonth, 'MMMM')}</h4>
          <button type="button" onClick={onToday} className="btn btn-outline btn-sm shrink-0">Today</button>
        </div>
        {onRetry ? (
          <LoadFailed onRetry={onRetry} className="mt-3">Your past activity could not load.</LoadFailed>
        ) : (
          <dl className="mt-2.5 space-y-1.5 text-sm">
            {totals.map((mark) => (
              <div key={mark.key} className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2.5 text-ink-soft">
                  <span className={cn('h-2 w-2 shrink-0', mark.shape)} aria-hidden="true" />
                  {mark.label}
                </dt>
                <dd className="num font-semibold text-ink">{mark.total}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
