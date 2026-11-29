'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  ArrowLeft,
  Plus,
  FileText,
  FolderOpen,
} from '@/components/ui/icons';
import { useAcademicYearStore } from '@/store/academic-year-store';
import { useSubjectsStore } from '@/store/subjects-store';
import { useNotesStore } from '@/store/notes-store';
import { useHydration } from '@/hooks/use-hydration';
import { PageHeader } from '@/components/shared/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { SubjectSeal } from '@/components/shared/subject-glyph';
import { CardGridLoader, PageLoader } from '@/components/ui/loading';
import { Reveal } from '@/components/ui/reveal';
import { SectionHeading } from '@/components/ui/section-heading';
import { UploadNotesModal } from '@/components/notes/upload-notes-modal';
import { DocumentViewer } from '@/components/notes/document-viewer';
import { NotesStatsHeader } from '@/components/notes/notes-stats-header';
import {
  NotesControlsBar,
  type NoteSortOption,
  type NoteFormatFilter,
  type NoteViewMode,
} from '@/components/notes/notes-controls-bar';
import { NoteCard } from '@/components/notes/note-card';
import { SubjectNotesCard } from '@/components/notes/subject-notes-card';
import { EditNoteModal } from '@/components/notes/edit-note-modal';
import { DeleteNoteModal } from '@/components/notes/delete-note-modal';
import type { NoteDocument, Chapter, Topic } from '@/types';
import { cn } from '@/lib/utils';
import { getSubjectDisplayName } from '@/lib/subject-display';

