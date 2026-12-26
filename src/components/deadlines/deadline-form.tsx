'use client';

import { useMemo, useState } from 'react';
import { AlertCircle } from '@/components/ui/icons';
import { Modal } from '@/components/ui/modal';
import { DAY_MS, studyDay, studyMoment } from '@/lib/day';
import { itemsFrom, selectionFrom, toggleTopics, type Selection } from '@/lib/deadline-selection';
import { deadlineTitle } from '@/lib/deadlines';
import { useDeadlinesStore } from '@/store/deadlines-store';
import { useSubjectsStore } from '@/store/subjects-store';
import type { Deadline } from '@/types/deadlines';
import { TopicPicker } from './topic-picker';

const END_OF_DAY = '23:59';
const QUICK_DATES = [
  { days: 1, label: 'Tomorrow' },
  { days: 3, label: 'In 3 days' },
  { days: 7, label: 'In a week' },
];

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="field-error flex items-center gap-1.5">
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

interface DeadlineFormProps {
  open: boolean;
  onClose: () => void;
  /** The deadline to change; leave it out to add one. Give the form a new `key` each time it opens. */
  deadline?: Deadline;
}

/** Adds or edits a deadline: a date, a time, and what has to be finished by then. */
export function DeadlineForm({ open, onClose, deadline }: DeadlineFormProps) {
  const subjects = useSubjectsStore((state) => state.subjects);
  const { addDeadline, updateDeadline } = useDeadlinesStore.getState();
  const [title, setTitle] = useState(deadline?.title ?? '');
  const [date, setDate] = useState(deadline?.dueDate ?? '');
  const [time, setTime] = useState(deadline?.dueTime ?? END_OF_DAY);
  const [selection, setSelection] = useState<Selection>(() => selectionFrom(deadline?.items ?? []));
  const [hasTried, setHasTried] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const allTopics = useMemo(() => subjects.flatMap((subject) => subject.chapters.flatMap((chapter) => chapter.topics)), [subjects]);
  const items = useMemo(() => itemsFrom(selection, subjects), [selection, subjects]);
  const chosenSubjects = subjects.filter((subject) => subject.chapters.some((chapter) => chapter.topics.some((topic) => selection.has(topic.id))));

  const isMoved = !deadline || deadline.dueDate !== date || deadline.dueTime !== time;
  const getDateError = () => {
    if (!date) return 'Choose the day it is due.';
    if (!time) return 'Choose the time it is due.';
    if (isMoved && studyMoment(date, time) <= Date.now()) return 'That time has already passed. Choose a later one.';
    return '';
  };
  const [dateError, setDateError] = useState('');
  const topicsError = hasTried && items.length === 0 ? 'Choose at least one topic.' : '';

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextDateError = getDateError();
    setDateError(nextDateError);
    setHasTried(true);
    setSaveError('');
    if (nextDateError) document.getElementById('deadline-date')?.focus();
    if (nextDateError || items.length === 0) return;

    setIsSaving(true);
    try {
      const input = { title: title.trim(), dueDate: date, dueTime: time, items };
      if (deadline) await updateDeadline(deadline.id, input);
      else await addDeadline(input);
      window.dispatchEvent(new CustomEvent('add-toast', { detail: { message: deadline ? 'Deadline updated' : 'Deadline added', type: 'success' } }));
      onClose();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save the deadline. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={deadline ? 'Edit deadline' : 'New deadline'}
      footer={
        <>
          {/* first in the row on wide screens, above the buttons on phones */}
          <p aria-live="polite" className="num text-center text-sm font-semibold text-ink-soft max-sm:order-last sm:mr-auto sm:text-left">
            {items.length
              ? `${items.length} topic${items.length === 1 ? '' : 's'} from ${chosenSubjects.length} subject${chosenSubjects.length === 1 ? '' : 's'}`
              : 'No topics chosen yet'}
          </p>
          <button type="button" onClick={onClose} className="btn btn-outline">Cancel</button>
          <button type="submit" form="deadline-form" disabled={isSaving} className="btn btn-primary">
            {isSaving ? 'Saving…' : deadline ? 'Save changes' : 'Add deadline'}
          </button>
        </>
      }
    >
      <form id="deadline-form" onSubmit={save} noValidate className="space-y-5">
        {saveError && <FieldError id="deadline-save-error">{saveError}</FieldError>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="deadline-date" className="field-label">Date</label>
            <input
              id="deadline-date"
              type="date"
              min={deadline ? undefined : studyDay()}
              value={date}
              onChange={(event) => { setDate(event.target.value); setDateError(''); }}
              aria-invalid={Boolean(dateError)}
              aria-describedby={dateError ? 'deadline-date-error' : undefined}
              className="field"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="deadline-time" className="field-label">Time</label>
            <input id="deadline-time" type="time" value={time} onChange={(event) => { setTime(event.target.value); setDateError(''); }} className="field" />
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            {QUICK_DATES.map(({ days, label }) => (
              <button key={days} type="button" onClick={() => { setDate(studyDay(Date.now() + days * DAY_MS)); setDateError(''); }} className="btn btn-outline btn-sm">
                {label}
              </button>
            ))}
          </div>
          {dateError && <div className="sm:col-span-2"><FieldError id="deadline-date-error">{dateError}</FieldError></div>}
        </div>

        <div>
          <label htmlFor="deadline-title" className="field-label">
            Name <span className="font-normal text-ink-soft">(optional)</span>
          </label>
          <input
            id="deadline-title"
            type="text"
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={chosenSubjects.length ? deadlineTitle('', chosenSubjects.map((subject) => subject.name)) : 'e.g. First internal assessment'}
            className="field"
          />
        </div>

        <div role="group" aria-labelledby="deadline-topics-label" className="border-t border-line pt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p id="deadline-topics-label" className="field-label mb-0">What has to be finished</p>
            {selection.size > 0 ? (
              <button type="button" onClick={() => setSelection(new Map())} className="btn btn-ghost btn-sm">Clear all</button>
            ) : (
              <button type="button" onClick={() => setSelection(toggleTopics(selection, allTopics))} disabled={allTopics.length === 0} className="btn btn-ghost btn-sm">Select all subjects</button>
            )}
          </div>
          {topicsError && <div className="mb-3"><FieldError id="deadline-topics-error">{topicsError}</FieldError></div>}
          <TopicPicker subjects={subjects} selection={selection} onChange={setSelection} />
        </div>
      </form>
    </Modal>
  );
}
