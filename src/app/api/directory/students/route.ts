import { z } from 'zod';
import { currentUser } from '@/lib/server/auth';
import { assert, endpoint, jsonBody, sameOrigin } from '@/lib/server/http';
import { audit, transaction } from '@/lib/server/db';
import { document, GLOBAL, putDocument } from '@/lib/server/documents';
import { rows } from '@/lib/module-contracts';

const text = z.string().trim().max(250);
const change = z.object({
  name: text.min(1), phone: text, email: z.email().max(254).toLowerCase(),
  class: z.number().int().positive(), section: text.min(1), rollNo: z.number().int().nonnegative(),
  fatherName: text, motherName: text, address: z.string().trim().max(1000),
  status: z.enum(['active', 'inactive']),
}).strict();

async function manage(request: Request) {
  return endpoint(async () => {
    const actor = await currentUser();
    assert(actor.role === 'super-admin', 403, 'Super Admin required');
    const url = new URL(request.url);
    const scope = url.searchParams.get('institute');
    const id = url.searchParams.get('id');
    assert(scope && scope !== GLOBAL && id, 400, 'Select a student and institute');
    const write = request.method !== 'GET';
    if (write) sameOrigin(request);
    const patch = request.method === 'PATCH' ? await jsonBody(request, change, 16384) : null;
    return transaction(async client => {
      assert((await client.query('SELECT id FROM institutes WHERE id=$1', [scope])).rowCount, 404, 'Institute unavailable');
      const { data, revision } = await document(scope, 'students', client, write);
      const students = rows(data, 'students');
      const student = students.find(s => s.id === id);
      assert(student, 404, 'Student unavailable');
      if (!write) {
        const links = await client.query("SELECT id,email,active FROM app_users WHERE institute_id=$1 AND role='student' AND profile->>'studentId'=$2", [scope,id]);
        return { student, revision, login: links.rows.length === 1 ? links.rows[0] : null };
      }
      assert(request.headers.get('if-match') === String(revision), 409, 'Records changed. Close and reopen the student.');
      const account = "institute_id=$1 AND role='student' AND profile->>'studentId'=$2";
      if (patch) {
        if (patch.class !== student.class || patch.section !== student.section) {
          const local = await document(scope, 'academic', client);
          const shared = await document(GLOBAL, 'academic', client);
          const batch = [...rows(local.data, 'classes'), ...rows(shared.data, 'classes')].find(b => b.classNumber === patch.class);
          assert(batch && Array.isArray(batch.sections) && batch.sections.includes(patch.section), 400, 'Invalid batch or section');
        }
        assert(!students.some(s => s.id !== id && String(s.email).toLowerCase() === patch.email), 409, 'Email already registered');
        const active = student.status === patch.status ? null : patch.status === 'active';
        await client.query(`UPDATE app_users SET email=$3, profile=jsonb_set(profile,'{name}',to_jsonb($4::text)), active=COALESCE($5, active) WHERE ${account}`,
          [scope, id, patch.email, patch.name, active]);
        Object.assign(student, patch);
        if (patch.status === 'inactive') await client.query(`DELETE FROM sessions WHERE user_id IN (SELECT id FROM app_users WHERE ${account})`, [scope,id]);
      } else {
        data.students = students.filter(s => s.id !== id);
        await client.query(`DELETE FROM app_users WHERE ${account}`, [scope,id]);
      }
      await putDocument(client, scope, 'students', data);
      await audit(client, actor.id, scope, patch ? 'student.edit' : 'student.delete', id);
      return { ok: true };
    });
  });
}

export { manage as GET, manage as PATCH, manage as DELETE };
