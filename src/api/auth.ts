/**
 * Server-side authentication for the API.
 *
 * Logging in exchanges the password for a signed session cookie; every other
 * route is wrapped in `withAuth`, which answers 401 without a valid cookie.
 *
 * This is a route wrapper rather than a `proxy.ts` file on purpose: Next 16
 * always runs proxy on Node.js, and the Cloudflare build of OpenNext refuses
 * Node.js middleware.
 *
 * Both secrets come from the environment and must never be committed:
 *   ATHENA_PASSWORD        the password typed on the login page
 *   ATHENA_SESSION_SECRET  random text that signs the cookie
 */

import type { NextRequest } from 'next/server';
import { errorResponse, getEnv } from '@/api/helpers';

const COOKIE_NAME = 'athena_session';
const DAY_SECONDS = 60 * 60 * 24;
const SESSION_SECONDS = DAY_SECONDS * 30;
const MIN_SESSION_SECRET_LENGTH = 32;

const encoder = new TextEncoder();

export interface AuthSecrets {
  password: string;
  sessionSecret: string;
}

/** Returns null when the secrets are missing, so every check fails closed. */
export async function getAuthSecrets(request: Request): Promise<AuthSecrets | null> {
  const env = await getEnv(request);
  const password: unknown = env.ATHENA_PASSWORD;
  const sessionSecret: unknown = env.ATHENA_SESSION_SECRET;

  if (typeof password !== 'string' || !password) return null;
  if (typeof sessionSecret !== 'string' || sessionSecret.length < MIN_SESSION_SECRET_LENGTH) return null;
  return { password, sessionSecret };
}

function importHmacKey(raw: BufferSource) {
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

/** Compares through HMAC verification, which takes the same time however close the guess is. */
export async function isCorrectPassword(secrets: AuthSecrets, attempt: string): Promise<boolean> {
  const key = await importHmacKey(encoder.encode(secrets.sessionSecret));
  const expected = await crypto.subtle.sign('HMAC', key, encoder.encode(`password:${secrets.password}`));
  return crypto.subtle.verify('HMAC', key, expected, encoder.encode(`password:${attempt}`));
}

/** The signing key depends on the password too, so changing either secret ends every session. */
async function getSessionKey(secrets: AuthSecrets) {
  const key = await importHmacKey(encoder.encode(secrets.sessionSecret));
  return importHmacKey(await crypto.subtle.sign('HMAC', key, encoder.encode(`session:${secrets.password}`)));
}

const nowInSeconds = () => Math.floor(Date.now() / 1000);

function serializeCookie(value: string, maxAge: number) {
  return `${COOKIE_NAME}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
}

/** A `Set-Cookie` value holding a new session: its expiry time and a signature over it. */
export async function createSessionCookie(secrets: AuthSecrets): Promise<string> {
  const expiresAt = String(nowInSeconds() + SESSION_SECONDS);
  const signature = await crypto.subtle.sign('HMAC', await getSessionKey(secrets), encoder.encode(expiresAt));
  return serializeCookie(`${expiresAt}.${Buffer.from(signature).toString('base64url')}`, SESSION_SECONDS);
}

export const clearedSessionCookie = () => serializeCookie('', 0);

/** The expiry time of the request's session, or null when it has no valid one. */
async function getSessionExpiry(request: NextRequest, secrets: AuthSecrets): Promise<number | null> {
  const [expiresAt, signature, ...rest] = (request.cookies.get(COOKIE_NAME)?.value ?? '').split('.');
  if (!expiresAt || !signature || rest.length > 0) return null;

  const isValid = await crypto.subtle.verify(
    'HMAC',
    await getSessionKey(secrets),
    new Uint8Array(Buffer.from(signature, 'base64url')),
    encoder.encode(expiresAt)
  );
  return isValid && Number(expiresAt) > nowInSeconds() ? Number(expiresAt) : null;
}

/** A replacement cookie once the session is over a day old, so regular use never logs you out. */
export async function renewSessionCookie(request: NextRequest): Promise<string | null> {
  const secrets = await getAuthSecrets(request);
  const expiresAt = secrets && (await getSessionExpiry(request, secrets));
  if (!expiresAt || expiresAt - nowInSeconds() > SESSION_SECONDS - DAY_SECONDS) return null;
  return createSessionCookie(secrets);
}

/**
 * Wraps a route handler so it only runs for a logged-in caller.
 * Every handler under src/app/api except login must use it; ESLint enforces that.
 */
export function withAuth<Args extends unknown[]>(
  handler: (request: NextRequest, ...args: Args) => Promise<Response>
) {
  return async (request: NextRequest, ...args: Args): Promise<Response> => {
    const secrets = await getAuthSecrets(request);
    if (!secrets || !(await getSessionExpiry(request, secrets))) {
      return errorResponse('Please log in to continue.', 401);
    }
    return handler(request, ...args);
  };
}
