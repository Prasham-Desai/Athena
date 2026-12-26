'use client';

import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Clock, Edit2, Hourglass, Trash2 } from '@/components/ui/icons';
import { DateTile } from '@/components/shared/date-tile';
import { deadlineState, formatDue, type DeadlineView } from '@/lib/deadlines';
import type { DeadlineTick } from '@/types/deadlines';
import { cn } from '@/lib/utils';
import { DeadlineChecklist } from './deadline-checklist';
import { Countdown, DeadlineTag } from './time-left';

interface DeadlineCardProps {
  view: DeadlineView;
  ticks: Record<string, DeadlineTick>;
  now: number;
  onEdit: () => void;
  onDelete: () => void;
}

/** The nearest deadline: its countdown on the brand's jewel card, with the whole checklist beside it. */
export function FeaturedDeadline({ view, ticks, now, onEdit, onDelete }: DeadlineCardProps) {
  const titleId = useId();
  const { title, deadline, due, done, total, percent, isDone } = view;
  const isOverdue = !isDone && due <= now;

  return (
    <article aria-labelledby={titleId} className="grid items-start gap-4 sm:gap-5 lg:grid-cols-12">
      <div className="card-jewel flex min-w-0 flex-col p-6 sm:p-8 lg:sticky lg:top-28 lg:col-span-5">
        <p className="eyebrow flex items-center gap-2 text-white/80">
          <Hourglass className="h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
          {isDone ? 'Finished' : isOverdue ? 'Overdue' : 'Next up'}
        </p>
        {isDone ? (
          <p className="figure mt-7 text-5xl text-white">All done</p>
        ) : (
          <Countdown due={due} now={now} className="mt-7 text-white" />
        )}

        <h3 id={titleId} className="display mt-5 text-2xl text-white wrap-anywhere sm:text-3xl">{title}</h3>
        <p className="num mt-2.5 flex items-center gap-2 text-base text-white/80">
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0">{formatDue(deadline)}</span>
        </p>

        <div className="mt-7">
          <p className="num flex items-baseline justify-between gap-3 text-sm font-semibold text-white">
            <span>{done} of {total} topics done</span>
            <span>{percent}%</span>
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
            <div className="h-full rounded-full bg-white transition-[width] duration-700 ease-out" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <div className="mt-auto flex flex-wrap gap-2.5 pt-8">
          <button type="button" onClick={onEdit} className="btn btn-white" aria-label={`Edit ${title}`}>
            <Edit2 className="h-4 w-4" aria-hidden="true" />
            Edit
          </button>
          <button type="button" onClick={onDelete} className="btn btn-glass" aria-label={`Delete ${title}`}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>

      <div className="card min-w-0 p-5 sm:p-7 lg:col-span-7">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h4 className="display text-xl text-ink">What has to be finished</h4>
          {isDone && <DeadlineTag state={deadlineState(view, ticks, now)} due={due} now={now} />}
        </div>
        <DeadlineChecklist view={view} />
      </div>
    </article>
  );
}

/** Any other deadline: one card that opens to its checklist. */
export function DeadlineCard({ view, ticks, now, onEdit, onDelete }: DeadlineCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();
  const panelId = useId();
  const { title, deadline, done, total, percent, isDone, due } = view;

  return (
    <article aria-labelledby={titleId} className="card p-5 sm:p-7">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3 sm:gap-x-5">
        <DateTile date={deadline.dueDate} muted={isDone} />
        <div className="order-3 w-full min-w-0 sm:order-2 sm:w-auto sm:flex-1">
          <h3 id={titleId} className={cn('display text-xl wrap-anywhere', isDone ? 'text-ink-soft' : 'text-ink')}>{title}</h3>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <DeadlineTag state={deadlineState(view, ticks, now)} due={due} now={now} />
            <span className="tag tag-neutral num">{done} of {total} done</span>
          </div>
          <p className="num mt-2.5 flex items-center gap-2 text-sm text-ink-soft">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">{formatDue(deadline)}</span>
          </p>
        </div>
        <div className="order-2 ml-auto flex shrink-0 items-center gap-1 sm:order-3">
          <button type="button" onClick={onEdit} className="btn btn-ghost btn-icon btn-sm" title="Edit deadline" aria-label={`Edit ${title}`}>
            <Edit2 className="h-4 w-4" />
          </button>
          <button type="button" onClick={onDelete} className="btn btn-ghost btn-icon btn-sm hover:text-berry-ink" title="Delete deadline" aria-label={`Delete ${title}`}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className={cn('meter mt-5', isDone && 'tone-sage')} aria-hidden="true">
        <div className={cn('meter-fill', isDone && 'meter-fill-tone')} style={{ width: `${percent}%` }} />
      </div>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className="-mb-2 mt-2 flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-bold text-ink-soft transition-colors hover:text-ink"
      >
        {isOpen ? 'Hide topics' : 'Show topics'}
        <ChevronDown aria-hidden="true" className={cn('h-4 w-4 shrink-0 transition-transform duration-300 ease-out', isOpen && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="-mx-1 overflow-hidden px-1"
          >
            <div className="pt-3"><DeadlineChecklist view={view} /></div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
