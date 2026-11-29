'use client';

import { motion } from 'framer-motion';
import { cn, type Tone } from '@/lib/utils';

export interface RevisionFilterTab<T extends string> {
  value: T;
  label: string;
  /** How many topics the tab holds; shown as a badge. */
  count: number;
  /** Colours the badge while the tab holds something (the label still says what it is). */
  tone?: Tone;
}

interface RevisionFilterTabsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: RevisionFilterTab<T>[];
  /** Unique id for the sliding thumb. */
  layoutId: string;
  ariaLabel: string;
  className?: string;
}

const SPRING = { type: 'spring', stiffness: 460, damping: 38, mass: 0.8 } as const;

/**
 * Topic filter as roomy tabs, each with its count. An ink thumb slides to the
 * choice.
 *
 *   phones    two by two, so every choice is in view and nothing scrolls away
 *   tablets   one row across the toolbar, tabs sharing the width
 *   laptops   one compact row beside the search
 *
 * The row can still scroll inside its own track if a large text size makes it
 * wider than the toolbar, so it can never push the page sideways.
 */
export function RevisionFilterTabs<T extends string>({
  value,
  onChange,
  options,
  layoutId,
  ariaLabel,
  className,
}: RevisionFilterTabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'grid w-full min-w-0 grid-cols-2 gap-1 rounded-3xl bg-well p-1',
        'md:flex md:overflow-x-auto md:rounded-full md:scrollbar-none lg:w-auto lg:max-w-full',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        const toned = !active && option.tone && option.count > 0;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              'relative flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-full pl-3.5 pr-2.5 text-left text-xs leading-tight font-bold transition-colors duration-300 focus-visible:outline-offset-1',
              'sm:text-sm md:flex-auto md:shrink-0 md:justify-center md:pl-4 md:pr-3 md:whitespace-nowrap lg:flex-none',
              active ? 'text-paper' : 'text-ink-soft hover:text-ink',
            )}
          >
            {active && (
              <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-ink" transition={SPRING} />
            )}
            <span className="relative min-w-0 wrap-anywhere">{option.label}</span>
            <span
              className={cn(
                'count relative shrink-0 transition-colors duration-300',
                active && 'bg-paper/20 text-paper',
                toned && `tone-${option.tone} bg-tone-soft text-tone-ink`,
              )}
            >
              {option.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
