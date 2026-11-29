'use client';

import { cn, PRIORITY_CONFIG, type Tone } from '@/lib/utils';
import type { Priority, TaskCategory } from '@/types';

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  /** Shows a small dot in this tone before the label. */
  tone?: Tone;
}

export const PRIORITY_CHOICES: ChoiceOption<Priority>[] = (['low', 'medium', 'high', 'urgent'] as const).map((value) => ({
  value,
  label: PRIORITY_CONFIG[value].label,
  tone: PRIORITY_CONFIG[value].tone,
}));

export const CATEGORY_CHOICES: ChoiceOption<TaskCategory>[] = [
  { value: 'study', label: 'Study' },
  { value: 'assignment', label: 'Assignment' },
  { value: 'revision', label: 'Revision' },
  { value: 'exam-prep', label: 'Exam Prep' },
  { value: 'other', label: 'Other' },
];

interface ChoicePillsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: ChoiceOption<T>[];
  /** id of the visible label that names the group. */
  labelledBy: string;
  className?: string;
}

/**
 * One-of-a-few choice for the planner forms (priority, category): a group of
 * pills that wraps on narrow dialogs. The chosen pill turns ink.
 */
export function ChoicePills<T extends string>({ value, onChange, options, labelledBy, className }: ChoicePillsProps<T>) {
  return (
    <div role="group" aria-labelledby={labelledBy} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn('btn btn-sm shrink-0', active ? 'btn-ink' : 'btn-outline')}
          >
            {option.tone && (
              <span aria-hidden="true" className={cn('h-2 w-2 shrink-0 rounded-full bg-tone', `tone-${option.tone}`)} />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
