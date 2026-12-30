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
  const { module } = await context.params; assert(module in moduleFields, 404, 'Unknown module');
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
  assert(module in moduleFields, 404, 'Unknown module');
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
        assert(student && assignment && assignment.status === 'Active' && (String(assignment.class) === String(student.class) || String(assignment.class) === `${student.class}-${student.section}` || Number(String(assignment.class).split('-')[0]) === Number(student.class)), 403, 'Assignment access denied');
        assert(!before.some((s) => s.assignmentId === row.assignmentId && s.studentId === user.studentId), 409, 'Already submitted');
        next.submissions = [{ ...row, studentId: user.studentId, studentName: student.name, submittedAt: new Date().toISOString().slice(0, 10), status: String(assignment.dueDate) < new Date().toISOString().slice(0, 10) ? 'Late' : 'Submitted', marks: null }, ...before];
        next.assignments = rows(existing.data, 'assignments').map((a) => a.id === assignment.id ? { ...a, submissions: Number(a.submissions || 0) + 1 } : a);
      } else if (module === 'online-exams' && user.role === 'student') {
        const before = rows(existing.data, 'attempts');
        const additions = rows(state, 'attempts').filter((r) => !before.some((old) => old.id === r.id));
        assert(additions.length === 1, 403, 'Submit one attempt');
        const row = additions[0];
        const student = rows((await document(scope, 'students', client)).data, 'students').find((s) => s.id === user.studentId);
        const exam = rows(existing.data, 'exams').find((e) => e.id === row.examId);
        assert(student && exam && Number(exam.classNumber) === Number(student.class), 403, 'Exam access denied');
        assert(!before.some((a) => a.examId === exam.id && a.studentId === user.studentId), 409, 'Already submitted');
        next.exams = rows(existing.data, 'exams');
        next.attempts = [{ ...row, studentId: user.studentId, studentName: student.name, familyId: student.familyId || null }, ...before];
      } else if (module === 'fees' && user.role === 'student') {
        const student = rows((await document(scope, 'students', client)).data, 'students').find((s) => s.id === user.studentId || String(s.email || '').toLowerCase() === user.email.toLowerCase());
        assert(student, 403, 'Student profile not linked');
        const beforePay = rows(existing.data, 'payments');
        const additions = rows(state, 'payments').filter((p) => !beforePay.some((old) => old.id === p.id));
        if (!additions.length) next = existing.data;
        else {
          assert(additions.length === 1, 403, 'Submit one payment');
          const row = additions[0];
          const amount = Number(row.amount);
          assert(row.studentId === student.id && Number.isFinite(amount) && amount > 0 && amount <= 5000000, 403, 'Payment access denied');
          const live = !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
          if (live) {
            assert(row.dummy !== true && typeof row.razorpayOrderId === 'string' && typeof row.razorpayPaymentId === 'string' && typeof row.razorpaySignature === 'string', 400, 'Razorpay verification required');
            const { createHmac } = await import('node:crypto');
            const expected = createHmac('sha256', process.env.RAZORPAY_KEY_SECRET as string).update(`${row.razorpayOrderId}|${row.razorpayPaymentId}`).digest('hex');
            assert(expected === row.razorpaySignature, 400, 'Invalid payment signature');
          } else {
            assert(row.dummy === true, 400, 'Dummy payment required');
          }
          const classes = rows((await document(scope, 'academic', client)).data, 'classes');
          const courseFee = Number(classes.find((c) => Number(c.classNumber) === Number(student.class))?.fee || 0);
          let records = rows(existing.data, 'feeRecords');
          const mine = records.filter((r) => r.studentId === student.id);
          const billed = mine.reduce((sum, r) => sum + Number(r.amount || 0), 0);
          const paidSoFar = mine.reduce((sum, r) => sum + Number(r.paid || 0), 0);
          const total = billed > 0 ? billed : courseFee;
          const pending = Math.max(0, total - paidSoFar);
          assert(pending > 0 && amount <= pending, 400, 'No pending fee for this amount');
          if (!mine.length) {
            records = [...records, { id: `FEE${Date.now()}`, studentId: student.id, studentName: student.name, class: student.class, section: student.section, feeType: 'Monthly', billingMonth: new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }), grossAmount: courseFee, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: student.familyId ?? null, siblingOrder: student.siblingOrder ?? 1, amount: courseFee, paid: 0, due: courseFee, status: 'Pending', paymentDate: null, paymentMode: null, receiptNo: null, dueDate: new Date().toISOString().slice(0, 10) }];
          }
          let remaining = amount;
          const receiptNo = String(row.receiptNo || `REC-${Date.now()}`);
          records = records.map((r) => {
            if (r.studentId !== student.id || remaining <= 0 || Number(r.due) <= 0) return r;
            const pay = Math.min(Number(r.due), remaining);
            remaining -= pay;
            const paid = Number(r.paid) + pay;
            const due = Math.max(0, Number(r.amount) - paid);
            return { ...r, paid, due, status: paid <= 0 ? 'Pending' : paid >= Number(r.amount) ? 'Paid' : 'Partial', paymentDate: new Date().toISOString().slice(0, 10), paymentMode: 'Online', receiptNo: r.receiptNo || receiptNo };
          });
          next = { ...existing.data, feeRecords: records, payments: [{ ...row, studentId: student.id, studentName: student.name, class: student.class, section: student.section, amount, status: 'Paid', receiptNo, paymentMode: 'Razorpay', dummy: !live }, ...beforePay] };
        }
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
