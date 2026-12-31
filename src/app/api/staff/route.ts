import { z } from 'zod';
import { currentUser } from '@/lib/server/auth';
import { endpoint, sameOrigin, jsonBody, assert } from '@/lib/server/http';
import { transaction, audit } from '@/lib/server/db';
import { document, scopeFor, putDocument } from '@/lib/server/documents';
import { insertAccount, passwordSchema } from '@/lib/server/accounts';
import { randomUUID } from 'node:crypto';
import { nextPrefixedId } from '@/lib/ids';

const staffSchema = z.object({
  staff: z.record(z.string(), z.json()),
  password: passwordSchema,
}).strict();

export async function POST(request: Request) { return endpoint(async () => {
  sameOrigin(request);
  const actor = await currentUser();
  assert(actor.role === 'admin', 403, 'Institute Admin required');
  const input = await jsonBody(request, staffSchema, 12000);
  const scope = scopeFor(actor);
  return transaction(async (client) => {
    const teachers = await document(scope, 'teachers', client, true);
    const email = String(input.staff.email || '').toLowerCase();
    assert(email.includes('@'), 400, 'Valid staff email required');
    const id = randomUUID();
    const existingStaff = Array.isArray(teachers.data.teachers) ? teachers.data.teachers : [];
    const employeeId = `EMP-${new Date().getFullYear()}-${nextPrefixedId('TCH', existingStaff.map((record) => String(record.employeeId || '').replace(/^EMP-\d{4}-/, 'TCH'))).replace('TCH', '')}`;
    const staff = { ...input.staff, id, employeeId, email, status: input.staff.status || 'active' };
    teachers.data.teachers = [...(Array.isArray(teachers.data.teachers) ? teachers.data.teachers : []), staff];
    await putDocument(client, scope, 'teachers', teachers.data);
    const account = await insertAccount(client, { name: String(input.staff.name || ''), email, password: input.password, role: 'teacher', instituteId: scope, teacherId: id, status: 'Active' }, actor);
    await audit(client, actor.id, scope, 'staff.create', id);
    return { staff, account };
  });
}); }
