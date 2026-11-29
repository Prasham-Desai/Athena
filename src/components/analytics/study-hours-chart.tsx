'use client';

import { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  format,
  parseISO,
  eachDayOfInterval,
  endOfWeek,
  endOfMonth,
  eachWeekOfInterval,
  eachMonthOfInterval,
} from 'date-fns';
import type { DailyLog } from '@/types';
import type { AggregationPeriod } from '@/lib/analytics-calculations';
import { CHART_COLORS } from '@/lib/utils';
import { SectionHeading } from '@/components/ui/section-heading';
import { SegmentedControl, type SegmentOption } from '@/components/ui/segmented-control';
import {
  AXIS_TICK,
  GRID_PROPS,
  LINE_CURSOR,
  ChartEmpty,
  ChartTooltip,
  ChartTooltipRow,
} from '@/components/analytics/analytics-ui';

interface StudyHoursChartProps {
  dailyLogs: DailyLog[];
  startDateStr: string;
  endDateStr: string;
}

const PERIOD_OPTIONS: SegmentOption<AggregationPeriod>[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

interface HoursTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number | string }>;
  label?: string | number;
}

function CustomChartTooltip({ active, payload, label }: HoursTooltipProps) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value as number;
  const h = Math.floor(value);
  const m = Math.round((value - h) * 60);

  return (
    <ChartTooltip label={label}>
      <ChartTooltipRow
        color={CHART_COLORS.rose}
        name="Study Time"
        value={`${h > 0 ? `${h}h ${m}m` : `${m}m`} (${value.toFixed(1)} hrs)`}
      />
    </ChartTooltip>
  );
}

export function StudyHoursChart({
  dailyLogs,
  startDateStr,
  endDateStr,
}: StudyHoursChartProps) {
  const [period, setPeriod] = useState<AggregationPeriod>('daily');

  // Logs Map for fast lookup
  const logsMap = useMemo(() => {
    const map = new Map<string, number>();
    dailyLogs.forEach((l) => map.set(l.date, l.studyMinutes));
    return map;
  }, [dailyLogs]);

  // Generate chart data points based on selected aggregation period
  const chartData = useMemo(() => {
    try {
      const start = parseISO(startDateStr);
      const end = parseISO(endDateStr);
      if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
        return [];
      }

      if (period === 'daily') {
        const days = eachDayOfInterval({ start, end });
        return days.map((d) => {
          const dStr = format(d, 'yyyy-MM-dd');
          const mins = logsMap.get(dStr) || 0;
          return {
            dateKey: dStr,
            label: format(d, 'MMM d'),
            hours: Number((mins / 60).toFixed(2)),
          };
        });
      }

      if (period === 'weekly') {
        const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 });
        return weeks.map((wStart) => {
          const wEnd = endOfWeek(wStart, { weekStartsOn: 1 });
          const weekDays = eachDayOfInterval({
            start: wStart < start ? start : wStart,
            end: wEnd > end ? end : wEnd,
          });

          let weekMins = 0;
          weekDays.forEach((d) => {
            const dStr = format(d, 'yyyy-MM-dd');
            weekMins += logsMap.get(dStr) || 0;
          });

          return {
            dateKey: format(wStart, 'yyyy-MM-dd'),
            label: `Wk ${format(wStart, 'w (MMM d)')}`,
            hours: Number((weekMins / 60).toFixed(2)),
          };
        });
      }

      if (period === 'monthly') {
        const months = eachMonthOfInterval({ start, end });
        return months.map((mStart) => {
          const mEnd = endOfMonth(mStart);
          const monthDays = eachDayOfInterval({
            start: mStart < start ? start : mStart,
            end: mEnd > end ? end : mEnd,
          });

          let monthMins = 0;
          monthDays.forEach((d) => {
            const dStr = format(d, 'yyyy-MM-dd');
            monthMins += logsMap.get(dStr) || 0;
          });

          return {
            dateKey: format(mStart, 'yyyy-MM'),
            label: format(mStart, 'MMM yyyy'),
            hours: Number((monthMins / 60).toFixed(2)),
          };
        });
      }

      return [];
    } catch {
      return [];
    }
  }, [startDateStr, endDateStr, period, logsMap]);

  const maxHours = useMemo(() => {
    if (!chartData.length) return 4;
    const maxVal = Math.max(...chartData.map((d) => d.hours));
    return maxVal > 0 ? Math.ceil(maxVal * 1.15) : 4;
  }, [chartData]);

  const totalPeriodHours = useMemo(() => {
    return Number(chartData.reduce((acc, d) => acc + d.hours, 0).toFixed(1));
  }, [chartData]);

  return (
    <section className="card h-full p-5 sm:p-7" aria-labelledby="analytics-hours-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <SectionHeading
          id="analytics-hours-title"
          title="Study Hours Trend"
          description="Recorded study time across the selected range"
          className="mb-0 min-w-0 grow basis-56"
        />

        {/* Aggregation Toggle */}
        <div className="min-w-0 max-w-full">
          <SegmentedControl
            value={period}
            onChange={setPeriod}
            options={PERIOD_OPTIONS}
            layoutId="analytics-hours-period"
            ariaLabel="Group study hours by"
          />
        </div>
      </div>

      <p className="mb-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="figure text-3xl text-ink">{totalPeriodHours}</span>
        <span className="text-sm font-semibold text-ink-soft">hrs total in selected range</span>
      </p>

      <div className="h-64 min-w-0 sm:h-72">
        {chartData.length === 0 ? (
          <ChartEmpty>No study records in this interval</ChartEmpty>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="analyticsHoursFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.rose} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={CHART_COLORS.rose} stopOpacity={0} />
                </linearGradient>
                {/* Spans the chart, not the line's own box, so a flat line still gets its colour. */}
                <linearGradient
                  id="analyticsHoursStroke"
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  y1="0"
                  x2="100%"
                  y2="0"
                >
                  <stop offset="0%" stopColor={CHART_COLORS.plum} />
                  <stop offset="55%" stopColor={CHART_COLORS.rose} />
                  <stop offset="100%" stopColor={CHART_COLORS.coral} />
                </linearGradient>
              </defs>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis
                dataKey="label"
                tick={AXIS_TICK}
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                minTickGap={24}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[0, maxHours]}
                tick={AXIS_TICK}
                axisLine={false}
                tickLine={false}
                width={44}
                unit="h"
              />
              <Tooltip content={<CustomChartTooltip />} cursor={LINE_CURSOR} />
              <Area
                type="monotone"
                dataKey="hours"
                name="Study Hours"
                stroke="url(#analyticsHoursStroke)"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="url(#analyticsHoursFill)"
                dot={false}
                activeDot={{ r: 6, fill: CHART_COLORS.rose, stroke: CHART_COLORS.surface, strokeWidth: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
