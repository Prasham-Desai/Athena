import type { Database } from '../db/client';
import type { VisitDevice, VisitSummary } from '../types/insights';
import { DAY_MS, studyDay, studyHour } from '../lib/day';

const SUMMARY_DAYS = 30;

/** True when migration 0026 has not been applied yet: visits are simply not counted. */
const isTableMissing = (error: unknown) => error instanceof Error && /no such table/i.test(error.message);

export class VisitService {
  constructor(private db: Database) {}

  /** Returns false when there is nowhere to count it yet. */
  async record(page: string, device: VisitDevice): Promise<boolean> {
    try {
      await this.db.run(
        `INSERT INTO page_visits (day, hour, page, device, visits) VALUES (?, ?, ?, ?, 1)
         ON CONFLICT (day, hour, page, device) DO UPDATE SET visits = visits + 1`,
        [studyDay(), studyHour(), page, device]
      );
      return true;
    } catch (error) {
      if (isTableMissing(error)) return false;
      throw error;
    }
  }

  /** Returns null when visits are not being counted yet. */
  async getSummary(): Promise<VisitSummary | null> {
    const dates = Array.from({ length: SUMMARY_DAYS }, (_, i) =>
      studyDay(Date.now() - (SUMMARY_DAYS - 1 - i) * DAY_MS)
    );
    try {
      const [totals, rows] = await Promise.all([
        this.db.get<{ since: string | null; total: number | null }>(
          'SELECT MIN(day) AS since, SUM(visits) AS total FROM page_visits'
        ),
        this.db.query<{ day: string; hour: number; page: string; device: VisitDevice; visits: number }>(
          'SELECT day, hour, page, device, visits FROM page_visits WHERE day >= ?',
          [dates[0]]
        ),
      ]);

      const byDay = new Map<string, number>();
      const byPage = new Map<string, number>();
      const byDevice = new Map<VisitDevice, number>();
      const hours = new Array<number>(24).fill(0);
      for (const row of rows) {
        byDay.set(row.day, (byDay.get(row.day) ?? 0) + row.visits);
        byPage.set(row.page, (byPage.get(row.page) ?? 0) + row.visits);
        byDevice.set(row.device, (byDevice.get(row.device) ?? 0) + row.visits);
        hours[row.hour] += row.visits;
      }

      return {
        since: totals?.since ?? null,
        total: totals?.total ?? 0,
        days: dates.map((date) => ({ date, visits: byDay.get(date) ?? 0 })),
        pages: [...byPage].map(([page, visits]) => ({ page, visits })).sort((a, b) => b.visits - a.visits),
        devices: [...byDevice].map(([device, visits]) => ({ device, visits })).sort((a, b) => b.visits - a.visits),
        hours,
      };
    } catch (error) {
      if (isTableMissing(error)) return null;
      throw error;
    }
  }
}
