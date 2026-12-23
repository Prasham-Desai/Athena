import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { getEnv, successResponse, errorResponse } from '@/api/helpers';
import { Database } from '@/db/client';
import { SubjectService } from '@/services/SubjectService';

export const GET = withAuth(async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const env = await getEnv(request);
    const db = new Database(env.DB);
    const service = new SubjectService(db);
    
    const subject = await service.getById(id);
    if (!subject) return errorResponse('Subject not found', 404);

    const hierarchy = await service.getFullHierarchy(id);
    
    return successResponse({
      ...subject,
      chapters: hierarchy
    });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
});

export const PUT = withAuth(async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const env = await getEnv(request);
    const db = new Database(env.DB);
    const service = new SubjectService(db);
    const body: any = await request.json();
    
    await service.update(id, body);
    return successResponse({ id, updated: true });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
});

export const DELETE = withAuth(async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const env = await getEnv(request);
    const db = new Database(env.DB);
    const service = new SubjectService(db);
    
    await service.delete(id);
    return successResponse({ id, deleted: true });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
});
