'use client';

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_COLORS, cn } from '@/lib/utils';
import {
  AXIS_TICK,
  BAR_CURSOR,
  BAR_RADIUS,
  GRID_PROPS,
  ChartTooltip,
  ChartTooltipRow,
} from '@/components/analytics/analytics-ui';

export interface BarPlotDatum {
  /** Under the bar. */
  label: string;
  /** In the tooltip, when the axis label is shortened. */
  title?: string;
  value: number;
}

interface BarPlotProps {
  data: BarPlotDatum[];
  /** What the bars measure. */
  name: string;
  format: (value: number) => string;
  unit?: string;
  color?: string;
  /** Writes each value above its bar. Only for a handful of bars. */
  showValues?: boolean;
  className?: string;
}

interface PlotTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: BarPlotDatum }>;
}

/** One series of columns, with a tooltip and the same figures as a table for screen readers. */
export function BarPlot({ data, name, format, unit, color = CHART_COLORS.rose, showValues = false, className }: BarPlotProps) {
  const renderTooltip = ({ active, payload }: PlotTooltipProps) => {
    const datum = payload?.[0]?.payload;
    if (!active || !datum) return null;
    return (
      <ChartTooltip label={datum.title ?? datum.label}>
        <ChartTooltipRow color={color} name={name} value={format(datum.value)} />
      </ChartTooltip>
    );
  };

  return (
    <div className={cn('relative h-60 min-w-0 sm:h-64', className)}>
      <div aria-hidden="true" className="h-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: showValues ? 24 : 10, right: 4, left: 0, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid {...GRID_PROPS} />
            <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} tickMargin={10} minTickGap={10} />
            <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={44} unit={unit} allowDecimals={false} />
            <Tooltip content={renderTooltip} cursor={BAR_CURSOR} />
            <Bar dataKey="value" name={name} fill={color} radius={BAR_RADIUS} maxBarSize={24}>
              {showValues && (
                <LabelList
                  dataKey="value"
                  position="top"
                  // No-break spaces keep a label such as "2h 6m" on one line
                  formatter={(value) => (Number(value) > 0 ? format(Number(value)).replaceAll(' ', '\u00a0') : '')}
                  style={{ fontSize: 12, fontWeight: 600, fill: CHART_COLORS.ink }}
                />
              )}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{name}</caption>
        <tbody>
          {data.map((datum) => (
            <tr key={datum.label}>
              <th scope="row">{datum.title ?? datum.label}</th>
              <td>{format(datum.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** "6 AM" for 6, "12 PM" for 12. */
export const hourLabel = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

/** Columns for the 24 hours of a day. */
export const hourData = (hours: number[], scale = 1): BarPlotDatum[] =>
  hours.map((value, hour) => ({
    label: hourLabel(hour),
    title: `${hourLabel(hour)} – ${hourLabel((hour + 1) % 24)}`,
    value: value / scale,
  }));
