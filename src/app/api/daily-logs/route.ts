import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { getEnv, successResponse, errorResponse } from '@/api/helpers';
import { Database } from '@/db/client';
import { IST_SQL_OFFSET } from '@/lib/day';

export const dynamic = 'force-dynamic';

let studyTrackingTablesEnsured = false;

async function ensureStudyTrackingTables(db: Database) {
  if (studyTrackingTablesEnsured) return;
  await db.run(
    `CREATE TABLE IF NOT EXISTS daily_progress (
      date TEXT NOT NULL,
      academic_year_id TEXT NOT NULL,
      study_minutes INTEGER DEFAULT 0,
      topics_completed INTEGER DEFAULT 0,
      tasks_completed INTEGER DEFAULT 0,
      revisions_completed INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (date, academic_year_id)
    )`
  );

  await db.run(
    `CREATE TABLE IF NOT EXISTS study_sessions (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      academic_year_id TEXT,
      start_time DATETIME NOT NULL,
      end_time DATETIME NOT NULL,
      duration_minutes INTEGER NOT NULL,
      type TEXT NOT NULL,
      title TEXT,
      task_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  );

  await db.run('CREATE INDEX IF NOT EXISTS idx_study_sessions_date ON study_sessions(date)');
  studyTrackingTablesEnsured = true;
}

export const GET = withAuth(async function GET(request: NextRequest) {
  try {
    const env = await getEnv(request);
    const db = new Database(env.DB);
    await ensureStudyTrackingTables(db);
    
    const rawYear = request.nextUrl.searchParams.get('academic_year_id');
    const academicYearId = (rawYear && rawYear !== 'all') ? rawYear : null;

    // Fetch sessions, task counts, topic counts, revision counts, and progress dates concurrently
    const [sessions, tasksAgg, topicsAgg, revisionsAgg, progressRecords] = await Promise.all([
      academicYearId
        ? db.query('SELECT * FROM study_sessions WHERE academic_year_id = ?', [academicYearId])
        : db.query('SELECT * FROM study_sessions'),
      academicYearId
        ? db.query(`
            SELECT date(completed_at, ${IST_SQL_OFFSET}) as dt, COUNT(*) as cnt 
            FROM tasks 
            WHERE (completed = 1 OR completed = '1' OR completed = 'true') AND completed_at IS NOT NULL AND academic_year_id = ?
            GROUP BY dt
          `, [academicYearId])
        : db.query(`
            SELECT date(completed_at, ${IST_SQL_OFFSET}) as dt, COUNT(*) as cnt 
            FROM tasks 
            WHERE (completed = 1 OR completed = '1' OR completed = 'true') AND completed_at IS NOT NULL 
            GROUP BY dt
          `),
      academicYearId
        ? db.query(`
            SELECT date(topics.completed_at, ${IST_SQL_OFFSET}) as dt, COUNT(*) as cnt 
            FROM topics 
            JOIN chapters ON topics.chapter_id = chapters.id 
            JOIN subjects ON chapters.subject_id = subjects.id 
            WHERE topics.status IN ('completed', 'revised') AND topics.completed_at IS NOT NULL AND subjects.academic_year_id = ?
            GROUP BY dt
          `, [academicYearId])
        : db.query(`
            SELECT date(completed_at, ${IST_SQL_OFFSET}) as dt, COUNT(*) as cnt 
            FROM topics 
            WHERE status IN ('completed', 'revised') AND completed_at IS NOT NULL 
            GROUP BY dt
          `),
      academicYearId
        ? db.query(`
            SELECT date(timestamp, ${IST_SQL_OFFSET}) as dt, COUNT(*) as cnt 
            FROM activities 
            WHERE type = 'topic-revised' AND academic_year_id = ?
            GROUP BY dt
          `, [academicYearId])
        : db.query(`
            SELECT date(timestamp, ${IST_SQL_OFFSET}) as dt, COUNT(*) as cnt 
            FROM activities 
            WHERE type = 'topic-revised' 
            GROUP BY dt
          `),
      academicYearId
        ? db.query('SELECT date, study_minutes FROM daily_progress WHERE academic_year_id = ?', [academicYearId])
        : db.query('SELECT date, academic_year_id, study_minutes FROM daily_progress'),
    ]);

    // We need to merge all dates that appear in any of the above
    const dateMap = new Map<string, any>();
    
    const getOrInitDate = (dt: string) => {
      if (!dateMap.has(dt)) {
        dateMap.set(dt, {
          date: dt,
          academicYearId: academicYearId || undefined,
          studyMinutes: 0,
          topicsCompleted: 0,
          tasksCompleted: 0,
          revisionsCompleted: 0,
          sessions: []
        });
      }
      return dateMap.get(dt);
    };

    // Process tasks
    tasksAgg.forEach((row: any) => {
      if (row.dt) getOrInitDate(row.dt).tasksCompleted = row.cnt;
    });

    // Process topics
    topicsAgg.forEach((row: any) => {
      if (row.dt) getOrInitDate(row.dt).topicsCompleted = row.cnt;
    });

    // Process revisions
    revisionsAgg.forEach((row: any) => {
      if (row.dt) getOrInitDate(row.dt).revisionsCompleted = row.cnt;
    });

    // Process sessions — always recalculate duration from actual start/end times
    sessions.forEach((s: any) => {
      if (s.date) {
        const entry = getOrInitDate(s.date);
        
        // Recalculate correct duration from timestamps
        const startMs = new Date(s.start_time).getTime();
        const endMs = new Date(s.end_time).getTime();
        const correctDuration = (!isNaN(startMs) && !isNaN(endMs) && endMs > startMs)
          ? Math.max(1, Math.round((endMs - startMs) / 60000))
          : (Number(s.duration_minutes) || 0);
        
        if (s.type !== 'break') {
          entry.studyMinutes += correctDuration;
        }
        entry.sessions.push({
          id: s.id,
          startTime: s.start_time,
          endTime: s.end_time,
          durationMinutes: correctDuration,
          type: s.type,
          title: s.title,
          taskId: s.task_id,
          studyBlockId: s.study_block_id,
        });
      }
    });
    
    // Days from before sessions were kept only have the day's total: use it, so that study time still counts.
    // Where a day has sessions, they are the record (read before adding any total: two years can share a date).
    const daysWithSessions = new Set(sessions.filter((s: any) => s.type !== 'break').map((s: any) => `${s.date} ${s.academic_year_id}`));
    progressRecords.forEach((log: any) => {
      if (!log.date) return;
      const entry = getOrInitDate(log.date);
      if (!daysWithSessions.has(`${log.date} ${academicYearId ?? log.academic_year_id}`)) {
        entry.studyMinutes += Number(log.study_minutes) || 0;
      }
    });

    const mappedLogs = Array.from(dateMap.values());
    
    return successResponse(mappedLogs, 200);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
});

export const POST = withAuth(async function POST(request: NextRequest) {
  try {
    const env = await getEnv(request);
    const db = new Database(env.DB);
    await ensureStudyTrackingTables(db);
    const body: any = await request.json();
    const { date, updates } = body;
    const academicYearId = body.academicYearId || body.academic_year_id || 'year_3';
    
    if (!date) return errorResponse('date is required', 400);
    
    const existing = await db.get(
      'SELECT * FROM daily_progress WHERE date = ? AND academic_year_id = ?',
      [date, academicYearId]
    );
    
    if (existing) {
      await db.run(
        `UPDATE daily_progress SET 
          study_minutes = COALESCE(?, study_minutes),
          topics_completed = COALESCE(?, topics_completed),
          tasks_completed = COALESCE(?, tasks_completed),
          revisions_completed = COALESCE(?, revisions_completed),
          updated_at = CURRENT_TIMESTAMP
        WHERE date = ? AND academic_year_id = ?`,
        [updates?.studyMinutes, updates?.topicsCompleted, updates?.tasksCompleted, updates?.revisionsCompleted, date, academicYearId]
      );
    } else {
      await db.run(
        `INSERT INTO daily_progress (date, academic_year_id, study_minutes, topics_completed, tasks_completed, revisions_completed)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [date, academicYearId, updates?.studyMinutes || 0, updates?.topicsCompleted || 0, updates?.tasksCompleted || 0, updates?.revisionsCompleted || 0]
      );
    }
    
    const updated = await db.get(
      'SELECT * FROM daily_progress WHERE date = ? AND academic_year_id = ?',
      [date, academicYearId]
    );
    return successResponse(updated, 200);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
});
