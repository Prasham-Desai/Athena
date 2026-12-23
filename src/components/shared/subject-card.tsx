'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  FilePdf,
  FileText,
  Image as ImageIcon,
  Pencil,
  Trash2,
} from '@/components/ui/icons';
import { SubjectBanner } from '@/components/brand/subject-art';
import { SubjectSeal } from '@/components/shared/subject-glyph';
import { Reveal } from '@/components/ui/reveal';
import { SharedElement } from '@/components/ui/shared-element';
import { cn, isOverdue, isToday } from '@/lib/utils';
import { getSubjectDisplayName, subjectStyle } from '@/lib/subject-display';
import { revisionSubjectHref, subjectDetailHref } from '@/lib/routes';
import type { Subject } from '@/types';

// ---------------------------------------------------------------------------
// Types & Props
// ---------------------------------------------------------------------------
export type SubjectCardVariant = 'subjects' | 'revisions' | 'notes';

export interface SubjectCardNoteStats {
  total: number;
  pdfs: number;
  images: number;
}

export interface UniversalSubjectCardProps {
  subject: Subject;
  index?: number;
  variant?: SubjectCardVariant;
  // For 'subjects' variant
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  // For 'notes' variant
  noteStats?: SubjectCardNoteStats;
  onSelect?: (id: string) => void;
  // Optional custom classes
  className?: string;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * The card's title carries the navigation: its hit area is stretched over the
 * whole card, so the card is one link while the edit / delete buttons stay
 * separate controls above it.
 */
const STRETCHED =
  'outline-none after:absolute after:inset-0 after:rounded-[var(--radius-3xl)] focus-visible:after:[outline:2px_solid_var(--rose-ink)] focus-visible:after:[outline-offset:3px]';

/** A chip that sits on the banner: solid, so it reads over the illustration in both themes. */
const BANNER_CHIP = 'tag relative shrink-0 bg-surface-solid shadow-sm';

/**
 * The card is a column in a grid and a row in a one-column list. The card
 * measures itself (container queries), so the same component is right in both:
 *
 *   narrow            banner on top, the body stacked beneath it
 *   from 42rem wide   banner as a block on the left, the body beside it.
 *                     Revisions: the body splits in two — name (then the due
 *                     panel, then where the card leads) on the left, the
 *                     measures on the right
 *   from 56rem wide   the other variants split the same way; revisions gets
 *                     a wider measures column
 *   from 72rem wide   the revisions due panel gets a zone of its own between them
 *
 * The measures always sit in the last column, so in a list they line up from
 * card to card whether or not a card has a due panel. A card with nothing due
 * has no panel and no empty zone: its name simply runs up to the measures.
 */
const WIDE = {
  revisions: {
    body: '@2xl:grid @2xl:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] @2xl:gap-x-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] @4xl:gap-x-8 @6xl:grid-cols-[minmax(0,1fr)_minmax(0,17rem)_minmax(0,21rem)]',
    identity: '@2xl:col-start-1',
    // nothing due: the name takes the due panel's zone as well
    identityAlone: '@2xl:col-start-1 @6xl:col-span-2 @6xl:col-start-1',
    status: '@2xl:col-start-1 @6xl:col-start-2 @6xl:row-span-2 @6xl:row-start-1',
    progress: '@2xl:col-start-2 @2xl:row-start-1 @6xl:col-start-3',
    figures: '@2xl:col-start-2 @2xl:row-start-2 @6xl:col-start-3',
    footer: '@2xl:col-start-1 @2xl:self-end',
  },
  standard: {
    body: '@4xl:grid @4xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] @4xl:gap-x-8',
    identity: '@4xl:col-start-1 @4xl:row-start-1',
    identityAlone: '@4xl:col-start-1 @4xl:row-start-1',
    status: '',
    progress: '@4xl:col-start-2 @4xl:row-start-1',
    figures: '@4xl:col-start-2 @4xl:row-start-2',
    footer: '@4xl:col-start-1 @4xl:row-start-2 @4xl:self-end',
  },
} as const;

/** One figure in the footer row. */
function Stat({
  label,
  first = false,
  children,
}: {
  label: React.ReactNode;
  first?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('min-w-0', first ? 'pr-3' : 'border-l border-line pl-3 pr-2')}>
      <dt className="flex items-center gap-1 text-xs font-semibold text-ink-soft wrap-anywhere">{label}</dt>
      <dd className="num mt-1 text-base font-bold text-ink wrap-anywhere">{children}</dd>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Central Unified Subject Card
// ---------------------------------------------------------------------------
export function SubjectCard({
  subject,
  index = 0,
  variant = 'subjects',
  onEdit,
  onDelete,
  noteStats = { total: 0, pdfs: 0, images: 0 },
  onSelect,
  className,
}: UniversalSubjectCardProps) {
  const displayName = getSubjectDisplayName(subject);
  const chaptersCount = subject.chapters?.length || 0;

  // ── Calculated Curriculum & Revision Statistics ──────────────────────────
  const stats = useMemo(() => {
    let totalTopics = 0;
    let completed = 0;
    let inProgress = 0;
    let revised = 0;
    let dueRevisions = 0;

    for (const ch of subject.chapters || []) {
      for (const t of ch.topics || []) {
        totalTopics++;
        if (t.status === 'completed') completed++;
        if (t.status === 'in-progress') inProgress++;
        if (t.status === 'revised') {
          completed++;
          revised++;
        } else if (t.revisionCount > 0) {
          revised++;
        }

        const isRevisable = t.status === 'completed' || t.status === 'revised';
        if (isRevisable && t.nextRevisionDue) {
          if (isOverdue(t.nextRevisionDue) || isToday(t.nextRevisionDue)) {
            dueRevisions++;
          }
        }
      }
    }

    const syllabusPercent =
      totalTopics > 0 ? Math.round((completed / totalTopics) * 100) : 0;
    const revisionPercent =
      totalTopics > 0 ? Math.round((revised / totalTopics) * 100) : 0;
    const remaining = totalTopics - completed;

    return {
      totalTopics,
      completed,
      inProgress,
      revised,
      dueRevisions,
      syllabusPercent,
      revisionPercent,
      remaining,
    };
  }, [subject.chapters]);

  // Determine destination URL
  const href =
    variant === 'subjects'
      ? subjectDetailHref(subject.id)
      : variant === 'revisions'
      ? revisionSubjectHref(subject.id)
      : undefined;

  // Click handler when not using a direct <Link>
  const handleCardClick = () => {
    if (variant === 'notes' && onSelect) {
      onSelect(subject.id);
    }
  };

  // ── Copy for each variant ────────────────────────────────────────────────
  const statusLine =
    variant === 'subjects'
      ? stats.totalTopics === 0
        ? 'No topics yet'
        : stats.inProgress > 0
        ? `${stats.inProgress} in progress`
        : stats.remaining === 0
        ? 'All topics complete'
        : `${stats.remaining} remaining`
      : variant === 'revisions'
      ? stats.dueRevisions > 0
        ? `${stats.dueRevisions} topics need review`
        : 'All scheduled revisions done'
      : noteStats.total === 0
      ? 'No notes yet'
      : `${noteStats.total} documents available`;

  const progressLabel =
    variant === 'subjects'
      ? 'Syllabus Progress'
      : variant === 'revisions'
      ? 'Revision Coverage'
      : 'Document Distribution';

  const actionLabel =
    variant === 'subjects'
      ? 'Open subject'
      : variant === 'revisions'
      ? 'Start revision'
      : 'Open workspace';

  const percent = variant === 'revisions' ? stats.revisionPercent : stats.syllabusPercent;
  const hasActions = variant === 'subjects' && Boolean(onEdit || onDelete);
  const meterDelay = `${200 + (index % 3) * 80}ms`;
  const hasDue = stats.dueRevisions > 0;
  // Only a revisions card with something due carries the "Due now" panel.
  const hasDuePanel = variant === 'revisions' && hasDue;
  const wide = variant === 'revisions' ? WIDE.revisions : WIDE.standard;

  return (
    <motion.div
      layout="position"
      exit={{ opacity: 0, y: -10, transition: { duration: 0.3, ease: EASE } }}
      transition={{ layout: { duration: 0.4, ease: EASE } }}
      className="@container h-full min-w-0"
    >
      <Reveal delay={(index % 3) * 0.06} className="h-full">
      <article
        style={subjectStyle(subject.color)}
        className={cn('card card-lift group flex h-full min-w-0 flex-col @2xl:flex-row', className)}
      >
        {/* ── Banner: the subject's own illustration on a tint of its colour ── */}
        <div
          style={subjectStyle(subject.color)}
          className={cn(
            'subject-art relative flex min-h-30 shrink-0 overflow-clip bg-[var(--sa-soft)] p-4 sm:min-h-34',
            // follows the card's own corners (the card has a 1px border)
            'rounded-t-[calc(var(--radius-3xl)_-_1px)]',
            '@2xl:w-56 @2xl:rounded-tr-none @2xl:rounded-bl-[calc(var(--radius-3xl)_-_1px)]',
          )}
        >
          <SharedElement
            name={`art:${subject.id}`}
            className="card-art pointer-events-none absolute bottom-0 right-0 block w-[13rem] max-w-full transition-[translate] duration-700 ease-out group-hover:-translate-x-1.5 sm:w-[14.5rem]"
          >
            <SubjectBanner name={subject.name} color={subject.color} />
          </SharedElement>

          {/* The seal (and, for notes, the document count) sits over the quiet left side of the banner */}
          <div className="relative flex min-w-0 flex-1 flex-col-reverse items-start justify-between gap-2 @2xl:flex-none @2xl:flex-row @2xl:items-center @2xl:justify-start @2xl:self-start">
            <SharedElement name={`seal:${subject.id}`} className="block shrink-0">
              <SubjectSeal icon={subject.icon} color={subject.color} name={subject.name} className="bg-surface-solid shadow-sm" />
            </SharedElement>

            {variant === 'notes' && (
              <span className={cn(BANNER_CHIP, 'text-subject-ink')}>
                <FileText weight="bold" aria-hidden="true" />
                <span className="num">
                  {noteStats.total} {noteStats.total === 1 ? 'doc' : 'docs'}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* ── Body ──
            In a grid row the cards share one height. A card with less to say (no due panel,
            a shorter name) spreads its blocks evenly instead of leaving one hole above the footer. */}
        <div className={cn('flex min-w-0 flex-1 flex-col justify-between gap-4 p-5 sm:gap-5 sm:p-6', wide.body)}>
          {/* Identity: the name is the link for the whole card */}
          <div className={cn('min-w-0', hasDuePanel ? wide.identity : wide.identityAlone)}>
            <h3 className="display text-xl text-ink wrap-anywhere">
              {href ? (
                <Link href={href} className={STRETCHED}>
                  {displayName}
                </Link>
              ) : variant === 'notes' && onSelect ? (
                <button type="button" onClick={handleCardClick} className={cn(STRETCHED, 'text-left')}>
                  {displayName}
                </button>
              ) : (
                displayName
              )}
            </h3>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-ink-soft">
              <span>
                <span className="num">{chaptersCount}</span> {chaptersCount === 1 ? 'chapter' : 'chapters'}
              </span>
              {(variant !== 'revisions' || !hasDue) && (
                <>
                  <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-line-strong" />
                  <span>{statusLine}</span>
                </>
              )}
            </p>
          </div>

          {/* Revisions: what is due is the loudest thing on the card; with nothing due there is no panel */}
          {hasDuePanel && (
            <p className={cn('tone-berry flex min-w-0 items-center gap-3.5 rounded-2xl bg-tone-soft px-4 py-3', wide.status)}>
              <span className="figure shrink-0 text-4xl text-tone-ink">{stats.dueRevisions}</span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-tone-ink">Due now</span>
                <span className="block text-sm text-ink-soft">
                  {stats.dueRevisions === 1 ? 'topic needs review' : 'topics need review'}
                </span>
              </span>
            </p>
          )}

          {/* Progress */}
          <div className={cn('min-w-0', wide.progress)}>
            <div className="flex items-end justify-between gap-3">
              <span className="min-w-0 text-sm font-semibold text-ink-soft">{progressLabel}</span>
              {variant === 'notes' ? (
                <span className="num shrink-0 text-sm font-bold text-ink">
                  {noteStats.total === 0 ? 'Empty' : `${noteStats.pdfs} PDF · ${noteStats.images} Img`}
                </span>
              ) : (
                <span className="figure shrink-0 text-2xl text-ink">
                  {percent}
                  <span className="ml-0.5 text-sm text-ink-soft">%</span>
                </span>
              )}
            </div>

            {variant === 'notes' ? (
              <div
                className="meter mt-2.5 flex"
                role="img"
                aria-label={
                  noteStats.total === 0
                    ? 'No documents yet'
                    : `${noteStats.pdfs} PDFs and ${noteStats.images} images`
                }
              >
                {noteStats.total > 0 && (
                  <>
                    <div
                      className="h-full bg-berry transition-[width] duration-700 ease-out"
                      style={{ width: `${(noteStats.pdfs / noteStats.total) * 100}%` }}
                      title={`${noteStats.pdfs} PDFs`}
                    />
                    <div
                      className="h-full bg-sage transition-[width] duration-700 ease-out"
                      style={{ width: `${(noteStats.images / noteStats.total) * 100}%` }}
                      title={`${noteStats.images} Images`}
                    />
                  </>
                )}
              </div>
            ) : (
              <div
                className="meter mt-2.5"
                role="progressbar"
                aria-label={`${progressLabel} for ${displayName}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <div
                  className="meter-fill meter-fill-subject animate-grow"
                  style={{ width: `${percent}%`, animationDelay: meterDelay }}
                />
              </div>
            )}
          </div>

          {/* Three figures divided by hairlines */}
          <dl className={cn('grid min-w-0 grid-cols-3 border-t border-line pt-4', wide.figures)}>
            {variant === 'subjects' && (
              <>
                <Stat label="Topics" first>
                  {stats.totalTopics}
                </Stat>
                <Stat label="Completed">
                  {stats.completed}
                  <span className="text-xs font-medium text-ink-soft">/{stats.totalTopics}</span>
                </Stat>
                <Stat label="Revisions">
                  <span className={stats.dueRevisions > 0 ? 'text-berry-ink' : undefined}>{stats.dueRevisions}</span>
                  <span className="ml-1 text-xs font-medium text-ink-soft">due</span>
                </Stat>
              </>
            )}

            {variant === 'revisions' && (
              <>
                <Stat label="Total" first>
                  {stats.totalTopics}
                  <span className="ml-1 text-xs font-medium text-ink-soft">topics</span>
                </Stat>
                <Stat label="Revised">
                  <span className="text-gold-ink">{stats.revised}</span>
                  <span className="text-xs font-medium text-ink-soft">/{stats.totalTopics}</span>
                </Stat>
                <Stat label="Due Now">
                  <span className={stats.dueRevisions > 0 ? 'text-berry-ink' : 'text-sage-ink'}>{stats.dueRevisions}</span>
                </Stat>
              </>
            )}

            {variant === 'notes' && (
              <>
                <Stat label="Total" first>
                  {noteStats.total}
                  <span className="ml-1 text-xs font-medium text-ink-soft">files</span>
                </Stat>
                <Stat
                  label={
                    <>
                      <FilePdf className="h-3.5 w-3.5 shrink-0 text-berry-ink" aria-hidden="true" />
                      PDFs
                    </>
                  }
                >
                  {noteStats.pdfs}
                </Stat>
                <Stat
                  label={
                    <>
                      <ImageIcon className="h-3.5 w-3.5 shrink-0 text-sage-ink" aria-hidden="true" />
                      Images
                    </>
                  }
                >
                  {noteStats.images}
                </Stat>
              </>
            )}
          </dl>

          {/* Footer: where the card leads, and the subject's own controls */}
          <div className={cn('flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2', wide.footer)}>
            {/* The whole card is the link; this only says where it leads. */}
            <p aria-hidden="true" className="min-w-0">
              {variant === 'revisions' ? (
                <span className={cn('btn btn-sm pointer-events-none', hasDue ? 'btn-ink' : 'btn-outline')}>
                  {actionLabel}
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-[translate] duration-500 ease-out group-hover:translate-x-1"
                    weight="bold"
                  />
                </span>
              ) : (
                <span className="link-quiet group-hover:bg-[length:100%_2px]">
                  {actionLabel}
                  <ArrowRight className="h-3.5 w-3.5 transition-[translate] duration-500 ease-out group-hover:translate-x-1" />
                </span>
              )}
            </p>

            {hasActions && (
              <div className="relative z-10 ml-auto flex shrink-0 items-center gap-0.5">
                {onEdit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onEdit(subject.id);
                    }}
                    aria-label={`Edit ${displayName}`}
                    title="Edit subject"
                    className="btn btn-ghost btn-icon btn-sm"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onDelete(subject.id);
                    }}
                    aria-label={`Delete ${displayName}`}
                    title="Delete subject"
                    className="btn btn-ghost btn-icon btn-sm hover:bg-berry-soft hover:text-berry-ink"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
      </Reveal>
    </motion.div>
  );
}

export default SubjectCard;
