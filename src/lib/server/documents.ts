import 'server-only';
import { z } from 'zod';
import type { PoolClient } from 'pg';
import type { AuthUser } from '@/lib/types';
import { defaultWebsiteContent } from '@/data/website';
import { moduleFields, emptyModule, rows, type DocumentData, type DataRow } from '@/lib/module-contracts';
import { canReceiveMessage, type MessageRecord } from '@/lib/message-visibility';
import { assert } from './http';
import { pool } from './db';

export const GLOBAL = '__global__';
export const manager = (user: AuthUser) => user.role === 'admin' || user.role === 'super-admin';
export function scopeFor(user: AuthUser, requested?: string | null) {
  if (user.role === 'super-admin') return requested || GLOBAL;
  assert(user.instituteId, 403, 'Institute account required');
  assert(!requested || requested === user.instituteId, 403, 'Institute access denied');
  return user.instituteId;
}
export function initial(module: string) {
  if (module === 'settings') return { schoolName: 'Dhawan Institute', address: '', phone: '', email: '', academicYear: '', board: 'IIT-JEE', affiliationNo: '', smsProvider: '', smsApiKey: '', smsSenderId: '', smsBalance: '', smtpHost: '', smtpPort: '587', smtpUsername: '', smtpPassword: '', paymentProvider: '', razorpayKeyId: '', razorpayKeySecret: '', webhookUrl: '', autoBackup: false, lastBackup: '', lastBackupSize: '' };
  if (module === 'website') return { content: { ...defaultWebsiteContent, stats: [], news: [], testimonials: [], gallery: [] } };
  return emptyModule(module);
}
export async function document(scope: string, module: string, client?: PoolClient, lock = false) {
  assert(module in moduleFields, 404, 'Unknown module');
  const db = client || pool();
  if (lock) await db.query('INSERT INTO module_documents(scope,module,data) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [scope, module, initial(module)]);
  const result = await db.query(`SELECT data,revision FROM module_documents WHERE scope=$1 AND module=$2${lock ? ' FOR UPDATE' : ''}`, [scope, module]);
  return { data: { ...initial(module), ...result.rows[0]?.data } as DocumentData, revision: Number(result.rows[0]?.revision || 0) };
}
export async function putDocument(client: PoolClient, scope: string, module: string, data: DocumentData) {
  const result = await client.query('INSERT INTO module_documents(scope,module,data,revision) VALUES($1,$2,$3,1) ON CONFLICT(scope,module) DO UPDATE SET data=EXCLUDED.data,revision=module_documents.revision+1,updated_at=now() RETURNING revision', [scope, module, JSON.stringify(data)]);
  return Number(result.rows[0].revision);
}

const text = z.string().max(20000);
const positive = z.number().finite().nonnegative();
const idRow = z.object({ id: z.string().min(1).max(160) }).catchall(z.json());
const schemas: Record<string, z.ZodType> = {
  students: z.object({ id: text, name: text, class: z.number().int().positive(), section: text, email: z.email(), familyId: text.nullable(), status: z.enum(['active', 'inactive']), fatherName: text, motherName: text, phone: text, dob: text, bloodGroup: text, category: text, religion: text, address: text, admissionDate: text, aadhaarRef: text, photo: text, gender: text.optional(), rollNo: positive, siblingOrder: positive, feePlan: z.enum(['one-time', 'installment']).optional(), installmentCount: positive.optional(), courseDurationMonths: positive.optional() }).strict(),
  teachers: idRow.extend({ name: text, employeeId: text, salary: positive, experience: positive, subjects: z.array(text).max(100), batchNumbers: z.array(z.number().int().positive()).max(100).optional(), status: z.enum(['active','inactive']).optional(), staffType: z.enum(['teacher','staff']).optional() }),
  classes: idRow.extend({ name: text.min(1), classNumber: z.number().int().positive(), sections: z.array(text.min(1)).min(1).max(30), subjects: z.array(text.min(1)).max(100).optional(), fee: positive.optional() }),
  feeStructure: z.object({ class: z.number().int().positive(), courseName: text.optional(), tuitionFee: positive, transportFee: positive, examFee: positive, sportsFee: positive, labFee: positive, totalAnnual: positive, monthly: positive }).strict(),
  feeRecords: idRow.extend({ studentId: text, amount: positive, paid: positive, due: positive, grossAmount: positive, discountAmount: positive }),
  periods: z.object({ periodNo: z.number().int().positive(), startTime: text, endTime: text }).strict(),
};
export function validateData(module: string, data: DocumentData) {
  assert(module in moduleFields && JSON.stringify(data).length <= 1_900_000, 400, 'Invalid module data');
  const keys = module === 'settings' ? Object.keys(initial(module)) : moduleFields[module];
  assert(Object.keys(data).every((key) => keys.includes(key)), 400, 'Unexpected module fields');
  for (const [key, value] of Object.entries(data)) {
    if (key === 'content' || key === 'marks' || module === 'settings') { assert(value !== null && (typeof value === 'object' || module === 'settings'), 400, 'Invalid configuration'); continue; }
    assert(Array.isArray(value) && value.length <= 10000, 400, `Invalid ${key}`);
    const schema = schemas[key] || z.record(z.string(), z.json());
    assert(value.every((item) => schema.safeParse(item).success), 400, `Invalid ${key} record`);
    const identifiers = value.map((r) => r.id).filter(Boolean);
    assert(new Set(identifiers).size === identifiers.length, 400, `Duplicate ${key} identifiers`);
    if (key === 'classes' || key === 'feeStructure') assert(new Set(value.map((r) => r.classNumber ?? r.class)).size === value.length, 400, 'Duplicate batch number');
  }
  function inspect(value: unknown, depth = 0) {
    assert(depth < 30, 400, 'Data nesting too deep');
    if (typeof value === 'number') assert(Number.isFinite(value), 400, 'Invalid number');
    if (typeof value === 'string') assert(value.length <= 20000, 400, 'Value too long');
    if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) { assert(!['__proto__','prototype','constructor','password','password_hash'].includes(key), 400, 'Forbidden field'); inspect(item, depth + 1); }
  }
  inspect(data);
}

