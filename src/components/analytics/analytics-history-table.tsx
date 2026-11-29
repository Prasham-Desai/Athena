'use client';

import { useState, useMemo } from 'react';
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  ChevronLeft,
  ChevronRight,
} from '@/components/ui/icons';
import { format, parseISO } from 'date-fns';
import type { DailyLog, Subject, StudyBlock } from '@/types';
import { exportStudyLogsToCSV } from '@/lib/analytics-calculations';
import { cn } from '@/lib/utils';
import { SectionHeading } from '@/components/ui/section-heading';
import { SubjectChip } from '@/components/analytics/analytics-ui';

interface AnalyticsHistoryTableProps {
  dailyLogs: DailyLog[];
  subjects: Subject[];
  studyBlocks?: StudyBlock[];
  onSelectDate: (date: string) => void;
}

type SortField = 'date' | 'duration' | 'topics' | 'revisions';
type SortOrder = 'asc' | 'desc';

const HEADER_CELL = 'eyebrow border-b border-line pb-3 pr-4';

export function AnalyticsHistoryTable({
  dailyLogs,
  subjects,
  studyBlocks = [],
  onSelectDate,
}: AnalyticsHistoryTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const subjectMap = useMemo(() => {
    const map = new Map<string, Subject>();
    subjects.forEach((s) => map.set(s.id, s));
    return map;
  }, [subjects]);

  const blocksByDate = useMemo(() => {
    const map = new Map<string, StudyBlock[]>();
    studyBlocks.forEach((b) => {
      const list = map.get(b.date) || [];
      list.push(b);
      map.set(b.date, list);
    });
    return map;
  }, [studyBlocks]);

  // Filter & Search
  const filteredLogs = useMemo(() => {
    return dailyLogs.filter((log) => {
      if (!searchTerm) return true;
      const lower = searchTerm.toLowerCase();

      // Match date
      if (log.date.includes(lower)) return true;

      // Match formatted date
      try {
        const formatted = format(parseISO(log.date), 'MMMM d yyyy EEEE').toLowerCase();
        if (formatted.includes(lower)) return true;
      } catch {}

      // Match subjects studied
      const blocks = blocksByDate.get(log.date) || [];
      const matchSubject = blocks.some((b) => {
        const s = subjectMap.get(b.subjectId);
        return s?.name.toLowerCase().includes(lower);
      });
      if (matchSubject) return true;

      return false;
    });
  }, [dailyLogs, searchTerm, blocksByDate, subjectMap]);

  // Sort
  const sortedLogs = useMemo(() => {
    return [...filteredLogs].sort((a, b) => {
      let comp = 0;
      if (sortField === 'date') {
        comp = a.date.localeCompare(b.date);
      } else if (sortField === 'duration') {
        comp = a.studyMinutes - b.studyMinutes;
      } else if (sortField === 'topics') {
        comp = a.topicsCompleted - b.topicsCompleted;
      } else if (sortField === 'revisions') {
        comp = a.revisionsCompleted - b.revisionsCompleted;
      }
      return sortOrder === 'asc' ? comp : -comp;
    });
  }, [filteredLogs, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(sortedLogs.length / pageSize));
  const currentPageLogs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedLogs.slice(start, start + pageSize);
  }, [sortedLogs, page, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setPage(1);
  };

  const handleExportCSV = () => {
    exportStudyLogsToCSV(dailyLogs, subjects, studyBlocks);
  };

  // What each visible row shows; shared by the stacked (phone) and table layouts
  const rows = currentPageLogs.map((log) => {
    const dateObj = parseISO(log.date);
    const dayFormatted = format(dateObj, 'MMM d, yyyy');
    const weekday = format(dateObj, 'EEE');

    const h = Math.floor(log.studyMinutes / 60);
    const m = log.studyMinutes % 60;
    const formattedDuration = `${h}h ${m}m`;

    const dayBlocks = blocksByDate.get(log.date) || [];
    const distinctSubjects = Array.from(
      new Set(dayBlocks.map((b) => subjectMap.get(b.subjectId)).filter(Boolean))
    ) as Subject[];

    const sessionCount = log.sessions?.length || (log.studyMinutes > 0 ? 1 : 0);

    return {
      log,
      dayFormatted,
      weekday,
      duration: log.studyMinutes > 0 ? formattedDuration : '0m',
      distinctSubjects,
      sessionCount,
    };
  });

  const renderSortHeader = (field: SortField, label: string, alignRight = false) => {
    const active = sortField === field;
    const SortIcon = !active ? ArrowUpDown : sortOrder === 'asc' ? ArrowUp : ArrowDown;
    return (
      <th
        scope="col"
        aria-sort={active ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
        className={cn('border-b border-line pb-3 pr-4 first:pl-2', alignRight ? 'text-right' : 'text-left')}
      >
        <button
          type="button"
          onClick={() => handleSort(field)}
          className={cn(
            'eyebrow inline-flex min-h-9 items-center gap-1.5 transition-colors duration-300 hover:text-ink',
            active && 'text-ink'
          )}
        >
          <span>{label}</span>
          <SortIcon className="h-3.5 w-3.5 shrink-0" weight="bold" aria-hidden="true" />
        </button>
      </th>
    );
  };

  return (
    <section className="card p-5 sm:p-7" aria-labelledby="analytics-history-title">
      {/* Header & Controls */}
      <SectionHeading
        id="analytics-history-title"
        title={
          <>
            Study History Records{' '}
            <span className="count align-middle font-sans">{sortedLogs.length}</span>
          </>
        }
        description="Historical log of daily study durations, sessions, and academic events"
      />

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        {/* Search Input */}
        <div className="search min-w-[13rem] flex-1 sm:max-w-sm">
          <Search aria-hidden="true" />
          <input
            type="text"
            aria-label="Search study history by date or subject"
            placeholder="Search date or subject..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="field field-sm"
          />
        </div>

        {/* Export CSV Button */}
        <button
          type="button"
          onClick={handleExportCSV}
          className="btn btn-outline btn-sm sm:ml-auto"
          title="Download CSV report"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>CSV</span>
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="well px-5 py-8 text-center text-sm text-ink-soft">
          No study logs found matching your query.
        </p>
      ) : (
        <>
          {/* Stacked rows: phones and tablets, where seven columns would not fit */}
          <ul className="ledger lg:hidden">
            {rows.map(({ log, dayFormatted, weekday, duration, distinctSubjects, sessionCount }) => (
              <li key={log.date}>
                <button
                  type="button"
                  onClick={() => onSelectDate(log.date)}
                  className="ledger-row ledger-row-hover w-full flex-col items-stretch gap-2 text-left"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="tag tag-neutral">{weekday}</span>
                      <span className="num text-base font-semibold text-ink">{dayFormatted}</span>
                    </span>
                    <span className="num shrink-0 text-base font-semibold text-ink">{duration}</span>
                  </span>

                  <span className="num flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
                    <span>
                      {sessionCount} {sessionCount === 1 ? 'session' : 'sessions'}
                    </span>
                    {log.topicsCompleted > 0 && (
                      <span className="font-semibold text-sage-ink">
                        {log.topicsCompleted} {log.topicsCompleted === 1 ? 'topic' : 'topics'}
                      </span>
                    )}
                    {log.revisionsCompleted > 0 && (
                      <span className="font-semibold text-gold-ink">
                        {log.revisionsCompleted} {log.revisionsCompleted === 1 ? 'revision' : 'revisions'}
                      </span>
                    )}
                  </span>

                  {distinctSubjects.length > 0 && (
                    <span className="flex min-w-0 flex-wrap gap-1.5">
                      {distinctSubjects.map((sub) => (
                        <SubjectChip key={sub.id} subject={sub} />
                      ))}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>

          {/* Table (lg and up) */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
              <thead>
                <tr>
                  {renderSortHeader('date', 'Date')}
                  {renderSortHeader('duration', 'Duration')}
                  <th scope="col" className={cn(HEADER_CELL, 'text-left')}>
                    Sessions
                  </th>
                  <th scope="col" className={cn(HEADER_CELL, 'text-left')}>
                    Subjects Studied
                  </th>
                  {renderSortHeader('topics', 'Topics', true)}
                  {renderSortHeader('revisions', 'Revisions', true)}
                  <th scope="col" className={cn(HEADER_CELL, 'pr-2 text-right')}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ log, dayFormatted, weekday, duration, distinctSubjects, sessionCount }) => (
                  <tr
                    key={log.date}
                    className="cursor-pointer border-b border-line transition-colors duration-300 last:border-b-0 hover:bg-well"
                    onClick={() => onSelectDate(log.date)}
                  >
                    <td className="py-3.5 pl-2 pr-4">
                      <div className="flex items-center gap-2.5">
                        <span className="tag tag-neutral">{weekday}</span>
                        <span className="num whitespace-nowrap font-semibold text-ink">{dayFormatted}</span>
                      </div>
                    </td>

                    <td className="num whitespace-nowrap py-3.5 pr-4 font-semibold text-ink">{duration}</td>

                    <td className="num whitespace-nowrap py-3.5 pr-4 text-ink-soft">
                      {sessionCount} {sessionCount === 1 ? 'session' : 'sessions'}
                    </td>

                    <td className="py-3.5 pr-4">
                      {distinctSubjects.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {distinctSubjects.slice(0, 2).map((sub) => (
                            <SubjectChip key={sub.id} subject={sub} className="max-w-48" />
                          ))}
                          {distinctSubjects.length > 2 && (
                            <span className="num text-xs font-semibold text-ink-soft">
                              +{distinctSubjects.length - 2} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-ink-soft">—</span>
                      )}
                    </td>

                    <td className="num py-3.5 pr-4 text-right font-semibold text-sage-ink">
                      {log.topicsCompleted || <span className="font-normal text-ink-soft">—</span>}
                    </td>

                    <td className="num py-3.5 pr-4 text-right font-semibold text-gold-ink">
                      {log.revisionsCompleted || <span className="font-normal text-ink-soft">—</span>}
                    </td>

                    <td className="py-2 pr-2 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectDate(log.date);
                        }}
                        className="btn btn-ghost btn-icon btn-sm"
                        title="View day details"
                        aria-label={`View details for ${log.date}`}
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="num text-sm text-ink-soft">
            Page {page} of {totalPages} ({sortedLogs.length} days total)
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn btn-outline btn-sm"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" weight="bold" aria-hidden="true" />
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn btn-outline btn-sm"
              aria-label="Next page"
            >
              Next
              <ChevronRight className="h-4 w-4" weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
