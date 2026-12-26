import { z } from 'zod';
import { currentUser } from '@/lib/server/auth';
import { document, scopeFor, project, canWrite, GLOBAL, validateData, putDocument } from '@/lib/server/documents';
import { endpoint, sameOrigin, jsonBody, assert, HttpError } from '@/lib/server/http';
import { transaction, audit } from '@/lib/server/db';
import { secretFields, encryptSecret } from '@/lib/server/secrets';
import { moduleFields, rows, type DocumentData } from '@/lib/module-contracts';

type Context = { params: Promise<{ module: string }> };
function redact(module: string, data: DocumentData) { if (module !== 'settings') return data; return { ...data, ...Object.fromEntries(secretFields.map((key) => [key, ''])) }; }
export async function GET(request: Request, context: Context) { return endpoint(async () => {
  const { module } = await context.params; assert(module in moduleFields && module !== 'online-exams', 404, 'Unknown module');
  let user;
  try { user = await currentUser(); } catch (error) { if (!(error instanceof HttpError) || error.status !== 401) throw error; }
  if (!user) {
    assert(['website','settings','academic','admissions','announcements'].includes(module), 401, 'Please sign in');
    const { data, revision } = await document(GLOBAL, module);
    const visible = module === 'settings' ? Object.fromEntries(Object.entries(data).filter(([key]) => ['schoolName','address','phone','email','academicYear','board','affiliationNo'].includes(key))) : module === 'admissions' ? { eligibility: data.eligibility, seats: data.seats, applications: [], inquiries: [] } : data;
    return { state: visible, revision };
  }
  const url = new URL(request.url);
  const requested = url.searchParams.get('scope');
  const scope = requested === GLOBAL && module === 'academic' ? GLOBAL : scopeFor(user, requested);
  const result = await document(scope, module);
  if (module === 'settings' && scope !== GLOBAL) {
    // Institute contact details have a server-owned source even before settings exist.
    const { pool } = await import('@/lib/server/db');
    const institute = (await pool().query('SELECT details FROM institutes WHERE id=$1', [scope])).rows[0]?.details;
    if (institute && result.revision === 0) Object.assign(result.data, { schoolName: institute.name, address: institute.address, phone: institute.phone || '', email: institute.email || '' });
  }
  return { state: redact(module, await project(user, scope, module, result.data)), revision: result.revision };
}); }

export async function PUT(request: Request, context: Context) { return endpoint(async () => {
  sameOrigin(request); const user = await currentUser(); const { module } = await context.params;
  assert(module in moduleFields && module !== 'online-exams', 404, 'Unknown module');
  const scope = scopeFor(user, new URL(request.url).searchParams.get('scope'));
  const { state, revision } = await jsonBody(request, z.object({ state: z.record(z.string(), z.json()), revision: z.number().int().nonnegative() }).strict());
  validateData(module, state);
  return transaction(async (client) => {
    const existing = await document(scope, module, client, true);
    assert(existing.revision === revision, 409, 'This data changed in another session. Refresh before saving again.');
    let next: DocumentData = state;
    if (!canWrite(user, module)) {
      assert(['student','parent','teacher'].includes(user.role), 403, 'Write access denied');
      next = { ...existing.data };
      if (module === 'leaves') {
        const field = user.role === 'teacher' ? 'staffLeaves' : 'studentLeaves';
        const before = rows(existing.data, field);
        const additions = rows(state, field).filter((r) => !before.some((old) => old.id === r.id));
        assert(additions.length === 1, 403, 'Submit one new leave request');
        const row = additions[0];
        const ownStudents = rows((await document(scope, 'students', client)).data, 'students').filter((s) => user.role === 'student' ? s.id === user.studentId : !!user.familyId && s.familyId === user.familyId);
        assert(field === 'staffLeaves' ? row.applicantId === user.id : ownStudents.some((s) => s.id === row.studentId), 403, 'Record access denied');
        assert(row.status === 'Pending', 400, 'New leave must be pending');
        row.approvedBy = ''; if (field === 'staffLeaves') Object.assign(row, { hodStatus: 'Pending', principalStatus: 'Pending', hodDate: '', principalDate: '' });
        next[field] = [row, ...before];
      } else if (module === 'assignments' && user.role === 'student') {
        const before = rows(existing.data, 'submissions'); const additions = rows(state, 'submissions').filter((s) => !before.some((old) => old.id === s.id));
        assert(additions.length === 1, 403, 'Submit one assignment'); const row = additions[0];
        const student = rows((await document(scope, 'students', client)).data, 'students').find((s) => s.id === user.studentId);
        const assignment = rows(existing.data, 'assignments').find((a) => a.id === row.assignmentId);
        assert(student && assignment && assignment.status === 'Active' && [String(student.class), `${student.class}-${student.section}`].includes(String(assignment.class)), 403, 'Assignment access denied');
        assert(!before.some((s) => s.assignmentId === row.assignmentId && s.studentId === user.studentId), 409, 'Already submitted');
        next.submissions = [{ ...row, studentId: user.studentId, studentName: student.name, submittedAt: new Date().toISOString().slice(0, 10), status: String(assignment.dueDate) < new Date().toISOString().slice(0, 10) ? 'Late' : 'Submitted', marks: null }, ...before];
        next.assignments = rows(existing.data, 'assignments').map((a) => a.id === assignment.id ? { ...a, submissions: Number(a.submissions || 0) + 1 } : a);
      } else if (module === 'messages') {
        const before = rows(existing.data, 'messages'); const additions = rows(state, 'messages').filter((m) => !before.some((old) => old.id === m.id)); assert(additions.length === 1, 403, 'Send one message');
        next.messages = [{ ...additions[0], senderId: user.id, familyId: user.familyId || null, senderRole: user.role, channel: 'Portal', status: 'Delivered', delivered: 1, recipientCount: 1, pending: 0, failed: 0 }, ...before];
      } else throw new HttpError(403, 'Write access denied');
    }
    if (module === 'settings') for (const key of secretFields) next[key] = typeof state[key] === 'string' && state[key] ? encryptSecret(state[key] as string) : existing.data[key] || '';
    const nextRevision = await putDocument(client, scope, module, next);
    await audit(client, user.id, user.instituteId || null, 'module.update', module);
    return { revision: nextRevision };
  });
}); }
