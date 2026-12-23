'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from '@/components/ui/icons';
import { SubjectBanner } from '@/components/brand/subject-art';
import { ProgressRing } from '@/components/shared/progress-ring';
import { SubjectSeal } from '@/components/shared/subject-glyph';
import { SharedElement } from '@/components/ui/shared-element';
import { isLoaderShowing } from '@/lib/loader-presence';
import { getSubjectDisplayName } from '@/lib/subject-display';
import { cn } from '@/lib/utils';
import type { Subject } from '@/types';

export interface RevisionSubjectCounts {
  all: number;
  due: number;
  revised: number;
  notRevised: number;
}

interface RevisionSubjectHeaderProps {
  subject: Subject;
  /** The subject's English title, when it has one that differs from its name. */
  englishTitle?: string | null;
  /** Topic counts for the paper on show. */
  counts: RevisionSubjectCounts;
  /** Names the paper the counts belong to, when the subject has more than one. */
  paperLabel?: string;
}

/** One figure of the summary row. */
function Figure({
  label,
  value,
  first = false,
  className,
}: {
  label: string;
  value: number;
  first?: boolean;
  className?: string;
}) {
  return (
    // the figure sits on the bottom edge, so all three line up when a label wraps
    <div className={cn('flex min-w-0 flex-col justify-between gap-1', first ? 'pr-3 sm:pr-5' : 'border-l border-line px-3 sm:px-5')}>
      <dt className="text-xs font-semibold text-ink-soft wrap-anywhere">{label}</dt>
      <dd className={cn('figure text-2xl text-ink', className)}>{value}</dd>
    </div>
  );
}

/**
 * Banner for a subject's revision page: where you are, the subject and its
 * illustration, and how far its revision has come.
 */
export function RevisionSubjectHeader({ subject, englishTitle, counts, paperLabel }: RevisionSubjectHeaderProps) {
  const revisedPercent = counts.all > 0 ? Math.round((counts.revised / counts.all) * 100) : 0;

  // The page's loading screen already shows this banner, so it takes over in place.
  const [isInPlace] = useState(isLoaderShowing);

  return (
    <header className={cn('card relative overflow-clip', !isInPlace && 'animate-rise')}>
      {/* a wash of brand light from the art side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_100%_0%,color-mix(in_srgb,var(--rose)_13%,transparent),transparent_70%)]"
      />

      <div className="relative p-6 sm:p-8 lg:p-10">
        <div className="grid items-center gap-x-8 gap-y-6 md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <Link
              href="/revisions"
              className="group/back mb-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-ink-soft transition-colors hover:text-ink"
            >
              <ArrowLeft
                className="h-4 w-4 transition-transform duration-300 ease-out group-hover/back:-translate-x-1"
                aria-hidden="true"
              />
              Back to Revisions
            </Link>

            <p className="eyebrow mb-3 text-gold-ink">Revise</p>

            <h1 className="display text-title text-ink wrap-anywhere">
              <span className="group flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                <SharedElement name={`seal:${subject.id}`} className="block w-fit shrink-0 xl:mt-1">
                  <SubjectSeal icon={subject.icon} color={subject.color} name={subject.name} size="md" />
                </SharedElement>
                <span className="min-w-0">{getSubjectDisplayName(subject)}</span>
              </span>
            </h1>

            {englishTitle && (
              <p className="display-italic mt-3 text-xl text-ink-soft wrap-anywhere sm:text-2xl">{englishTitle}</p>
            )}

            <p className="mt-3 max-w-2xl text-base text-ink-soft sm:text-lg">
              Track your multiple revisions for each topic and subtopic.
            </p>
          </div>

          {/* The subject's own illustration, beside the text from tablet width */}
          <div className="banner-art hidden min-w-0 md:block">
            <SharedElement name={`art:${subject.id}`} className="block">
              <SubjectBanner name={subject.name} color={subject.color} className="w-full" />
            </SharedElement>
          </div>
        </div>

        {/* How far revision has come, from the same counts as the filter below */}
        <div className="mt-6 flex flex-wrap items-center gap-x-10 gap-y-5 border-t border-line pt-6 sm:mt-8">
          <div className="flex min-w-0 items-center gap-4">
            <ProgressRing value={revisedPercent} size={88} strokeWidth={8} />
            <p className="min-w-0 text-sm text-ink-soft">
              <span className="figure block text-2xl text-ink">
                {counts.revised}
                <span className="ml-1.5 text-base text-ink-soft">of {counts.all}</span>
              </span>
              <span className="mt-1 block wrap-anywhere">
                topics revised{paperLabel ? ` in ${paperLabel}` : ''}
              </span>
            </p>
          </div>

          <dl className="grid min-w-0 grow basis-60 grid-cols-3 sm:max-w-md">
            <Figure label="Due now" value={counts.due} first className={counts.due > 0 ? 'text-berry-ink' : undefined} />
            <Figure label="Revised" value={counts.revised} className={counts.revised > 0 ? 'text-gold-ink' : undefined} />
            <Figure label="Not revised" value={counts.notRevised} />
          </dl>
        </div>
      </div>
    </header>
  );
}
