import { CheckCircle2, Clock, TriangleAlert } from '@/components/ui/icons';
import { timeLeftLabel, timeParts, type DeadlineState } from '@/lib/deadlines';
import { cn } from '@/lib/utils';

const DAY_MS = 86_400_000;

/** The time left as large figures: "2 days 4 hours left". The colour comes from the parent. */
export function Countdown({ due, now, className }: { due: number; now: number; className?: string }) {
  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2 gap-y-1', className)}>
      {timeParts(due - now).map(({ value, unit }, index) => (
        <span key={unit} className="inline-flex items-baseline gap-1.5">
          <span className={cn('figure', index === 0 ? 'text-5xl' : 'text-3xl')}>{value}</span>
          <span className="text-base font-semibold opacity-80">{unit}</span>
        </span>
      ))}
      <span className="text-base font-semibold opacity-80">{due > now ? 'left' : 'overdue'}</span>
    </p>
  );
}

const FINISHED = {
  'on-time': { tone: 'tag-sage', label: 'Finished on time' },
  late: { tone: 'tag-gold', label: 'Finished late' },
  finished: { tone: 'tag-sage', label: 'Finished' },
};

/** How a deadline stands, in words, with its own icon and colour. */
export function DeadlineTag({ state, due, now }: { state: DeadlineState; due: number; now: number }) {
  if (state === 'open' || state === 'overdue') {
    const Icon = state === 'open' ? Clock : TriangleAlert;
    return (
      <span className={cn('tag num', state === 'open' && due - now > DAY_MS ? 'tag-gold' : 'tag-berry')}>
        <Icon weight="fill" aria-hidden="true" />
        {timeLeftLabel(due, now)}
      </span>
    );
  }
  return (
    <span className={cn('tag', FINISHED[state].tone)}>
      <CheckCircle2 weight="fill" aria-hidden="true" />
      {FINISHED[state].label}
    </span>
  );
}
