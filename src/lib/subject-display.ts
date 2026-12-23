import type { CSSProperties } from 'react';
import type { Subject } from '@/types';

/** Returns the concise syllabus name used in cards, lists, and controls. */
export function getSubjectDisplayName(subject: Pick<Subject, 'name' | 'details'>): string {
  return subject.name;
}

/** Returns a distinct English title for use on an opened subject page. */
export function getSubjectEnglishTitle(subject: Pick<Subject, 'name' | 'details'>): string | null {
  const englishTitle = subject.details?.['English Title']?.trim();
  if (!englishTitle || englishTitle.toLocaleLowerCase() === subject.name.trim().toLocaleLowerCase()) {
    return null;
  }

  return englishTitle;
}

/**
 * Subject colours are stored per subject and can be any hue. `pigment` tones a
 * stored colour toward the current ink so it reads as text or a stroke in both
 * themes. Use for coloured text, icons and chart strokes.
 */
export function pigment(color: string | null | undefined): string {
  if (!color) return 'var(--rose-ink)';
  return `color-mix(in oklch, ${color} 70%, var(--ink))`;
}

/** A soft tint of a subject colour, for fills behind icons and text. */
export function pigmentWash(color: string | null | undefined, amount = 14): string {
  if (!color) return 'var(--rose-soft)';
  return `color-mix(in oklab, ${color} ${amount}%, var(--surface-solid))`;
}

/**
 * Sets the `--subject` custom property so `text-subject-ink`, `bg-subject`,
 * `bg-subject-soft`, `border-subject` and `.meter-fill-subject` resolve to this
 * subject's colour.
 *
 *   <li style={subjectStyle(subject.color)}> <span className="bg-subject-soft text-subject-ink" /> </li>
 */
export function subjectStyle(color: string | null | undefined): CSSProperties {
  return { '--subject': color || 'var(--rose)' } as CSSProperties;
}

/** The number in the chapter's own name ("Chapter 12: …"), or else its place in the subject. */
export function getChapterNumber(chapter: { name: string }, index: number): number {
  return Number(/^\s*chapter\s+(\d+)\b/i.exec(chapter.name)?.[1]) || index + 1;
}
