'use client';

import React, { useRef, useEffect } from 'react';
import { Search, X, LayoutGrid, List, Layers } from '@/components/ui/icons';
import { Reveal } from '@/components/ui/reveal';
import { SegmentedControl, type SegmentOption } from '@/components/ui/segmented-control';
import { cn } from '@/lib/utils';
import { getSubjectDisplayName, subjectStyle } from '@/lib/subject-display';
import type { Subject, Chapter, Topic } from '@/types';

export type NoteSortOption = 'date-desc' | 'date-asc' | 'title-asc' | 'title-desc';
export type NoteFormatFilter = 'all' | 'pdf' | 'image';
export type NoteViewMode = 'grid' | 'list';

interface NotesControlsBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedSubjectId: string | null;
  onSelectSubject: (id: string | null) => void;
  subjects: Subject[];
  noteStatsBySubject: Record<string, { total: number; pdfs: number; images: number }>;
  totalNotesCount: number;
  selectedChapterId: string;
  onSelectChapter: (id: string) => void;
  selectedTopicId: string;
  onSelectTopic: (id: string) => void;
  chaptersForActiveSubject: Chapter[];
  topicsForActiveChapter: Topic[];
  noteCountByChapter: Record<string, number>;
  typeFilter: NoteFormatFilter;
  onTypeFilterChange: (type: NoteFormatFilter) => void;
  formatCounts: { all: number; pdf: number; image: number };
  sortBy: NoteSortOption;
  onSortByChange: (sort: NoteSortOption) => void;
  viewMode: NoteViewMode;
  onViewModeChange: (mode: NoteViewMode) => void;
}

const VIEW_OPTIONS: SegmentOption<NoteViewMode>[] = [
  { value: 'grid', label: 'Grid View', icon: LayoutGrid },
  { value: 'list', label: 'Compact List View', icon: List },
];

