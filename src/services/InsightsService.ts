import type { Database } from '../db/client';
import type { CalendarDay, CalendarDayDetails, CalendarSubject, Overview, YearOverview } from '../types/insights';
import { IST_SQL_OFFSET, studyDay } from '../lib/day';
import { isDeadlineTableMissing } from './DeadlineService';

const TOPICS = `topics t
  JOIN chapters c ON c.id = t.chapter_id
  JOIN subjects s ON s.id = c.subject_id`;
const TOPIC_DONE = "t.status IN ('completed', 'revised')";
const TASK_DONE = "completed IN (1, '1', 'true')";
const COMPLETED_ON = `CASE WHEN ${TOPIC_DONE} THEN date(t.completed_at, ${IST_SQL_OFFSET}) END`;
/** Only a topic's latest revision has a date; earlier ones are just counted. */
const REVISED_ON = `CASE WHEN t.revision_count > 0 THEN date(t.last_revised, ${IST_SQL_OFFSET}) END`;
/** The same rule as the Revisions page. */
const DUE_ON = `CASE WHEN ${TOPIC_DONE} THEN date(t.next_revision_due, ${IST_SQL_OFFSET}) END`;

const IMPORTANCE_ORDER = ['Must Know', 'Desirable to Know', 'Nice to Know', 'Not Specified'];

interface StudyDay {
  date: string;
  yearId: string;
  minutes: number;
}

type TopicCounts = Pick<YearOverview, 'topics' | 'revised' | 'completed' | 'inProgress' | 'revisions' | 'due'>;
type TaskCounts = Pick<YearOverview, 'tasks' | 'tasksDone'>;
type InYear<T> = T & { yearId: string };

const NO_TOPICS: TopicCounts = { topics: 0, revised: 0, completed: 0, inProgress: 0, revisions: 0, due: 0 };
const NO_TASKS: TaskCounts = { tasks: 0, tasksDone: 0 };

/** One chapter's topics on the chosen day. */
interface ChapterDayRow {
  id: string;
  name: string;
  color: string;
  yearId: string;
  chapter: string;
  topics: number;
  revised: number;
  due: number;
}

interface ExamRow {
  id: string;
  title: string;
  date: string;
  yearId: string;
  subject_ids: string;
}

/** The days an exam falls on, each with its subjects; an exam without subject dates has one day. */
function examDays(exam: ExamRow): Map<string, string[]> {
  const days = new Map<string, string[]>();
  const subjects = JSON.parse(exam.subject_ids || '[]') as { id: string; date?: string }[];
  for (const subject of subjects) {
    const date = subject.date || exam.date;
    days.set(date, [...(days.get(date) ?? []), subject.id]);
  }
  if (days.size === 0) days.set(exam.date, []);
  return days;
}

/** Reads across every academic year at once, for the All years analytics and the planner calendar. */
export class InsightsService {
  constructor(private db: Database) {}

  /**
   * Study time for each day and year. The saved sessions are the record where there are any;
   * days from before sessions were kept only have the day's total.
   */
  private async getStudyDays(): Promise<StudyDay[]> {
    const [totals, sessions] = await Promise.all([
      this.db.query<StudyDay>(
        'SELECT date, academic_year_id AS yearId, study_minutes AS minutes FROM daily_progress WHERE study_minutes > 0'
      ),
      this.db.query<StudyDay>(
        `SELECT date, academic_year_id AS yearId, SUM(duration_minutes) AS minutes FROM study_sessions
         WHERE type <> 'break' GROUP BY date, academic_year_id`
      ),
    ]);
    const days = new Map<string, StudyDay>();
    for (const day of [...totals, ...sessions]) days.set(`${day.date} ${day.yearId}`, day);
    return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
  }

