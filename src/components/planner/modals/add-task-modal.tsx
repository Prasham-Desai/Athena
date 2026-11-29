'use client';

import { useState } from 'react';
import { Repeat as RepeatIcon } from '@/components/ui/icons';
import { format, addDays } from 'date-fns';
import { getToday } from '@/lib/utils';
import { Modal } from '@/components/ui/modal';
import { ChoicePills, CATEGORY_CHOICES, PRIORITY_CHOICES } from '@/components/planner/modals/choice-pills';
import type { TaskCategory, Priority, Task } from '@/types';

interface AddTaskModalProps {
  open: boolean;
  initialDate?: string;
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'completedAt' | 'completed'>) => Promise<void>;
}

export function AddTaskModal({
  open,
  initialDate,
  onClose,
  onAddTask,
}: AddTaskModalProps) {
  const defaultDate = initialDate || getToday();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('study');
  const [priority, setPriority] = useState<Priority>('medium');
  const [date, setDate] = useState(defaultDate);
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [isRepeating, setIsRepeating] = useState(false);
  const [repeatCount, setRepeatCount] = useState('2');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('study');
    setPriority('medium');
    setDate(defaultDate);
    setEstimatedMinutes('');
    setIsRepeating(false);
    setRepeatCount('2');
    setErrorMsg('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Please enter a task title');
      return;
    }
    if (!date) {
      setErrorMsg('Please choose a due date');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const baseTask = {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        estimatedMinutes: estimatedMinutes ? parseInt(estimatedMinutes, 10) : null,
      };

      if (isRepeating && parseInt(repeatCount, 10) > 1) {
        const count = Math.min(30, Math.max(2, parseInt(repeatCount, 10)));
        const startDate = new Date(date + 'T00:00:00');
        const promises = [];

        for (let i = 0; i < count; i++) {
          const nextDate = addDays(startDate, i);
          promises.push(
            onAddTask({
              ...baseTask,
              date: format(nextDate, 'yyyy-MM-dd'),
            })
          );
        }
        await Promise.all(promises);
        window.dispatchEvent(
          new CustomEvent('toast', { detail: { message: `Added ${count} repeating tasks!`, type: 'success' } })
        );
      } else {
        await onAddTask({
          ...baseTask,
          date,
        });
        window.dispatchEvent(
          new CustomEvent('toast', { detail: { message: 'Task added successfully!', type: 'success' } })
        );
      }

      handleClose();
    } catch (err: unknown) {
      setErrorMsg((err as { message?: string } | null)?.message || 'Failed to add task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      eyebrow="Tasks"
      title="New Task"
      description="Create an actionable study goal or checklist item"
      footer={
        <>
          <button type="button" onClick={handleClose} disabled={isSubmitting} className="btn btn-outline">
            Cancel
          </button>
          <button
            type="submit"
            form="add-task-form"
            disabled={isSubmitting || !title.trim()}
            className="btn btn-primary"
          >
            {isSubmitting ? 'Saving…' : isRepeating ? `Add ${repeatCount} Tasks` : 'Add Task'}
          </button>
        </>
      }
    >
      <form id="add-task-form" onSubmit={handleSubmit} className="space-y-5">
        {errorMsg && (
          <p role="alert" className="rounded-2xl bg-berry-soft px-4 py-3 text-sm font-semibold text-berry-ink">
            {errorMsg}
          </p>
        )}

        {/* Title */}
        <div className="min-w-0">
          <label htmlFor="add-task-title" className="field-label">
            Task Title <span aria-hidden="true" className="text-berry-ink">*</span>
          </label>
          <input
            id="add-task-title"
            autoFocus
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Read Roganidana Chapter 3 notes"
            className="field"
          />
        </div>

        {/* Description */}
        <div className="min-w-0">
          <label htmlFor="add-task-description" className="field-label">
            Description <span className="font-medium text-ink-soft">(optional)</span>
          </label>
          <textarea
            id="add-task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Key sub-points or reminder notes…"
            rows={2}
            className="field"
          />
        </div>

        {/* Category */}
        <div className="min-w-0">
          <p id="add-task-category-label" className="field-label">Category</p>
          <ChoicePills
            value={category}
            onChange={setCategory}
            options={CATEGORY_CHOICES}
            labelledBy="add-task-category-label"
          />
        </div>

        {/* Priority */}
        <div className="min-w-0">
          <p id="add-task-priority-label" className="field-label">Priority</p>
          <ChoicePills
            value={priority}
            onChange={setPriority}
            options={PRIORITY_CHOICES}
            labelledBy="add-task-priority-label"
          />
        </div>

        {/* Date & Estimated Minutes */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="add-task-date" className="field-label">
              Due Date <span aria-hidden="true" className="text-berry-ink">*</span>
            </label>
            <input
              id="add-task-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="field num"
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="add-task-minutes" className="field-label">
              Est. Minutes <span className="font-medium text-ink-soft">(optional)</span>
            </label>
            <input
              id="add-task-minutes"
              type="number"
              min="1"
              max="1440"
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
              placeholder="e.g. 45"
              className="field num"
            />
          </div>
        </div>

        {/* Recurrence Option */}
        <div className="well min-w-0 p-4">
          <label className="flex cursor-pointer items-start gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={isRepeating}
              onChange={(e) => setIsRepeating(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-rose"
            />
            <span className="flex min-w-0 items-start gap-2">
              <RepeatIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true" />
              <span>Repeat this task for multiple consecutive days</span>
            </span>
          </label>

          {isRepeating && (
            <div className="mt-3 flex flex-wrap items-center gap-2.5 text-sm text-ink">
              <label htmlFor="add-task-repeat-count">Repeat for</label>
              <input
                id="add-task-repeat-count"
                type="number"
                min="2"
                max="30"
                value={repeatCount}
                onChange={(e) => setRepeatCount(e.target.value)}
                className="field num w-20 text-center font-bold"
              />
              <span>consecutive days</span>
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}