export default function NotesPage() {
  const isHydrated = useHydration();
  const { activeYearId, activeYear, isSwitching, setActiveYearId } = useAcademicYearStore();
  const { subjects, fetchSubjects } = useSubjectsStore();
  const { notes, isLoading, fetchNotes, deleteNote, updateNote } = useNotesStore();

  // Navigation state: null = All Notes / Subjects overview, string = Selected Subject Workspace
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  // Filters within a subject or globally
  const [selectedChapterId, setSelectedChapterId] = useState<string>('all');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<NoteFormatFilter>('all');
  const [sortBy, setSortBy] = useState<NoteSortOption>('date-desc');
  const [viewMode, setViewMode] = useState<NoteViewMode>('grid');

  // Modals & Document Viewer
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [viewerNote, setViewerNote] = useState<NoteDocument | null>(null);
  const [editTarget, setEditTarget] = useState<NoteDocument | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NoteDocument | null>(null);
  const initializedYear = useRef(false);
  const linkedYear = useRef<string | null>(null);

  // Load notes and subjects on mount & academic year switch
  useEffect(() => {
    if (activeYearId) {
      const firstYearLoad = !initializedYear.current;
      if (firstYearLoad) {
        initializedYear.current = true;
        const params = new URLSearchParams(window.location.search);
        const requestedYear = params.get('yearId');
        const requestedYearExists = requestedYear && useAcademicYearStore.getState().years.some((year) => year.id === requestedYear);
        if (requestedYearExists && requestedYear !== activeYearId) {
          linkedYear.current = requestedYear;
          void setActiveYearId(requestedYear);
          return;
        }
      } else if (linkedYear.current === activeYearId) {
        linkedYear.current = null;
        setSelectedChapterId('all');
        setSelectedTopicId('all');
        return;
      }

      setSelectedSubjectId(null);
      setSelectedChapterId('all');
      setSelectedTopicId('all');
      if (!firstYearLoad) {
        const url = new URL(window.location.href);
        url.searchParams.delete('subjectId');
        url.searchParams.set('yearId', activeYearId);
        window.history.replaceState({}, '', url.toString());
      }
      fetchNotes(activeYearId);
      fetchSubjects(activeYearId);
    }
  }, [activeYearId, fetchNotes, fetchSubjects, setActiveYearId]);

  // Read URL query params on mount to support direct linking (e.g. from subjects/[id])
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlSubjectId = params.get('subjectId');
      if (urlSubjectId) {
        setSelectedSubjectId(urlSubjectId);
      }
    }
  }, []);

  // If a subject was selected from URL or state but does not exist in subjects list, reset
  useEffect(() => {
    if (
      selectedSubjectId &&
      !isSwitching &&
      subjects.length > 0 &&
      !subjects.some((s) => s.id === selectedSubjectId)
    ) {
      setSelectedSubjectId(null);
    }
  }, [selectedSubjectId, subjects, isSwitching]);

  // Sync browser URL when subject changes
  const handleSelectSubject = useCallback((subjectId: string | null) => {
    setSelectedSubjectId(subjectId);
    setSelectedChapterId('all');
    setSelectedTopicId('all');

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (subjectId) {
        url.searchParams.set('subjectId', subjectId);
        url.searchParams.set('yearId', activeYearId);
      } else {
        url.searchParams.delete('subjectId');
        url.searchParams.set('yearId', activeYearId);
      }
      window.history.replaceState({}, '', url.toString());
    }
  }, [activeYearId]);

  // Active Subject details
  const activeSubject = useMemo(() => {
    if (!selectedSubjectId) return null;
    return subjects.find((s) => s.id === selectedSubjectId) || null;
  }, [subjects, selectedSubjectId]);

  // Lookup maps for fast access to Chapter & Topic names
  const { chapterMap, topicMap } = useMemo(() => {
    const cMap = new Map<string, Chapter>();
    const tMap = new Map<string, Topic>();

    for (const sub of subjects) {
      for (const chap of sub.chapters || []) {
        cMap.set(chap.id, chap);
        for (const top of chap.topics || []) {
          tMap.set(top.id, top);
        }
      }
    }
    return { chapterMap: cMap, topicMap: tMap };
  }, [subjects]);

  // Count notes per subject
  const noteStatsBySubject = useMemo(() => {
    const counts: Record<string, { total: number; pdfs: number; images: number }> = {};
    for (const sub of subjects) {
      counts[sub.id] = { total: 0, pdfs: 0, images: 0 };
    }
    for (const n of notes) {
      if (!counts[n.subject_id]) {
        counts[n.subject_id] = { total: 0, pdfs: 0, images: 0 };
      }
      counts[n.subject_id].total += 1;
      if (n.file_type === 'pdf') {
        counts[n.subject_id].pdfs += 1;
      } else {
        counts[n.subject_id].images += 1;
      }
    }
    return counts;
  }, [subjects, notes]);

  // Count notes per chapter in active subject
  const noteCountByChapter = useMemo(() => {
    if (!activeSubject) return {};
    const counts: Record<string, number> = {};
    const subNotes = notes.filter((n) => n.subject_id === activeSubject.id);
    for (const n of subNotes) {
      if (n.chapter_id) {
        counts[n.chapter_id] = (counts[n.chapter_id] || 0) + 1;
      }
    }
    return counts;
  }, [activeSubject, notes]);

  // Format counts for currently selected subject context
  const formatCounts = useMemo(() => {
    const relevantNotes = selectedSubjectId
      ? notes.filter((n) => n.subject_id === selectedSubjectId)
      : notes;
    const all = relevantNotes.length;
    const pdf = relevantNotes.filter((n) => n.file_type === 'pdf').length;
    const image = relevantNotes.filter((n) => n.file_type !== 'pdf').length;
    return { all, pdf, image };
  }, [notes, selectedSubjectId]);

  // Chapters & Topics for active subject
  const chaptersForActiveSubject = useMemo(() => {
    return activeSubject?.chapters || [];
  }, [activeSubject]);

  const topicsForActiveChapter = useMemo(() => {
    if (selectedChapterId === 'all') return [];
    const ch = chaptersForActiveSubject.find((c) => c.id === selectedChapterId);
    return ch?.topics || [];
  }, [selectedChapterId, chaptersForActiveSubject]);

  // Filtered notes for current view
  const displayedNotes = useMemo(() => {
    return notes
      .filter((n) => {
        // Enforce subject filter if selected
        if (selectedSubjectId && n.subject_id !== selectedSubjectId) {
          return false;
        }

        // Chapter filter (when inside a subject)
        if (selectedSubjectId && selectedChapterId !== 'all') {
          if (n.chapter_id !== selectedChapterId) return false;

          // Topic filter
          if (selectedTopicId !== 'all' && n.topic_id !== selectedTopicId) {
            return false;
          }
        }

        // File format filter
        if (typeFilter === 'pdf' && n.file_type !== 'pdf') return false;
        if (typeFilter === 'image' && n.file_type === 'pdf') return false;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = n.title?.toLowerCase().includes(q);
          const matchSubtitle = n.subtitle?.toLowerCase().includes(q);
          const matchFilename = n.file_name?.toLowerCase().includes(q);
          const subName = subjects.find((s) => s.id === n.subject_id)?.name.toLowerCase() || '';
          const matchSubject = subName.includes(q);
          const chapName = n.chapter_id ? chapterMap.get(n.chapter_id)?.name.toLowerCase() || '' : '';
          const matchChapter = chapName.includes(q);
          const topName = n.topic_id ? topicMap.get(n.topic_id)?.name.toLowerCase() || '' : '';
          const matchTopic = topName.includes(q);

          return matchTitle || matchSubtitle || matchFilename || matchSubject || matchChapter || matchTopic;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        if (sortBy === 'date-asc') {
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
        if (sortBy === 'title-asc') {
          return a.title.localeCompare(b.title);
        }
        if (sortBy === 'title-desc') {
          return b.title.localeCompare(a.title);
        }
        return 0;
      });
  }, [
    notes,
    selectedSubjectId,
    selectedChapterId,
    selectedTopicId,
    typeFilter,
    searchQuery,
    sortBy,
    subjects,
    chapterMap,
    topicMap,
  ]);

  // Delete note handler
  const handleConfirmDelete = async (noteId: string) => {
    await deleteNote(noteId);
    if (viewerNote?.id === noteId) {
      setViewerNote(null);
    }
  };

  // Update note handler
  const handleSaveEdit = async (
    noteId: string,
    data: {
      title: string;
      subtitle?: string;
      chapter_id?: string | null;
      topic_id?: string | null;
    }
  ) => {
    const updated = await updateNote(noteId, data);
    if (viewerNote?.id === noteId) {
      setViewerNote(updated);
    }
  };

  // Filter subjects by search query (must be before early return to satisfy Rules of Hooks)
  const filteredSubjects = useMemo(() => {
    if (!searchQuery.trim() || selectedSubjectId) return subjects;
    const q = searchQuery.toLowerCase();
    return subjects.filter((s) => {
      if (getSubjectDisplayName(s).toLowerCase().includes(q)) return true;
      return s.chapters?.some((c) => c.name.toLowerCase().includes(q));
    });
  }, [subjects, searchQuery, selectedSubjectId]);

  if (!isHydrated) {
    return <PageLoader label="Loading notes workspace" variant="cards" />;
  }

  const isOverview = !selectedSubjectId;
  const activeChapterCount = activeSubject?.chapters?.length || 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* ── Page banner ─────────────────────────────────────────────────────── */}
      <PageHeader
        art="notes"
        title="Notes"
        description="Your centralized library of lecture slides, textbook excerpts, and annotated diagrams."
      >
        <button type="button" onClick={() => setIsUploadOpen(true)} className="btn btn-primary">
          <Upload className="h-4 w-4" weight="bold" aria-hidden="true" />
          <span>Upload Notes</span>
        </button>

        {activeSubject && (
          <button type="button" onClick={() => handleSelectSubject(null)} className="btn btn-outline btn-sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>All Subjects</span>
          </button>
        )}
      </PageHeader>

      {/* ── Key Performance Metrics Header ─────────────────────────────────── */}
      <NotesStatsHeader notes={notes} subjects={subjects} isLoading={isLoading} />

      {/* ── Workspace Controls Bar (Search, Subjects, Filters, Sort, View) ──── */}
      <NotesControlsBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedSubjectId={selectedSubjectId}
        onSelectSubject={handleSelectSubject}
        subjects={subjects}
        noteStatsBySubject={noteStatsBySubject}
        totalNotesCount={notes.length}
        selectedChapterId={selectedChapterId}
        onSelectChapter={setSelectedChapterId}
        selectedTopicId={selectedTopicId}
        onSelectTopic={setSelectedTopicId}
        chaptersForActiveSubject={chaptersForActiveSubject}
        topicsForActiveChapter={topicsForActiveChapter}
        noteCountByChapter={noteCountByChapter}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        formatCounts={formatCounts}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* ── Main Workspace Content ─────────────────────────────────────────── */}
      {isLoading && notes.length === 0 ? (
        <CardGridLoader cards={6} />
      ) : isOverview ? (
        /* ── OVERVIEW MODE: SUBJECT NOTEBOOKS ONLY ──────────────────────────── */
        <section key="overview" aria-labelledby="notes-notebooks-heading">
          <Reveal>
            <SectionHeading
              id="notes-notebooks-heading"
              title="Subject Notebooks"
              description="Select a subject to view and manage its study documents, notes, and diagrams."
              action={
                <p className="text-sm font-semibold text-ink-soft">
                  <span className="num">{filteredSubjects.length}</span>{' '}
                  {filteredSubjects.length === 1 ? 'subject' : 'subjects'} total
                </p>
              }
            />
          </Reveal>

          {filteredSubjects.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              title={searchQuery ? `No subjects match "${searchQuery}"` : `No subjects found for ${activeYear?.name}`}
              description={searchQuery ? 'Try adjusting your search terms.' : 'Create subjects in your curriculum to organize lecture notes and diagrams.'}
              actionLabel={searchQuery ? 'Clear Search' : undefined}
              onAction={searchQuery ? () => setSearchQuery('') : undefined}
            />
          ) : (
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredSubjects.map((sub, idx) => {
                const stats = noteStatsBySubject[sub.id] || { total: 0, pdfs: 0, images: 0 };
                return (
                  <li key={sub.id} className="flex min-w-0">
                    <SubjectNotesCard
                      subject={sub}
                      index={idx}
                      stats={stats}
                      onSelect={handleSelectSubject}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : (
        /* ── ACTIVE SUBJECT WORKSPACE: ONLY THIS SUBJECT'S NOTES ────────────── */
        <section key="workspace" aria-labelledby="notes-workspace-heading">
          {/* Active subject context: seal, year, chapter count and the upload action */}
          <Reveal className="mb-5 flex min-w-0 items-start gap-3 sm:gap-4">
            {activeSubject && (
              <SubjectSeal
                icon={activeSubject.icon}
                color={activeSubject.color}
                name={activeSubject.name}
                className="mt-1 max-sm:h-10 max-sm:w-10"
              />
            )}
            <SectionHeading
              id="notes-workspace-heading"
              className="mb-0 min-w-0 flex-1"
              eyebrow={
                <>
                  {activeYear?.name || 'Academic Year'}
                  {activeSubject && (
                    <>
                      {' · '}
                      {activeChapterCount} {activeChapterCount === 1 ? 'chapter' : 'chapters'}
                    </>
                  )}
                </>
              }
              title={activeSubject ? `${getSubjectDisplayName(activeSubject)} Notes` : 'Notes'}
              description={
                <>
                  <span className="num">{displayedNotes.length}</span>{' '}
                  {displayedNotes.length === 1 ? 'Document' : 'Documents'}
                  {activeSubject ? ` in ${activeSubject.name}` : ''}. Open documents to study with full canvas
                  annotation tools.
                </>
              }
              action={
                <button type="button" onClick={() => setIsUploadOpen(true)} className="btn btn-outline btn-sm">
                  <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
                  <span>Upload Note</span>
                </button>
              }
            />
          </Reveal>

          {displayedNotes.length === 0 ? (
            <EmptyState
              icon={FileText}
              title={
                searchQuery
                  ? 'No matching notes found'
                  : selectedChapterId !== 'all'
                  ? 'No notes in this chapter yet'
                  : `No notes in ${activeSubject?.name || 'this subject'} yet`
              }
              description={
                searchQuery
                  ? 'Try adjusting your search terms or filters.'
                  : `Upload lecture slides, textbook excerpts, or handwritten diagrams for ${activeSubject?.name || 'this subject'}.`
              }
              actionLabel={
                searchQuery
                  ? 'Clear Search & Filters'
                  : `Upload Note to ${activeSubject?.name || 'Subject'}`
              }
              onAction={() => {
                if (searchQuery) {
                  setSearchQuery('');
                  setTypeFilter('all');
                  setSelectedChapterId('all');
                  setSelectedTopicId('all');
                } else {
                  setIsUploadOpen(true);
                }
              }}
            />
          ) : (
            <motion.div
              layout
              className={cn(
                'grid grid-cols-1 gpu-smooth',
                viewMode === 'grid' ? 'gap-5 sm:grid-cols-2 xl:grid-cols-3' : 'gap-3'
              )}
            >
              <AnimatePresence mode="popLayout">
                {displayedNotes.map((note) => {
                  const sub = subjects.find((s) => s.id === note.subject_id);
                  const chap = note.chapter_id ? chapterMap.get(note.chapter_id) : null;
                  const top = note.topic_id ? topicMap.get(note.topic_id) : null;

                  return (
                    <NoteCard
                      key={note.id}
                      note={note}
                      subject={sub}
                      chapter={chap}
                      topic={top}
                      viewMode={viewMode}
                      showSubjectPill={false}
                      onOpen={(n) => setViewerNote(n)}
                      onEdit={(n, e) => {
                        e.stopPropagation();
                        setEditTarget(n);
                      }}
                      onDelete={(n, e) => {
                        e.stopPropagation();
                        setDeleteTarget(n);
                      }}
                    />
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      )}

      {/* ── UPLOAD MODAL ────────────────────────────────────────────────────── */}
      <UploadNotesModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        defaultSubjectId={selectedSubjectId || undefined}
        defaultChapterId={selectedChapterId !== 'all' ? selectedChapterId : undefined}
        defaultTopicId={selectedTopicId !== 'all' ? selectedTopicId : undefined}
      />

      {/* ── FULLSCREEN DOCUMENT VIEWER & ANNOTATOR ──────────────────────────── */}
      {viewerNote && (
        <DocumentViewer
          note={viewerNote}
          onClose={() => setViewerNote(null)}
          onUpdate={(updated) => {
            setViewerNote(updated);
          }}
        />
      )}

      {/* ── EDIT NOTE MODAL ─────────────────────────────────────────────────── */}
      <EditNoteModal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        note={editTarget}
        subjects={subjects}
        onSave={handleSaveEdit}
      />

      {/* ── DELETE NOTE MODAL ───────────────────────────────────────────────── */}
      <DeleteNoteModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        note={deleteTarget}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
