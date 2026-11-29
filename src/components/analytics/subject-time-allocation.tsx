'use client';

import { useMemo } from 'react';
import type { SubjectAnalyticsSummary } from '@/lib/analytics-calculations';
import { subjectStyle } from '@/lib/subject-display';
import { SectionHeading } from '@/components/ui/section-heading';
import { ChartEmpty } from '@/components/analytics/analytics-ui';

interface SubjectTimeAllocationProps {
  summaries: SubjectAnalyticsSummary[];
}

export function SubjectTimeAllocation({ summaries }: SubjectTimeAllocationProps) {
  // Sort subjects by study hours descending
  const sorted = useMemo(() => {
    return [...summaries].sort((a, b) => b.studyMinutes - a.studyMinutes);
  }, [summaries]);

  const totalCurriculumHours = useMemo(() => {
    const mins = summaries.reduce((acc, s) => acc + s.studyMinutes, 0);
    return Number((mins / 60).toFixed(1));
  }, [summaries]);

  const hasData = totalCurriculumHours > 0;

  return (
    <section className="card h-full p-5 sm:p-7" aria-labelledby="analytics-allocation-title">
      <SectionHeading
        id="analytics-allocation-title"
        title="Subject Time Allocation"
        description="Study duration distributed across syllabus subjects"
        action={
          <p className="flex items-baseline gap-1.5">
            <span className="figure text-2xl text-ink">{totalCurriculumHours}</span>
            <span className="text-sm font-semibold text-ink-soft">total hrs</span>
          </p>
        }
      />

      {!hasData ? (
        <ChartEmpty className="h-auto">
          No subject-attributed study sessions recorded yet. Study blocks and timer sessions linked to subjects will appear here.
        </ChartEmpty>
      ) : (
        <>
          {/* Segmented Stacked Bar */}
          <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-line">
            {sorted.map((s) => {
              if (s.timeSharePercent <= 0) return null;
              return (
                <div
                  key={s.subjectId}
                  title={`${s.name}: ${s.studyHours}h (${s.timeSharePercent}%)`}
                  className="h-full min-w-0 transition-[width] duration-700 ease-out"
                  style={{
                    width: `${s.timeSharePercent}%`,
                    backgroundColor: s.color,
                  }}
                />
              );
            })}
          </div>

          {/* List of subjects with their share */}
          <ul className="ledger mt-3">
            {sorted.map((s) => (
              <li key={s.subjectId} style={subjectStyle(s.color)} className="ledger-row items-start gap-3 py-3">
                <span aria-hidden="true" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-subject" />
                <p className="min-w-0 flex-1 text-sm font-semibold text-ink wrap-anywhere">{s.name}</p>
                <p className="num shrink-0 text-sm text-ink-soft">{s.studyHours} hrs</p>
                <span className="tag num shrink-0 bg-subject-soft text-subject-ink">{s.timeSharePercent}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
