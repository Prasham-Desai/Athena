import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { errorResponse, getEnv, serverErrorResponse, successResponse } from '@/api/helpers';
import { Database } from '@/db/client';
import { VISIT_DEVICES, VISIT_PAGES } from '@/lib/visits';
import { VisitService } from '@/services/VisitService';
import type { VisitDevice } from '@/types/insights';

export const dynamic = 'force-dynamic';

/** Visits to the app's pages; `null` until the database has somewhere to count them. */
export const GET = withAuth(async function GET(request: NextRequest) {
  try {
    const env = await getEnv(request);
    return successResponse(await new VisitService(new Database(env.DB)).getSummary());
  } catch (error) {
    return serverErrorResponse(error);
  }
});

export const POST = withAuth(async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as { page?: unknown; device?: unknown } | null;
    const [page, device] = [String(body?.page), String(body?.device)];
    if (!Object.hasOwn(VISIT_PAGES, page) || !Object.hasOwn(VISIT_DEVICES, device)) {
      return errorResponse('page and device are required', 400);
    }
    const env = await getEnv(request);
    const counted = await new VisitService(new Database(env.DB)).record(page, device as VisitDevice);
    return successResponse({ counted });
  } catch (error) {
    return serverErrorResponse(error);
  }
});
