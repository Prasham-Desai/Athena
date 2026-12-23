'use client';

import { useState, useMemo, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Plus,
  Check,
  FolderOpen,
  ArrowDownWideNarrow,
  Search,
} from '@/components/ui/icons';
import { useSubjectsStore } from '@/store/subjects-store';
import { useHydration } from '@/hooks/use-hydration';
import { PageHeader } from '@/components/shared/page-header';
import { CardGridLoader, PageLoader, Skeleton } from '@/components/ui/loading';
import { EmptyState } from '@/components/shared/empty-state';
import { Modal } from '@/components/ui/modal';
import { Reveal } from '@/components/ui/reveal';
import { SubjectGlyph, SubjectSeal, getSubjectIcon } from '@/components/shared/subject-glyph';
import { cn, SUBJECT_COLORS, SUBJECT_ICONS, getToday } from '@/lib/utils';
import { useActivityStore } from '@/store/activity-store';
import { SubjectCard } from '@/components/shared/subject-card';
import { getSubjectDisplayName } from '@/lib/subject-display';

// ---------------------------------------------------------------------------
// Picker labels – spoken names for the color and icon choices
// ---------------------------------------------------------------------------
const COLOR_NAMES = [
  'Rose', 'Mulberry', 'Iris', 'Periwinkle', 'Lake', 'Teal',
  'Sage', 'Olive', 'Gold', 'Persimmon', 'Coral', 'Dusk',
];

function colorLabel(color: string): string {
  const index = SUBJECT_COLORS.findIndex((candidate) => candidate.toLowerCase() === color.toLowerCase());
  return index >= 0 ? COLOR_NAMES[index] ?? `Color ${index + 1}` : 'Current color';
}

function iconLabel(name: string): string {
  return name.replace(/([a-z])([A-Z])/g, '$1 $2');
}

// ---------------------------------------------------------------------------
// Subject Dialog (Add & Edit)
// ---------------------------------------------------------------------------
interface SubjectDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (name: string, color: string, icon: string) => void;
  initialName?: string;
  initialColor?: string;
  initialIcon?: string;
  isEdit?: boolean;
}

