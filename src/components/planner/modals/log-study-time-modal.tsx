'use client';

import { useState } from 'react';
import { Clock } from '@/components/ui/icons';
import { getToday } from '@/lib/utils';
import { formatDurationHuman } from '@/lib/study-analytics';
import { Modal } from '@/components/ui/modal';
import { DurationField, durationError, readDuration, toDurationInput } from '@/components/planner/modals/duration-field';
import type { Task, StudyBlock, StudySession } from '@/types';

/** A retrospective study log, as passed to `onAddStudyLog`. */
type ManualStudyLog = Pick<
  StudyBlock,
  'title' | 'date' | 'subjectId' | 'startTime' | 'endTime' | 'priority' | 'completed' | 'notes'
> & { durationMinutes: number };

interface LogStudyTimeModalProps {
  open: boolean;
  initialDate?: string;
  subjects?: { id: string; name: string; color: string }[];
  tasks?: Task[];
  sessions?: StudySession[];
  onClose: () => void;
  onAddHours?: (data: { durationMinutes: number; date: string; notes?: string }) => Promise<void>;
  onAddStudyLog?: (log: ManualStudyLog) => Promise<void>;
}

const STEPS = [30, 60, 90, 120, 180, 240];

export function LogStudyTimeModal({
  open,
  initialDate,
  subjects = [],
  onClose,
  onAddHours,
  onAddStudyLog,
}: LogStudyTimeModalProps) {
  const defaultDate = initialDate || getToday();

  const [duration, setDuration] = useState(toDurationInput(60));
  const [date, setDate] = useState(defaultDate);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const totalMinutes = readDuration(duration);

  const resetForm = () => {
    setDuration(toDurationInput(60));
    setDate(defaultDate);
    setNotes('');
    setErrorMsg('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = durationError(totalMinutes);
    if (problem) return setErrorMsg(problem);

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      if (onAddHours) {
        await onAddHours({
          durationMinutes: totalMinutes,
          date,
          notes: notes.trim(),
        });
      } else if (onAddStudyLog) {
        const now = new Date();
        const endTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const startMs = now.getTime() - totalMinutes * 60000;
        const startDate = new Date(startMs);
        const startTimeStr = `${String(startDate.getHours()).padStart(2, '0')}:${String(startDate.getMinutes()).padStart(2, '0')}`;

        await onAddStudyLog({
          title: notes.trim() || 'Manual Study Time',
          date,
          subjectId: subjects[0]?.id || 'general',
          startTime: startTimeStr,
          endTime: endTimeStr,
          durationMinutes: totalMinutes,
          priority: 'medium',
          completed: true,
          notes: notes.trim(),
        });
      }

      window.dispatchEvent(
        new CustomEvent('toast', {
          detail: {
            message: `Added ${formatDurationHuman(totalMinutes)} to study time!`,
            type: 'success',
          },
        })
      );

      handleClose();
    } catch (err: unknown) {
      setErrorMsg((err as { message?: string } | null)?.message || 'Failed to save study time. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="sm"
      eyebrow="Study time"
      title="Log Study Time"
      description="Add offline study hours directly to your timer"
      footer={
        <>
          <button type="button" onClick={handleClose} disabled={isSubmitting} className="btn btn-outline">
            Cancel
          </button>
          <button
            type="submit"
            form="log-custom-study-form"
            disabled={isSubmitting || totalMinutes <= 0}
            className="btn btn-primary"
          >
            {isSubmitting ? 'Saving…' : 'Add Study Time'}
          </button>
        </>
      }
    >
      <form id="log-custom-study-form" onSubmit={handleSubmit} className="space-y-5">
        {errorMsg && (
          <p role="alert" className="rounded-2xl bg-berry-soft px-4 py-3 text-sm font-semibold text-berry-ink">
            {errorMsg}
          </p>
        )}

        <DurationField
          id="log-study"
          value={duration}
          onChange={(next) => { setDuration(next); setErrorMsg(''); }}
          steps={STEPS}
          stepsLabel="Quick Add"
          autoFocus
        />

        {/* Live Added Time Display */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-2xl bg-sage-soft px-4 py-3 text-sm text-sage-ink">
          <p className="flex min-w-0 items-center gap-2 font-semibold">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Adding: <span className="num font-bold">{formatDurationHuman(totalMinutes)}</span>
            </span>
          </p>
          <span className="num font-bold">+{totalMinutes} mins</span>
        </div>

        {/* Study Date */}
        <div className="min-w-0">
          <label htmlFor="log-study-date" className="field-label">
            Study Date
          </label>
          <input
            id="log-study-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="field num"
          />
        </div>

        {/* Optional Note */}
        <div className="min-w-0">
          <label htmlFor="log-study-notes" className="field-label">
            Note / Topic <span className="font-medium text-ink-soft">(optional)</span>
          </label>
          <input
            id="log-study-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. Offline textbook reading, lecture revision…"
            className="field"
          />
        </div>

        <p className="text-sm text-ink-soft">
          No subjects or start/end clock times needed. This directly adds study hours to your daily timer and focus record.
        </p>
      </form>
    </Modal>
  );
}
