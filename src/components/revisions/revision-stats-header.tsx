'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Hourglass,
} from '@/components/ui/icons';

import { StatCard } from '@/components/shared/stat-card';
import { ProgressRing } from '@/components/shared/progress-ring';
import type { Subject } from '@/types';
import { isOverdue, isToday } from '@/lib/utils';
import { getSubjectDisplayName } from '@/lib/subject-display';
import { revisionSubjectHref } from '@/lib/routes';
import { Skeleton } from '@/components/ui/loading';
import { Reveal } from '@/components/ui/reveal';

interface RevisionStatsHeaderProps {
  subjects: Subject[];
  isLoading?: boolean;
}

/** A placeholder bar on the jewel panel (the page skeleton is tuned for light cards). */
const JEWEL_SKELETON = 'animate-pulse rounded-full bg-white/15';

export function RevisionStatsHeader({ subjects, isLoading = false }: RevisionStatsHeaderProps) {
  const stats = useMemo(() => {
    let totalTopics = 0;
    let completedTopics = 0;
    let revisedAtLeastOnce = 0;
    let totalRevisionCount = 0;
    let dueForRevision = 0;
    let revisedToday = 0;
    // Where the due topics are: how many subjects hold some, and which holds the most.
    let subjectsWithDue = 0;
    const mostDue: { subject: Subject | null; count: number } = { subject: null, count: 0 };

    subjects.forEach((s) => {
      let dueInSubject = 0;
      s.chapters.forEach((c) => {
        c.topics.forEach((t) => {
          totalTopics++;
          if (t.status === 'completed' || t.status === 'revised') completedTopics++;
          if (t.revisionCount > 0) revisedAtLeastOnce++;
          totalRevisionCount += t.revisionCount;
          if (
            (t.status === 'completed' || t.status === 'revised') &&
            (t.nextRevisionDue && (isOverdue(t.nextRevisionDue) || isToday(t.nextRevisionDue)))
          ) {
            dueForRevision++;
            dueInSubject++;
          }
          if (t.lastRevised && isToday(t.lastRevised)) {
            revisedToday++;
          }
        });
      });
      if (dueInSubject > 0) {
        subjectsWithDue++;
        if (dueInSubject > mostDue.count) {
          mostDue.subject = s;
          mostDue.count = dueInSubject;
        }
      }
    });

    const coveragePercent = totalTopics > 0 ? Math.round((revisedAtLeastOnce / totalTopics) * 100) : 0;

    return {
      totalTopics,
      completedTopics,
      revisedAtLeastOnce,
      totalRevisionCount,
      dueForRevision,
      revisedToday,
      coveragePercent,
      subjectsWithDue,
      mostDueSubject: mostDue.subject,
      mostDueCount: mostDue.count,
    };
  }, [subjects]);

  // Overall totals across all subjects
  const { overallTotal, overallRevised, overallPercent } = useMemo(() => {
    let total = 0;
    let revised = 0;
    subjects.forEach((s) => {
      s.chapters.forEach((c) => {
        c.topics.forEach((t) => {
          total++;
          if (t.revisionCount > 0) revised++;
        });
      });
    });
    const percent = total > 0 ? Math.round((revised / total) * 100) : 0;
    return { overallTotal: total, overallRevised: revised, overallPercent: percent };
  }, [subjects]);

  const hasDue = stats.dueForRevision > 0;
  const mostDueSubject = stats.mostDueSubject;
  const mostDueName = mostDueSubject ? getSubjectDisplayName(mostDueSubject) : '';

  return (
    <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
      {/* What is due now: the one jewel on the page */}
      <section
        aria-labelledby="revision-due-heading"
        className="card-jewel flex min-w-0 animate-rise flex-col p-6 sm:p-7 lg:col-span-5"
      >
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15">
            <Hourglass className="h-5 w-5" weight="fill" />
          </span>
          <h2 id="revision-due-heading" className="eyebrow text-white/80">
            Due for Revision
          </h2>
        </div>

        {isLoading ? (
          <div role="status" aria-busy="true" className="mt-6 flex flex-1 flex-col gap-4">
            <span className="sr-only">Loading revisions due</span>
            <div aria-hidden="true" className={`${JEWEL_SKELETON} h-12 w-28`} />
            <div aria-hidden="true" className={`${JEWEL_SKELETON} h-4 w-full max-w-72`} />
            <div aria-hidden="true" className={`${JEWEL_SKELETON} mt-auto h-11 w-52 max-w-full`} />
          </div>
        ) : hasDue ? (
          <>
            <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="figure text-5xl text-white">{stats.dueForRevision}</span>
              <span className="text-lg font-semibold text-white">
                {stats.dueForRevision === 1 ? 'topic needs attention' : 'topics need attention'}
              </span>
            </p>
            {mostDueSubject && (
              <p className="mt-3 max-w-md text-base text-white/80 wrap-anywhere">
                {stats.subjectsWithDue === 1 ? (
                  <>All in {mostDueName}.</>
                ) : (
                  <>
                    Across <span className="num font-semibold text-white">{stats.subjectsWithDue}</span> subjects.{' '}
                    {mostDueName} has the most:{' '}
                    <span className="num font-semibold text-white">{stats.mostDueCount}</span>.
                  </>
                )}
              </p>
            )}
            {mostDueSubject && (
              <div className="mt-auto pt-6">
                <Link
                  href={revisionSubjectHref(mostDueSubject.id)}
                  className="btn btn-white group/start h-auto max-w-full rounded-3xl py-2.5 text-left leading-snug whitespace-normal"
                >
                  <span className="min-w-0 wrap-anywhere">Start with {mostDueName}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 ease-out group-hover/start:translate-x-1"
                    weight="bold"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            )}
          </>
        ) : (
          <>
            <p className="mt-5 flex items-center gap-3">
              <CheckCircle2 className="h-10 w-10 shrink-0 text-white" weight="fill" aria-hidden="true" />
              <span className="display text-3xl text-white">All caught up!</span>
            </p>
            <p className="mt-3 max-w-md text-base text-white/80">
              Nothing is due for revision right now. Topics come back here as their next revision falls due.
            </p>
          </>
        )}
      </section>

      {/* The other figures: today's revisions, the syllabus, and coverage of the whole curriculum */}
      <div className="grid min-w-0 grid-cols-2 gap-4 sm:gap-5 lg:col-span-7">
        <Reveal delay={0.06} className="min-w-0">
          <StatCard
            title="Revised Today"
            value={stats.revisedToday}
            icon={Flame}
            tone="gold"
            subtitle={stats.revisedToday > 0 ? 'Keep it up!' : 'Start revising!'}
            isLoading={isLoading}
          />
        </Reveal>
        <Reveal delay={0.12} className="min-w-0">
          <StatCard
            title="Total Topics"
            value={stats.totalTopics}
            icon={BookOpen}
            tone="iris"
            subtitle={`${stats.completedTopics} completed`}
            isLoading={isLoading}
          />
        </Reveal>

        {isLoading ? (
          <div
            className="card col-span-2 flex min-w-0 flex-col items-center gap-5 p-5 sm:flex-row sm:gap-6 sm:p-6"
            role="status"
            aria-busy="true"
          >
            <Skeleton className="h-24 w-24 shrink-0 rounded-full" />
            <div className="w-full min-w-0 flex-1 space-y-3">
              <Skeleton className="h-6 w-44 max-w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <span className="sr-only">Loading revision coverage</span>
          </div>
        ) : subjects.length > 0 && (
          <section
            aria-labelledby="revision-coverage-heading"
            className="card col-span-2 flex min-w-0 animate-rise flex-col items-center gap-5 p-5 [animation-delay:160ms] sm:flex-row sm:gap-6 sm:p-6"
          >
            <ProgressRing value={overallPercent} size={104} strokeWidth={9} />

            <div className="w-full min-w-0 flex-1 text-center sm:text-left">
              <h2 id="revision-coverage-heading" className="display text-2xl text-ink">
                Revision Coverage
              </h2>
              <p className="mt-2 text-sm text-ink-soft wrap-anywhere">
                Overall progress across all subjects in your curriculum ·{' '}
                <span className="num font-semibold text-ink">{overallRevised}</span> of{' '}
                <span className="num font-semibold text-ink">{overallTotal}</span> topics revised at least once
              </p>
              <p className="mt-3 flex flex-wrap items-baseline justify-center gap-x-2 text-sm text-ink-soft sm:justify-start">
                <span className="figure text-2xl text-gold-ink">{stats.totalRevisionCount}</span>
                <span>{stats.totalRevisionCount === 1 ? 'revision logged in all' : 'revisions logged in all'}</span>
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
