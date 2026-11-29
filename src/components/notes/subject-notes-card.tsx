'use client';

import { ArrowRight } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/reveal';
import { SubjectSeal } from '@/components/shared/subject-glyph';
import { getSubjectDisplayName } from '@/lib/subject-display';
import type { Subject } from '@/types';

export interface SubjectNotesCardProps {
  subject: Subject;
  stats: { total: number; pdfs: number; images: number };
  onSelect: (subjectId: string) => void;
  index?: number;
}

/**
 * A subject's notebook on the notes overview: its seal and name, how many
 * documents it holds and how they split between PDFs and images.
 * The whole card is one button that opens the subject's notes.
 */
export function SubjectNotesCard({
  subject,
  stats,
  onSelect,
  index = 0,
}: SubjectNotesCardProps) {
  const displayName = getSubjectDisplayName(subject);
  const chaptersCount = subject.chapters?.length || 0;
  const pdfShare = stats.total > 0 ? (stats.pdfs / stats.total) * 100 : 0;
  const imageShare = stats.total > 0 ? (stats.images / stats.total) * 100 : 0;

  return (
    // Stagger across a row, so cards further down the page never wait long once scrolled to
    <Reveal delay={(index % 3) * 0.08} className="flex w-full min-w-0">
      <button
        type="button"
        onClick={() => onSelect(subject.id)}
        className="card card-lift group flex w-full min-w-0 flex-col p-5 text-left sm:p-6"
      >
        <span className="flex min-w-0 items-start gap-4">
          <SubjectSeal icon={subject.icon} color={subject.color} name={subject.name} />
          <span className="min-w-0 flex-1">
            <span className="display block text-xl text-ink wrap-anywhere">{displayName}</span>
            <span className="mt-1.5 block text-sm text-ink-soft">
              <span className="num">{chaptersCount}</span> {chaptersCount === 1 ? 'chapter' : 'chapters'}
            </span>
          </span>
        </span>

        <span className="mt-auto block pt-6">
          <span className="grid grid-cols-3 gap-3">
            <span className="min-w-0">
              <span className="figure block text-2xl text-ink">{stats.total}</span>
              <span className="mt-1 block text-xs font-semibold text-ink-soft">
                {stats.total === 1 ? 'Document' : 'Documents'}
              </span>
            </span>
            <span className="min-w-0">
              <span className="figure block text-2xl text-ink">{stats.pdfs}</span>
              <span className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose" />
                {stats.pdfs === 1 ? 'PDF' : 'PDFs'}
              </span>
            </span>
            <span className="min-w-0">
              <span className="figure block text-2xl text-ink">{stats.images}</span>
              <span className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-iris" />
                {stats.images === 1 ? 'Image' : 'Images'}
              </span>
            </span>
          </span>

          {/* How the documents split between PDFs and images (the counts above are the legend) */}
          <span aria-hidden="true" className="meter mt-4 flex">
            <span className="h-full bg-rose transition-[width] duration-1000 ease-out" style={{ width: `${pdfShare}%` }} />
            <span className="h-full bg-iris transition-[width] duration-1000 ease-out" style={{ width: `${imageShare}%` }} />
          </span>

          <span className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-line pt-4">
            <span className="min-w-0 text-sm text-ink-soft">
              {stats.total === 0 ? 'No notes yet' : `${stats.total} ${stats.total === 1 ? 'document' : 'documents'} available`}
            </span>
            <span className="link-quiet group-hover:[background-size:100%_2px]">
              Open workspace
              <ArrowRight className="h-3.5 w-3.5 group-hover:[transform:translateX(3px)]" aria-hidden="true" />
            </span>
          </span>
        </span>
      </button>
    </Reveal>
  );
}

export default SubjectNotesCard;
