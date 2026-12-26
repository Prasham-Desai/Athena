'use client';

import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Minus } from '@/components/ui/icons';
import { SubjectSeal } from '@/components/shared/subject-glyph';
import { cn } from '@/lib/utils';
import type { Subject } from '@/types';

const EASE = [0.22, 1, 0.36, 1] as const;

interface TreeRowProps {
  name: string;
  /** `mixed` when only some of what is under it is ticked. */
  checked: boolean | 'mixed';
  onCheck: () => void;
  /** Set on a subject's row: shows its seal. */
  subject?: Subject;
  /** A quiet line under the name, e.g. "3 of 12 done". */
  note?: React.ReactNode;
  /** Sits under the note, e.g. a progress meter. */
  extra?: React.ReactNode;
  /** Finished: the row steps back. */
  isDulled?: boolean;
  isStartingOpen?: boolean;
  /** What the row opens to. Without it the whole row is the checkbox. */
  children?: React.ReactNode;
}

/** One line of a subject, chapter, topic and subtopic tree: a checkbox, a name, and what is under it. */
export function TreeRow({ name, checked, onCheck, subject, note, extra, isDulled = false, isStartingOpen = false, children }: TreeRowProps) {
  const [isOpen, setIsOpen] = useState(isStartingOpen);
  const panelId = useId();
  const nameId = useId();

  const text = (
    <span className="min-w-0 flex-1">
      <span
        id={nameId}
        className={cn(
          'block wrap-anywhere transition-colors duration-500',
          subject ? 'text-base font-semibold' : children ? 'text-sm font-semibold' : 'text-sm font-medium',
          isDulled ? 'text-ink-faint line-through decoration-1' : 'text-ink',
        )}
      >
        {name}
      </span>
      {note && <span className="num mt-0.5 block text-xs text-ink-soft">{note}</span>}
      {extra}
    </span>
  );

  if (!children) {
    return (
      <button type="button" role="checkbox" aria-checked={checked} aria-labelledby={nameId} onClick={onCheck} className="group flex min-h-11 w-full items-center gap-3 py-1.5 text-left">
        <span className="check" data-checked={checked} aria-hidden="true"><Check weight="bold" /></span>
        {text}
      </button>
    );
  }

  return (
    <>
      <div className={cn('flex items-center gap-3', subject ? 'py-3' : 'py-1')}>
        <button type="button" role="checkbox" aria-checked={checked} aria-labelledby={nameId} onClick={onCheck} className="check">
          {checked === 'mixed' ? <Minus weight="bold" /> : <Check weight="bold" />}
        </button>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((open) => !open)}
          className="group flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
        >
          {subject && (
            <span className={cn('shrink-0 transition-opacity duration-500', isDulled && 'opacity-50')}>
              <SubjectSeal icon={subject.icon} color={subject.color} name={subject.name} size="sm" />
            </span>
          )}
          {text}
          <ChevronDown aria-hidden="true" className={cn('h-4 w-4 shrink-0 text-ink-soft transition-transform duration-300 ease-out', isOpen && 'rotate-180')} />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            // The padding leaves room for focus rings inside the clipped panel.
            className="-mr-1 overflow-hidden pr-1"
          >
            <div className="mb-2 ml-3 border-l border-line pl-4 sm:pl-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
