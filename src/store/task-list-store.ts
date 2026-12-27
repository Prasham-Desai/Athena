import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Period } from '@/lib/day';
import type { TaskCategory } from '@/types';

/** How the planner's task list is filtered and sorted. */
export interface TaskListChoices {
  status: 'all' | 'active' | 'completed';
  due: Period | 'all';
  category: TaskCategory | 'all';
  sort: 'due' | 'priority' | 'newest';
}

interface TaskListState extends TaskListChoices {
  choose: (choices: Partial<TaskListChoices>) => void;
}

/** The last choices made on this device, kept between visits. */
export const useTaskListStore = create<TaskListState>()(
  persist(
    (set) => ({
      status: 'active',
      due: 'week',
      category: 'all',
      sort: 'due',
      choose: (choices) => set(choices),
    }),
    {
      name: 'athena-task-list',
      partialize: ({ status, due, category, sort }) => ({ status, due, category, sort }),
    },
  ),
);
