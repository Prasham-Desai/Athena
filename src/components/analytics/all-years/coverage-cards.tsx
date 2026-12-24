import { format, parseISO } from 'date-fns';
import type { Overview } from '@/types/insights';
import { cn, formatCount } from '@/lib/utils';
import { SectionHeading } from '@/components/ui/section-heading';

interface MeterRow {
  label: string;
  value: string;
  percent: number;
}

function MeterRows({ rows }: { rows: MeterRow[] }) {
  return (
    <ul className="space-y-5">
      {rows.map((row) => (
        <li key={row.label}>
          <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <span className="font-semibold text-ink">{row.label}</span>
            <span className="num text-sm font-semibold text-ink-soft">{row.value}</span>
          </p>
          <div className="meter meter-lg mt-2">
            <div className="meter-fill meter-fill-tone animate-grow" style={{ width: `${row.percent}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** How much of each priority is done, across every year. */
export function PriorityCoverage({ importance }: Pick<Overview, 'importance'>) {
  return (
    <section className="card tone-rose h-full p-5 sm:p-7" aria-labelledby="analytics-priority-title">
      <SectionHeading id="analytics-priority-title" title="Topics by Priority" description="How many of each are done, in every year" />
      <MeterRows
        rows={importance.map(({ label, total, done }) => ({
          label,
          value: `${formatCount(done)} of ${formatCount(total)}`,
          percent: total > 0 ? (done / total) * 100 : 0,
        }))}
      />
    </section>
  );
}

const DEPTHS = ['Not yet revised', 'Revised once', 'Revised twice', 'Three times or more'];

/** How often finished topics have been revised, and how many are waiting. */
export function RevisionDepth({ revisionDepth, due, oldestDue }: { revisionDepth: Overview['revisionDepth']; due: number; oldestDue: string | null }) {
  const finished = revisionDepth.reduce((sum, n) => sum + n, 0);
  return (
    <section className={cn('card tone-gold h-full p-5 sm:p-7')} aria-labelledby="analytics-depth-title">
      <SectionHeading
        id="analytics-depth-title"
        title="How Often You've Revised"
        description={`Your ${formatCount(finished)} finished topics, by times revised`}
      />
      <MeterRows
        rows={DEPTHS.map((label, times) => ({
          label,
          value: `${formatCount(revisionDepth[times])} ${revisionDepth[times] === 1 ? 'topic' : 'topics'}`,
          percent: finished > 0 ? (revisionDepth[times] / finished) * 100 : 0,
        }))}
      />
      {due > 0 && (
        <p className="mt-6 border-t border-line pt-4 text-sm text-ink-soft">
          <strong className="num font-semibold text-ink">{formatCount(due)}</strong> {due === 1 ? 'topic is' : 'topics are'} due for revision now
          {oldestDue && <>, the earliest since {format(parseISO(oldestDue), 'd MMMM yyyy')}</>}.
        </p>
      )}
    </section>
  );
}
