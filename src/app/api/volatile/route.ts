import { NextRequest } from 'next/server';
import { withAuth } from '@/api/auth';
import { getEnv, successResponse, errorResponse } from '@/api/helpers';
import { KVService } from '@/kv';

/**
 * The only KV keys this route may touch. The same namespace holds every audio
 * recording, so it must never accept an arbitrary key. Nothing in the app uses
 * this route today, so the list is empty and every key is refused.
 */
const ALLOWED_KEYS: readonly string[] = [];

const isAllowedKey = (key: unknown) => typeof key === 'string' && ALLOWED_KEYS.includes(key);
const keyNotAllowedResponse = () => errorResponse('This key is not available', 403);

export const GET = withAuth(async function GET(request: NextRequest) {
  try {
    const env = await getEnv(request);
    if (!env.KV) return errorResponse('KV binding not found', 500);

    const kvService = new KVService(env.KV);
    
    // Example: Fetch active session state
    const searchParams = request.nextUrl.searchParams;
    const key = searchParams.get('key');
    
    if (!key) return errorResponse('Key query parameter is required', 400);
    if (!isAllowedKey(key)) return keyNotAllowedResponse();

    const value = await kvService.get(key);
    return successResponse({ key, value });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
});

export const POST = withAuth(async function POST(request: NextRequest) {
  try {
    const env = await getEnv(request);
    const kvService = new KVService(env.KV);
    const body: any = await request.json();
    
    const { key, value, ttl } = body;
    if (!key || value === undefined) return errorResponse('Key and value are required', 400);
    if (!isAllowedKey(key)) return keyNotAllowedResponse();
    
    await kvService.set(key, value, ttl);
    return successResponse({ key, saved: true, ttl: ttl || null });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
});

export const DELETE = withAuth(async function DELETE(request: NextRequest) {
  try {
    const env = await getEnv(request);
    const kvService = new KVService(env.KV);
    
    const searchParams = request.nextUrl.searchParams;
    const key = searchParams.get('key');
    if (!key) return errorResponse('Key query parameter is required', 400);
    if (!isAllowedKey(key)) return keyNotAllowedResponse();

    await kvService.delete(key);
    return successResponse({ key, deleted: true });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
});
