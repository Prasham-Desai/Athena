import { cn } from '@/lib/utils';
import type { ChapterWeightage } from '@/lib/exam-weightage';

const QUESTION_TYPES = [
  { key: 'mcq', label: 'MCQ', title: 'Multiple choice questions', tone: 'tag-iris' },
  { key: 'saq', label: 'SAQ', title: 'Short answer questions', tone: 'tag-gold' },
  { key: 'laq', label: 'LAQ', title: 'Long answer questions', tone: 'tag-rose' },
] as const;

/**
 * The question types a chapter is asked as; types it is not asked as are left out. Each type
 * keeps its own colour, and the row keeps its height, so cards match whether it holds one or three.
 */
export function QuestionTypeTags({ weightage, className }: { weightage: ChapterWeightage; className?: string }) {
  const asked = QUESTION_TYPES.filter(({ key }) => weightage[key]);
  const Tag = asked.length ? 'ul' : 'div';
  return (
    <Tag aria-label={asked.length ? 'Question types in the theory exam' : undefined} className={cn('flex min-h-[1.6rem] min-w-0 flex-wrap items-center gap-1.5', className)}>
      {asked.map(({ key, label, title, tone }) => (
        <li key={key} title={title} className={cn('tag px-2.5', tone)}>{label}</li>
      ))}
    </Tag>
  );
}

/** Opens a group of chapters: which ones on the left, the marks they share on the right. */
export function MarksDivider({ weightage }: { weightage: ChapterWeightage }) {
  const { marks, chapters } = weightage;
  const first = chapters[0];
  const last = chapters[chapters.length - 1];
  // The line draws itself across, then the marks appear at its end (globals.css).
  const line = 'draw-line h-0.5 rounded-full bg-rose/45';
  return (
    <h2 className="flex items-center gap-3 sm:gap-4">
      <span aria-hidden="true" className={cn(line, 'w-4 sm:w-10')} />
      <span className="num shrink-0 font-sans text-sm font-bold text-ink-soft">
        {first === last ? `Chapter ${first}` : `Chapters ${first}–${last}`}
        <span className="sr-only">, </span>
      </span>
      <span aria-hidden="true" style={{ animationDelay: '120ms' }} className={cn(line, 'min-w-4 flex-1')} />
      <span className="draw-end display shrink-0 text-xl text-ink">
        <span className="num">{marks}</span> {marks === 1 ? 'Mark' : 'Marks'}
      </span>
      <span aria-hidden="true" style={{ animationDelay: '640ms' }} className={cn(line, 'w-4 sm:w-10')} />
    </h2>
  );
}
