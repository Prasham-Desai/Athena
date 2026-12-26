'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Hourglass, Plus } from '@/components/ui/icons';
import { LoadFailed } from '@/components/shared/load-failed';
import { ProgressRing } from '@/components/shared/progress-ring';
import { SectionLoader } from '@/components/ui/loading';
import { useSettle } from '@/hooks/use-settle';
import { deadlineState, formatDue } from '@/lib/deadlines';
import { cn } from '@/lib/utils';
import { DeadlineChecklist } from './deadline-checklist';
import { DeadlineForm } from './deadline-form';
import { Countdown, DeadlineTag } from './time-left';
import { useDeadlines, useNearestDeadline } from './use-deadlines';

/** The dashboard's deadline: always the nearest one, with what is done and what is left. */
export function NearestDeadlineCard() {
  const { views, ticks, now, isLoading, hasFailed, retry } = useDeadlines();
  const { current, next, showNext } = useNearestDeadline(views, now);
  const settle = useSettle(isLoading);
  const [form, setForm] = useState({ key: 0, isOpen: false });

  if (isLoading) return <div className="card p-5 sm:p-7"><SectionLoader rows={3} /></div>;
  if (hasFailed && views.length === 0) return <LoadFailed onRetry={retry}>Your deadlines could not load.</LoadFailed>;

  if (!current) {
    return (
      <div className={cn('card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6', settle)}>
        <span className="orb tone-gold" aria-hidden="true"><Hourglass weight="duotone" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="display text-xl text-ink">No deadline set</h2>
          <p className="mt-1 text-sm text-ink-soft">Choose the topics to finish by a date, and they will wait here to be ticked off.</p>
        </div>
        <button type="button" onClick={() => setForm(({ key }) => ({ key: key + 1, isOpen: true }))} className="btn btn-outline shrink-0">
          <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
          Add deadline
        </button>
        <DeadlineForm key={form.key} open={form.isOpen} onClose={() => setForm((state) => ({ ...state, isOpen: false }))} />
      </div>
    );
  }

  const { title, deadline, due, done, total, percent, isDone } = current;
  const othersOverdue = views.filter((view) => view !== current && !view.isDone && view.total > 0 && view.due <= now).length;

  return (
    <div className={cn('card grid min-w-0 gap-x-10 gap-y-6 p-5 sm:p-7 lg:grid-cols-12', settle)}>
      <div className="min-w-0 lg:col-span-5">
        <p className="eyebrow text-gold-ink">Nearest deadline</p>
        <h2 className="display mt-2 text-2xl text-ink wrap-anywhere sm:text-[1.7rem]">{title}</h2>
        <p className="num mt-2 flex items-center gap-2 text-sm text-ink-soft">
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0">{formatDue(deadline)}</span>
        </p>
        <div className="well mt-5 flex flex-wrap items-center gap-x-5 gap-y-4 p-4 sm:p-5">
          <ProgressRing value={percent} size={92} strokeWidth={8} />
          <div className="min-w-0 flex-1 basis-40">
            {isDone ? (
              <DeadlineTag state={deadlineState(current, ticks, now)} due={due} now={now} />
            ) : (
              <Countdown due={due} now={now} className={due > now ? 'text-ink' : 'text-berry-ink'} />
            )}
            <p className="num mt-2 text-sm font-semibold text-ink-soft">{done} of {total} topics done, {total - done} left</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/deadlines" className="link-quiet">All deadlines <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
          {next && <button type="button" onClick={showNext} className="link-quiet">Show the next one <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></button>}
          {othersOverdue > 0 && <span className="num text-sm font-semibold text-berry-ink">{othersOverdue} more overdue</span>}
        </div>
      </div>
      <div className="min-w-0 border-line max-lg:border-t max-lg:pt-3 lg:col-span-7 lg:border-l lg:pl-8">
        <DeadlineChecklist key={deadline.id} view={current} isCompact />
      </div>
    </div>
  );
}
