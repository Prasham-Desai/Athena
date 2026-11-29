'use client';

import { Clock, BookOpen, RotateCcw, TrendingUp } from '@/components/ui/icons';
import { StatCard } from '@/components/shared/stat-card';

interface AnalyticsKPICardsProps {
  totalHours: number;
  topicsCompleted: number;
  revisionsDone: number;
  avgHoursPerCalendarDay: number;
  avgHoursPerActiveDay: number;
  activeDaysCount: number;
  totalCalendarDays: number;
  prevPeriodComparison?: {
    hoursPercentChange: number | null;
    topicsPercentChange: number | null;
    revisionsPercentChange: number | null;
  };
}

export function AnalyticsKPICards({
  totalHours,
  topicsCompleted,
  revisionsDone,
  avgHoursPerCalendarDay,
  avgHoursPerActiveDay,
  activeDaysCount,
  totalCalendarDays,
  prevPeriodComparison,
}: AnalyticsKPICardsProps) {
  // Change against the previous period of the same length, as an arrow and a percentage.
  const describeTrend = (pct: number | null | undefined) => {
    if (pct === null || pct === undefined || isNaN(pct)) return null;
    const isPositive = pct >= 0;
    return `${isPositive ? '↑' : '↓'} ${Math.abs(pct)}% vs previous period`;
  };

  const withTrend = (text: string, pct: number | null | undefined) => {
    const trend = describeTrend(pct);
    return trend ? `${text} · ${trend}` : text;
  };

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
      {/* 1. Total Study Hours */}
      <StatCard
        title="Total Study Hours"
        value={totalHours.toFixed(1)}
        subtitle={withTrend(
          `${activeDaysCount} active ${activeDaysCount === 1 ? 'day' : 'days'}`,
          prevPeriodComparison?.hoursPercentChange
        )}
        icon={Clock}
        tone="rose"
      />

      {/* 2. Topics Completed */}
      <StatCard
        title="Topics Completed"
        value={topicsCompleted}
        subtitle={withTrend('First-time completed', prevPeriodComparison?.topicsPercentChange)}
        icon={BookOpen}
        tone="sage"
      />

      {/* 3. Revisions Done */}
      <StatCard
        title="Revisions Done"
        value={revisionsDone}
        subtitle={withTrend('Active recall events', prevPeriodComparison?.revisionsPercentChange)}
        icon={RotateCcw}
        tone="gold"
      />

      {/* 4. Average Daily Hours (Active Day & Calendar Day) */}
      <StatCard
        title="Avg Hours / Active Day"
        value={avgHoursPerActiveDay.toFixed(1)}
        subtitle={`${avgHoursPerCalendarDay.toFixed(1)}h / calendar day · ${totalCalendarDays} days span`}
        icon={TrendingUp}
        tone="iris"
      />
    </div>
  );
}
