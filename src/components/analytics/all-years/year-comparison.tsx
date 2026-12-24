import type { YearOverview } from '@/types/insights';
import { formatDurationHuman } from '@/lib/study-analytics';
import { CHART_COLORS, cn, formatCount } from '@/lib/utils';
import { SectionHeading } from '@/components/ui/section-heading';
import { ChartLegend } from '@/components/analytics/analytics-ui';

const STAGES = [
  { key: 'revised', label: 'Revised', color: CHART_COLORS.gold, fill: 'bg-gold' },
  { key: 'completed', label: 'Completed', color: CHART_COLORS.sage, fill: 'bg-sage' },
  { key: 'inProgress', label: 'In progress', color: CHART_COLORS.iris, fill: 'bg-iris' },
] as const;

/** The academic years side by side: how far each syllabus is, and the work behind it. */
export function YearComparison({ years }: { years: YearOverview[] }) {
  return (
    <section className="card h-full p-5 sm:p-7" aria-labelledby="analytics-years-title">
      <SectionHeading id="analytics-years-title" title="Year by Year" description="Syllabus covered, and the study behind it" />
      <ChartLegend items={STAGES.map(({ label, color }) => ({ label, color }))} ariaLabel="Topic stages" className="mb-2" />

      <ul className="ledger">
        {years.map((year) => {
          const done = year.revised + year.completed;
          const started = done + year.inProgress;
          const facts = [
            ['Studied', formatDurationHuman(year.studyMinutes)],
            ['Revisions', formatCount(year.revisions)],
            ['Revisions due', formatCount(year.due)],
            ['Tasks done', `${formatCount(year.tasksDone)} of ${formatCount(year.tasks)}`],
          ];
          return (
            <li key={year.id} className="py-5">
              <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="display text-xl text-ink">{year.name}</h3>
                  <p className="num mt-0.5 text-sm text-ink-soft">
                    {formatCount(done)} of {formatCount(year.topics)} topics done
                  </p>
                </div>
                <p className="figure shrink-0 text-3xl text-ink">
                  {/* Rounded down, so 100% always means every topic */}
                  {year.topics > 0 ? Math.floor((done / year.topics) * 100) : 0}
                  <span className="text-base text-ink-soft">%</span>
                </p>
              </div>

              <div className="meter meter-lg mt-3">
                <div className="animate-grow flex h-full gap-0.5">
                  {STAGES.map(({ key, label, fill }) =>
                    year[key] > 0 ? (
                      <span
                        key={key}
                        title={`${label}: ${formatCount(year[key])}`}
                        className={cn('h-full basis-0', fill)}
                        style={{ flexGrow: year[key] }}
                      />
                    ) : null,
                  )}
                  <span className="basis-0" style={{ flexGrow: Math.max(year.topics - started, 0) }} />
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
                {facts.map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-xs font-semibold text-ink-soft">{label}</dt>
                    <dd className="num mt-0.5 text-base font-semibold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
