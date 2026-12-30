import 'server-only';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import type { AuthUser } from '@/lib/types';
import { assert } from './http';
import { hashPassword } from './password';
import { managedLoginRoles, sealAdminPassword } from './secrets';
import { publicUser } from './auth';
import { document } from './documents';
import { rows } from '@/lib/module-contracts';

export const passwordSchema = z.string().min(12).max(256);
export const accountSchema = z.object({ name: z.string().trim().min(1).max(160), email: z.email().max(254).transform((v) => v.toLowerCase()), password: z.string().max(256).optional(), role: z.enum(['super-admin','admin','teacher','accountant','student','parent','librarian']), instituteId: z.string().max(160).optional(), studentId: z.string().max(160).optional(), familyId: z.string().max(160).optional(), teacherId: z.string().max(160).optional(), avatar: z.string().max(500).optional(), designation: z.string().max(160).optional(), status: z.enum(['Active','Inactive']).default('Active') }).strict();
export function accountDTO(row: Record<string, unknown>) { return { ...publicUser(row), password: '', status: row.active ? 'Active' : 'Inactive', lastLogin: row.last_login ? new Date(String(row.last_login)).toISOString() : '—' }; }
export async function insertAccount(client: PoolClient, input: z.infer<typeof accountSchema>, actor: AuthUser) {
  assert(actor.role === 'super-admin' || actor.role === 'admin', 403, 'Account administration required');
  assert(actor.role === 'super-admin' || (input.role !== 'super-admin' && input.role !== 'admin'), 403, 'Cannot grant administrator privileges');
  const instituteId = input.role === 'super-admin' ? null : actor.role === 'super-admin' ? input.instituteId : actor.instituteId;
  assert(input.role === 'super-admin' || instituteId, 400, 'Institute required');
  if (instituteId) assert((await client.query('SELECT id FROM institutes WHERE id=$1', [instituteId])).rowCount, 400, 'Institute not found');
  assert(passwordSchema.safeParse(input.password).success, 400, 'Password must contain at least 12 characters');
  const id = randomUUID();
  const { password, status, role, email, instituteId: _institute, ...profile } = input;
  void _institute;
  if (managedLoginRoles.includes(role)) Object.assign(profile, { sealedPassword: sealAdminPassword(id, password!) });
  const result = await client.query('INSERT INTO app_users(id,email,password_hash,role,institute_id,active,profile) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *', [id, email, await hashPassword(password!), role, instituteId, status === 'Active', JSON.stringify(profile)]);
  return accountDTO(result.rows[0]);
}
export async function validateLinks(client: PoolClient, input: z.infer<typeof accountSchema>, scope: string) {
  if (input.studentId || input.role === 'student') assert(rows((await document(scope, 'students', client)).data, 'students').some((s) => s.id === input.studentId), 400, 'Valid student record required');
  if (input.familyId || input.role === 'parent') assert(rows((await document(scope, 'families', client)).data, 'families').some((f) => f.id === input.familyId), 400, 'Valid family record required');
  if (input.teacherId || input.role === 'teacher') assert(rows((await document(scope, 'teachers', client)).data, 'teachers').some((t) => t.id === input.teacherId), 400, 'Valid teacher record required');
}
