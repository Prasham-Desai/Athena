import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { getEnv, successResponse, errorResponse } from '@/api/helpers';
import { Database } from '@/db/client';

export const PUT = withAuth(async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const env = await getEnv(request);
    const db = new Database(env.DB);
    const body: any = await request.json();
    
    if (body.status !== undefined) {
      await db.run('UPDATE subtopics SET status = ? WHERE id = ?', [body.status, id]);
    }
    
    if (body.revisionCount !== undefined) {
      await db.run('UPDATE subtopics SET revision_count = ? WHERE id = ?', [body.revisionCount, id]);
    }
    
    return successResponse({ id, updated: true });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
});
