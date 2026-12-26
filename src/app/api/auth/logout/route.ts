import { cookies } from 'next/headers';
import { endpoint, sameOrigin } from '@/lib/server/http';
import { pool } from '@/lib/server/db';
import { digestToken, sessionCookie } from '@/lib/server/auth';
export async function POST(request: Request) { return endpoint(async () => {
  sameOrigin(request); const jar = await cookies(); const token = jar.get(sessionCookie)?.value;
  if (token) await pool().query('DELETE FROM sessions WHERE token_hash=$1', [digestToken(token)]);
  jar.delete(sessionCookie); return { ok: true };
}); }