function SubjectDialog({
  open,
  onClose,
  onSave,
  initialName = '',
  initialColor = SUBJECT_COLORS[0],
  initialIcon = SUBJECT_ICONS[0],
  isEdit = false,
}: SubjectDialogProps) {
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState(initialColor);
  const [icon, setIcon] = useState(initialIcon);

  useEffect(() => {
    if (open) {
      setName(initialName);
      setColor(initialColor);
      setIcon(initialIcon);
    }
  }, [open, initialName, initialColor, initialIcon]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(trimmed, color, icon);
    onClose();
  };

  const formId = isEdit ? 'edit-subject-form' : 'add-subject-form';

  // A subject keeps the color it already has on offer, even when that color is
  // not in the palette. Remembered while open so the row is steady as it closes.
  const [ownColor, setOwnColor] = useState(initialColor);
  if (open && ownColor !== initialColor) setOwnColor(initialColor);
  const isInPalette = !ownColor || SUBJECT_COLORS.some((entry) => entry.toLowerCase() === ownColor.toLowerCase());
  const swatches = isInPalette ? SUBJECT_COLORS : [ownColor, ...SUBJECT_COLORS];

  // Syllabus subjects are recognised by name and always show their own glyph.
  const glyphFromName = Boolean(name.trim()) && getSubjectIcon(icon, name) !== getSubjectIcon(icon);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={isEdit ? 'Edit Subject' : 'Add Subject'}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-outline">
            Cancel
          </button>
          <button type="submit" form={formId} disabled={!name.trim()} className="btn btn-primary">
            {isEdit ? 'Save Changes' : 'Add Subject'}
          </button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-6">
        {/* Name */}
        <div>
          <label htmlFor={`${formId}-name`} className="field-label">
            Subject Name
          </label>
          <input
            id={`${formId}-name`}
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Mathematics"
            className="field"
          />
        </div>

        {/* Color picker */}
        <div role="group" aria-labelledby={`${formId}-color`}>
          <p id={`${formId}-color`} className="field-label">
            Color
          </p>
          <div className="flex flex-wrap gap-2.5">
            {swatches.map((c) => {
              const selected = (color || '').toLowerCase() === c.toLowerCase();
              const label = colorLabel(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-pressed={selected}
                  aria-label={label}
                  title={label}
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-on-brand transition-[box-shadow,scale] duration-300 ease-out hover:scale-110',
                    selected && 'ring-2 ring-rose ring-offset-2 ring-offset-surface-solid',
                  )}
                  style={{ backgroundColor: c }}
                >
                  {selected && <Check className="h-4 w-4" weight="bold" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Icon selector */}
        <div role="group" aria-labelledby={`${formId}-icon`}>
          <p id={`${formId}-icon`} className="field-label">
            Icon
          </p>
          <div className="flex flex-wrap gap-2.5">
            {SUBJECT_ICONS.map((iconName) => {
              const selected = icon === iconName;
              const label = iconLabel(iconName);
              return (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setIcon(iconName)}
                  aria-pressed={selected}
                  aria-label={label}
                  title={label}
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-[color,background-color,box-shadow] duration-300 ease-out',
                    selected
                      ? 'bg-rose-soft text-rose-ink ring-2 ring-rose ring-offset-2 ring-offset-surface-solid'
                      : 'bg-well text-ink-soft hover:text-ink',
                  )}
                >
                  <SubjectGlyph name={iconName} className="h-5 w-5" weight={selected ? 'fill' : 'regular'} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Preview */}
        <div>
          <div className="well flex items-center gap-4 p-4">
            <SubjectSeal icon={icon} color={color} name={name} />
            <div className="min-w-0">
              <p className="eyebrow">Preview</p>
              <p className="display mt-1 text-lg text-ink wrap-anywhere">{name || 'Subject Preview'}</p>
            </div>
          </div>
          {glyphFromName && (
            <p className="field-hint">
              This subject name has its own glyph, so the icon choice is not shown.
            </p>
          )}
        </div>
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Delete Confirmation Dialog
// ---------------------------------------------------------------------------
interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmDialog({ open, title, message, onConfirm, onCancel }: ConfirmDialogProps) {
  // The subject is gone the moment it is deleted; keep the wording it was
  // asked with so the text does not change while the dialog closes.
  const [shownMessage, setShownMessage] = useState(message);
  if (open && shownMessage !== message) setShownMessage(message);

  return (
    <Modal
      open={open}
      onClose={onCancel}
      size="sm"
      eyebrow="Please confirm"
      title={title}
      footer={
        <>
          <button type="button" onClick={onCancel} className="btn btn-outline">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="btn btn-danger">
            Delete
          </button>
        </>
      }
    >
      <p className="text-sm text-ink-soft wrap-anywhere">{open ? message : shownMessage}</p>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Subjects Page
// ---------------------------------------------------------------------------
export default function SubjectsPage() {
  const hydrated = useHydration();
  const subjects = useSubjectsStore((s) => s.subjects);
  const subjectsLoading = useSubjectsStore((s) => s.isLoading);
  const addSubject = useSubjectsStore((s) => s.addSubject);
  const deleteSubject = useSubjectsStore((s) => s.deleteSubject);
  const updateSubject = useSubjectsStore((s) => s.updateSubject);
  const activities = useActivityStore((s) => s.activities);

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editTarget, setEditTarget] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'attention' | 'progress' | 'remaining' | 'activity'>('attention');

  const subjectToEdit = editTarget ? subjects.find((s) => s.id === editTarget) : null;
  const subjectToDelete = deleteTarget ? subjects.find((s) => s.id === deleteTarget) : null;
  const syllabusStats = useMemo(() => {
    const topics = subjects.flatMap((subject) => subject.chapters.flatMap((chapter) => chapter.topics));
    const completed = topics.filter((topic) => topic.status === 'completed' || topic.status === 'revised').length;
    return { total: topics.length, completed, percent: topics.length ? Math.round(completed / topics.length * 100) : 0 };
  }, [subjects]);
  const visibleSubjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return subjects.filter((subject) => !query || subject.name.toLowerCase().includes(query) || getSubjectDisplayName(subject).toLowerCase().includes(query)).map((subject) => {
      const topics = subject.chapters.flatMap((chapter) => chapter.topics);
      const completed = topics.filter((topic) => topic.status === 'completed' || topic.status === 'revised').length;
      const dueRevisions = topics.filter((topic) => (topic.status === 'completed' || topic.status === 'revised') && topic.nextRevisionDue && topic.nextRevisionDue <= getToday()).length;
      const lastActivity = activities.filter((activity) => activity.subjectId === subject.id).reduce((latest, activity) => Math.max(latest, new Date(activity.timestamp).getTime() || 0), 0);
      return { subject, completed, remaining: topics.length - completed, dueRevisions, percent: topics.length ? Math.round(completed / topics.length * 100) : 0, lastActivity };
    }).sort((a, b) => {
      if (sort === 'progress') return b.percent - a.percent;
      if (sort === 'remaining') return b.remaining - a.remaining;
      if (sort === 'activity') return b.lastActivity - a.lastActivity;
      return (b.dueRevisions - a.dueRevisions) || (b.remaining - a.remaining);
    }).map(({ subject }) => subject);
  }, [subjects, activities, search, sort]);

  const handleAdd = (name: string, color: string, icon: string) => {
    addSubject(name, color, icon);
    window.dispatchEvent(
      new CustomEvent('add-toast', { detail: { message: `"${name}" added successfully!`, type: 'success' } })
    );
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const name = subjectToDelete?.name ?? 'Subject';
    deleteSubject(deleteTarget);
    setDeleteTarget(null);
    window.dispatchEvent(
      new CustomEvent('add-toast', { detail: { message: `"${name}" deleted.`, type: 'success' } })
    );
  };

  const handleEdit = (name: string, color: string, icon: string) => {
    if (!editTarget) return;
    updateSubject(editTarget, { name, color, icon });
    setEditTarget(null);
    window.dispatchEvent(
      new CustomEvent('add-toast', { detail: { message: `"${name}" updated successfully!`, type: 'success' } })
    );
  };

  // Loading skeleton
  if (!hydrated) {
    return <PageLoader page="subjects" />;
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Subjects"
        description="Your syllabus, organized into focused learning spaces."
        art="subjects"
      >
        <button type="button" onClick={() => setShowAddDialog(true)} className="btn btn-primary">
          <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
          Add Subject
        </button>
      </PageHeader>

      {/* Syllabus at a glance, with the tools that shape the list below */}
      <Reveal as="section" aria-label="Syllabus overview" delay={0.08} className="card p-5 sm:p-7">
        <div className="flex flex-wrap items-end gap-x-10 gap-y-5 sm:gap-x-14">
          <div className="min-w-0">
            {subjectsLoading ? <Skeleton className="h-10 w-20" /> : <p className="figure text-4xl text-ink">
              {syllabusStats.percent}
              <span className="ml-0.5 text-xl text-ink-soft">%</span>
            </p>}
            <p className="mt-1.5 text-sm font-semibold text-ink-soft">syllabus complete</p>
          </div>
          <div className="min-w-0">
            {subjectsLoading ? <Skeleton className="h-8 w-10" /> : <p className="figure text-3xl text-ink">{subjects.length}</p>}
            <p className="mt-1.5 text-sm font-semibold text-ink-soft">subjects</p>
          </div>
          <div className="min-w-0">
            {subjectsLoading ? <Skeleton className="h-8 w-32" /> : <p className="figure text-3xl text-ink">
              {syllabusStats.completed}
              <span className="ml-1.5 text-lg text-ink-soft">of {syllabusStats.total}</span>
            </p>}
            <p className="mt-1.5 text-sm font-semibold text-ink-soft">topics complete</p>
          </div>
        </div>

        <div
          className="meter meter-lg mt-5"
          role="progressbar"
          aria-label="Syllabus complete"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={syllabusStats.percent}
        >
          <div className="meter-fill animate-grow [animation-delay:300ms]" style={{ width: `${syllabusStats.percent}%` }} />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-line pt-5">
          <label className="search min-w-0 grow basis-52">
            <Search aria-hidden="true" />
            <span className="sr-only">Search subjects</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search subjects"
              className="field"
            />
          </label>
          <label className="flex min-w-0 items-center gap-2">
            <ArrowDownWideNarrow className="h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true" />
            <span className="sr-only">Sort subjects</span>
            <select
              aria-label="Sort subjects"
              value={sort}
              onChange={(event) => setSort(event.target.value as typeof sort)}
              className="field field-sm w-auto min-w-0 max-w-full"
            >
              <option value="attention">Needs attention</option>
              <option value="progress">Progress</option>
              <option value="remaining">Topics remaining</option>
              <option value="activity">Recent activity</option>
            </select>
          </label>
        </div>
      </Reveal>

      {subjectsLoading ? (
        <CardGridLoader cards={6} />
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No subjects yet"
          description="Create your first subject to start organising your study material into chapters and topics."
          actionLabel="Add Subject"
          onAction={() => setShowAddDialog(true)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visibleSubjects.map((subject, idx) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                index={idx}
                variant="subjects"
                onDelete={(id) => setDeleteTarget(id)}
                onEdit={(id) => setEditTarget(id)}
              />
            ))}
          </AnimatePresence>
          {visibleSubjects.length === 0 && (
            <div className="col-span-full flex flex-col items-center rounded-[var(--radius-3xl)] border border-dashed border-line-strong px-6 py-12 text-center">
              <span className="orb" aria-hidden="true">
                <Search weight="duotone" />
              </span>
              <p className="display mt-4 text-xl text-ink wrap-anywhere">No subjects match “{search}”</p>
              <button type="button" onClick={() => setSearch('')} className="btn btn-outline btn-sm mt-5">
                Clear search
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add dialog */}
      <SubjectDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onSave={handleAdd}
      />

      {/* Edit dialog */}
      <SubjectDialog
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        onSave={handleEdit}
        initialName={subjectToEdit?.name}
        initialColor={subjectToEdit?.color}
        initialIcon={subjectToEdit?.icon}
        isEdit={true}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Subject"
        message={`Are you sure you want to delete "${subjectToDelete?.name}"? All chapters and topics will be lost. This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
