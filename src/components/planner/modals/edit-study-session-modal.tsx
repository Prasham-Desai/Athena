'use client';

import { useState } from 'react';
import { Clock } from '@/components/ui/icons';
import { Modal } from '@/components/ui/modal';
import { DurationField, durationError, readDuration, toDurationInput } from '@/components/planner/modals/duration-field';
import { formatDurationHuman, type SessionChanges } from '@/lib/study-analytics';
import type { StudySession } from '@/types';

const STEPS = [-15, -5, -1, 1, 5, 15];

/** A saved session with the day it is logged on. */
export type LoggedSession = StudySession & { date: string };

interface EditStudySessionModalProps {
  session: LoggedSession | null;
  onClose: () => void;
  onSave: (session: LoggedSession, changes: SessionChanges) => Promise<void>;
}

/** Changes the time, day or title of study time that was logged by hand or by the timer. */
export function EditStudySessionModal({ session, onClose, onSave }: EditStudySessionModalProps) {
  const [shown, setShown] = useState<LoggedSession | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [duration, setDuration] = useState(toDurationInput(0));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fill the form when it opens. It keeps its values while it closes, so nothing jumps on the way out.
  if (session !== shown) {
    setShown(session);
    if (session) {
      setTitle(session.title || 'Timer Session');
      setDate(session.date);
      setDuration(toDurationInput(session.durationMinutes || 0));
      setErrorMsg('');
    }
  }

  const minutes = readDuration(duration);
  const difference = minutes - (session?.durationMinutes || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || isSubmitting) return;
    const problem = durationError(minutes);
    if (problem) return setErrorMsg(problem);

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      await onSave(session, { title: title.trim(), date, minutes });
      window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Study time updated!', type: 'success' } }));
      onClose();
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Could not save. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={session !== null}
      onClose={onClose}
      size="sm"
      eyebrow="Study time"
      title="Edit Study Time"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={isSubmitting} className="btn btn-outline">
            Cancel
          </button>
          <button
            type="submit"
            form="edit-session-form"
            disabled={isSubmitting || minutes < 1 || !title.trim()}
            className="btn btn-primary"
          >
            {isSubmitting ? 'Saving…' : 'Save Changes'}
          </button>
        </>
      }
    >
      <form id="edit-session-form" onSubmit={handleSubmit} className="space-y-5">
        {errorMsg && (
          <p role="alert" className="rounded-2xl bg-berry-soft px-4 py-3 text-sm font-semibold text-berry-ink">
            {errorMsg}
          </p>
        )}

        <DurationField
          id="edit-session"
          value={duration}
          onChange={(next) => { setDuration(next); setErrorMsg(''); }}
          steps={STEPS}
          stepsLabel="Adjust"
          autoFocus
        />

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl bg-sage-soft px-4 py-3 text-sm text-sage-ink">
          <p className="flex min-w-0 items-center gap-2 font-semibold">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              New time: <span className="num font-bold">{formatDurationHuman(minutes)}</span>
            </span>
          </p>
          {difference !== 0 && (
            <span className="num font-bold">{difference > 0 ? '+' : '−'}{Math.abs(difference)} mins</span>
          )}
        </div>

        <div className="min-w-0">
          <label htmlFor="edit-session-title" className="field-label">Title</label>
          <input
            id="edit-session-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="field"
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="edit-session-date" className="field-label">Study Date</label>
          <input
            id="edit-session-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="field num"
          />
        </div>
      </form>
    </Modal>
  );
}
