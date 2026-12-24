import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { getEnv, serverErrorResponse, successResponse } from '@/api/helpers';
import { Database } from '@/db/client';
import { InsightsService } from '@/services/InsightsService';

export const dynamic = 'force-dynamic';

/** What every day holds, in every academic year. */
export const GET = withAuth(async function GET(request: NextRequest) {
  try {
    const env = await getEnv(request);
    return successResponse(await new InsightsService(new Database(env.DB)).getCalendar());
  } catch (error) {
    return serverErrorResponse(error);
  }
});
