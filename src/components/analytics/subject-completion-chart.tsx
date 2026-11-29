'use client';

import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { ListFilter, LayoutGrid } from '@/components/ui/icons';
import type { SubjectAnalyticsSummary } from '@/lib/analytics-calculations';
import { subjectStyle } from '@/lib/subject-display';
import { SectionHeading } from '@/components/ui/section-heading';
import { SegmentedControl, type SegmentOption } from '@/components/ui/segmented-control';
import { SubjectSeal } from '@/components/shared/subject-glyph';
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

interface SubjectCompletionChartProps {
  summaries: SubjectAnalyticsSummary[];
}

type ViewMode = 'bars' | 'chart';

const VIEW_OPTIONS: SegmentOption<ViewMode>[] = [
  { value: 'bars', label: 'Details', icon: ListFilter },
  { value: 'chart', label: 'Chart', icon: LayoutGrid },
];

/** One bar of the chart view. */
interface CompletionDatum {
  name: string;
  fullName: string;
  completion: number;
  completedTopics: number;
  totalTopics: number;
  remainingTopics: number;
  color: string;
}

interface CompletionTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: CompletionDatum }>;
}

function CustomBarTooltip({ active, payload }: CompletionTooltipProps) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  if (!data) return null;
  return (
    <ChartTooltip label={data.fullName}>
      <ChartTooltipRow color={data.color} name="Completion" value={`${data.completion}%`} />
      <ChartTooltipRow name="Completed topics" value={`${data.completedTopics} / ${data.totalTopics}`} />
      <ChartTooltipRow name="Remaining" value={`${data.remainingTopics} topics`} />
    </ChartTooltip>
  );
}

export function SubjectCompletionChart({ summaries }: SubjectCompletionChartProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('bars');

  const chartData: CompletionDatum[] = summaries.map((s) => ({
    name: s.name.length > 18 ? s.name.slice(0, 16) + '...' : s.name,
    fullName: s.name,
    completion: s.completionPercent,
    completedTopics: s.completedTopics,
    totalTopics: s.totalTopics,
    remainingTopics: s.remainingTopics,
    color: s.color,
  }));

  return (
    <section className="card h-full p-5 sm:p-7" aria-labelledby="analytics-completion-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <SectionHeading
          id="analytics-completion-title"
          title="Subject Syllabus Completion"
          description="Unique topics completed (excluding duplicate revisions)"
          className="mb-0 min-w-0 grow basis-56"
        />

        {/* View mode toggle */}
        <div className="min-w-0 max-w-full">
          <SegmentedControl
            value={viewMode}
            onChange={setViewMode}
            options={VIEW_OPTIONS}
            layoutId="analytics-completion-view"
            ariaLabel="Completion view"
          />
        </div>
      </div>

      {summaries.length === 0 ? (
        <ChartEmpty className="h-48">No syllabus subjects available.</ChartEmpty>
      ) : viewMode === 'bars' ? (
        /* Rich Detailed Progress Bars */
        <ul className="ledger">
          {summaries.map((s) => (
            <li key={s.subjectId} style={subjectStyle(s.color)} className="ledger-row group items-start gap-3.5">
              <SubjectSeal icon={null} color={s.color} name={s.name} size="sm" className="mt-0.5" />

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 text-base font-semibold leading-snug text-ink wrap-anywhere">{s.name}</p>
                  <p className="figure shrink-0 text-2xl text-ink">
                    {s.completionPercent}
                    <span className="text-sm text-ink-soft">%</span>
                  </p>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {/* Progress bar track */}
                  <div className="meter min-w-16 flex-1">
                    <div className="meter-fill meter-fill-subject" style={{ width: `${s.completionPercent}%` }} />
                  </div>
                  <p className="num shrink-0 text-xs font-semibold text-ink-soft">
                    {s.completedTopics} / {s.totalTopics} ({s.remainingTopics} left)
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        /* Recharts Vertical Bar Chart */
        <>
          {/* Many subjects: the chart keeps a readable bar width and scrolls inside the card. */}
          <div className="min-w-0 overflow-x-auto">
            <div className="h-64 sm:h-72" style={{ minWidth: `${chartData.length * 3.75}rem` }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 12, right: 12, left: 24, bottom: 0 }}>
                  <CartesianGrid {...GRID_PROPS} />
                  <XAxis
                    dataKey="name"
                    tick={AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                    height={76}
                    angle={-30}
                    textAnchor="end"
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                    width={44}
                    unit="%"
                  />
                  <Tooltip content={<CustomBarTooltip />} cursor={BAR_CURSOR} />
                  <Bar dataKey="completion" name="Completion %" radius={BAR_RADIUS} maxBarSize={48}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <ChartLegend
            items={chartData.map((entry) => ({ label: entry.fullName, color: entry.color }))}
            ariaLabel="Subjects"
            className="mt-4"
          />
        </>
      )}
    </section>
  );
}
