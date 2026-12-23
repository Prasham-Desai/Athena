import { clearedSessionCookie, withAuth } from '@/api/auth';
import { successResponse } from '@/api/helpers';

export const dynamic = 'force-dynamic';

export const POST = withAuth(async function POST() {
  const response = successResponse({ authenticated: false });
  response.headers.set('Set-Cookie', clearedSessionCookie());
  return response;
});
