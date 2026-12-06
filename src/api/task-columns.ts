import type { Database } from '@/db/client';

// Only a positive answer is remembered, so descriptions start saving as soon
// as migration 0025 runs, without waiting for the worker to restart.
let descriptionColumnKnown = false;

/**
 * Whether the tasks table has its `description` column (migration 0025).
 * Task saves keep working on a database that has not been migrated yet;
 * they simply leave the description out.
 */
export async function tasksHaveDescription(db: Database): Promise<boolean> {
  if (descriptionColumnKnown) return true;
  try {
    const rows = await db.query<{ name: string }>(
      "SELECT name FROM pragma_table_info('tasks') WHERE name = 'description'",
    );
    descriptionColumnKnown = rows.length > 0;
  } catch {
    return false;
  }
  return descriptionColumnKnown;
}

/** A description worth storing, or null for an empty one. */
export function cleanDescription(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}
