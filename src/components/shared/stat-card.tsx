'use client';

import { cn, type Tone } from '@/lib/utils';
import type { IconType } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/loading';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: IconType;
  /** Kept for API compatibility. Use `tone` to colour the icon badge. */
  color?: string;
  /** Colour of the icon badge: rose (default), sage, gold, berry, iris, neutral. */
  tone?: Tone;
  trend?: { value: number; positive: boolean };
  className?: string;
  isLoading?: boolean;
}

/**
 * A statistic: a pastel icon badge, one serif figure and its label.
 * The card lifts on hover and its badge turns a little. Wrap it in Reveal for an entrance.
 */
export function StatCard({ title, value, subtitle, icon: Icon, tone = 'rose', trend, className, isLoading = false }: StatCardProps) {
  return (
    <div className={cn('card card-lift group flex h-full min-w-0 flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5', `tone-${tone}`, className)}>
      <span className="orb" aria-hidden="true">
        <Icon weight="fill" />
      </span>
      <div className="min-w-0 max-w-full flex-1">
        {isLoading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <p className="figure text-2xl text-ink wrap-anywhere sm:text-3xl">{value}</p>
        )}
        <p className="mt-1 text-sm font-semibold text-ink-soft">{title}</p>
        {isLoading ? (
          <Skeleton className="mt-2 h-3 w-24" />
        ) : (
          subtitle && <p className="mt-0.5 text-xs text-ink-soft">{subtitle}</p>
        )}
        {trend && !isLoading && (
          <p className={cn('num mt-1 text-xs font-bold', trend.positive ? 'text-sage-ink' : 'text-berry-ink')}>
            {trend.positive ? '↑' : '↓'} {Math.abs(trend.value)}% from last week
          </p>
        )}
      </div>
    </div>
  );
}
