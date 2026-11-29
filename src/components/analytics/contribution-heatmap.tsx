'use client';

import { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  BookOpen,
  RotateCcw,
  Flame,
  Trophy,
  Calendar,
  Sparkles,
  type IconType,
} from '@/components/ui/icons';
import { format, parseISO } from 'date-fns';
import type { DailyLog, Subject, StudyBlock } from '@/types';
import { getSubjectDisplayName } from '@/lib/subject-display';
import {
  generateHeatmapGrid,
  calculateStreaks,
  CalendarDayCell,
  HeatmapMetric,
} from '@/lib/analytics-calculations';
import { cn, type Tone } from '@/lib/utils';
import { SectionHeading } from '@/components/ui/section-heading';
import { SegmentedControl, type SegmentOption } from '@/components/ui/segmented-control';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface ContributionHeatmapProps {
  dailyLogs: DailyLog[];
  subjects: Subject[];
  studyBlocks?: StudyBlock[];
  dailyGoalHours?: number;
  onSelectDate: (date: string) => void;
  selectedDate?: string | null;
}

// ---------------------------------------------------------------------------
// Cell colours: an empty well, then four steps of rose mixed into the surface
// ---------------------------------------------------------------------------

const HEAT_SCALE = [
  'var(--well)',
  'color-mix(in srgb, var(--rose) 25%, var(--surface-solid))',
  'color-mix(in srgb, var(--rose) 45%, var(--surface-solid))',
  'color-mix(in srgb, var(--rose) 70%, var(--surface-solid))',
  'var(--rose)',
] as const;

const HEAT_LEVEL_TITLES = ['0', 'Low', 'Medium', 'High', 'Very high'] as const;

function getCellColor(cell: CalendarDayCell): string {
  if (cell.isFuture) return HEAT_SCALE[0];
  return HEAT_SCALE[cell.intensity] ?? HEAT_SCALE[0];
}

const METRIC_OPTIONS: SegmentOption<HeatmapMetric>[] = [
  { value: 'hours', label: 'Hours' },
  { value: 'topics', label: 'Topics' },
  { value: 'revisions', label: 'Revisions' },
];

/** Space the hover card needs above a cell; with less, it opens below instead. */
const TOOLTIP_ROOM_PX = 340;

