import { getCloudflareContext } from '@opennextjs/cloudflare';

// Helper function to generate unique IDs
export function generateId(): string {
  return crypto.randomUUID();
}

/**
 * Standard API Response format
 */
export function successResponse<T>(data: T, status = 200) {
  return Response.json({ success: true, data }, { status });
}

export function errorResponse(error: string, status = 400) {
  return Response.json({ success: false, error }, { status });
}

/** For a route's `catch`: a 500 that says what went wrong. */
export function serverErrorResponse(error: unknown) {
  return errorResponse(error instanceof Error ? error.message : 'Something went wrong.', 500);
}

/**
 * For routes of a section switched off in lib/feature-flags.ts: answer as if
 * the route did not exist, before touching the database.
 */
export function featureDisabledResponse() {
  return errorResponse('Not found', 404);
}

/**
 * Safely extracts environment variables in Next.js Cloudflare contexts.
 * Uses the async version so it works with both `next dev` (via initOpenNextCloudflareForDev)
 * and the deployed Cloudflare worker environment.
 */
export async function getEnv(request: Request): Promise<any> {
  try {
    // OpenNext securely exposes the Cloudflare bindings here
    // Using { async: true } is required for local dev compatibility
    const { env } = await getCloudflareContext({ async: true });
    if (env && env.DB) return env;
  } catch (err) {
    // Fallback if not available
  }
  return process.env as any;
}

