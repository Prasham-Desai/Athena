import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { readDeadlineInput } from '@/api/deadline-input';
import { errorResponse, getEnv, successResponse } from '@/api/helpers';
import { Database } from '@/db/client';
import { DeadlineService, deadlineErrorResponse } from '@/services/DeadlineService';

type Context = { params: Promise<{ id: string }> };

export const PUT = withAuth(async function PUT(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const input = readDeadlineInput(await request.json());
    if (typeof input === 'string') return errorResponse(input, 400);
    const env = await getEnv(request);
    await new DeadlineService(new Database(env.DB)).update(id, input);
    return successResponse({ id });
  } catch (error) {
    return deadlineErrorResponse(error);
  }
});

export const DELETE = withAuth(async function DELETE(request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    const env = await getEnv(request);
    await new DeadlineService(new Database(env.DB)).delete(id);
    return successResponse({ id });
  } catch (error) {
    return deadlineErrorResponse(error);
  }
});
