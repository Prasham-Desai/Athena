import type { Subject } from '@/types';
import { getSubjectDisplayName, subjectStyle } from '@/lib/subject-display';
import { CHART_COLORS, cn } from '@/lib/utils';

/**
 * Shared presentation for the analytics cluster: one Recharts look (axes,
 * grid, cursor, tooltip, legend) and the subject chip used in tables.
 */

/** Axis tick text: 12px, secondary ink. */
export const AXIS_TICK = { fontSize: 12, fill: CHART_COLORS.soft } as const;

/** Horizontal hairlines only. */
export const GRID_PROPS = {
  stroke: CHART_COLORS.grid,
  strokeDasharray: '3 5',
  vertical: false,
} as const;

/** Hover wash behind a bar. */
export const BAR_CURSOR = { fill: 'var(--well)' } as const;

/** Hover band behind a point on a line or area. */
export const LINE_CURSOR = { stroke: 'var(--well)', strokeWidth: 28 } as const;

/** Rounded tops for bars (and for a whole stack). */
export const BAR_RADIUS: [number, number, number, number] = [8, 8, 0, 0];

interface ChartTooltipProps {
  label?: React.ReactNode;
  children: React.ReactNode;
}

/** The floating card every chart tooltip uses. */
export function ChartTooltip({ label, children }: ChartTooltipProps) {
  return (
    <div className="popover max-w-[17rem] px-3 py-2">
      {label !== undefined && label !== '' && <p className="eyebrow mb-1.5 wrap-anywhere">{label}</p>}
      <div className="space-y-1">{children}</div>
    </div>
  );
}

interface ChartTooltipRowProps {
  /** Series colour for the leading dot. */
  color?: string;
  name: React.ReactNode;
  value: React.ReactNode;
}

export function ChartTooltipRow({ color, name, value }: ChartTooltipRowProps) {
  return (
    <p className="flex items-center justify-between gap-4 text-sm">
      <span className="flex min-w-0 items-center gap-2 text-ink-soft">
        {color && (
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
        )}
        <span className="min-w-0">{name}</span>
      </span>
      <span className="num shrink-0 font-semibold text-ink">{value}</span>
    </p>
  );
}

interface ChartLegendProps {
  items: { label: string; color: string }[];
  ariaLabel?: string;
  className?: string;
}

/** Legend as small pills with a colour dot; wraps instead of overflowing. */
export function ChartLegend({ items, ariaLabel = 'Chart legend', className }: ChartLegendProps) {
  return (
    <ul aria-label={ariaLabel} className={cn('flex flex-wrap gap-2', className)}>
      {items.map((item, index) => (
        <li
          key={`${index}-${item.label}`}
          className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full bg-well px-3 py-1 text-sm text-ink-soft"
        >
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
          <span className="min-w-0 wrap-anywhere">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

/** Quiet placeholder shown in place of a chart or list with no data. */
export function ChartEmpty({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('well flex h-full items-center justify-center px-5 py-8 text-center text-sm text-ink-soft', className)}>
      <p className="max-w-sm">{children}</p>
    </div>
  );
}

interface SubjectChipProps {
  subject: Pick<Subject, 'name' | 'details' | 'color'>;
  className?: string;
}

/** A subject as a small tinted pill; long names shorten with the full name on hover. */
export function SubjectChip({ subject, className }: SubjectChipProps) {
  const name = getSubjectDisplayName(subject);
  return (
    <span
      style={subjectStyle(subject.color)}
      title={name}
      className={cn('tag max-w-full bg-subject-soft text-subject-ink', className)}
    >
      <span className="truncate leading-normal">{name}</span>
    </span>
  );
}