const writeRoles: Record<string, string[]> = {
  academic: ['admin'], students: ['admin'], teachers: ['admin'], families: ['admin'], admissions: ['admin'],
  assignments: ['admin', 'teacher'], attendance: ['admin', 'teacher'], exams: ['admin', 'teacher'],
  fees: ['admin', 'accountant'], finance: ['admin', 'accountant'], library: ['admin', 'librarian'],
  announcements: ['admin', 'teacher'], messages: ['admin', 'teacher'], 'online-classes': ['admin', 'teacher'], 'online-exams': ['admin', 'teacher'], leaves: ['admin'],
  timetable: ['admin'], transport: ['admin'], website: [], settings: [],
};
export function canWrite(user: AuthUser, module: string) { return user.role === 'super-admin' || writeRoles[module]?.includes(user.role); }

export async function project(user: AuthUser, scope: string, module: string, data: DocumentData) {
  if (manager(user)) return data;
  if (module === 'settings') return Object.fromEntries(Object.entries(data).filter(([key]) => ['schoolName','address','phone','email','academicYear','board','affiliationNo'].includes(key)));
  if (module === 'website' || module === 'academic') return data;
  const students = rows((await document(scope, 'students')).data, 'students');
  const own = students.filter((s) => user.role === 'student' ? s.id === user.studentId || String(s.email || '').toLowerCase() === user.email.toLowerCase() : user.role === 'parent' ? !!user.familyId && s.familyId === user.familyId : false);
  const ids = new Set(own.map((s) => s.id));
  if (user.role === 'teacher') {
    if (module === 'teachers') return { teachers: rows(data, 'teachers').filter((t) => t.id === user.teacherId) };
    if (['students','families','assignments','attendance','exams','announcements','timetable','leaves','messages','online-classes','online-exams'].includes(module)) return data;
    return emptyModule(module);
  }
  if (user.role === 'accountant' && ['students','families','fees','finance','teachers'].includes(module)) return data;
  if (user.role === 'librarian' && ['students','library'].includes(module)) return data;
  if (module === 'students') return { students: own };
  if (module === 'families') return { ...data, families: rows(data, 'families').filter((f) => !!user.familyId && f.id === user.familyId) };
  if (module === 'teachers') return { teachers: [] };
  if (module === 'fees') return { ...data, feeRecords: rows(data, 'feeRecords').filter((r) => ids.has(r.studentId)), familyPayments: rows(data, 'familyPayments').filter((p) => !!user.familyId && p.familyId === user.familyId), payments: rows(data, 'payments').filter((p) => ids.has(p.studentId)) };
  if (module === 'exams') return { ...data, results: rows(data, 'results').filter((r) => ids.has(r.studentId)) };
  if (module === 'timetable') return { ...data, timetables: rows(data, 'timetables').filter((t) => own.some((s) => s.class === t.class && s.section === t.section)) };
  if (module === 'attendance') {
    const marks = (data.marks && typeof data.marks === 'object' && !Array.isArray(data.marks) ? data.marks : {}) as Record<string, DataRow[]>;
    const mine = Object.fromEntries(Object.entries(marks).map(([key, list]) => [key, (list || []).filter((m) => ids.has(m.studentId))]).filter(([, list]) => list.length));
    return { monthlyStats: [], dailyRecords: [], studentAttendance: rows(data, 'studentAttendance').filter((r) => ids.has(r.studentId)), marks: mine };
  }
  if (module === 'assignments') return { ...data, assignments: rows(data, 'assignments').filter((a) => own.some((s) => {
    const raw = String(a.class || '');
    const num = Number(raw.split('-')[0]);
    return raw === String(s.class) || raw === `${s.class}-${s.section}` || num === Number(s.class);
  })), submissions: rows(data, 'submissions').filter((s) => ids.has(s.studentId)) };
  if (module === 'online-exams') return {
    exams: rows(data, 'exams').filter((e) => own.some((s) => Number(e.classNumber) === Number(s.class))),
    attempts: rows(data, 'attempts').filter((a) => ids.has(a.studentId) || (user.role === 'parent' && own.some((s) => s.id === a.studentId))),
  };
  if (module === 'leaves') return { staffLeaves: rows(data, 'staffLeaves').filter((s) => s.applicantId === user.id), studentLeaves: rows(data, 'studentLeaves').filter((s) => ids.has(s.studentId)) };
  if (module === 'library') return { ...data, issuedBooks: rows(data, 'issuedBooks').filter((r) => ids.has(r.studentId)) };
  if (module === 'transport') return data;
  if (module === 'online-classes') return data;
  if (module === 'announcements') return { announcements: rows(data, 'announcements').filter((a) => a.audience === 'All' || a.audience === (user.role === 'parent' ? 'Parents' : 'Students')) };
  if (module === 'messages') {
    return {
      templates: rows(data, 'templates'),
      messages: rows(data, 'messages').filter((m) => canReceiveMessage(m as MessageRecord, user, own.map((s) => ({ id: String(s.id), class: Number(s.class), familyId: s.familyId ? String(s.familyId) : null })))),
    };
  }
  return emptyModule(module);
}
