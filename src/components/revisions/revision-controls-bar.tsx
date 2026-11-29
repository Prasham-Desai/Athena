'use client';

import { ArrowDownWideNarrow, Search, X, LayoutGrid, List } from '@/components/ui/icons';
import { SegmentedControl, type SegmentOption } from '@/components/ui/segmented-control';
import { Reveal } from '@/components/ui/reveal';
import { cn } from '@/lib/utils';

// ---------------------------------------------------------------------------
// Exported types — used by revisions pages
// ---------------------------------------------------------------------------
export type RevisionFilter = 'all' | 'due' | 'revised' | 'not-revised';
export type RevisionSort = 'name' | 'progress' | 'due-count';
export type ViewMode = 'list' | 'grid';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
interface RevisionControlsBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: RevisionSort;
  onSortChange: (sort: RevisionSort) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  /** Subjects listed below the bar, after the search. */
  shownCount?: number;
  /** Subjects in all. */
  totalCount?: number;
}

// ---------------------------------------------------------------------------
// Sort and view options
// ---------------------------------------------------------------------------
const SORT_OPTIONS: { value: RevisionSort; label: string }[] = [
  { value: 'progress', label: 'Progress' },
  { value: 'name', label: 'Name' },
  { value: 'due-count', label: 'Due Count' },
];

const VIEW_OPTIONS: SegmentOption<ViewMode>[] = [
  { value: 'list', label: 'List view', ariaLabel: 'List view', icon: List },
  { value: 'grid', label: 'Grid view', ariaLabel: 'Grid view', icon: LayoutGrid },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export function RevisionControlsBar({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  shownCount,
  totalCount,
}: RevisionControlsBarProps) {
  const isNarrowed = shownCount !== undefined && totalCount !== undefined && shownCount !== totalCount;

  return (
    <Reveal delay={0.08}>
      <div className="card flex flex-wrap items-center gap-x-3 gap-y-2.5 p-3 sm:p-4">
        {/* What the list below holds */}
        <div className="flex min-w-0 items-center gap-2.5 py-1 pl-2 pr-1 sm:pr-3">
          <h2 className="display text-xl text-ink">Subjects</h2>
          {shownCount !== undefined && (
            <span className="count">
              {shownCount}
              {isNarrowed && <span className="font-semibold">&nbsp;of {totalCount}</span>}
              <span className="sr-only"> {shownCount === 1 ? 'subject' : 'subjects'} shown</span>
            </span>
          )}
        </div>

        {/* Search: takes the room the other controls leave */}
        <div className="search min-w-0 grow-[999] basis-52">
          <Search aria-hidden="true" />
          <input
            type="text"
            aria-label="Search subjects"
            placeholder="Search subjects..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className={cn('field', searchQuery && 'pr-11')}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="btn btn-ghost btn-icon btn-sm absolute right-1 top-1/2 -translate-y-1/2"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Sort + view: one group, spread across the row when it sits alone on a phone */}
        <div className="flex min-w-0 grow items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <ArrowDownWideNarrow className="h-4 w-4 shrink-0 text-ink-soft max-[359px]:hidden" aria-hidden="true" />
            <select
              aria-label="Sort subjects"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as RevisionSort)}
              className="field field-sm w-auto min-w-0 max-w-full"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>

          <SegmentedControl
            value={viewMode}
            onChange={onViewModeChange}
            options={VIEW_OPTIONS}
            layoutId="revision-view-mode-pill"
            ariaLabel="View mode"
            iconOnly
            className="shrink-0"
          />
        </div>
      </div>
    </Reveal>
  );
}