export function NotesControlsBar({
  searchQuery,
  onSearchChange,
  selectedSubjectId,
  onSelectSubject,
  subjects,
  noteStatsBySubject,
  selectedChapterId,
  onSelectChapter,
  selectedTopicId,
  onSelectTopic,
  chaptersForActiveSubject,
  topicsForActiveChapter,
  noteCountByChapter,
  typeFilter,
  onTypeFilterChange,
  formatCounts,
  sortBy,
  onSortByChange,
  viewMode,
  onViewModeChange,
}: NotesControlsBarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const subjectRowRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut: '/' or 'Ctrl+K' focuses search
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        (e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Where the subject row scrolls sideways, keep the selected subject in view
  useEffect(() => {
    const row = subjectRowRef.current;
    const active = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !active || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2 });
  }, [selectedSubjectId, subjects.length]);

  const formatOptions: SegmentOption<NoteFormatFilter>[] = [
    { value: 'all', label: 'All', count: formatCounts.all },
    { value: 'pdf', label: 'PDFs', count: formatCounts.pdf },
    { value: 'image', label: 'Images', count: formatCounts.image },
  ];

  return (
    <Reveal as="section" aria-label="Search and filter notes" delay={0.08} className="card p-3 sm:p-4">
      {/* ── Search, sort and layout ───────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="search min-w-[13rem] flex-1">
          <Search aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="text"
            aria-label={selectedSubjectId ? 'Search notes' : 'Search subjects'}
            aria-keyshortcuts="/ Control+K"
            placeholder={
              selectedSubjectId
                ? 'Search notes by title, subtitle, topic, chapter, or filename...'
                : 'Search subjects by name or chapter...'
            }
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="field pr-12 text-ellipsis"
          />
          <span className="absolute inset-y-0 right-1 flex items-center">
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="btn btn-ghost btn-icon btn-sm"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none mr-2.5 hidden rounded-md border border-line bg-well px-2 py-0.5 font-mono text-2xs font-bold text-ink-soft sm:inline-block"
              >
                /
              </kbd>
            )}
          </span>
        </div>

        {selectedSubjectId && (
          <>
            <select
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as NoteSortOption)}
              aria-label="Sort notes"
              className="field field-sm w-auto"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="title-asc">Title (A - Z)</option>
              <option value="title-desc">Title (Z - A)</option>
            </select>

            <SegmentedControl
              value={viewMode}
              onChange={onViewModeChange}
              options={VIEW_OPTIONS}
              layoutId="notes-view-mode"
              ariaLabel="Notes layout"
              iconOnly
            />
          </>
        )}
      </div>

      {/* ── Subjects: one scrolling row on phones and tablets, wrapping on desktop.
             The row bleeds to the card edge and carries its own padding (cancelled
             by the negative margins) so the pills' lift, shadow and focus ring are
             not clipped while it scrolls. ── */}
      <div
        ref={subjectRowRef}
        role="group"
        aria-label="Filter by subject"
        className="relative -mx-3 -mb-3 mt-1.5 flex gap-2 overflow-x-auto scroll-smooth px-3 pb-3 pt-1.5 scrollbar-none sm:-mx-4 sm:px-4 lg:flex-wrap lg:overflow-visible"
      >
        <button
          type="button"
          onClick={() => onSelectSubject(null)}
          aria-pressed={!selectedSubjectId}
          className={cn('btn btn-sm shrink-0', !selectedSubjectId ? 'btn-ink' : 'btn-outline')}
        >
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          All Subjects
          <span className={cn('count', !selectedSubjectId && 'bg-paper/20 text-paper')}>{subjects.length}</span>
        </button>

        {subjects.map((sub) => {
          const isSelected = selectedSubjectId === sub.id;
          const stats = noteStatsBySubject[sub.id] || { total: 0, pdfs: 0, images: 0 };
          const displayName = getSubjectDisplayName(sub);

          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => onSelectSubject(sub.id)}
              aria-pressed={isSelected}
              title={displayName}
              style={subjectStyle(sub.color)}
              className={cn('btn btn-sm max-w-[17rem] shrink-0', isSelected ? 'btn-ink' : 'btn-outline')}
            >
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-subject" />
              <span className="min-w-0 truncate leading-snug">{displayName}</span>
              <span className={cn('count', isSelected && 'bg-paper/20 text-paper')}>{stats.total}</span>
            </button>
          );
        })}
      </div>

      {/* ── Chapter, topic and format filters (inside a subject) ──────────── */}
      {selectedSubjectId && (
        <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-line pt-3">
          {chaptersForActiveSubject.length > 0 && (
            <>
              <select
                value={selectedChapterId}
                onChange={(e) => {
                  onSelectChapter(e.target.value);
                  onSelectTopic('all');
                }}
                aria-label="Filter by chapter"
                className="field field-sm min-w-0 sm:w-auto sm:max-w-[18rem]"
              >
                <option value="all">All Chapters</option>
                {chaptersForActiveSubject.map((ch) => {
                  const count = noteCountByChapter[ch.id] || 0;
                  return (
                    <option key={ch.id} value={ch.id}>
                      {ch.name} {count > 0 ? `(${count})` : ''}
                    </option>
                  );
                })}
              </select>

              {selectedChapterId !== 'all' && topicsForActiveChapter.length > 0 && (
                <select
                  value={selectedTopicId}
                  onChange={(e) => onSelectTopic(e.target.value)}
                  aria-label="Filter by topic"
                  className="field field-sm min-w-0 sm:w-auto sm:max-w-[18rem]"
                >
                  <option value="all">All Topics</option>
                  {topicsForActiveChapter.map((top) => (
                    <option key={top.id} value={top.id}>
                      {top.name}
                    </option>
                  ))}
                </select>
              )}
            </>
          )}

          <SegmentedControl
            value={typeFilter}
            onChange={onTypeFilterChange}
            options={formatOptions}
            layoutId="notes-format-filter"
            ariaLabel="Filter by file format"
          />
        </div>
      )}
    </Reveal>
  );
}
