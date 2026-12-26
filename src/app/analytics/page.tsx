'use client';

import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Download } from '@/components/ui/icons';
import {
  format,
  parseISO,
  subDays,
  differenceInCalendarDays,
} from 'date-fns';

import { useSubjectsStore } from '@/store/subjects-store';
import { useActivityStore } from '@/store/activity-store';
import { usePlannerStore } from '@/store/planner-store';
import { useSettingsStore } from '@/store/settings-store';
import { useAcademicYearStore } from '@/store/academic-year-store';
import { getSubjectDisplayName } from '@/lib/subject-display';
import { useHydration } from '@/hooks/use-hydration';
import { useSettle } from '@/hooks/use-settle';
import { cn } from '@/lib/utils';

import { PageHeader } from '@/components/shared/page-header';
import { ChartLoader, PageLoader, StatRowLoader } from '@/components/ui/loading';
import { Reveal } from '@/components/ui/reveal';
import { SegmentedControl, UnderlineTabs, type SegmentOption } from '@/components/ui/segmented-control';

import {
  DateRangePreset,
  getDateRangeBounds,
  calculateStreaks,
  calculateSubjectSummaries,
  exportStudyLogsToCSV,
} from '@/lib/analytics-calculations';

import { AllYearsView } from '@/components/analytics/all-years/all-years-view';
import { TrafficView } from '@/components/analytics/traffic-view';
import { ContributionHeatmap } from '@/components/analytics/contribution-heatmap';
import { DailyStudyDetailsModal } from '@/components/analytics/daily-study-details-modal';
import { AnalyticsKPICards } from '@/components/analytics/analytics-kpi-cards';
import { StudyHoursChart } from '@/components/analytics/study-hours-chart';
import { SubjectCompletionChart } from '@/components/analytics/subject-completion-chart';
import { StudyConsistencyCard } from '@/components/analytics/study-consistency-card';
import { SubjectTimeAllocation } from '@/components/analytics/subject-time-allocation';
import { RevisionAnalytics } from '@/components/analytics/revision-analytics';
import { DailyActivityChart } from '@/components/analytics/daily-activity-chart';
import { DeadlinesCard } from '@/components/analytics/deadlines-card';
import { AnalyticsHistoryTable } from '@/components/analytics/analytics-history-table';

const RANGE_OPTIONS: SegmentOption<DateRangePreset>[] = [
  { value: 'this-week', label: 'Week' },
  { value: 'this-month', label: 'Month' },
  { value: 'this-year', label: 'Year' },
  { value: 'all-time', label: 'All Time' },
];

/** On phones the four presets share the full row instead of scrolling. */
const RANGE_SEGMENT_LAYOUT =
  'max-sm:flex max-sm:w-full max-sm:[&_.seg-item]:flex-1 max-sm:[&_.seg-item]:px-2';

const EASE = [0.22, 1, 0.36, 1] as const;

type AnalyticsView = 'year' | 'all' | 'traffic';

/** One part of the page: its own loader until its data is in, then the content settles in place. */
function Part({ loading, loader = <ChartLoader />, children }: { loading: boolean; loader?: React.ReactNode; children: React.ReactNode }) {
  const settle = useSettle(loading);
  return loading ? loader : <div className={cn('h-full', settle)}>{children}</div>;
}

