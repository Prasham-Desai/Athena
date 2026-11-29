'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  FilePdf,
  Image as ImageIcon,
  BookOpen,
  Tag,
  Edit3,
  Trash2,
  Clock,
  ArrowUpRight,
  FolderOpen,
} from '@/components/ui/icons';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { getSubjectDisplayName, subjectStyle } from '@/lib/subject-display';
import type { NoteDocument, Subject, Chapter, Topic } from '@/types';

interface NoteCardProps {
  note: NoteDocument;
  subject?: Subject | null;
  chapter?: Chapter | null;
  topic?: Topic | null;
  viewMode?: 'grid' | 'list';
  showSubjectPill?: boolean;
  onOpen: (note: NoteDocument) => void;
  onEdit: (note: NoteDocument, e: React.MouseEvent) => void;
  onDelete: (note: NoteDocument, e: React.MouseEvent) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** A subject's name on a soft tint of its own colour. */
export function NoteSubjectPill({
  subject,
  className,
}: {
  subject: Pick<Subject, 'name' | 'details' | 'color'>;
  className?: string;
}) {
  return (
    <span
      style={subjectStyle(subject.color)}
      className={cn(
        'inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full bg-subject-soft px-2.5 py-1 text-2xs font-bold text-subject-ink',
        className,
      )}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-subject" />
      <span className="truncate">{getSubjectDisplayName(subject)}</span>
    </span>
  );
}

/** Decorative page: text lines for a PDF, a picture block for an image. */
function NoteSheet({ isPdf }: { isPdf: boolean }) {
  const Icon = isPdf ? FilePdf : ImageIcon;
  return (
    <div aria-hidden="true" className="mt-1 flex justify-center">
      <div
        className={cn(
          'flex h-24 w-20 flex-col rounded-xl bg-surface-solid p-3 shadow-md transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-105',
          isPdf ? 'tone-rose' : 'tone-iris',
        )}
      >
        <Icon className="h-6 w-6 text-tone-ink" weight="duotone" />
        {isPdf ? (
          <div className="mt-auto space-y-1.5">
            <span className="block h-1 rounded-full bg-line-strong" />
            <span className="block h-1 w-4/5 rounded-full bg-line" />
            <span className="block h-1 w-3/5 rounded-full bg-line" />
          </div>
        ) : (
          <span className="mt-auto block h-9 rounded-md bg-tone-soft" />
        )}
      </div>
    </div>
  );
}

interface NoteActionsProps {
  note: NoteDocument;
  onOpen: (note: NoteDocument) => void;
  onEdit: (note: NoteDocument, e: React.MouseEvent) => void;
  onDelete: (note: NoteDocument, e: React.MouseEvent) => void;
  className?: string;
}

/** Open, edit and delete — always visible, so they work the same on touch. */
function NoteActions({ note, onOpen, onEdit, onDelete, className }: NoteActionsProps) {
  return (
    <div
      className={cn('flex items-center justify-between gap-2', className)}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => onOpen(note)}
        className="btn btn-outline btn-sm"
        title="Open Document & Annotations"
        aria-label={`Open ${note.title}`}
      >
        Open
        <ArrowUpRight className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
      </button>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={(e) => onEdit(note, e)}
          className="btn btn-ghost btn-icon btn-sm"
          title="Edit Details & Linked Chapter"
          aria-label={`Edit details of ${note.title}`}
        >
          <Edit3 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={(e) => onDelete(note, e)}
          className="btn btn-ghost btn-icon btn-sm hover:bg-berry-soft hover:text-berry-ink"
          title="Delete Document"
          aria-label={`Delete ${note.title}`}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function NoteCard({
  note,
  subject,
  chapter,
  topic,
  viewMode = 'grid',
  showSubjectPill = true,
  onOpen,
  onEdit,
  onDelete,
}: NoteCardProps) {
  const isPdf = note.file_type === 'pdf';
  const formattedDate = format(new Date(note.created_at), 'MMM d, yyyy');
  const formattedSize =
    note.file_size > 1024 * 1024
      ? `${(note.file_size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.round(note.file_size / 1024)} KB`;

  const typeLabel = isPdf ? 'PDF' : (note.file_type || 'image').toUpperCase();
  const typeTag = isPdf ? 'tag-rose' : 'tag-iris';
  const pagesLabel = `${note.page_count} ${note.page_count === 1 ? 'page' : 'pages'}`;

  // ── List View Layout ───────────────────────────────────────────────────────
  if (viewMode === 'list') {
    const TypeIcon = isPdf ? FilePdf : ImageIcon;

    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="min-w-0"
      >
        <article
          onClick={() => onOpen(note)}
          className="card card-lift group flex min-w-0 cursor-pointer flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:px-5"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3.5">
            <span aria-hidden="true" className={cn('orb orb-sm orb-square', isPdf ? 'tone-rose' : 'tone-iris')}>
              <TypeIcon weight="fill" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <h3 className="display line-clamp-2 min-w-0 text-lg text-ink transition-colors duration-300 wrap-anywhere group-hover:text-rose-ink">
                  {note.title}
                </h3>
                <span className={cn('tag', typeTag)}>{typeLabel}</span>
                {showSubjectPill && subject && <NoteSubjectPill subject={subject} />}
              </div>

              {note.subtitle && (
                <p className="mt-1 line-clamp-1 text-sm text-ink-soft wrap-anywhere">{note.subtitle}</p>
              )}

              <div className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-sm text-ink-soft">
                {chapter && (
                  <span className="inline-flex min-w-0 max-w-full items-center gap-1.5" title={chapter.name}>
                    <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{chapter.name}</span>
                  </span>
                )}
                {topic && (
                  <span className="inline-flex min-w-0 max-w-full items-center gap-1.5" title={topic.name}>
                    <Tag className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{topic.name}</span>
                  </span>
                )}
                <span className="num">
                  {pagesLabel} · {formattedSize} · {formattedDate}
                </span>
              </div>
            </div>
          </div>

          <NoteActions
            note={note}
            onOpen={onOpen}
            onEdit={onEdit}
            onDelete={onDelete}
            className="border-t border-line pt-3 sm:shrink-0 sm:justify-end sm:border-t-0 sm:pt-0"
          />
        </article>
      </motion.div>
    );
  }

  // ── Grid View Layout ───────────────────────────────────────────────────────
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.55, ease: EASE }}
      className="flex min-w-0"
    >
      <article
        onClick={() => onOpen(note)}
        className="card card-lift group flex w-full min-w-0 cursor-pointer flex-col overflow-hidden"
      >
        {/* Preview: file type, length and a paper motif */}
        <div className="bg-well px-5 pb-5 pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className={cn('tag', typeTag)}>{typeLabel}</span>
            <span className="num text-xs font-semibold text-ink-soft">{pagesLabel}</span>
          </div>
          <NoteSheet isPdf={isPdf} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-5">
          {showSubjectPill && subject && <NoteSubjectPill subject={subject} className="mb-2.5 self-start" />}

          <h3 className="display line-clamp-2 text-lg text-ink transition-colors duration-300 wrap-anywhere group-hover:text-rose-ink">
            {note.title}
          </h3>
          {note.subtitle && (
            <p className="mt-1.5 line-clamp-2 text-sm text-ink-soft wrap-anywhere">{note.subtitle}</p>
          )}

          {/* Linked chapter and topic */}
          <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
            {chapter ? (
              <li className="flex min-w-0 items-start gap-2" title={chapter.name}>
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="line-clamp-2 min-w-0 wrap-anywhere">{chapter.name}</span>
              </li>
            ) : (
              <li className="flex min-w-0 items-start gap-2">
                <FolderOpen className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0">General Subject Note</span>
              </li>
            )}
            {topic && (
              <li className="flex min-w-0 items-start gap-2" title={topic.name}>
                <Tag className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="line-clamp-2 min-w-0 wrap-anywhere">{topic.name}</span>
              </li>
            )}
          </ul>

          <p className="num mt-auto flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-4 text-sm text-ink-soft">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{formattedSize}</span>
          </p>

          <NoteActions
            note={note}
            onOpen={onOpen}
            onEdit={onEdit}
            onDelete={onDelete}
            className="mt-4 border-t border-line pt-3"
          />
        </div>
      </article>
    </motion.div>
  );
}
