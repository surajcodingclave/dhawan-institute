import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { pool } from './db';

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export function assert(condition: unknown, status: number, message: string): asserts condition { if (!condition) throw new HttpError(status, message); }
export async function jsonBody<T>(request: Request, schema: z.ZodType<T>, limit = 2_000_000): Promise<T> {
  assert(request.headers.get('content-type')?.includes('application/json'), 415, 'JSON content type required');
  const reader = request.body?.getReader(); assert(reader, 400, 'Request body required');
  const chunks: Uint8Array[] = []; let total = 0;
  for (;;) { const { value, done } = await reader.read(); if (done) break; total += value.length; if (total > limit) { await reader.cancel(); throw new HttpError(413, 'Request too large'); } chunks.push(value); }
  try { return schema.parse(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
  catch { throw new HttpError(400, 'Invalid request data'); }
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const expected = process.env.APP_URL || new URL(request.url).origin;
  assert(origin === new URL(expected).origin && request.headers.get('sec-fetch-site') !== 'cross-site', 403, 'Cross-origin request rejected');
}
export async function rateLimit(key: string, limit: number, seconds: number) {
  const result = await pool().query('INSERT INTO request_limits(key,count,resets_at) VALUES($1,1,now()+$2*interval \'1 second\') ON CONFLICT(key) DO UPDATE SET count=CASE WHEN request_limits.resets_at < now() THEN 1 ELSE request_limits.count+1 END,resets_at=CASE WHEN request_limits.resets_at < now() THEN now()+$2*interval \'1 second\' ELSE request_limits.resets_at END RETURNING count', [key, seconds]);
  assert(result.rows[0].count <= limit, 429, 'Too many requests. Try again later.');
}
export async function endpoint(work: () => Promise<unknown>) {
  try { return NextResponse.json(await work(), { headers: { 'Cache-Control': 'no-store' } }); }
  catch (error) {
    if (error instanceof HttpError) return NextResponse.json({ error: error.message }, { status: error.status, headers: { 'Cache-Control': 'no-store' } });
    if ((error as { code?: string }).code === '23505') return NextResponse.json({ error: 'This record already exists.' }, { status: 409 });
    if (error instanceof Error && error.message === 'Connection terminated due to connection timeout') {
      return NextResponse.json({ error: 'The database connection timed out. Please try again later.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }
    console.error('API failure', { message: error instanceof Error ? error.message : 'Unknown failure' });
    return NextResponse.json({ error: 'The server could not complete this request.' }, { status: 500 });
  }
}