export default function AnalyticsPage() {
  const hydrated = useHydration();

  // Stores
  const subjects = useSubjectsStore((s) => s.subjects);
  const subjectsLoading = useSubjectsStore((s) => s.isLoading);
  const fetchSubjects = useSubjectsStore((s) => s.fetchSubjects);

  const { dailyLogs, activities, isLoadingDailyLogs: logsLoading, fetchDailyLogs, fetchActivities } = useActivityStore();
  const { studyBlocks, isLoading: blocksLoading, fetchStudyBlocks } = usePlannerStore();
  // Each part waits only for the data it draws, so it never shows zeros that are not real.
  const summariesLoading = logsLoading || subjectsLoading || blocksLoading;
  const { settings, fetchSettings } = useSettingsStore();
  const activeYearId = useAcademicYearStore((s) => s.activeYearId);
  const activeYear = useAcademicYearStore((s) => s.activeYear);

  // The open year in detail, every year together, or visits to the app itself
  const [view, setView] = useState<AnalyticsView>('year');
  // The tab highlight moves at once; the heavier view behind it follows
  const shownView = useDeferredValue(view);
  const views: SegmentOption<AnalyticsView>[] = [
    { value: 'year', label: activeYear?.name ?? 'This year' },
    { value: 'all', label: 'All years' },
    { value: 'traffic', label: 'Traffic' },
  ];

  // Initial data fetching scoped to active academic year
  useEffect(() => {
    if (activeYearId) {
      fetchDailyLogs(activeYearId);
      fetchSubjects(activeYearId);
      fetchActivities(activeYearId);
      fetchStudyBlocks(activeYearId);
      fetchSettings();
    }
  }, [activeYearId, fetchDailyLogs, fetchSubjects, fetchActivities, fetchStudyBlocks, fetchSettings]);

  // Date range filter
  const [rangePreset, setRangePreset] = useState<DateRangePreset>('this-year');
  const [customStart, setCustomStart] = useState<string>('');
  const [customEnd, setCustomEnd] = useState<string>('');
  const [showCustomPicker, setShowCustomPicker] = useState<boolean>(false);

  // Subject filter for overall view
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');

  // Daily drill-down modal state
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Calculate current date range bounds
  const { start: startDateStr, end: endDateStr } = useMemo(() => {
    return getDateRangeBounds(rangePreset, customStart, customEnd, dailyLogs);
  }, [rangePreset, customStart, customEnd, dailyLogs]);

  // Filter daily logs in selected range
  const logsInRange = useMemo(() => {
    return dailyLogs.filter((log) => {
      return log.date >= startDateStr && log.date <= endDateStr;
    });
  }, [dailyLogs, startDateStr, endDateStr]);

  // Previous period comparison computation
  const prevPeriodComparison = useMemo(() => {
    try {
      const curStart = parseISO(startDateStr);
      const curEnd = parseISO(endDateStr);
      const spanDays = Math.max(1, differenceInCalendarDays(curEnd, curStart) + 1);

      const prevEnd = subDays(curStart, 1);
      const prevStart = subDays(prevEnd, spanDays - 1);

      const prevStartStr = format(prevStart, 'yyyy-MM-dd');
      const prevEndStr = format(prevEnd, 'yyyy-MM-dd');

      const prevLogs = dailyLogs.filter(
        (l) => l.date >= prevStartStr && l.date <= prevEndStr
      );

      const curHours = logsInRange.reduce((sum, l) => sum + l.studyMinutes, 0) / 60;
      const prevHours = prevLogs.reduce((sum, l) => sum + l.studyMinutes, 0) / 60;

      const curTopics = logsInRange.reduce((sum, l) => sum + l.topicsCompleted, 0);
      const prevTopics = prevLogs.reduce((sum, l) => sum + l.topicsCompleted, 0);

      const curRevisions = logsInRange.reduce((sum, l) => sum + l.revisionsCompleted, 0);
      const prevRevisions = prevLogs.reduce((sum, l) => sum + l.revisionsCompleted, 0);

      const calcPct = (cur: number, prev: number) => {
        if (prev === 0) return cur > 0 ? 100 : 0;
        return Math.round(((cur - prev) / prev) * 100);
      };

      return {
        hoursPercentChange: calcPct(curHours, prevHours),
        topicsPercentChange: calcPct(curTopics, prevTopics),
        revisionsPercentChange: calcPct(curRevisions, prevRevisions),
      };
    } catch {
      return undefined;
    }
  }, [startDateStr, endDateStr, logsInRange, dailyLogs]);

  // Subject attribution map
  const blocksByDate = useMemo(() => {
    const map = new Map<string, typeof studyBlocks>();
    studyBlocks.forEach((b) => {
      const list = map.get(b.date) || [];
      list.push(b);
      map.set(b.date, list);
    });
    return map;
  }, [studyBlocks]);

  // Filtered stats by subject if a subject filter is applied
  const { totalHours, topicsCompleted, revisionsDone, activeDaysCount } = useMemo(() => {
    let hoursMins = 0;
    let topics = 0;
    let revisions = 0;
    let activeDays = 0;

    logsInRange.forEach((log) => {
      let dayMins = log.studyMinutes || 0;
      const dayTopics = log.topicsCompleted || 0;
      const dayRevisions = log.revisionsCompleted || 0;

      if (selectedSubjectId !== 'all') {
        const dayBlocks = blocksByDate.get(log.date) || [];
        const matchesSubject = dayBlocks.some((b) => b.subjectId === selectedSubjectId);
        const hasSession = log.sessions?.some((s) => {
          const b = studyBlocks.find((sb) => sb.id === s.studyBlockId);
          return b?.subjectId === selectedSubjectId;
        });

        if (!matchesSubject && !hasSession) {
          dayMins = 0;
        }
      }

      if (dayMins > 0 || dayTopics > 0 || dayRevisions > 0) {
        activeDays++;
      }
      hoursMins += dayMins;
      topics += dayTopics;
      revisions += dayRevisions;
    });

    return {
      totalHours: hoursMins / 60,
      topicsCompleted: topics,
      revisionsDone: revisions,
      activeDaysCount: activeDays,
    };
  }, [logsInRange, selectedSubjectId, blocksByDate, studyBlocks]);

  // Total calendar days in selected period
  const totalCalendarDays = useMemo(() => {
    try {
      const s = parseISO(startDateStr);
      const e = parseISO(endDateStr);
      return Math.max(1, differenceInCalendarDays(e, s) + 1);
    } catch {
      return 1;
    }
  }, [startDateStr, endDateStr]);

  const avgHoursPerCalendarDay = totalCalendarDays > 0 ? totalHours / totalCalendarDays : 0;
  const avgHoursPerActiveDay = activeDaysCount > 0 ? totalHours / activeDaysCount : 0;

  // Streak Stats
  const streakStats = useMemo(() => {
    const activeDates = dailyLogs
      .filter((l) => l.studyMinutes > 0 || l.topicsCompleted > 0 || l.revisionsCompleted > 0)
      .map((l) => l.date);
    return calculateStreaks(activeDates);
  }, [dailyLogs]);

  // Subject Summaries
  const subjectSummaries = useMemo(() => {
    return calculateSubjectSummaries(subjects, dailyLogs, studyBlocks);
  }, [subjects, dailyLogs, studyBlocks]);

  // Handle date selection for modal
  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    setIsModalOpen(true);
  };

  const handleExportCSV = () => {
    exportStudyLogsToCSV(dailyLogs, subjects, studyBlocks);
  };

  if (!hydrated) {
    return <PageLoader page="analytics" />;
  }

  // The custom range is in use, or its picker is open
  const customActive = rangePreset === 'custom' || showCustomPicker;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* ------------------------------------------------------------------ */}
      {/* Section A: Page Header & Global Controls */}
      {/* ------------------------------------------------------------------ */}
      <PageHeader
        title="Analytics"
        description="Your progress is inspiring — look how far you've come!"
        art="analytics"
      >
        {/* CSV Export Button */}
        <button
          type="button"
          onClick={handleExportCSV}
          className="btn btn-outline btn-sm"
          title="Export all study logs to CSV"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </PageHeader>

      <UnderlineTabs value={view} onChange={setView} options={views} ariaLabel="Analytics shown" />

      {shownView === 'all' && <AllYearsView />}
      {shownView === 'traffic' && <TrafficView />}

      {shownView === 'year' && (
        <>
          {/* Filters: date range and subject */}
          <section aria-label="Analytics filters" className="card animate-rise p-3 [animation-delay:80ms] sm:p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Date Range Selector */}
              <SegmentedControl
                value={showCustomPicker ? 'custom' : rangePreset}
                onChange={(preset) => {
                  setRangePreset(preset);
                  setShowCustomPicker(false);
                }}
                options={RANGE_OPTIONS}
                ariaLabel="Date range"
                className={RANGE_SEGMENT_LAYOUT}
              />

              <button
                type="button"
                onClick={() => setShowCustomPicker(!showCustomPicker)}
                aria-pressed={customActive}
                aria-expanded={showCustomPicker}
                aria-controls="analytics-custom-range"
                className={cn('btn btn-sm', customActive ? 'btn-ink' : 'btn-outline')}
                title="Custom date range"
              >
                <CalendarIcon className="h-4 w-4" aria-hidden="true" />
                <span>Custom</span>
              </button>

              {/* Subject Filter */}
              <select
                aria-label="Filter entire analytics by subject"
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="field field-sm min-w-0 flex-1 basis-40 sm:w-auto sm:max-w-64 sm:flex-none sm:basis-auto lg:ml-auto"
              >
                <option value="all">All Subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {getSubjectDisplayName(s)}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Date Range Picker Accordion */}
            {showCustomPicker && (
              <motion.div
                id="analytics-custom-range"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="overflow-hidden"
              >
                <div className="mt-3 flex flex-wrap items-end gap-3 border-t border-line px-1 pb-1 pt-4">
                  <div className="min-w-0 flex-1 basis-40 sm:max-w-52">
                    <label htmlFor="analytics-range-from" className="field-label">
                      From
                    </label>
                    <input
                      id="analytics-range-from"
                      type="date"
                      value={customStart || startDateStr}
                      onChange={(e) => {
                        setCustomStart(e.target.value);
                        setRangePreset('custom');
                      }}
                      className="field field-sm num"
                    />
                  </div>
                  <div className="min-w-0 flex-1 basis-40 sm:max-w-52">
                    <label htmlFor="analytics-range-to" className="field-label">
                      To
                    </label>
                    <input
                      id="analytics-range-to"
                      type="date"
                      value={customEnd || endDateStr}
                      onChange={(e) => {
                        setCustomEnd(e.target.value);
                        setRangePreset('custom');
                      }}
                      className="field field-sm num"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRangePreset('custom');
                      setShowCustomPicker(false);
                    }}
                    className="btn btn-primary btn-sm"
                  >
                    Apply Range
                  </button>
                </div>
              </motion.div>
            )}
          </section>

          {/* ------------------------------------------------------------------ */}
          {/* Section B: KPI Summary Cards */}
          {/* ------------------------------------------------------------------ */}
          <Reveal>
            <Part loading={logsLoading} loader={<StatRowLoader />}>
              <AnalyticsKPICards
                totalHours={totalHours}
                topicsCompleted={topicsCompleted}
                revisionsDone={revisionsDone}
                avgHoursPerCalendarDay={avgHoursPerCalendarDay}
                avgHoursPerActiveDay={avgHoursPerActiveDay}
                activeDaysCount={activeDaysCount}
                totalCalendarDays={totalCalendarDays}
                prevPeriodComparison={prevPeriodComparison}
              />
            </Part>
          </Reveal>

          {/* ------------------------------------------------------------------ */}
          {/* Section C: GitHub-Style Multi-Year Contribution Heatmap */}
          {/* ------------------------------------------------------------------ */}
          <Reveal className="min-w-0">
            <Part loading={summariesLoading}>
              <ContributionHeatmap
                dailyLogs={dailyLogs}
                subjects={subjects}
                studyBlocks={studyBlocks}
                dailyGoalHours={settings.dailyStudyGoalHours || 6}
                onSelectDate={handleSelectDate}
                selectedDate={selectedDate}
              />
            </Part>
          </Reveal>

          {/* ------------------------------------------------------------------ */}
          {/* Section D: Study Trend & Consistency */}
          {/* ------------------------------------------------------------------ */}
          <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-6">
            <Reveal className="min-w-0 lg:col-span-7">
              <Part loading={logsLoading}>
                <StudyHoursChart
                  dailyLogs={dailyLogs}
                  startDateStr={startDateStr}
                  endDateStr={endDateStr}
                />
              </Part>
            </Reveal>

            <Reveal className="min-w-0 lg:col-span-5" delay={0.08}>
              <Part loading={logsLoading}>
                <StudyConsistencyCard stats={streakStats} dailyLogs={dailyLogs} />
              </Part>
            </Reveal>
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* Section E: Subject Completion & Time Allocation */}
          {/* ------------------------------------------------------------------ */}
          <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-6">
            <Reveal className="min-w-0 lg:col-span-7">
              <Part loading={summariesLoading}>
                <SubjectCompletionChart summaries={subjectSummaries} />
              </Part>
            </Reveal>

            <Reveal className="min-w-0 lg:col-span-5" delay={0.08}>
              <Part loading={summariesLoading}>
                <SubjectTimeAllocation summaries={subjectSummaries} />
              </Part>
            </Reveal>
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* Section F: Daily Activity & Revision Intelligence */}
          {/* ------------------------------------------------------------------ */}
          <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-6">
            {/* Daily Activity Stacked Chart */}
            <Reveal className="min-w-0 lg:col-span-7">
              <Part loading={logsLoading}>
                <DailyActivityChart
                  dailyLogs={dailyLogs}
                  startDateStr={startDateStr}
                  endDateStr={endDateStr}
                />
              </Part>
            </Reveal>

            <Reveal className="min-w-0 lg:col-span-5" delay={0.08}>
              <Part loading={summariesLoading}>
                <RevisionAnalytics
                  summaries={subjectSummaries}
                  totalRevisionsCount={revisionsDone || streakStats.totalActiveDays}
                />
              </Part>
            </Reveal>
          </div>

          {/* ------------------------------------------------------------------ */}
          {/* Section G: Deadlines met, missed and still open */}
          {/* ------------------------------------------------------------------ */}
          <Reveal className="min-w-0">
            <DeadlinesCard />
          </Reveal>

          {/* ------------------------------------------------------------------ */}
          {/* Section H: Detailed Daily History Table */}
          {/* ------------------------------------------------------------------ */}
          <Reveal className="min-w-0">
            <Part loading={summariesLoading}>
              <AnalyticsHistoryTable
                dailyLogs={dailyLogs}
                subjects={subjects}
                studyBlocks={studyBlocks}
                onSelectDate={handleSelectDate}
              />
            </Part>
          </Reveal>
        </>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Clickable Daily Drill-Down Modal */}
      {/* ------------------------------------------------------------------ */}
      <DailyStudyDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        dateStr={selectedDate}
        onDateChange={(newDate) => setSelectedDate(newDate)}
        dailyLogs={dailyLogs}
        subjects={subjects}
        studyBlocks={studyBlocks}
        activities={activities}
        dailyGoalHours={settings.dailyStudyGoalHours || 6}
      />
    </div>
  );
}
