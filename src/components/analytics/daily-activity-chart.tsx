'use client';

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  BarStack,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format, parseISO, eachDayOfInterval } from 'date-fns';
import type { DailyLog } from '@/types';
import { CHART_COLORS } from '@/lib/utils';
import { SectionHeading } from '@/components/ui/section-heading';
import {
  AXIS_TICK,
  BAR_CURSOR,
  BAR_RADIUS,
  GRID_PROPS,
  ChartEmpty,
  ChartLegend,
  ChartTooltip,
  ChartTooltipRow,
} from '@/components/analytics/analytics-ui';

interface DailyActivityChartProps {
  dailyLogs: DailyLog[];
  startDateStr: string;
  endDateStr: string;
}

/** Stack order, bottom to top. */
const SERIES = [
  { key: 'Topics', color: CHART_COLORS.plum },
  { key: 'Tasks', color: CHART_COLORS.rose },
  { key: 'Revisions', color: CHART_COLORS.gold },
] as const;

const LEGEND_ITEMS = SERIES.map((s) => ({ label: s.key, color: s.color }));

interface ActivityTooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string | number; value?: number | string; color?: string }>;
  label?: string | number;
}

function CustomActivityTooltip({ active, payload, label }: ActivityTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <ChartTooltip label={label}>
      {payload.map((p, i) => (
        <ChartTooltipRow key={i} color={p.color} name={p.name} value={p.value} />
      ))}
    </ChartTooltip>
  );
}

export function DailyActivityChart({
  dailyLogs,
  startDateStr,
  endDateStr,
}: DailyActivityChartProps) {
  const logsMap = useMemo(() => {
    const map = new Map<string, DailyLog>();
    dailyLogs.forEach((l) => map.set(l.date, l));
    return map;
  }, [dailyLogs]);

  const chartData = useMemo(() => {
    try {
      const start = parseISO(startDateStr);
      const end = parseISO(endDateStr);
      if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) return [];

      const days = eachDayOfInterval({ start, end });
      return days.map((d) => {
        const dStr = format(d, 'yyyy-MM-dd');
        const log = logsMap.get(dStr);
        return {
          date: format(d, 'MMM d'),
          Topics: log?.topicsCompleted || 0,
          Tasks: log?.tasksCompleted || 0,
          Revisions: log?.revisionsCompleted || 0,
        };
      });
    } catch {
      return [];
    }
  }, [startDateStr, endDateStr, logsMap]);

  return (
    <section className="card h-full p-5 sm:p-7" aria-labelledby="analytics-activity-title">
      <SectionHeading
        id="analytics-activity-title"
        title="Daily Academic Activity"
        description="Topics completed, tasks finished, and revisions conducted"
      />

      <ChartLegend items={LEGEND_ITEMS} ariaLabel="Activity types" className="mb-4" />

      <div className="h-64 min-w-0 sm:h-72">
        {chartData.length === 0 ? (
          <ChartEmpty>No activity records in this interval</ChartEmpty>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis
                dataKey="date"
                tick={AXIS_TICK}
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                minTickGap={24}
                interval="preserveStartEnd"
              />
              <YAxis
                allowDecimals={false}
                tick={AXIS_TICK}
                axisLine={false}
                tickLine={false}
                width={36}
              />
              <Tooltip content={<CustomActivityTooltip />} cursor={BAR_CURSOR} />
              {/* The whole stack shares one rounded top, whichever series ends it. */}
              <BarStack stackId="a" radius={BAR_RADIUS}>
                {SERIES.map((s) => (
                  <Bar key={s.key} dataKey={s.key} fill={s.color} maxBarSize={32} />
                ))}
              </BarStack>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
