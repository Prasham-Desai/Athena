'use client';

import { format, parseISO } from 'date-fns';
import type { VisitSummary } from '@/types/insights';
import { useApi } from '@/hooks/use-api';
import { useSettle } from '@/hooks/use-settle';
import { CHART_COLORS, cn, formatCount } from '@/lib/utils';
import { VISIT_DEVICES, VISIT_PAGES } from '@/lib/visits';
import { BarChart3, CalendarDays, Clock, LayoutGrid } from '@/components/ui/icons';
import { ChartLoader, StatRowLoader } from '@/components/ui/loading';
import { Reveal } from '@/components/ui/reveal';
import { SectionHeading } from '@/components/ui/section-heading';
import { EmptyState } from '@/components/shared/empty-state';
import { LoadFailed } from '@/components/shared/load-failed';
import { StatCard } from '@/components/shared/stat-card';
import { BarPlot, hourData } from '@/components/analytics/bar-plot';

const visitCount = (visits: number) => `${formatCount(visits)} ${visits === 1 ? 'visit' : 'visits'}`;

function Shares({ rows }: { rows: { label: string; visits: number }[] }) {
  const all = rows.reduce((sum, row) => sum + row.visits, 0);
  return (
    <ul className="space-y-4">
      {rows.map((row) => (
        <li key={row.label}>
          <p className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 font-semibold text-ink">{row.label}</span>
            <span className="num shrink-0 text-sm font-semibold text-ink-soft">{formatCount(row.visits)}</span>
          </p>
          <div className="meter mt-2">
            <div className="meter-fill meter-fill-tone animate-grow" style={{ width: `${(row.visits / all) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Which of Athena's pages are opened, how often and when. */
export function TrafficView() {
  const { data, failed, isLoading, retry } = useApi<VisitSummary | null>('/api/visits');
  const settle = useSettle(isLoading);

  if (failed) return <LoadFailed onRetry={retry}>The visit figures could not load.</LoadFailed>;
  if (data === undefined) {
    return (
      <div className="space-y-6 sm:space-y-8">
        <StatRowLoader />
        <ChartLoader />
      </div>
    );
  }
  if (data === null) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Visits aren't counted yet"
        description="Your database has no place to keep them yet. Counting starts once that is added; earlier visits were never recorded."
      />
    );
  }
  if (data.total === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No visits yet"
        description="Counting is on. Pages you open on the live site while logged in will show up here."
      />
    );
  }

  const last = (days: number) => data.days.slice(-days).reduce((sum, day) => sum + day.visits, 0);
  const topPage = data.pages[0];
  const nameOf = (page: string) => VISIT_PAGES[page as keyof typeof VISIT_PAGES] ?? page;

  return (
    <div className={cn('space-y-6 sm:space-y-8', settle)}>
      <Reveal>
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          <StatCard title="Visits Today" value={formatCount(last(1))} subtitle="Pages opened" icon={Clock} tone="rose" />
          <StatCard title="Last 7 Days" value={formatCount(last(7))} subtitle="Pages opened" icon={CalendarDays} tone="iris" />
          <StatCard
            title="All Visits"
            value={formatCount(data.total)}
            subtitle={data.since ? `Since ${format(parseISO(data.since), 'd MMM yyyy')}` : undefined}
            icon={BarChart3}
            tone="sage"
          />
          <StatCard
            title="Most Opened"
            value={topPage ? nameOf(topPage.page) : '—'}
            subtitle={topPage ? `${visitCount(topPage.visits)} in 30 days` : 'Nothing in 30 days'}
            icon={LayoutGrid}
            tone="gold"
          />
        </div>
      </Reveal>

      <Reveal className="min-w-0">
        <section className="card p-5 sm:p-7" aria-labelledby="traffic-days-title">
          <SectionHeading id="traffic-days-title" title="Visits by Day" description="The last 30 days, on the live site while logged in" />
          <BarPlot
            data={data.days.map(({ date, visits }) => ({
              label: format(parseISO(date), 'd MMM'),
              title: format(parseISO(date), 'EEEE, d MMMM'),
              value: visits,
            }))}
            name="Visits"
            format={formatCount}
          />
        </section>
      </Reveal>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-6">
        <Reveal className="min-w-0 lg:col-span-5">
          <section className="card tone-rose h-full p-5 sm:p-7" aria-labelledby="traffic-pages-title">
            <SectionHeading id="traffic-pages-title" title="Pages" description="What you open most, in 30 days" />
            <Shares rows={data.pages.map(({ page, visits }) => ({ label: nameOf(page), visits }))} />
          </section>
        </Reveal>
        <Reveal className="min-w-0 lg:col-span-7" delay={0.08}>
          <section className="card tone-iris h-full p-5 sm:p-7" aria-labelledby="traffic-hours-title">
            <SectionHeading id="traffic-hours-title" title="Time of Day and Devices" description="When you open Athena, and on what" />
            <BarPlot data={hourData(data.hours)} name="Visits" format={formatCount} color={CHART_COLORS.iris} />
            <div className="mt-6 border-t border-line pt-5">
              <Shares rows={data.devices.map(({ device, visits }) => ({ label: VISIT_DEVICES[device], visits }))} />
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
