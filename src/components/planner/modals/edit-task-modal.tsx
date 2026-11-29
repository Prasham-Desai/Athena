'use client';

import { useState, useEffect } from 'react';
import { useTasksStore } from '@/store/tasks-store';
import { Modal } from '@/components/ui/modal';
import { ChoicePills, CATEGORY_CHOICES, PRIORITY_CHOICES } from '@/components/planner/modals/choice-pills';
import type { Task, TaskCategory, Priority } from '@/types';

export function EditTaskModal({
  open,
  onClose,
  task,
}: {
  open: boolean;
  onClose: () => void;
  task: Task | null;
}) {
  const updateTask = useTasksStore((s) => s.updateTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('study');
  const [priority, setPriority] = useState<Priority>('medium');
  const [date, setDate] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setCategory(task.category);
      setPriority(task.priority);
      setDate(task.date || '');
      setEstimatedMinutes(task.estimatedMinutes ? String(task.estimatedMinutes) : '');
    }
  }, [task]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !title.trim() || !date || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await updateTask(task.id, {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        date,
        estimatedMinutes: estimatedMinutes ? parseInt(estimatedMinutes, 10) : undefined,
      });

      window.dispatchEvent(
        new CustomEvent('toast', { detail: { message: 'Task updated successfully', type: 'success' } }),
      );
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open && task !== null}
      onClose={onClose}
      eyebrow="Tasks"
      title="Edit Task"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={isSubmitting} className="btn btn-outline">
            Cancel
          </button>
          <button
            type="submit"
            form="edit-task-form"
            disabled={isSubmitting || !title.trim()}
            className="btn btn-primary"
          >
            {isSubmitting ? 'Saving…' : 'Save Changes'}
          </button>
        </>
      }
    >
      <form id="edit-task-form" onSubmit={handleSubmit} className="space-y-5">
        <div className="min-w-0">
          <label htmlFor="edit-task-title" className="field-label">
            Title <span aria-hidden="true" className="text-berry-ink">*</span>
          </label>
          <input
            id="edit-task-title"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Read Chapter 4"
            className="field"
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="edit-task-description" className="field-label">
            Description <span className="font-medium text-ink-soft">(optional)</span>
          </label>
          <textarea
            id="edit-task-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add details…"
            rows={2}
            className="field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="edit-task-date" className="field-label">
              Due Date <span aria-hidden="true" className="text-berry-ink">*</span>
            </label>
            <input
              id="edit-task-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="field num"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="edit-task-minutes" className="field-label">
              Est. Minutes
            </label>
            <input
              id="edit-task-minutes"
              type="number"
              min="1"
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
              placeholder="e.g. 45"
              className="field num"
            />
          </div>
        </div>

        <div className="min-w-0">
          <p id="edit-task-category-label" className="field-label">Category</p>
          <ChoicePills
            value={category}
            onChange={setCategory}
            options={CATEGORY_CHOICES}
            labelledBy="edit-task-category-label"
          />
        </div>

        <div className="min-w-0">
          <p id="edit-task-priority-label" className="field-label">Priority</p>
          <ChoicePills
            value={priority}
            onChange={setPriority}
            options={PRIORITY_CHOICES}
            labelledBy="edit-task-priority-label"
          />
        </div>
      </form>
    </Modal>
  );
}