  async getOverview(): Promise<Overview> {
    const today = studyDay();
    const [years, topics, tasks, library, studyDays, hourRows, importance, depth, oldest, deadlines] = await Promise.all([
      this.db.query<{ id: string; name: string }>('SELECT id, name FROM academic_years ORDER BY order_index'),
      this.db.query<InYear<TopicCounts>>(
        `SELECT s.academic_year_id AS yearId, COUNT(*) AS topics,
           SUM(t.status = 'revised') AS revised, SUM(t.status = 'completed') AS completed,
           SUM(t.status = 'in-progress') AS inProgress, SUM(COALESCE(t.revision_count, 0)) AS revisions,
           SUM(COALESCE(${DUE_ON} <= ?, 0)) AS due
         FROM ${TOPICS} GROUP BY s.academic_year_id`,
        [today]
      ),
      this.db.query<InYear<TaskCounts>>(
        `SELECT academic_year_id AS yearId, COUNT(*) AS tasks, SUM(${TASK_DONE}) AS tasksDone
         FROM tasks GROUP BY academic_year_id`
      ),
      this.db.get<Omit<Overview['library'], 'deadlines'>>(
        `SELECT (SELECT COUNT(*) FROM subjects) AS subjects, (SELECT COUNT(*) FROM chapters) AS chapters,
           (SELECT COUNT(*) FROM topics) AS topics, (SELECT COUNT(*) FROM subtopics) AS subtopics,
           (SELECT COUNT(*) FROM audio_notes) AS audioNotes,
           (SELECT COALESCE(SUM(duration_seconds), 0) FROM audio_notes) AS audioSeconds,
           (SELECT COUNT(*) FROM stories) AS stories, (SELECT COUNT(*) FROM study_sessions) AS sessions,
           (SELECT COUNT(*) FROM study_blocks) AS studyBlocks, (SELECT COUNT(*) FROM tasks) AS tasks,
           (SELECT COUNT(*) FROM exams) AS exams`
      ),
      this.getStudyDays(),
      // Time typed in by hand is saved with the moment it was typed, so it says nothing about the hour.
      this.db.query<{ hour: number; sessions: number; minutes: number }>(
        `SELECT CAST(strftime('%H', start_time, ${IST_SQL_OFFSET}) AS INTEGER) AS hour,
           COUNT(*) AS sessions, SUM(duration_minutes) AS minutes
         FROM study_sessions WHERE type NOT IN ('break', 'manual') GROUP BY hour`
      ),
      this.db.query<{ label: string; total: number; done: number }>(
        `SELECT COALESCE(NULLIF(t.importance, ''), 'Not Specified') AS label, COUNT(*) AS total, SUM(${TOPIC_DONE}) AS done
         FROM topics t GROUP BY label`
      ),
      this.db.query<{ times: number; n: number }>(
        `SELECT MIN(COALESCE(t.revision_count, 0), 3) AS times, COUNT(*) AS n
         FROM topics t WHERE ${TOPIC_DONE} GROUP BY times`
      ),
      this.db.get<{ date: string | null }>(`SELECT MIN(${DUE_ON}) AS date FROM topics t`),
      this.queryDeadlines<{ n: number }>('SELECT COUNT(*) AS n FROM deadlines'),
    ]);

    const minutesByDate = new Map<string, number>();
    const minutesByMonth = new Map<string, number>();
    const weekdays = new Array<number>(7).fill(0);
    for (const { date, minutes } of studyDays) {
      minutesByDate.set(date, (minutesByDate.get(date) ?? 0) + minutes);
      minutesByMonth.set(date.slice(0, 7), (minutesByMonth.get(date.slice(0, 7)) ?? 0) + minutes);
      weekdays[(new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7] += minutes;
    }

    const months: Overview['months'] = [];
    const lastMonth = studyDays.at(-1)?.date.slice(0, 7) ?? '';
    for (let month = studyDays[0]?.date.slice(0, 7) ?? ''; month && month <= lastMonth; ) {
      months.push({ month, minutes: minutesByMonth.get(month) ?? 0 });
      const [year, number] = month.split('-').map(Number);
      month = new Date(Date.UTC(year, number, 1)).toISOString().slice(0, 7);
    }

    const hours = new Array<number>(24).fill(0);
    for (const row of hourRows) hours[row.hour] = row.minutes;
    const revisionDepth: Overview['revisionDepth'] = [0, 0, 0, 0];
    for (const row of depth) revisionDepth[row.times] = row.n;

    const best = [...minutesByDate].reduce<[string, number] | null>((top, day) => (!top || day[1] > top[1] ? day : top), null);
    const rank = (label: string) => (IMPORTANCE_ORDER.indexOf(label) + 1 || IMPORTANCE_ORDER.length);

    return {
      years: years.map(({ id, name }): YearOverview => {
        const yearDays = studyDays.filter((day) => day.yearId === id);
        const topicCounts = topics.find((row) => row.yearId === id) ?? NO_TOPICS;
        const taskCounts = tasks.find((row) => row.yearId === id) ?? NO_TASKS;
        return {
          topics: topicCounts.topics,
          revised: topicCounts.revised,
          completed: topicCounts.completed,
          inProgress: topicCounts.inProgress,
          revisions: topicCounts.revisions,
          due: topicCounts.due,
          tasks: taskCounts.tasks,
          tasksDone: taskCounts.tasksDone,
          id,
          name,
          studyMinutes: yearDays.reduce((sum, day) => sum + day.minutes, 0),
          studyDays: yearDays.length,
        };
      }),
      library: { ...library!, deadlines: deadlines[0]?.n ?? 0 },
      studyDays: minutesByDate.size,
      bestDay: best && { date: best[0], minutes: best[1] },
      months,
      weekdays,
      hours,
      timedSessions: hourRows.reduce((sum, row) => sum + row.sessions, 0),
      importance: importance.sort((a, b) => rank(a.label) - rank(b.label)),
      revisionDepth,
      oldestDue: oldest?.date ?? null,
    };
  }

  /** One row for each day and year that has anything on it. */
  async getCalendar(): Promise<CalendarDay[]> {
    const [studyDays, blocks, tasks, topics, exams, deadlines] = await Promise.all([
      this.getStudyDays(),
      this.db.query<{ date: string; yearId: string; n: number }>('SELECT date, academic_year_id AS yearId, COUNT(*) AS n FROM study_blocks GROUP BY date, academic_year_id'),
      this.db.query<InYear<TaskCounts> & { date: string }>(
        `SELECT date, academic_year_id AS yearId, COUNT(*) AS tasks, SUM(${TASK_DONE}) AS tasksDone
         FROM tasks WHERE date IS NOT NULL GROUP BY date, academic_year_id`
      ),
      // One pass over the topics; each may count on up to three different days.
      this.db.query<{ completedOn: string | null; revisedOn: string | null; dueOn: string | null; yearId: string; n: number }>(
        `SELECT ${COMPLETED_ON} AS completedOn, ${REVISED_ON} AS revisedOn, ${DUE_ON} AS dueOn,
           s.academic_year_id AS yearId, COUNT(*) AS n
         FROM ${TOPICS} GROUP BY completedOn, revisedOn, dueOn, s.academic_year_id`
      ),
      this.getExams(),
      this.queryDeadlines<InYear<{ date: string; n: number }>>(
        'SELECT due_date AS date, academic_year_id AS yearId, COUNT(*) AS n FROM deadlines GROUP BY due_date, academic_year_id'
      ),
    ]);

    const days = new Map<string, CalendarDay>();
    const at = (date: string, yearId: string) => {
      const key = `${date} ${yearId}`;
      let day = days.get(key);
      if (!day) {
        day = { date, yearId, minutes: 0, blocks: 0, tasks: 0, tasksDone: 0, topics: 0, revised: 0, due: 0, exams: 0, deadlines: 0 };
        days.set(key, day);
      }
      return day;
    };

    for (const row of studyDays) at(row.date, row.yearId).minutes = row.minutes;
    for (const row of blocks) at(row.date, row.yearId).blocks = row.n;
    for (const row of tasks) Object.assign(at(row.date, row.yearId), { tasks: row.tasks, tasksDone: row.tasksDone });
    for (const row of topics) {
      if (row.completedOn) at(row.completedOn, row.yearId).topics += row.n;
      if (row.revisedOn) at(row.revisedOn, row.yearId).revised += row.n;
      if (row.dueOn) at(row.dueOn, row.yearId).due += row.n;
    }
    for (const exam of exams) for (const date of examDays(exam).keys()) at(date, exam.yearId).exams += 1;
    for (const row of deadlines) at(row.date, row.yearId).deadlines = row.n;

    return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
  }

  async getCalendarDay(date: string): Promise<CalendarDayDetails> {
    const [studyDays, sessions, blocks, tasks, topics, exams, subjects, deadlines] = await Promise.all([
      this.getStudyDays(),
      this.db.query<InYear<CalendarDayDetails['study'][number]['sessions'][number]>>(
        `SELECT id, title, type, duration_minutes AS minutes, academic_year_id AS yearId
         FROM study_sessions WHERE date = ? ORDER BY start_time`,
        [date]
      ),
      this.db.query<InYear<CalendarDayDetails['study'][number]['blocks'][number]>>(
        `SELECT b.id, b.title, s.name AS subject, COALESCE(b.duration_minutes, 0) AS minutes, b.academic_year_id AS yearId
         FROM study_blocks b LEFT JOIN subjects s ON s.id = b.subject_id WHERE b.date = ? ORDER BY b.start_time`,
        [date]
      ),
      this.db.query<Omit<CalendarDayDetails['tasks'][number], 'completed'> & { completed: number }>(
        `SELECT id, title, ${TASK_DONE} AS completed, academic_year_id AS yearId FROM tasks WHERE date = ? ORDER BY created_at`,
        [date]
      ),
      this.db.query<ChapterDayRow>(
        `SELECT * FROM (
           SELECT s.id, s.name, s.color, s.academic_year_id AS yearId, c.name AS chapter, c.order_index AS position,
             SUM(COALESCE(${COMPLETED_ON} = ?1, 0)) AS topics,
             SUM(COALESCE(${REVISED_ON} = ?1, 0)) AS revised,
             SUM(COALESCE(${DUE_ON} = ?1, 0)) AS due
           FROM ${TOPICS} GROUP BY c.id
         ) WHERE topics + revised + due > 0 ORDER BY yearId, name, position`,
        [date]
      ),
      this.getExams(),
      this.db.query<{ id: string; name: string }>('SELECT id, name FROM subjects'),
      this.queryDeadlines<Omit<CalendarDayDetails['deadlines'][number], 'subjects'> & { subjects: string }>(
        `SELECT d.id, d.title, d.due_time AS time, d.academic_year_id AS yearId,
           (SELECT json_group_array(DISTINCT s.name) FROM ${TOPICS} JOIN deadline_topics dt ON dt.topic_id = t.id WHERE dt.deadline_id = d.id) AS subjects
         FROM deadlines d WHERE d.due_date = ? ORDER BY d.due_time`,
        [date]
      ),
    ]);

    const study = new Map<string, CalendarDayDetails['study'][number]>();
    const studyOf = (yearId: string) => {
      if (!study.has(yearId)) study.set(yearId, { yearId, minutes: 0, sessions: [], blocks: [] });
      return study.get(yearId)!;
    };
    for (const day of studyDays) if (day.date === date) studyOf(day.yearId).minutes = day.minutes;
    for (const { yearId, ...session } of sessions) studyOf(yearId).sessions.push(session);
    for (const { yearId, ...block } of blocks) studyOf(yearId).blocks.push(block);

    const bySubject = (key: 'topics' | 'revised' | 'due'): CalendarSubject[] => {
      const found = new Map<string, CalendarSubject>();
      for (const row of topics) {
        if (!row[key]) continue;
        const subject: CalendarSubject = found.get(row.id) ?? { id: row.id, name: row.name, color: row.color, yearId: row.yearId, count: 0, chapters: [] };
        subject.count += row[key];
        subject.chapters.push({ name: row.chapter, count: row[key] });
        found.set(row.id, subject);
      }
      return [...found.values()].sort((a, b) => b.count - a.count);
    };

    const subjectNames = new Map(subjects.map((subject) => [subject.id, subject.name]));
    return {
      study: [...study.values()],
      tasks: tasks.map((task) => ({ ...task, completed: Boolean(task.completed) })),
      exams: exams.flatMap((exam) => {
        const ids = examDays(exam).get(date);
        if (!ids) return [];
        return [{
          id: exam.id,
          title: exam.title,
          yearId: exam.yearId,
          subjects: ids.flatMap((id) => subjectNames.get(id) ?? []),
        }];
      }),
      deadlines: deadlines.map((deadline) => ({ ...deadline, subjects: JSON.parse(deadline.subjects) as string[] })),
      topics: bySubject('topics'),
      revised: bySubject('revised'),
      due: bySubject('due'),
    };
  }

  /** Finds nothing until migration 0027 has been applied. */
  private async queryDeadlines<T>(sql: string, params: unknown[] = []): Promise<T[]> {
    try {
      return await this.db.query<T>(sql, params);
    } catch (error) {
      if (isDeadlineTableMissing(error)) return [];
      throw error;
    }
  }

  private getExams() {
    return this.db.query<ExamRow>('SELECT id, title, date, subject_ids, academic_year_id AS yearId FROM exams');
  }
}
