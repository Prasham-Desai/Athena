'use client';

import { format, parseISO } from 'date-fns';
import type { Overview } from '@/types/insights';
import { useApi } from '@/hooks/use-api';
import { useSettle } from '@/hooks/use-settle';
import { formatDurationHuman } from '@/lib/study-analytics';
import { cn, formatCount } from '@/lib/utils';
import { BookOpen, Clock, ListTodo, RotateCcw } from '@/components/ui/icons';
import { ChartLoader, StatRowLoader } from '@/components/ui/loading';
import { Reveal } from '@/components/ui/reveal';
import { LoadFailed } from '@/components/shared/load-failed';
import { StatCard } from '@/components/shared/stat-card';
import { PriorityCoverage, RevisionDepth } from './coverage-cards';
import { LibraryCard } from './library-card';
import { MonthlyHours, StudyRhythm } from './study-rhythm';
import { YearComparison } from './year-comparison';

const PAIR = 'grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-6';

/** Analytics drawn from every academic year in the database. */
export function AllYearsView() {
  const { data, failed, isLoading, retry } = useApi<Overview>('/api/overview');
  const settle = useSettle(isLoading);

  if (failed) return <LoadFailed onRetry={retry}>The figures for all years could not load.</LoadFailed>;
  if (!data) {
    return (
      <div className="space-y-6 sm:space-y-8">
        <StatRowLoader />
        <ChartLoader />
      </div>
    );
  }

  const sum = (pick: (year: Overview['years'][number]) => number) => data.years.reduce((total, year) => total + pick(year), 0);
  const topicsDone = sum((year) => year.revised + year.completed);
  const due = sum((year) => year.due);

  return (
    <div className={cn('space-y-6 sm:space-y-8', settle)}>
      <Reveal>
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          <StatCard
            title="Total Study Time"
            value={formatDurationHuman(sum((year) => year.studyMinutes))}
            subtitle={
              data.bestDay
                ? `${formatCount(data.studyDays)} days · best ${format(parseISO(data.bestDay.date), 'd MMM')}, ${formatDurationHuman(data.bestDay.minutes)}`
                : undefined
            }
            icon={Clock}
            tone="rose"
          />
          <StatCard title="Topics Done" value={formatCount(topicsDone)} subtitle={`of ${formatCount(data.library.topics)} in all years`} icon={BookOpen} tone="sage" />
          <StatCard title="Revisions Done" value={formatCount(sum((year) => year.revisions))} subtitle={`${formatCount(due)} due now`} icon={RotateCcw} tone="gold" />
          <StatCard title="Tasks Done" value={formatCount(sum((year) => year.tasksDone))} subtitle={`of ${formatCount(data.library.tasks)} added`} icon={ListTodo} tone="iris" />
        </div>
      </Reveal>

      <div className={PAIR}>
        <Reveal className="min-w-0 lg:col-span-7"><YearComparison years={data.years} /></Reveal>
        <Reveal className="min-w-0 lg:col-span-5" delay={0.08}><LibraryCard library={data.library} /></Reveal>
      </div>

      <div className={PAIR}>
        <Reveal className="min-w-0 lg:col-span-6"><MonthlyHours months={data.months} /></Reveal>
        <Reveal className="min-w-0 lg:col-span-6" delay={0.08}>
          <StudyRhythm hours={data.hours} weekdays={data.weekdays} timedSessions={data.timedSessions} />
        </Reveal>
      </div>

      <div className={PAIR}>
        <Reveal className="min-w-0 lg:col-span-6"><PriorityCoverage importance={data.importance} /></Reveal>
        <Reveal className="min-w-0 lg:col-span-6" delay={0.08}>
          <RevisionDepth revisionDepth={data.revisionDepth} due={due} oldestDue={data.oldestDue} />
        </Reveal>
      </div>
    </div>
  );
}
