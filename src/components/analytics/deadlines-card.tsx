'use client';

import Link from 'next/link';
import { ArrowRight } from '@/components/ui/icons';
import { ChartEmpty } from '@/components/analytics/analytics-ui';
import { DeadlineTag } from '@/components/deadlines/time-left';
import { useDeadlines } from '@/components/deadlines/use-deadlines';
import { LoadFailed } from '@/components/shared/load-failed';
import { SectionLoader } from '@/components/ui/loading';
import { SectionHeading } from '@/components/ui/section-heading';
import { deadlineState, formatDue, type DeadlineState } from '@/lib/deadlines';
import { cn } from '@/lib/utils';

const ROWS = 6;

const COUNTS: { label: string; states: DeadlineState[]; dot: string }[] = [
  { label: 'Finished on time', states: ['on-time', 'finished'], dot: 'bg-sage' },
  { label: 'Finished late', states: ['late'], dot: 'bg-gold' },
  { label: 'Overdue', states: ['overdue'], dot: 'bg-berry' },
  { label: 'Still open', states: ['open'], dot: 'bg-iris' },
];

/** How the open year's deadlines went: met, missed or still to come, and how far along each one is. */
export function DeadlinesCard() {
  const { views, ticks, now, isLoading, hasFailed, retry } = useDeadlines();
  const entries = views.filter((view) => view.total > 0).map((view) => ({ view, state: deadlineState(view, ticks, now) }));
  // What is still to do comes first, soonest at the top; then the rest, newest first.
  const isUnfinished = (state: DeadlineState) => state === 'open' || state === 'overdue';
  const rows = [
    ...entries.filter(({ state }) => isUnfinished(state)).sort((a, b) => a.view.due - b.view.due),
    ...entries.filter(({ state }) => !isUnfinished(state)).sort((a, b) => b.view.due - a.view.due),
  ].slice(0, ROWS);

  return (
    <section className="card min-w-0 p-5 sm:p-7" aria-labelledby="analytics-deadlines-title">
      <SectionHeading
        id="analytics-deadlines-title"
        title="Deadlines"
        description="Every deadline of this year, and how much of each is done"
        action={<Link href="/deadlines" className="link-quiet">All deadlines <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>}
      />
      {isLoading ? (
        <SectionLoader rows={3} />
      ) : hasFailed && views.length === 0 ? (
        <LoadFailed onRetry={retry}>Your deadlines could not load.</LoadFailed>
      ) : entries.length === 0 ? (
        <ChartEmpty className="h-40">No deadlines set this year yet</ChartEmpty>
      ) : (
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12">
          <dl className="grid min-w-0 auto-rows-fr grid-cols-2 gap-2.5 lg:col-span-4 lg:self-start">
            {COUNTS.map(({ label, states, dot }) => (
              <div key={label} className="well flex flex-col-reverse justify-end px-4 py-3.5">
                <dt className="mt-1 flex items-center gap-2 text-sm font-semibold text-ink-soft">
                  <span className={cn('h-2 w-2 shrink-0 rounded-full', dot)} aria-hidden="true" />
                  {label}
                </dt>
                <dd className="figure text-3xl text-ink">{entries.filter(({ state }) => states.includes(state)).length}</dd>
              </div>
            ))}
          </dl>
          <ul className="ledger min-w-0 lg:col-span-8">
            {rows.map(({ view, state }) => (
              <li key={view.deadline.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div className="min-w-0 flex-1 basis-60">
                    <p className="font-semibold text-ink wrap-anywhere">{view.title}</p>
                    <p className="num mt-0.5 text-sm text-ink-soft">{formatDue(view.deadline)} · {view.done} of {view.total} topics done</p>
                  </div>
                  <DeadlineTag state={state} due={view.due} now={now} />
                </div>
                <div className={cn('meter mt-2.5', view.isDone && 'tone-sage')} aria-hidden="true">
                  <div className={cn('meter-fill', view.isDone && 'meter-fill-tone')} style={{ width: `${view.percent}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
