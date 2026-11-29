'use client';

import { useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  BookOpen,
  RotateCcw,
  ArrowRight,
  Target,
  type IconType,
} from '@/components/ui/icons';
import { format, parseISO, addDays, subDays, differenceInCalendarDays, startOfYear } from 'date-fns';
import type { DailyLog, Subject, StudyBlock, ActivityEntry, StudySession } from '@/types';
import { cn, type Tone } from '@/lib/utils';
import Link from 'next/link';
import { plannerDateHref } from '@/lib/routes';
import { Modal } from '@/components/ui/modal';
import { SubjectChip } from '@/components/analytics/analytics-ui';

interface DailyStudyDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  dateStr: string | null;
  onDateChange: (newDateStr: string) => void;
  dailyLogs: DailyLog[];
  subjects: Subject[];
  studyBlocks?: StudyBlock[];
  activities?: ActivityEntry[];
  dailyGoalHours?: number;
}

interface DayTotal {
  label: string;
  value: React.ReactNode;
  note?: string;
  icon: IconType;
  tone: Tone;
}

export function DailyStudyDetailsModal({
  isOpen,
  onClose,
  dateStr,
  onDateChange,
  dailyLogs,
  subjects,
  studyBlocks = [],
  activities = [],
  dailyGoalHours = 6,
}: DailyStudyDetailsModalProps) {
  const activeDate = useMemo(() => {
    if (!dateStr) return new Date();
    try {
      return parseISO(dateStr);
    } catch {
      return new Date();
    }
  }, [dateStr]);

  const currentDateFormatted = useMemo(() => {
    return format(activeDate, 'EEEE, MMMM d, yyyy');
  }, [activeDate]);

  // Current day's daily log
  const currentLog = useMemo(() => {
    if (!dateStr) return null;
    return dailyLogs.find((l) => l.date === dateStr) || null;
  }, [dailyLogs, dateStr]);

  // Current day's study blocks
  const dayBlocks = useMemo(() => {
    if (!dateStr) return [];
    return studyBlocks.filter((b) => b.date === dateStr);
  }, [studyBlocks, dateStr]);

  // Subjects lookup map
  const subjectMap = useMemo(() => {
    const map = new Map<string, Subject>();
    subjects.forEach((s) => map.set(s.id, s));
    return map;
  }, [subjects]);

  // Activities on this day
  const dayActivities = useMemo(() => {
    if (!dateStr) return [];
    return activities.filter((act) => {
      const actDate = act.timestamp ? format(parseISO(act.timestamp), 'yyyy-MM-dd') : '';
      return actDate === dateStr;
    });
  }, [activities, dateStr]);

  // Topic completions & revisions on this date
  const completedActivities = useMemo(
    () => dayActivities.filter((a) => a.type === 'topic-completed'),
    [dayActivities]
  );

  const revisedActivities = useMemo(
    () => dayActivities.filter((a) => a.type === 'topic-revised'),
    [dayActivities]
  );

  // Total study minutes calculation
  const totalMinutes = currentLog?.studyMinutes || 0;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const formattedDuration = `${hours}h ${minutes}m`;

  const goalPercent =
    dailyGoalHours > 0 ? Math.min(100, Math.round(((totalMinutes / 60) / dailyGoalHours) * 100)) : 0;

  // Study sessions to show: from currentLog.sessions or constructed from studyBlocks
  const sessions: StudySession[] = useMemo(() => {
    if (currentLog?.sessions && currentLog.sessions.length > 0) {
      return currentLog.sessions;
    }
    // If no direct sessions stored, map studyBlocks for that day
    if (dayBlocks.length > 0) {
      return dayBlocks.map((b) => ({
        id: b.id,
        startTime: `${b.date}T${b.startTime || '00:00'}:00`,
        endTime: `${b.date}T${b.endTime || '00:00'}:00`,
        durationMinutes: b.durationMinutes || 0,
        type: 'study-block' as const,
        title: b.title,
        studyBlockId: b.id,
      }));
    }
    // If daily_progress has recorded study minutes, provide a clear session entry
    if (totalMinutes > 0) {
      return [
        {
          id: `log-${dateStr}`,
          startTime: `${dateStr}T09:00:00`,
          endTime: `${dateStr}T${9 + Math.floor(totalMinutes / 60)}:${totalMinutes % 60}:00`,
          durationMinutes: totalMinutes,
          type: 'manual' as const,
          title: 'Recorded Study Time',
        },
      ];
    }
    return [];
  }, [currentLog, dayBlocks]);

  const handlePrevDay = () => {
    if (!dateStr) return;
    const prev = subDays(activeDate, 1);
    onDateChange(format(prev, 'yyyy-MM-dd'));
  };

  const handleNextDay = () => {
    if (!dateStr) return;
    const next = addDays(activeDate, 1);
    onDateChange(format(next, 'yyyy-MM-dd'));
  };

  if (!dateStr) return null;

  const goalMet = goalPercent >= 100;

  const dayTotals: DayTotal[] = [
    {
      label: 'Study Time',
      value: totalMinutes > 0 ? formattedDuration : '0m',
      icon: Clock,
      tone: 'rose',
    },
    {
      label: 'Goal Progress',
      value: `${goalPercent}%`,
      note: `(${dailyGoalHours}h target)`,
      icon: Target,
      tone: 'iris',
    },
    {
      label: 'Topics Completed',
      value: currentLog?.topicsCompleted || 0,
      icon: BookOpen,
      tone: 'sage',
    },
    {
      label: 'Revisions Done',
      value: currentLog?.revisionsCompleted || 0,
      icon: RotateCcw,
      tone: 'gold',
    },
  ];

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      size="lg"
      eyebrow={`Day ${differenceInCalendarDays(activeDate, startOfYear(activeDate)) + 1} of ${format(activeDate, 'yyyy')}`}
      title={currentDateFormatted}
      bodyClassName="space-y-6"
      footer={
        <>
          <Link href={plannerDateHref(dateStr)} onClick={onClose} className="btn btn-outline">
            <span>Open in Daily Planner</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button type="button" onClick={onClose} className="btn btn-primary">
            Done
          </button>
        </>
      }
    >
      {/* Day navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrevDay}
          className="btn btn-outline btn-sm"
          title="Previous day"
          aria-label="Previous day"
        >
          <ChevronLeft className="h-4 w-4" weight="bold" aria-hidden="true" />
          <span>Previous day</span>
        </button>
        <button
          type="button"
          onClick={handleNextDay}
          className="btn btn-outline btn-sm"
          title="Next day"
          aria-label="Next day"
        >
          <span>Next day</span>
          <ChevronRight className="h-4 w-4" weight="bold" aria-hidden="true" />
        </button>
      </div>

      {/* Daily Totals */}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {dayTotals.map((item) => (
          <div key={item.label} className={cn('well flex min-w-0 flex-col-reverse gap-1.5 p-4', `tone-${item.tone}`)}>
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              <item.icon className="h-4 w-4 shrink-0 text-tone" weight="fill" aria-hidden="true" />
              <span className="min-w-0">{item.label}</span>
            </dt>
            <dd className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="figure text-2xl text-ink">{item.value}</span>
              {item.note && <span className="text-xs text-ink-soft">{item.note}</span>}
            </dd>
          </div>
        ))}
      </dl>

      {/* Goal Progress Bar */}
      {dailyGoalHours > 0 && (
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
            <p className="flex items-center gap-1.5 font-semibold text-ink">
              <Target className={cn('h-4 w-4 shrink-0', goalMet ? 'text-sage' : 'text-rose')} aria-hidden="true" />
              Daily Study Goal Status
            </p>
            <p className="num font-semibold text-ink-soft">
              {totalMinutes > 0 ? (totalMinutes / 60).toFixed(1) : '0'} / {dailyGoalHours} hours
            </p>
          </div>
          <div className={cn('meter meter-lg', goalMet && 'tone-sage')}>
            <div className={cn('meter-fill', goalMet && 'meter-fill-tone')} style={{ width: `${goalPercent}%` }} />
          </div>
        </div>
      )}

      {/* Section: Study Sessions Timeline */}
      <section aria-labelledby="day-sessions-title">
        <h3 id="day-sessions-title" className="display mb-2 text-xl text-ink">
          Study Sessions Recorded <span className="count align-middle font-sans">{sessions.length}</span>
        </h3>

        {sessions.length === 0 ? (
          <p className="well px-5 py-7 text-center text-sm text-ink-soft">
            No individual study sessions recorded for this date.
          </p>
        ) : (
          <ul className="ledger">
            {sessions.map((sess, idx) => {
              let formattedStart = '';
              let formattedEnd = '';
              try {
                formattedStart = format(parseISO(sess.startTime), 'hh:mm a');
                formattedEnd = format(parseISO(sess.endTime), 'hh:mm a');
              } catch {
                formattedStart = sess.startTime || '';
                formattedEnd = sess.endTime || '';
              }

              const sBlock = sess.studyBlockId
                ? studyBlocks.find((b) => b.id === sess.studyBlockId)
                : null;
              const subject = sBlock?.subjectId ? subjectMap.get(sBlock.subjectId) : null;

              return (
                <li key={sess.id || idx} className="ledger-row group items-start gap-3.5">
                  <span className="orb orb-sm" aria-hidden="true">
                    <Clock weight="fill" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold text-ink wrap-anywhere">
                      {sess.title || (sess.type === 'manual' ? 'Manual Study Session' : 'Study Session')}
                    </p>
                    <p className="num mt-0.5 text-sm text-ink-soft">
                      {formattedStart && formattedEnd ? `${formattedStart} – ${formattedEnd}` : 'Untimed'}
                    </p>
                    <p className="mt-2 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
                      {subject && <SubjectChip subject={subject} />}
                      <span className="eyebrow">{sess.type}</span>
                    </p>
                  </div>

                  <p className="num shrink-0 text-base font-semibold text-ink">{sess.durationMinutes} min</p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Section: Topics Completed on this Day */}
      {completedActivities.length > 0 && (
        <section aria-labelledby="day-topics-title">
          <h3 id="day-topics-title" className="display mb-2 text-xl text-ink">
            Topics Completed First Time{' '}
            <span className="count align-middle font-sans">{completedActivities.length}</span>
          </h3>
          <ul className="ledger">
            {completedActivities.map((act, idx) => (
              <li key={act.id || `comp-${idx}`} className="ledger-row items-start gap-3 py-3">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-sage" weight="fill" aria-hidden="true" />
                <p className="min-w-0 flex-1 text-sm text-ink wrap-anywhere">{act.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Section: Revisions on this Day */}
      {revisedActivities.length > 0 && (
        <section aria-labelledby="day-revisions-title">
          <h3 id="day-revisions-title" className="display mb-2 text-xl text-ink">
            Revision Events <span className="count align-middle font-sans">{revisedActivities.length}</span>
          </h3>
          <ul className="ledger">
            {revisedActivities.map((act, idx) => (
              <li key={act.id || `rev-${idx}`} className="ledger-row items-start gap-3 py-3">
                <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-gold" weight="bold" aria-hidden="true" />
                <p className="min-w-0 flex-1 text-sm text-ink wrap-anywhere">{act.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Modal>
  );
}
