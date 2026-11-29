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
 * Topic filter as a row of roomy tabs, each with its count. An ink thumb slides
 * to the choice.
 *
 *   phones    one row that scrolls sideways inside its own track (it sits in a
 *             sticky toolbar, so it stays one line tall); the track fades out
 *             at its right edge to show there is more
 *   tablets   one row across the toolbar, the tabs sharing the width
 *   laptops   one compact row beside the search
 *
 * The track is the only thing that scrolls: it can never push the page sideways.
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
        'flex w-full min-w-0 gap-1 overflow-x-auto rounded-full bg-well p-1 scrollbar-none lg:w-auto lg:max-w-full',
        'max-sm:pr-8 max-sm:[mask-image:linear-gradient(to_right,currentColor_calc(100%_-_2rem),transparent)]',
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
              'relative flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full pl-4 pr-3 text-sm font-bold whitespace-nowrap transition-colors duration-300 focus-visible:outline-offset-1',
              'md:flex-auto lg:flex-none',
              active ? 'text-paper' : 'text-ink-soft hover:text-ink',
            )}
          >
            {active && (
              <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-ink" transition={SPRING} />
            )}
            <span className="relative">{option.label}</span>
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
