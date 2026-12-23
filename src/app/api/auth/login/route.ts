import { NextRequest } from 'next/server';
import { createSessionCookie, getAuthSecrets, isCorrectPassword } from '@/api/auth';
import { errorResponse, successResponse } from '@/api/helpers';

export const dynamic = 'force-dynamic';

/** The only route that answers without a session. */
export async function POST(request: NextRequest) {
  const secrets = await getAuthSecrets(request);
  if (!secrets) {
    console.error('Login is disabled: set ATHENA_PASSWORD and ATHENA_SESSION_SECRET (at least 32 characters).');
    return errorResponse('Login is not set up on the server yet.', 503);
  }

  const body: any = await request.json().catch(() => null);
  const password: unknown = body?.password;
  if (typeof password !== 'string' || !(await isCorrectPassword(secrets, password))) {
    return errorResponse('Incorrect password. Please try again.', 401);
  }

  const response = successResponse({ authenticated: true });
  response.headers.set('Set-Cookie', await createSessionCookie(secrets));
  return response;
}
