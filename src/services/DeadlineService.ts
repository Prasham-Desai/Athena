import type { Database } from '../db/client';
import type { Deadline, DeadlineInput, DeadlineTick } from '../types/deadlines';
import { errorResponse, generateId, serverErrorResponse } from '../api/helpers';

/** True until migration 0027 has been applied: the rest of the app works as if there were no deadlines. */
export const isDeadlineTableMissing = (error: unknown) =>
  error instanceof Error && /no such table: (main\.)?deadline/i.test(error.message);

/** For a route's `catch`: says so when there is nowhere to save deadlines yet. */
export const deadlineErrorResponse = (error: unknown) =>
  isDeadlineTableMissing(error)
    ? errorResponse('Deadlines cannot be saved yet: their database tables have not been added.', 503)
    : serverErrorResponse(error);

interface DeadlineRow {
  id: string;
  academic_year_id: string;
  title: string;
  due_date: string;
  due_time: string;
  created_at: string;
}

interface TickRow {
  topic_id: string;
  deadline_id: string;
  node: string;
  ticked: number;
  progress_before: string;
  progress_after: string;
  ticked_at: string;
}

export class DeadlineService {
  constructor(private db: Database) {}

  /** One year's deadlines, with the last tick of every topic in them. */
  async list(yearId: string): Promise<{ deadlines: Deadline[]; ticks: DeadlineTick[] }> {
    try {
      const [rows, items, ticks] = await Promise.all([
        this.db.query<DeadlineRow>('SELECT * FROM deadlines WHERE academic_year_id = ? ORDER BY due_date, due_time', [yearId]),
        this.db.query<{ deadline_id: string; topic_id: string; subtopic_ids: string | null }>(
          `SELECT dt.deadline_id, dt.topic_id, dt.subtopic_ids
           FROM deadline_topics dt JOIN deadlines d ON d.id = dt.deadline_id WHERE d.academic_year_id = ?`,
          [yearId]
        ),
        this.db.query<TickRow>(
          `SELECT * FROM deadline_ticks WHERE topic_id IN (
             SELECT dt.topic_id FROM deadline_topics dt JOIN deadlines d ON d.id = dt.deadline_id WHERE d.academic_year_id = ?
           )`,
          [yearId]
        ),
      ]);

      const deadlines = new Map(rows.map((row): [string, Deadline] => [row.id, {
        id: row.id,
        academic_year_id: row.academic_year_id,
        title: row.title,
        dueDate: row.due_date,
        dueTime: row.due_time,
        createdAt: row.created_at,
        items: [],
      }]));
      for (const item of items) {
        deadlines.get(item.deadline_id)?.items.push({
          topicId: item.topic_id,
          subtopicIds: item.subtopic_ids ? JSON.parse(item.subtopic_ids) : null,
        });
      }
      return {
        deadlines: [...deadlines.values()],
        ticks: ticks.map((row) => ({
          topicId: row.topic_id,
          deadlineId: row.deadline_id,
          node: row.node,
          ticked: row.ticked === 1,
          before: JSON.parse(row.progress_before),
          after: JSON.parse(row.progress_after),
          at: row.ticked_at,
        })),
      };
    } catch (error) {
      if (isDeadlineTableMissing(error)) return { deadlines: [], ticks: [] };
      throw error;
    }
  }

  async create(yearId: string, input: DeadlineInput): Promise<Deadline> {
    const id = generateId();
    const createdAt = new Date().toISOString();
    await this.db.batch([
      this.db.prepare('INSERT INTO deadlines (id, academic_year_id, title, due_date, due_time, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(id, yearId, input.title, input.dueDate, input.dueTime, createdAt),
      this.insertItems(id, input.items),
    ]);
    return { ...input, id, academic_year_id: yearId, createdAt };
  }

  async update(id: string, input: DeadlineInput): Promise<void> {
    await this.db.batch([
      this.db.prepare('UPDATE deadlines SET title = ?, due_date = ?, due_time = ? WHERE id = ?')
        .bind(input.title, input.dueDate, input.dueTime, id),
      this.db.prepare('DELETE FROM deadline_topics WHERE deadline_id = ?').bind(id),
      this.insertItems(id, input.items),
    ]);
  }

  /** The topics keep their progress. */
  async delete(id: string): Promise<void> {
    await this.db.batch([
      this.db.prepare('DELETE FROM deadline_topics WHERE deadline_id = ?').bind(id),
      this.db.prepare('DELETE FROM deadlines WHERE id = ?').bind(id),
    ]);
  }

  /** Clears one year's deadlines, or every year's. Their topics and ticks go with the syllabus. */
  async deleteAll(yearId?: string): Promise<void> {
    try {
      await this.db.run(
        'DELETE FROM deadline_topics WHERE deadline_id IN (SELECT id FROM deadlines WHERE ?1 IS NULL OR academic_year_id = ?1)',
        [yearId ?? null]
      );
      await this.db.run('DELETE FROM deadlines WHERE ?1 IS NULL OR academic_year_id = ?1', [yearId ?? null]);
    } catch (error) {
      if (!isDeadlineTableMissing(error)) throw error;
    }
  }

  /**
   * Saves what one checkbox changed: each topic's new progress, its subtopics, and the tick itself.
   * It is one statement per table however many topics there are, and all of it saves or none of it.
   */
  async saveTicks(ticks: DeadlineTick[]): Promise<void> {
    const changes = JSON.stringify(ticks);
    const subtopics = JSON.stringify(
      ticks.flatMap((tick) => Object.entries(tick.after.subtopics)
        .filter(([id, status]) => tick.before.subtopics[id] !== status)
        .map(([id, status]) => ({ id, status })))
    );
    await this.db.batch([
      this.db.prepare(
        `UPDATE topics SET
           status = json_extract(change.value, '$.after.status'),
           completed_at = json_extract(change.value, '$.after.completedAt'),
           next_revision_due = json_extract(change.value, '$.after.nextRevisionDue'),
           last_revised = json_extract(change.value, '$.after.lastRevised'),
           revision_count = json_extract(change.value, '$.after.revisionCount'),
           updated_at = CURRENT_TIMESTAMP
         FROM json_each(?) AS change WHERE topics.id = json_extract(change.value, '$.topicId')`
      ).bind(changes),
      this.db.prepare(
        `UPDATE subtopics SET status = json_extract(change.value, '$.status')
         FROM json_each(?) AS change WHERE subtopics.id = json_extract(change.value, '$.id')`
      ).bind(subtopics),
      this.db.prepare(
        `INSERT OR REPLACE INTO deadline_ticks (topic_id, deadline_id, node, ticked, progress_before, progress_after, ticked_at)
         SELECT t.id, json_extract(change.value, '$.deadlineId'), json_extract(change.value, '$.node'),
           json_extract(change.value, '$.ticked'), json_extract(change.value, '$.before'),
           json_extract(change.value, '$.after'), json_extract(change.value, '$.at')
         FROM json_each(?) AS change JOIN topics t ON t.id = json_extract(change.value, '$.topicId')`
      ).bind(changes),
    ]);
  }

  /** Topics that no longer exist are left out. */
  private insertItems(deadlineId: string, items: DeadlineInput['items']) {
    return this.db.prepare(
      `INSERT OR REPLACE INTO deadline_topics (deadline_id, topic_id, subtopic_ids)
       SELECT ?, t.id, json_extract(item.value, '$.subtopicIds')
       FROM json_each(?) AS item JOIN topics t ON t.id = json_extract(item.value, '$.topicId')`
    ).bind(deadlineId, JSON.stringify(items));
  }
}
