import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { isTick } from '@/api/deadline-input';
import { errorResponse, getEnv, successResponse } from '@/api/helpers';
import { Database } from '@/db/client';
import { DeadlineService, deadlineErrorResponse } from '@/services/DeadlineService';
import type { DeadlineTick } from '@/types/deadlines';

/** Saves everything one checkbox changed. */
export const PUT = withAuth(async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { ticks } = (await request.json()) as { ticks?: unknown };
    if (!Array.isArray(ticks) || ticks.length === 0) return errorResponse('ticks is required', 400);
    if (!ticks.every((tick): tick is DeadlineTick => isTick(tick, id))) return errorResponse('Some of the ticks could not be read.', 400);
    const env = await getEnv(request);
    await new DeadlineService(new Database(env.DB)).saveTicks(ticks);
    return successResponse({ saved: ticks.length });
  } catch (error) {
    return deadlineErrorResponse(error);
  }
});
