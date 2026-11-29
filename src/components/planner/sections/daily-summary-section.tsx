'use client';

import { CheckSquare, BookOpen, Clock, Sparkles } from '@/components/ui/icons';
import { formatDurationHuman } from '@/lib/study-analytics';
import { Skeleton } from '@/components/ui/loading';
import { SectionHeading } from '@/components/ui/section-heading';

interface DailySummarySectionProps {
  completedTasksCount: number;
  totalTasksTodayCount: number;
  pendingTasksCount: number;
  studyLogsCount: number;
  manualLogMinutes: number;
  actualStudyMinutes: number;
  overlappingMinutes: number;
  isLoading?: boolean;
}

export function DailySummarySection({
  completedTasksCount,
  totalTasksTodayCount,
  pendingTasksCount,
  studyLogsCount,
  manualLogMinutes,
  actualStudyMinutes,
  overlappingMinutes,
  isLoading = false,
}: DailySummarySectionProps) {
  return (
    <section className="card h-full min-w-0 p-5 sm:p-7" aria-labelledby="planner-summary-heading">
      <SectionHeading id="planner-summary-heading" eyebrow="Today" title="Daily Summary" />

      {/* Actual Study Time (Verified Deduplicated): the figure the day is measured by */}
      <div className="flex min-w-0 items-center gap-4 rounded-2xl bg-sage-soft p-4 sm:p-5">
        <span className="orb tone-sage bg-surface-solid" aria-hidden="true">
          <Sparkles weight="fill" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="eyebrow text-sage-ink">Actual Study</p>
          <div className="figure mt-1.5 text-4xl text-ink wrap-anywhere">
            {isLoading ? <Skeleton className="h-10 w-28" /> : formatDurationHuman(actualStudyMinutes)}
          </div>
          <div className="mt-1.5 text-sm text-ink-soft">
            {isLoading ? (
              <Skeleton className="h-4 w-40 max-w-full" />
            ) : overlappingMinutes > 0 ? (
              `Verified (${overlappingMinutes}m overlap deduplicated)`
            ) : (
              'Verified timer & study logs'
            )}
          </div>
        </div>
      </div>

      <ul className="ledger mt-2">
        {/* Tasks Done */}
        <li className="group ledger-row">
          <span className="orb orb-sm tone-sage" aria-hidden="true">
            <CheckSquare weight="fill" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">Tasks Done</p>
            <div className="mt-0.5 text-sm text-ink-soft">
              {isLoading ? (
                <Skeleton className="h-4 w-28 max-w-full" />
              ) : totalTasksTodayCount === 0 ? (
                'No tasks due today'
              ) : completedTasksCount >= totalTasksTodayCount ? (
                'All tasks completed!'
              ) : (
                `${totalTasksTodayCount - completedTasksCount} due remaining`
              )}
            </div>
          </div>
          <div className="shrink-0 text-right">
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="figure text-2xl text-ink">
                {completedTasksCount}
                <span className="ml-1.5 font-sans text-sm font-semibold tracking-normal text-ink-soft">
                  / {totalTasksTodayCount} today
                </span>
              </p>
            )}
          </div>
        </li>

        {/* Study Logs */}
        <li className="group ledger-row">
          <span className="orb orb-sm tone-rose" aria-hidden="true">
            <BookOpen weight="fill" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">Study Logs</p>
            <div className="mt-0.5 text-sm text-ink-soft">
              {isLoading ? (
                <Skeleton className="h-4 w-32 max-w-full" />
              ) : studyLogsCount === 0 ? (
                'No logs added today'
              ) : (
                `${studyLogsCount} logged study sessions`
              )}
            </div>
          </div>
          <div className="shrink-0 text-right">
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="figure text-2xl text-ink">
                {studyLogsCount}
                <span className="ml-1.5 font-sans text-sm font-semibold tracking-normal text-rose-ink">
                  ({formatDurationHuman(manualLogMinutes)})
                </span>
              </p>
            )}
          </div>
        </li>

        {/* Remaining Tasks */}
        <li className="group ledger-row">
          <span className="orb orb-sm tone-gold" aria-hidden="true">
            <Clock weight="fill" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">Remaining Tasks</p>
            <div className="mt-0.5 text-sm text-ink-soft">
              {isLoading ? (
                <Skeleton className="h-4 w-28 max-w-full" />
              ) : pendingTasksCount === 0 ? (
                'Queue is clear!'
              ) : (
                `${pendingTasksCount} total tasks in queue`
              )}
            </div>
          </div>
          <div className="shrink-0 text-right">
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="figure text-2xl text-ink">
                {pendingTasksCount}
                <span className="ml-1.5 font-sans text-sm font-semibold tracking-normal text-ink-soft">pending</span>
              </p>
            )}
          </div>
        </li>
      </ul>
    </section>
  );
}