interface YearSummaryItem {
  label: string;
  value: React.ReactNode;
  unit?: string;
  icon: IconType;
  tone: Tone;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ContributionHeatmap({
  dailyLogs,
  subjects,
  studyBlocks = [],
  dailyGoalHours = 6,
  onSelectDate,
  selectedDate,
}: ContributionHeatmapProps) {
  const currentSystemYear = new Date().getFullYear();

  // Find all available years from dailyLogs and current year
  const availableYears = useMemo(() => {
    const yearsSet = new Set<number>();
    yearsSet.add(currentSystemYear);
    dailyLogs.forEach((l) => {
      const yr = parseInt(l.date.slice(0, 4), 10);
      if (!isNaN(yr)) yearsSet.add(yr);
    });
    studyBlocks.forEach((b) => {
      const yr = parseInt(b.date.slice(0, 4), 10);
      if (!isNaN(yr)) yearsSet.add(yr);
    });
    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [dailyLogs, studyBlocks, currentSystemYear]);

  const [selectedYear, setSelectedYear] = useState<number>(availableYears[0] || currentSystemYear);
  const [metric, setMetric] = useState<HeatmapMetric>('hours');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');

  // Tooltip State
  const [hoveredCell, setHoveredCell] = useState<CalendarDayCell | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number; below: boolean } | null>(null);
  const containerRef = useRef<HTMLElement>(null);

  // Generate Calendar Grid
  const grid = useMemo(() => {
    return generateHeatmapGrid({
      year: selectedYear,
      dailyLogs,
      metric,
      filterSubjectId: selectedSubjectId === 'all' ? undefined : selectedSubjectId,
      subjects,
      studyBlocks,
    });
  }, [selectedYear, dailyLogs, metric, selectedSubjectId, subjects, studyBlocks]);

  // Year Streaks & Summaries
  const yearStats = useMemo(() => {
    const activeDatesInYear = dailyLogs
      .filter((l) => {
        const yr = parseInt(l.date.slice(0, 4), 10);
        return yr === selectedYear && (l.studyMinutes > 0 || l.topicsCompleted > 0 || l.revisionsCompleted > 0);
      })
      .map((l) => l.date);

    const streaks = calculateStreaks(activeDatesInYear);

    // Most productive day in the selected year
    let bestDay: { date: string; hours: number; sessions: number } | null = null;
    dailyLogs.forEach((l) => {
      const yr = parseInt(l.date.slice(0, 4), 10);
      if (yr === selectedYear && l.studyMinutes > 0) {
        const hrs = l.studyMinutes / 60;
        if (!bestDay || hrs > bestDay.hours) {
          bestDay = {
            date: l.date,
            hours: Number(hrs.toFixed(1)),
            sessions: l.sessions?.length || 1,
          };
        }
      }
    });

    const avgDurationPerActiveDay =
      grid.activeDaysCount > 0 ? (grid.totalHours / grid.activeDaysCount).toFixed(1) : '0.0';

    return {
      ...streaks,
      avgDurationPerActiveDay,
      mostProductiveDay: bestDay,
    };
  }, [dailyLogs, selectedYear, grid]);

  // Handle cell mouse enter for tooltip
  const handleCellMouseEnter = (cell: CalendarDayCell, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const containerRect = containerRef.current?.getBoundingClientRect();

    if (containerRect) {
      // Calculate relative position to container; the card opens above the cell,
      // or below it when the cell sits too close to the top of the screen.
      const relativeX = rect.left - containerRect.left + rect.width / 2;
      const below = rect.top < TOOLTIP_ROOM_PX;
      const relativeY = (below ? rect.bottom : rect.top) - containerRect.top;
      setTooltipPos({ x: relativeX, y: relativeY, below });
    }
    setHoveredCell(cell);
  };

  const handleCellMouseLeave = () => {
    setHoveredCell(null);
    setTooltipPos(null);
  };

  const handlePrevYear = () => {
    const prevYear = selectedYear - 1;
    setSelectedYear(prevYear);
  };

  const handleNextYear = () => {
    const nextYear = selectedYear + 1;
    setSelectedYear(nextYear);
  };

  const weekdays = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

  const yearSummary: YearSummaryItem[] = [
    { label: 'Total Hours', value: grid.totalHours, unit: 'hrs', icon: Clock, tone: 'rose' },
    { label: 'Active Days', value: grid.activeDaysCount, unit: 'days', icon: Calendar, tone: 'sage' },
    { label: 'Topics', value: grid.totalTopics, icon: BookOpen, tone: 'sage' },
    { label: 'Revisions', value: grid.totalRevisions, icon: RotateCcw, tone: 'gold' },
    { label: 'Avg/Active Day', value: yearStats.avgDurationPerActiveDay, unit: 'h', icon: Sparkles, tone: 'iris' },
    { label: 'Current Streak', value: yearStats.currentStreak, unit: 'days', icon: Flame, tone: 'gold' },
    { label: 'Longest Streak', value: yearStats.longestStreak, unit: 'days', icon: Trophy, tone: 'gold' },
  ];

  const goalReached = hoveredCell ? hoveredCell.studyHours >= dailyGoalHours : false;

  return (
    <section ref={containerRef} className="card p-5 sm:p-7" aria-labelledby="analytics-heatmap-title">
      {/* ------------------------------------------------------------------ */}
      {/* Header Controls */}
      {/* ------------------------------------------------------------------ */}
      <SectionHeading
        id="analytics-heatmap-title"
        title="Study Contribution Heatmap"
        description="GitHub-style yearly visualization of study duration, completions, and revision habits."
        action={
          <span className="tag tag-rose num">
            {grid.activeDaysCount} active days in {selectedYear}
          </span>
        }
      />

      {/* Filters and Controls */}
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        {/* Metric Selector */}
        <div className="min-w-0 max-w-full">
          <SegmentedControl
            value={metric}
            onChange={setMetric}
            options={METRIC_OPTIONS}
            layoutId="analytics-heatmap-metric"
            ariaLabel="Heatmap metric"
          />
        </div>

        {/* Subject Filter Dropdown */}
        <select
          aria-label="Filter heatmap by subject"
          value={selectedSubjectId}
          onChange={(e) => setSelectedSubjectId(e.target.value)}
          className="field field-sm min-w-0 flex-1 basis-40 sm:w-auto sm:max-w-64 sm:flex-none sm:basis-auto"
        >
          <option value="all">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {getSubjectDisplayName(s)}
            </option>
          ))}
        </select>

        {/* Year Navigator */}
        <div className="flex items-center gap-1 lg:ml-auto">
          <button
            type="button"
            onClick={handlePrevYear}
            className="btn btn-ghost btn-icon btn-sm"
            title="Previous year"
            aria-label="Previous year"
          >
            <ChevronLeft className="h-4 w-4" weight="bold" aria-hidden="true" />
          </button>
          <select
            aria-label="Select year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="field field-sm num w-auto"
          >
            {/* A year reached with the arrows may hold no records yet; keep it selectable. */}
            {!availableYears.includes(selectedYear) && <option value={selectedYear}>{selectedYear}</option>}
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleNextYear}
            className="btn btn-ghost btn-icon btn-sm"
            title="Next year"
            aria-label="Next year"
          >
            <ChevronRight className="h-4 w-4" weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Heatmap Grid & Headers: scrolls sideways inside the card on small screens */}
      {/* ------------------------------------------------------------------ */}
      <div className="overflow-x-auto pb-1">
        <div
          className="grid min-w-[68rem] select-none gap-[3px] p-2 lg:min-w-[54rem]"
          style={{ gridTemplateColumns: `auto repeat(${grid.columns.length}, minmax(0, 1fr))` }}
        >
          {/* Month Header Row: each label spans the weeks up to the next month */}
          {grid.monthHeaders.map((mh, idx) => {
            const next = grid.monthHeaders[idx + 1];
            return (
              <span
                key={idx}
                className="truncate pb-1.5 text-xs font-semibold text-ink-soft"
                style={{
                  gridRow: 1,
                  gridColumn: `${mh.weekColumn + 2} / ${next ? next.weekColumn + 2 : -1}`,
                }}
              >
                {mh.shortName}
              </span>
            );
          })}

          {/* Weekday labels on the left */}
          {weekdays.map((wd, idx) => (
            <span
              key={idx}
              className="self-center pr-2 text-right text-xs leading-[0] text-ink-soft"
              style={{ gridColumn: 1, gridRow: idx + 2 }}
            >
              {wd}
            </span>
          ))}

          {/* Weeks columns */}
          {grid.columns.map((column, colIdx) =>
            column.map((cell, rowIdx) => {
              if (!cell) return null;

              const isSelected = selectedDate === cell.date;

              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => onSelectDate(cell.date)}
                  onMouseEnter={(e) => handleCellMouseEnter(cell, e)}
                  onMouseLeave={handleCellMouseLeave}
                  aria-label={`Date: ${cell.date}, Intensity: ${cell.intensity}`}
                  style={{
                    gridColumn: colIdx + 2,
                    gridRow: rowIdx + 2,
                    backgroundColor: getCellColor(cell),
                  }}
                  className={cn(
                    'relative aspect-square w-full rounded-[30%] transition-transform duration-300 ease-out hover:z-10 hover:scale-125',
                    cell.isFuture && 'opacity-50',
                    isSelected && 'z-10 scale-125 ring-2 ring-ink ring-offset-2 ring-offset-surface-solid'
                  )}
                />
              );
            })
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Heatmap Legend & Summary Footer */}
      {/* ------------------------------------------------------------------ */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-4">
        {/* Metric info */}
        <p className="min-w-0 text-sm text-ink-soft">
          <span className="font-semibold text-ink">
            {metric === 'hours' && 'Study Duration scale:'}
            {metric === 'topics' && 'Topics Completed scale:'}
            {metric === 'revisions' && 'Revisions Completed scale:'}
          </span>{' '}
          <span className="num">
            {metric === 'hours' && '0h • <1h • 1-2.5h • 2.5-4.5h • 4.5h+'}
            {metric === 'topics' && '0 • 1 • 2-3 • 4-6 • 7+ topics'}
            {metric === 'revisions' && '0 • 1 • 2 • 3-4 • 5+ revisions'}
          </span>
        </p>

        {/* Legend */}
        <div className="flex shrink-0 items-center gap-1.5 text-xs text-ink-soft">
          <span className="mr-1">Less</span>
          {HEAT_SCALE.map((fill, level) => (
            <span
              key={level}
              title={HEAT_LEVEL_TITLES[level]}
              className="h-3.5 w-3.5 rounded-[30%]"
              style={{ backgroundColor: fill }}
            />
          ))}
          <span className="ml-1">More</span>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Annual Summary Metrics Bar */}
      {/* ------------------------------------------------------------------ */}
      <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-5 border-t border-line pt-5 sm:grid-cols-4 xl:grid-cols-7">
        {yearSummary.map((item) => (
          <div key={item.label} className={cn('flex min-w-0 flex-col-reverse gap-1', `tone-${item.tone}`)}>
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              <item.icon className="h-4 w-4 shrink-0 text-tone" weight="fill" aria-hidden="true" />
              <span className="min-w-0">{item.label}</span>
            </dt>
            <dd className="flex flex-wrap items-baseline gap-x-1.5">
              <span className="figure text-2xl text-ink">{item.value}</span>
              {item.unit && <span className="text-sm text-ink-soft">{item.unit}</span>}
            </dd>
          </div>
        ))}
      </dl>

      {/* ------------------------------------------------------------------ */}
      {/* Interactive Floating Tooltip */}
      {/* ------------------------------------------------------------------ */}
      <AnimatePresence>
        {hoveredCell && tooltipPos && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'popover pointer-events-none absolute z-[var(--z-popover)] w-64 max-w-[calc(100%-1rem)] px-3.5 py-3',
              tooltipPos.below ? 'origin-top' : 'origin-bottom'
            )}
            style={{
              // Centred on the cell, kept inside the card's edges
              left: `clamp(8.5rem, ${tooltipPos.x}px, calc(100% - 8.5rem))`,
              top: `${tooltipPos.below ? tooltipPos.y + 10 : tooltipPos.y - 10}px`,
              x: '-50%',
              y: tooltipPos.below ? '0%' : '-100%',
            }}
          >
            {/* Date and Day */}
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line pb-2">
              <p className="text-sm font-semibold text-ink">
                {format(parseISO(hoveredCell.date), 'EEEE, MMMM d, yyyy')}
              </p>
              {hoveredCell.isFuture && <span className="tag tag-neutral">Future</span>}
            </div>

            {/* Study Duration */}
            <p className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-1.5 text-ink-soft">
                <Clock className="h-4 w-4 shrink-0 text-rose" aria-hidden="true" />
                Study Duration:
              </span>
              <span className="num font-semibold text-ink">
                {hoveredCell.studyMinutes > 0
                  ? `${Math.floor(hoveredCell.studyMinutes / 60)}h ${hoveredCell.studyMinutes % 60}m`
                  : '0m (No activity)'}
              </span>
            </p>

            {/* Sessions count */}
            {hoveredCell.sessionsCount > 0 && (
              <p className="mt-1 flex items-center justify-between gap-3 text-sm">
                <span className="text-ink-soft">Sessions recorded:</span>
                <span className="num font-semibold text-ink">{hoveredCell.sessionsCount}</span>
              </p>
            )}

            {/* Topics & Revisions */}
            {(hoveredCell.topicsCompleted > 0 || hoveredCell.revisionsCompleted > 0) && (
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span className="num">{hoveredCell.topicsCompleted} topics</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <RotateCcw className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span className="num">{hoveredCell.revisionsCompleted} revisions</span>
                </span>
              </p>
            )}

            {/* Subjects Studied */}
            {hoveredCell.subjectsStudied.length > 0 && (
              <p className="mt-2 line-clamp-2 text-xs text-ink-soft">
                Subjects: <span className="font-semibold text-ink">{hoveredCell.subjectsStudied.join(', ')}</span>
              </p>
            )}

            {/* Daily Goal Progress Bar */}
            {dailyGoalHours > 0 && !hoveredCell.isFuture && (
              <div className="mt-2.5">
                <p className="mb-1.5 flex items-center justify-between gap-3 text-xs text-ink-soft">
                  <span>Daily Goal ({dailyGoalHours}h)</span>
                  <span className="num font-semibold text-ink">
                    {Math.round((hoveredCell.studyHours / dailyGoalHours) * 100)}%
                  </span>
                </p>
                <div className={cn('meter', goalReached && 'tone-sage')}>
                  <div
                    className={cn('meter-fill', goalReached && 'meter-fill-tone')}
                    style={{
                      width: `${Math.min(100, Math.round((hoveredCell.studyHours / dailyGoalHours) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <p className="mt-2.5 text-center text-xs text-ink-soft">Click date to view detailed session log</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
