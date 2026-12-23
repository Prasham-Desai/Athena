'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface TaskDescriptionProps {
  text: string;
  /** The task's title, so the toggle makes sense to a screen reader. */
  taskTitle: string;
  className?: string;
}

/**
 * A task's description in a list: a few lines, with a "Read more" toggle when
 * there is more to read. The toggle appears only when the text is really cut
 * off, which depends on the width: the same text can fit on a desktop and not
 * on a phone.
 */
export function TaskDescription({ text, taskTitle, className }: TaskDescriptionProps) {
  const id = useId();
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [isCut, setIsCut] = useState(false);

  useEffect(() => {
    const element = ref.current;
    // Open text is never cut off, so the last measurement stands until it closes.
    if (!element || expanded) return;
    const observer = new ResizeObserver(() => {
      setIsCut(element.scrollHeight > element.clientHeight + 1);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded, text]);

  return (
    <div className={cn('min-w-0', className)}>
      <p
        ref={ref}
        id={id}
        className={cn(
          'whitespace-pre-line text-sm leading-relaxed text-ink-soft wrap-anywhere',
          !expanded && 'line-clamp-3 sm:line-clamp-2',
        )}
      >
        {text}
      </p>
      {(isCut || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
          aria-controls={id}
          className="link-quiet pointer-coarse:min-h-10"
        >
          {expanded ? 'Show less' : 'Read more'}
          <span className="sr-only"> about {taskTitle}</span>
        </button>
      )}
    </div>
  );
}
