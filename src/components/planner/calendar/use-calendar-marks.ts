import { useMemo } from 'react';
import type { DailyLog, StudyBlock, Task } from '@/types';
import type { Deadline } from '@/types/deadlines';
import type { CalendarDay } from '@/types/insights';
import { useApi } from '@/hooks/use-api';
import { useAcademicYearStore } from '@/store/academic-year-store';

/** What one day holds, all academic years together. */
export interface DayMarks {
  hasStudy: boolean;
  minutes: number;
  tasks: number;
  topics: number;
  revised: number;
  due: number;
  exams: number;
  deadlines: number;
  /** Study time that is not in the open year's own list of logs. */
  minutesElsewhere: number;
  /** Whether `/api/calendar/<date>` has anything to add to the open year's logs and tasks. */
  hasMore: boolean;
}

const EMPTY_DAY: DayMarks = {
  hasStudy: false, minutes: 0, tasks: 0, topics: 0, revised: 0, due: 0, exams: 0, deadlines: 0, minutesElsewhere: 0, hasMore: false,
};

interface OpenYear {
  tasks: Task[];
  studyBlocks: StudyBlock[];
  dailyLogs: DailyLog[];
  deadlines: Deadline[];
}

/**
 * Joins the open year, whose tasks, deadlines and study logs come live from the stores, with everything
 * else in the database: topics, revisions and exams, and the other years' tasks, deadlines and study time.
 */
export function useCalendarMarks({ tasks, studyBlocks, dailyLogs, deadlines }: OpenYear) {
  const activeYearId = useAcademicYearStore((state) => state.activeYearId);
  const { data, failed, retry } = useApi<CalendarDay[]>('/api/calendar');

  const marks = useMemo(() => {
    const days = new Map<string, DayMarks>();
    const at = (date: string) => {
      let day = days.get(date);
      if (!day) days.set(date, (day = { ...EMPTY_DAY }));
      return day;
    };

    for (const row of data ?? []) {
      const day = at(row.date);
      day.topics += row.topics;
      day.revised += row.revised;
      day.due += row.due;
      day.exams += row.exams;
      if (row.topics + row.revised + row.due + row.exams > 0) day.hasMore = true;
      if (row.yearId === activeYearId) continue;
      day.minutes += row.minutes;
      day.minutesElsewhere += row.minutes;
      day.tasks += row.tasks;
      day.deadlines += row.deadlines;
      if (row.minutes + row.blocks > 0) day.hasStudy = true;
      if (row.minutes + row.blocks + row.tasks + row.deadlines > 0) day.hasMore = true;
    }

    for (const task of tasks) if (task.date) at(task.date).tasks += 1;
    for (const deadline of deadlines) at(deadline.dueDate).deadlines += 1;
    for (const block of studyBlocks) if (block.date) at(block.date).hasStudy = true;
    for (const log of dailyLogs) {
      if (!log.studyMinutes && !log.sessions?.length) continue;
      const day = at(log.date);
      day.hasStudy = true;
      day.minutes += log.studyMinutes;
      // A day that only kept its total has nothing in the list of logs.
      if (log.studyMinutes > 0 && !log.sessions?.some((session) => session.type !== 'break')) {
        day.minutesElsewhere += log.studyMinutes;
        day.hasMore = true;
      }
    }
    return days;
  }, [data, activeYearId, tasks, studyBlocks, dailyLogs, deadlines]);

  return { marks, failed, retry };
}
