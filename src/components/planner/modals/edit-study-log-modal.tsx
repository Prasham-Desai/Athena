'use client';

import { useState, useEffect, useMemo } from 'react';
import { Clock } from '@/components/ui/icons';
import { calculateMinutesFromRange, formatDurationHuman } from '@/lib/study-analytics';
import { getSubjectDisplayName } from '@/lib/subject-display';
import { Modal } from '@/components/ui/modal';
import { ChoicePills, PRIORITY_CHOICES } from '@/components/planner/modals/choice-pills';
import type { Priority, StudyBlock, Task } from '@/types';

interface EditStudyLogModalProps {
  block: StudyBlock | null;
  subjects: { id: string; name: string; color: string; details?: Record<string, string> }[];
  tasks?: Task[];
  onClose: () => void;
  onSave: (id: string, updates: Partial<StudyBlock>) => Promise<void> | void;
}

export function EditStudyLogModal({
  block,
  subjects,
  tasks = [],
  onClose,
  onSave,
}: EditStudyLogModalProps) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState('');
  const [taskId, setTaskId] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [priority, setPriority] = useState<Priority>('medium');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (block) {
      setTitle(block.title);
      setSubjectId(block.subjectId || subjects[0]?.id || '');
      setDate(block.date);
      setTaskId(block.taskId || block.task_id || '');
      setStartTime(block.startTime || '09:00');
      setEndTime(block.endTime || '10:00');
      setPriority(block.priority || 'medium');
      setNotes(block.notes || '');
      setErrorMsg('');
    }
  }, [block, subjects]);

  const calculatedMinutes = useMemo(() => {
    return calculateMinutesFromRange(startTime, endTime);
  }, [startTime, endTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!block || !title.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      await onSave(block.id, {
        title: title.trim(),
        subjectId,
        date,
        taskId: taskId ? taskId : null,
        startTime,
        endTime,
        durationMinutes: calculatedMinutes,
        priority,
        notes: notes.trim(),
      });
      window.dispatchEvent(
        new CustomEvent('toast', { detail: { message: 'Study log updated!', type: 'success' } })
      );
      onClose();
    } catch (err: unknown) {
      setErrorMsg((err as { message?: string } | null)?.message || 'Failed to update study log');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={block !== null}
      onClose={onClose}
      eyebrow="Study log"
      title="Edit Study Log"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={isSubmitting} className="btn btn-outline">
            Cancel
          </button>
          <button
            type="submit"
            form="edit-log-form"
            disabled={isSubmitting || !title.trim()}
            className="btn btn-primary"
          >
            {isSubmitting ? 'Saving…' : 'Save Changes'}
          </button>
        </>
      }
    >
      <form id="edit-log-form" onSubmit={handleSubmit} className="space-y-5">
        {errorMsg && (
          <p role="alert" className="rounded-2xl bg-berry-soft px-4 py-3 text-sm font-semibold text-berry-ink">
            {errorMsg}
          </p>
        )}

        <div className="min-w-0">
          <label htmlFor="edit-log-title" className="field-label">
            Title <span aria-hidden="true" className="text-berry-ink">*</span>
          </label>
          <input
            id="edit-log-title"
            autoFocus
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="edit-log-subject" className="field-label">
              Subject
            </label>
            <select
              id="edit-log-subject"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="field"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {getSubjectDisplayName(s)}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="edit-log-date" className="field-label">
              Study Date
            </label>
            <input
              id="edit-log-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="field num"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="edit-log-start" className="field-label">
              Start Time
            </label>
            <input
              id="edit-log-start"
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="field num"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="edit-log-end" className="field-label">
              End Time
            </label>
            <input
              id="edit-log-end"
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="field num"
            />
          </div>
        </div>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-iris-soft px-4 py-3 text-sm text-iris-ink">
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Calculated Duration:</span>
          <span className="num font-bold">
            {formatDurationHuman(calculatedMinutes)} ({calculatedMinutes} mins)
          </span>
        </p>

        <div className="min-w-0">
          <p id="edit-log-priority-label" className="field-label">Priority</p>
          <ChoicePills
            value={priority}
            onChange={setPriority}
            options={PRIORITY_CHOICES}
            labelledBy="edit-log-priority-label"
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="edit-log-task" className="field-label">
            Linked Task
          </label>
          <select
            id="edit-log-task"
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
            className="field"
          >
            <option value="">None (Independent Study)</option>
            {tasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label htmlFor="edit-log-notes" className="field-label">
            Notes
          </label>
          <textarea
            id="edit-log-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="field"
          />
        </div>
      </form>
    </Modal>
  );
}
