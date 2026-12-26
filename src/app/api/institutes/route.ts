import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { currentUser } from '@/lib/server/auth';
import { endpoint, sameOrigin, jsonBody, assert } from '@/lib/server/http';
import { pool, transaction, audit } from '@/lib/server/db';
import { insertAccount, passwordSchema } from '@/lib/server/accounts';

import { instituteSchema } from '@/lib/server/institute-schema';
export async function GET() { return endpoint(async () => { const user = await currentUser(); const result = user.role === 'super-admin' ? await pool().query('SELECT id,details FROM institutes ORDER BY created_at') : await pool().query('SELECT id,details FROM institutes WHERE id=$1', [user.instituteId]); return { schools: result.rows.map((row) => ({ ...row.details, id: row.id })) }; }); }
export async function POST(request: Request) { return endpoint(async () => {
  sameOrigin(request); const actor = await currentUser(); assert(actor.role === 'super-admin', 403, 'Super Admin required');
  const { institute, admin } = await jsonBody(request, z.object({ institute: instituteSchema, admin: z.object({ name: z.string().trim().min(1).max(160), email: z.email(), password: passwordSchema }).strict() }).strict(), 12000);
  return transaction(async (client) => {
    const id = randomUUID(); await client.query('INSERT INTO institutes(id,details) VALUES($1,$2)', [id, JSON.stringify(institute)]);
    const account = await insertAccount(client, { ...admin, role: 'admin', instituteId: id, status: institute.status, avatar: '/images/avatars/admin.png' }, actor);
    const school = { ...institute, id, adminUserId: account.id, adminEmail: account.email };
    await client.query('UPDATE institutes SET details=$2 WHERE id=$1',[id,JSON.stringify(school)]); await audit(client,actor.id,id,'institute.register',id); return { school, admin: account };
  });
}); }
