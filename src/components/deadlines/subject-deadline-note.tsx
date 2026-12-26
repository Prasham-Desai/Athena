'use client';

import Link from 'next/link';
import { ArrowRight, Hourglass } from '@/components/ui/icons';
import { formatDue, nearestDeadline, timeLeftLabel } from '@/lib/deadlines';
import { cn } from '@/lib/utils';
import { useDeadlines } from './use-deadlines';

/** On a subject's page: its topics that are due, when an open deadline includes any. */
export function SubjectDeadlineNote({ subjectId }: { subjectId: string }) {
  const { views, now } = useDeadlines();
  const mine = views.filter((view) => !view.isDone && view.tree.some((node) => node.id === `subject:${subjectId}` && !node.isDone));
  const nearest = nearestDeadline(mine, now);
  if (!nearest) return null;

  const { title, due, deadline, tree } = nearest;
  const node = tree.find((entry) => entry.id === `subject:${subjectId}`)!;
  const left = node.total - node.done;
  const isOverdue = due <= now;

  return (
    <Link href="/deadlines" className={cn('card card-lift group flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-5', isOverdue ? 'tone-berry' : 'tone-gold')}>
      <span className="orb" aria-hidden="true"><Hourglass weight="fill" /></span>
      <span className="min-w-0 flex-1 basis-52">
        <span className="block text-base font-semibold text-ink wrap-anywhere">
          <span className="num">{left}</span> of <span className="num">{node.total}</span> topics here still due for {title}
        </span>
        <span className="num mt-0.5 block text-sm text-ink-soft">
          {formatDue(deadline)} · <span className={cn('font-semibold', isOverdue && 'text-berry-ink')}>{timeLeftLabel(due, now)}</span>
          {mine.length > 1 && ` · in ${mine.length} deadlines`}
        </span>
      </span>
      <span className="link-quiet shrink-0">Open deadlines <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
    </Link>
  );
}
