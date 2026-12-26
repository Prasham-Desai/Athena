import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { readDeadlineInput } from '@/api/deadline-input';
import { errorResponse, getEnv, successResponse } from '@/api/helpers';
import { Database } from '@/db/client';
import { DeadlineService, deadlineErrorResponse } from '@/services/DeadlineService';

export const dynamic = 'force-dynamic';

export const GET = withAuth(async function GET(request: NextRequest) {
  try {
    const yearId = request.nextUrl.searchParams.get('academic_year_id');
    if (!yearId) return errorResponse('academic_year_id is required', 400);
    const env = await getEnv(request);
    return successResponse(await new DeadlineService(new Database(env.DB)).list(yearId));
  } catch (error) {
    return deadlineErrorResponse(error);
  }
});

export const POST = withAuth(async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { academic_year_id?: unknown };
    if (typeof body.academic_year_id !== 'string') return errorResponse('academic_year_id is required', 400);
    const input = readDeadlineInput(body);
    if (typeof input === 'string') return errorResponse(input, 400);
    const env = await getEnv(request);
    return successResponse(await new DeadlineService(new Database(env.DB)).create(body.academic_year_id, input), 201);
  } catch (error) {
    return deadlineErrorResponse(error);
  }
});
