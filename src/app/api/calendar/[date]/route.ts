import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { errorResponse, getEnv, serverErrorResponse, successResponse } from '@/api/helpers';
import { Database } from '@/db/client';
import { InsightsService } from '@/services/InsightsService';

export const dynamic = 'force-dynamic';

/** Everything on one day, in every academic year. */
export const GET = withAuth(async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ date: string }> }
) {
  try {
    const { date } = await params;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return errorResponse('date must be YYYY-MM-DD', 400);
    const env = await getEnv(request);
    return successResponse(await new InsightsService(new Database(env.DB)).getCalendarDay(date));
  } catch (error) {
    return serverErrorResponse(error);
  }
});
