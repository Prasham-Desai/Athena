'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from '@/components/ui/icons';
import { Modal } from '@/components/ui/modal';
import { formatDue } from '@/lib/deadlines';
import { markReminderShown, wasReminderShown } from '@/lib/deadline-reminder';
import { isLoaderShowing } from '@/lib/loader-presence';
import { DeadlineChecklist } from './deadline-checklist';
import { Countdown } from './time-left';
import { useDeadlines, useNearestDeadline } from './use-deadlines';

const CHECK_MS = 400;

/** After logging in, or opening the site afresh: the nearest deadline, what is left of it and what is done. */
export function DeadlineReminder() {
  const { views, now, isLoading } = useDeadlines();
  const { current } = useNearestDeadline(views, now);
  const [phase, setPhase] = useState<'waiting' | 'open' | 'closed'>('waiting');
  const hasDeadline = current !== undefined;

  useEffect(() => {
    if (phase !== 'waiting' || isLoading) return;
    const timer = setInterval(() => {
      // Wait for the page to be there, and never open over another dialog.
      if (isLoaderShowing() || document.querySelector('[role="dialog"]')) return;
      const isDue = hasDeadline && !wasReminderShown() && localStorage.getItem('athena-tutorial-seen') !== null;
      markReminderShown();
      setPhase(isDue ? 'open' : 'closed');
    }, CHECK_MS);
    return () => clearInterval(timer);
  }, [phase, isLoading, hasDeadline]);

  if (!current || phase === 'waiting') return null;
  const { title, deadline, due, done, total, percent, isDone } = current;
  const close = () => setPhase('closed');

  return (
    <Modal
      open={phase === 'open'}
      onClose={close}
      eyebrow={due > now ? 'Your nearest deadline' : 'Overdue'}
      title={title}
      description={<span className="num">{formatDue(deadline)}</span>}
      footer={
        <>
          <Link href="/deadlines" onClick={close} className="btn btn-outline">
            All deadlines
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button type="button" onClick={close} className="btn btn-primary">Close</button>
        </>
      }
    >
      <div className="well p-4 sm:p-5">
        {isDone ? (
          <p className="figure text-4xl text-sage-ink">All done</p>
        ) : (
          <Countdown due={due} now={now} className={due > now ? 'text-ink' : 'text-berry-ink'} />
        )}
        <div className="meter mt-3" aria-hidden="true"><div className="meter-fill" style={{ width: `${percent}%` }} /></div>
        <p className="num mt-2.5 flex flex-wrap justify-between gap-x-4 text-sm font-semibold text-ink-soft">
          <span>{total - done} left</span>
          <span className="text-sage-ink">{done} done</span>
        </p>
      </div>
      <div className="mt-3"><DeadlineChecklist key={deadline.id} view={current} isCompact /></div>
    </Modal>
  );
}
