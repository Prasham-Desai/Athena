'use client';

import type { IconType } from '@/components/ui/icons';
import { SlidingHighlight } from '@/components/ui/sliding-highlight';
import { cn } from '@/lib/utils';

export interface SegmentOption<T extends string> {
  value: T;
  label: React.ReactNode;
  icon?: IconType;
  /** Optional count shown after the label. */
  count?: number;
  /** Required when `iconOnly` hides the label. */
  ariaLabel?: string;
  disabled?: boolean;
}

interface SegmentedProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: SegmentOption<T>[];
  ariaLabel: string;
  iconOnly?: boolean;
  className?: string;
}

/**
 * Segmented control for mutually exclusive views and filters
 * (grid / list, task status, date ranges). A paper thumb slides to the choice.
 */
export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  iconOnly = false,
  className,
}: SegmentedProps<T>) {
  return (
    <div data-highlight-track role="group" aria-label={ariaLabel} className={cn('seg', className)}>
      {options.map((option) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            aria-label={iconOnly ? option.ariaLabel ?? String(option.label) : option.ariaLabel}
            title={iconOnly ? option.ariaLabel ?? String(option.label) : undefined}
            disabled={option.disabled}
            className={cn('seg-item', iconOnly && 'px-2.5')}
          >
            {active && <SlidingHighlight className="seg-thumb" />}
            {Icon && <Icon className="h-4 w-4 shrink-0" weight={active ? 'fill' : 'regular'} />}
            {!iconOnly && <span>{option.label}</span>}
            {!iconOnly && option.count !== undefined && <span className="count">{option.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Underlined tabs for page-level sections (papers, story types).
 * The red rubric bar slides under the active tab.
 */
export function UnderlineTabs<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className,
}: SegmentedProps<T>) {
  return (
    <div data-highlight-track role="tablist" aria-label={ariaLabel} className={cn('tabs', className)}>
      {options.map((option) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            disabled={option.disabled}
            className="tab"
          >
            {Icon && <Icon className="h-4 w-4 shrink-0" weight={active ? 'fill' : 'regular'} />}
            <span>{option.label}</span>
            {option.count !== undefined && <span className="count">{option.count}</span>}
            {active && <SlidingHighlight className="tab-indicator" />}
          </button>
        );
      })}
    </div>
  );
}
