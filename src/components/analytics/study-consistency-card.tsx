'use client';

import { useMemo } from 'react';
import { Flame, Trophy, CalendarCheck2, Activity, type IconType } from '@/components/ui/icons';
import { format, parseISO, subDays } from 'date-fns';
import type { StreakStats } from '@/lib/analytics-calculations';
import type { DailyLog } from '@/types';
import { cn, getToday, type Tone } from '@/lib/utils';
import { SectionHeading } from '@/components/ui/section-heading';
import { ProgressRing } from '@/components/shared/progress-ring';

interface StudyConsistencyCardProps {
  stats: StreakStats;
  dailyLogs: DailyLog[];
}

interface ConsistencyStat {
  label: string;
  value: number;
  unit: string;
  note: string;
  icon: IconType;
  tone: Tone;
  /** Streak figures are set in gold. */
  streak?: boolean;
}

export function StudyConsistencyCard({ stats, dailyLogs }: StudyConsistencyCardProps) {
  // Generate last 14 days activity pills
  const recentDays = useMemo(() => {
    const today = parseISO(getToday());
    const activeDates = new Set(
      dailyLogs.filter((l) => l.studyMinutes > 0 || l.topicsCompleted > 0).map((l) => l.date)
    );

    const days = [];
    for (let i = 13; i >= 0; i--) {
      const d = subDays(today, i);
      const dStr = format(d, 'yyyy-MM-dd');
      const dayShort = format(d, 'EEE');
      const dateNum = format(d, 'd');
      const isActive = activeDates.has(dStr);
      days.push({
        dateStr: dStr,
        dayShort,
        dateNum,
        isActive,
      });
    }
    return days;
  }, [dailyLogs]);

  const consistencyStats: ConsistencyStat[] = [
    {
      label: 'Current Streak',
      value: stats.currentStreak,
      unit: 'days',
      note: stats.currentStreak > 0 ? 'Active momentum' : 'Ready to start',
      icon: Flame,
      tone: 'gold',
      streak: true,
    },
    {
      label: 'Longest Streak',
      value: stats.longestStreak,
      unit: 'days',
      note: 'Personal best',
      icon: Trophy,
      tone: 'gold',
      streak: true,
    },
    {
      label: 'Active Days',
      value: stats.totalActiveDays,
      unit: 'days',
      note: 'Recorded study days',
      icon: CalendarCheck2,
      tone: 'sage',
    },
    {
      label: 'Cadence',
      value: stats.studyDayFrequency,
      unit: 'days/wk',
      note: 'Average weekly frequency',
      icon: Activity,
      tone: 'iris',
    },
  ];

  return (
    <section className="card h-full p-5 sm:p-7" aria-labelledby="analytics-consistency-title">
      <SectionHeading
        id="analytics-consistency-title"
        title="Study Consistency & Streaks"
        description="Habit durability, streaks, and study cadence"
      />

      {/* Consistency dial and primary figures */}
      <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-6">
        <div className="flex shrink-0 flex-col items-center gap-2.5">
          <ProgressRing value={stats.consistencyRate} size={132} strokeWidth={11} />
          <p className="eyebrow">Consistency</p>
        </div>

        <dl className="grid min-w-0 flex-1 basis-56 grid-cols-2 gap-x-5 gap-y-5">
          {consistencyStats.map((item) => (
            <div key={item.label} className={cn('min-w-0', `tone-${item.tone}`)}>
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                <item.icon className="h-4 w-4 shrink-0 text-tone" weight="fill" aria-hidden="true" />
                <span className="min-w-0">{item.label}</span>
              </dt>
              <dd className="mt-1">
                <span className="flex flex-wrap items-baseline gap-x-1.5">
                  <span className={cn('figure text-3xl', item.streak ? 'text-gold-ink' : 'text-ink')}>{item.value}</span>
                  <span className="text-sm text-ink-soft">{item.unit}</span>
                </span>
                <span className="mt-0.5 block text-xs text-ink-soft">{item.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Recent 14-day Activity Strip */}
      <div className="@container mt-6 border-t border-line pt-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 className="eyebrow">Recent 14-Day Cadence</h3>
          <p className="text-xs text-ink-soft">Today on right</p>
        </div>
        <ol className="grid grid-cols-7 gap-x-1.5 gap-y-2.5 @md:grid-cols-14">
          {recentDays.map((day) => (
            <li
              key={day.dateStr}
              title={`${day.dateStr}: ${day.isActive ? 'Active study day' : 'Rest day'}`}
              className="flex min-w-0 flex-col items-center gap-1"
            >
              <span
                className={cn(
                  'num flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-xs font-bold',
                  day.isActive ? 'bg-brand' : 'bg-well text-ink-soft'
                )}
              >
                {day.dateNum}
              </span>
              <span aria-hidden="true" className="text-2xs font-semibold text-ink-soft">
                {day.dayShort[0]}
              </span>
              <span className="sr-only">{day.isActive ? 'Active study day' : 'Rest day'}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
