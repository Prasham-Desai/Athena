import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { getEnv, serverErrorResponse, successResponse } from '@/api/helpers';
import { Database } from '@/db/client';
import { InsightsService } from '@/services/InsightsService';

export const dynamic = 'force-dynamic';

/** Figures from every academic year together. */
export const GET = withAuth(async function GET(request: NextRequest) {
  try {
    const env = await getEnv(request);
    return successResponse(await new InsightsService(new Database(env.DB)).getOverview());
  } catch (error) {
    return serverErrorResponse(error);
  }
});
