import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { getEnv, successResponse, errorResponse } from '@/api/helpers';
import { readOrderedIds } from '@/api/ordered-ids';
import { Database } from '@/db/client';
import { TopicService } from '@/services/TopicService';

/** Saves the order of a topic's subtopics. */
export const PUT = withAuth(async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderedIds = readOrderedIds(await request.json().catch(() => null));
    if (!orderedIds) return errorResponse('orderedIds must be a list of different ids', 400);

    const env = await getEnv(request);
    await new TopicService(new Database(env.DB)).reorderSubtopics(id, orderedIds);
    return successResponse({ id, updated: true });
  } catch (err) {
    return errorResponse(err instanceof Error ? err.message : String(err), 500);
  }
});
