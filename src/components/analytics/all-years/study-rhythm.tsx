'use client';

import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import type { Overview } from '@/types/insights';
import { formatDurationHuman } from '@/lib/study-analytics';
import { CHART_COLORS, formatCount } from '@/lib/utils';
import { SectionHeading } from '@/components/ui/section-heading';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { ChartEmpty } from '@/components/analytics/analytics-ui';
import { BarPlot, hourData, hourLabel } from '@/components/analytics/bar-plot';

const formatHours = (hours: number) => formatDurationHuman(Math.round(hours * 60));
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function MonthlyHours({ months }: { months: Overview['months'] }) {
  const data = months.map(({ month, minutes }) => ({
    label: format(parseISO(`${month}-01`), months.length > 12 ? 'MMM yy' : 'MMM'),
    title: format(parseISO(`${month}-01`), 'MMMM yyyy'),
    value: minutes / 60,
  }));
  return (
    <section className="card h-full p-5 sm:p-7" aria-labelledby="analytics-months-title">
      <SectionHeading id="analytics-months-title" title="Study Hours by Month" description="All years together" />
      {data.length === 0 ? (
        <ChartEmpty className="h-60">No study time recorded yet</ChartEmpty>
      ) : (
        <BarPlot
          data={data}
          name="Study time"
          unit="h"
          format={(hours) => (hours < 10 ? formatHours(hours) : `${Math.round(hours)}h`)}
          showValues={data.length <= 9}
        />
      )}
    </section>
  );
}

type Rhythm = 'hour' | 'weekday';

/** Which hours and which weekdays the studying happens in. */
export function StudyRhythm({ hours, weekdays, timedSessions }: Pick<Overview, 'hours' | 'weekdays' | 'timedSessions'>) {
  const [view, setView] = useState<Rhythm>('hour');
  const values = view === 'hour' ? hours : weekdays;
  const most = values.indexOf(Math.max(...values));
  const isEmpty = values.every((value) => value === 0);

  return (
    <section className="card h-full p-5 sm:p-7" aria-labelledby="analytics-rhythm-title">
      <SectionHeading
        id="analytics-rhythm-title"
        title="When You Study"
        description={view === 'hour' ? `From ${formatCount(timedSessions)} timed sessions, by the hour they began` : 'All recorded study time'}
        action={
          <SegmentedControl
            value={view}
            onChange={setView}
            options={[
              { value: 'hour', label: 'Hour' },
              { value: 'weekday', label: 'Weekday' },
            ]}
            ariaLabel="Group study time by"
          />
        }
      />
      {isEmpty ? (
        <ChartEmpty className="h-60">No study time recorded yet</ChartEmpty>
      ) : (
        <>
          <p className="mb-3 text-sm text-ink-soft">
            Most often{' '}
            <strong className="font-semibold text-ink">
              {view === 'hour' ? `from ${hourLabel(most)} to ${hourLabel((most + 1) % 24)}` : `on a ${DAYS[most]}`}
            </strong>
          </p>
          <BarPlot
            key={view}
            data={
              view === 'hour'
                ? hourData(hours, 60)
                : weekdays.map((minutes, day) => ({ label: DAYS[day].slice(0, 3), title: DAYS[day], value: minutes / 60 }))
            }
            name="Study time"
            unit="h"
            format={formatHours}
            color={CHART_COLORS.iris}
          />
        </>
      )}
    </section>
  );
}
