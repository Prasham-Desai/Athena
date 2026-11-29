'use client';

import { useMemo } from 'react';
import { RotateCcw, CheckCheck } from '@/components/ui/icons';
import type { SubjectAnalyticsSummary } from '@/lib/analytics-calculations';
import { subjectStyle } from '@/lib/subject-display';
import { SectionHeading } from '@/components/ui/section-heading';
import { ProgressRing } from '@/components/shared/progress-ring';

interface RevisionAnalyticsProps {
  summaries: SubjectAnalyticsSummary[];
  totalRevisionsCount: number;
}

export function RevisionAnalytics({ summaries, totalRevisionsCount }: RevisionAnalyticsProps) {
  const totalRevisedTopics = useMemo(() => {
    return summaries.reduce((acc, s) => acc + s.revisedTopics, 0);
  }, [summaries]);

  const totalTopicsOverall = useMemo(() => {
    return summaries.reduce((acc, s) => acc + s.totalTopics, 0);
  }, [summaries]);

  const overallRevisionCoverage =
    totalTopicsOverall > 0 ? Math.round((totalRevisedTopics / totalTopicsOverall) * 100) : 0;

  return (
    <section className="card h-full p-5 sm:p-7" aria-labelledby="analytics-revision-title">
      <SectionHeading
        id="analytics-revision-title"
        title="Revision Intelligence"
        description="Active recall frequency and syllabus revision depth"
        action={
          <span className="tag tag-gold num">
            <RotateCcw weight="bold" aria-hidden="true" />
            {totalRevisionsCount} Revisions Done
          </span>
        }
      />

      {/* Coverage dial and header figures */}
      <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-6">
        <div className="flex shrink-0 flex-col items-center gap-2.5 text-center">
          <ProgressRing value={overallRevisionCoverage} size={132} strokeWidth={11} />
          <div>
            <p className="eyebrow">Revision Coverage</p>
            <p className="mt-0.5 text-xs text-ink-soft">Of full syllabus covered</p>
          </div>
        </div>

        <dl className="min-w-0 flex-1 basis-44">
          <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
            <CheckCheck className="h-4 w-4 shrink-0 text-gold" weight="bold" aria-hidden="true" />
            Revised Topics
          </dt>
          <dd className="mt-1">
            <span className="figure text-3xl text-ink wrap-anywhere">
              {totalRevisedTopics} / {totalTopicsOverall}
            </span>
            <span className="mt-0.5 block text-xs text-ink-soft">Unique topics revised</span>
          </dd>
        </dl>
      </div>

      {/* Subject Revision Coverage Breakdown */}
      <div className="mt-6 border-t border-line pt-5">
        <h3 className="eyebrow mb-4">Subject-Wise Revision Coverage</h3>
        <ul className="space-y-4">
          {summaries.map((s) => (
            <li key={s.subjectId} style={subjectStyle(s.color)}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="flex min-w-0 items-start gap-2 text-sm font-semibold text-ink">
                  <span aria-hidden="true" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-subject" />
                  <span className="min-w-0 wrap-anywhere">{s.name}</span>
                </p>
                <p className="num shrink-0 text-xs font-semibold text-ink-soft">
                  {s.revisedTopics} / {s.totalTopics} ({s.revisionCoveragePercent}%)
                </p>
              </div>
              <div className="meter mt-2">
                <div className="meter-fill meter-fill-subject" style={{ width: `${s.revisionCoveragePercent}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
