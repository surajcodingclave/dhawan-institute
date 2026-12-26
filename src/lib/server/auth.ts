import 'server-only';
import { cookies } from 'next/headers';
import { createHash, randomBytes } from 'node:crypto';
import type { AuthUser } from '@/lib/types';
import { pool } from './db';
import { assert } from './http';

export const sessionCookie = process.env.NODE_ENV === 'production' ? '__Host-dhawan-session' : 'dhawan-session';
export const digestToken = (token: string) => createHash('sha256').update(token).digest('hex');
export function publicUser(row: Record<string, unknown>): AuthUser {
  const profile = row.profile as Record<string, string>;
  return { id: String(row.id), name: profile.name, email: String(row.email), role: row.role as AuthUser['role'], instituteId: row.institute_id ? String(row.institute_id) : undefined, avatar: profile.avatar || '', designation: profile.designation, studentId: profile.studentId, familyId: profile.familyId, teacherId: profile.teacherId };
}
export async function currentUser(): Promise<AuthUser> {
  const token = (await cookies()).get(sessionCookie)?.value;
  assert(token, 401, 'Please sign in');
  const result = await pool().query('SELECT u.* FROM sessions s JOIN app_users u ON u.id=s.user_id LEFT JOIN institutes i ON i.id=u.institute_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.active AND (u.role=\'super-admin\' OR i.details->>\'status\'=\'Active\')', [digestToken(token)]);
  assert(result.rows[0], 401, 'Session expired or account inactive');
  return publicUser(result.rows[0]);
}
export async function startSession(userId: string) {
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + 8 * 60 * 60 * 1000);
  await pool().query('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,$3)', [digestToken(token), userId, expires]);
  (await cookies()).set(sessionCookie, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires });
}
