import { NextRequest } from 'next/server';
import { renewSessionCookie, withAuth } from '@/api/auth';
import { successResponse } from '@/api/helpers';

export const dynamic = 'force-dynamic';

/** Lets the app ask whether its session is still valid, and extends one in regular use. */
export const GET = withAuth(async function GET(request: NextRequest) {
  const response = successResponse({ authenticated: true });
  response.headers.set('Cache-Control', 'no-store');

  const renewed = await renewSessionCookie(request);
  if (renewed) response.headers.set('Set-Cookie', renewed);
  return response;
});
