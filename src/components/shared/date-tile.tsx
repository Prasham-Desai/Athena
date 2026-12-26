import { format, parseISO } from 'date-fns';
import { Calendar } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

/** A day on a quiet tile: month over a serif day number. */
export function DateTile({ date, muted = false }: { date: string; muted?: boolean }) {
  if (!date) {
    return (
      <div aria-hidden="true" className="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl bg-well text-ink-soft">
        <Calendar className="h-6 w-6" weight="duotone" />
      </div>
    );
  }

  const day = parseISO(date);
  return (
    <div aria-hidden="true" className="flex h-18 w-18 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl bg-well text-center">
      <span className={cn('eyebrow', !muted && 'text-gold-ink')}>{format(day, 'MMM')}</span>
      <span className={cn('figure text-3xl', muted ? 'text-ink-soft' : 'text-ink')}>{format(day, 'd')}</span>
    </div>
  );
}
