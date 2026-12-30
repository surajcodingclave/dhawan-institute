import 'server-only';
import { randomUUID } from 'node:crypto';
import { pool, transaction } from './db';
import { hashPassword } from './password';
import { document, putDocument } from './documents';
import { rows } from '@/lib/module-contracts';
import { DEMO_PASSWORD, PORTAL_ACCOUNTS } from '@/lib/constants';

const DEMO_IDS = {
  student: 'DEMO-STU',
  family: 'DEMO-FAM',
  teacher: 'DEMO-TCH',
};

async function upsertUser(input: { email: string; role: string; name: string; instituteId: string | null; studentId?: string; familyId?: string; teacherId?: string }) {
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const profile = JSON.stringify({
    name: input.name,
    avatar: '',
    designation: input.role,
    studentId: input.studentId,
    familyId: input.familyId,
    teacherId: input.teacherId,
  });
  const existing = (await pool().query('SELECT id FROM app_users WHERE lower(email)=lower($1)', [input.email])).rows[0] as { id: string } | undefined;
  if (existing) {
    await pool().query(
      'UPDATE app_users SET password_hash=$2, role=$3, institute_id=$4, active=true, profile=$5 WHERE id=$1',
      [existing.id, passwordHash, input.role, input.instituteId, profile],
    );
    return;
  }
  await pool().query(
    'INSERT INTO app_users(id,email,password_hash,role,institute_id,active,profile) VALUES($1,$2,$3,$4,$5,true,$6)',
    [randomUUID(), input.email.toLowerCase(), passwordHash, input.role, input.instituteId, profile],
  );
}

let prepared: Promise<void> | null = null;

export async function ensureDemoLogins() {
  if (process.env.DISABLE_DEMO_LOGINS === 'true' || !process.env.DATABASE_URL) return;
  prepared ??= prepareDemoLogins().catch((error) => {
    prepared = null;
    throw error;
  });
  try {
    await prepared;
  } catch (error) {
    console.error('Demo logins could not be prepared', { message: error instanceof Error ? error.message : 'unknown' });
  }
}

async function prepareDemoLogins() {
    let instituteId = (await pool().query("SELECT id FROM institutes WHERE details->>'status'='Active' ORDER BY created_at LIMIT 1")).rows[0]?.id as string | undefined;
    if (!instituteId) {
      instituteId = 'DEMO-CENTRE';
      await pool().query(
        'INSERT INTO institutes(id,details) VALUES($1,$2) ON CONFLICT (id) DO UPDATE SET details=EXCLUDED.details',
        [instituteId, JSON.stringify({ name: 'Dhawan Institute', address: 'Demo coaching centre', phone: '', email: 'admin@dhawaninstitute.com', status: 'Active', students: 1, staff: 1 })],
      );
    }

    await transaction(async (client) => {
      const studentsDoc = await document(instituteId!, 'students', client, true);
      const familiesDoc = await document(instituteId!, 'families', client, true);
      const teachersDoc = await document(instituteId!, 'teachers', client, true);
      const academicDoc = await document(instituteId!, 'academic', client, true);
      const students = rows(studentsDoc.data, 'students');
      const families = rows(familiesDoc.data, 'families');
      const teachers = rows(teachersDoc.data, 'teachers');
      const classes = rows(academicDoc.data, 'classes');
      if (!families.some((f) => f.id === DEMO_IDS.family)) {
        familiesDoc.data.families = [...families, { id: DEMO_IDS.family, familyCode: 'FAM-DEMO', fatherName: 'Demo Father', motherName: 'Demo Mother', phone: '9999999999', email: 'parent@dhawaninstitute.com', address: 'Demo address', primaryContact: 'Demo Parent', status: 'active', linkedSince: '2026-01-01' }];
        await putDocument(client, instituteId!, 'families', familiesDoc.data);
      }
      if (!students.some((s) => s.id === DEMO_IDS.student)) {
        studentsDoc.data.students = [...students, {
          id: DEMO_IDS.student, name: 'Demo Student', fatherName: 'Demo Father', motherName: 'Demo Mother', class: 11, section: 'A', rollNo: 1, gender: 'Male', dob: '2008-01-01', bloodGroup: 'O+', category: 'General', religion: 'Hindu', phone: '9999999998', email: 'student@dhawaninstitute.com', address: 'Demo address', admissionDate: '2026-01-01', aadhaarRef: 'XXXX', photo: '', status: 'active', familyId: DEMO_IDS.family, siblingOrder: 1, feePlan: 'one-time', installmentCount: 1, courseDurationMonths: 12,
        }];
        await putDocument(client, instituteId!, 'students', studentsDoc.data);
      }
      if (!teachers.some((t) => t.id === DEMO_IDS.teacher)) {
        teachersDoc.data.teachers = [...teachers, {
          id: DEMO_IDS.teacher, name: 'Demo Teacher', designation: 'PGT', department: 'Physics', subjects: ['Physics'], qualification: 'M.Sc.', experience: 5, phone: '9999999997', email: 'teacher@dhawaninstitute.com', photo: '', joiningDate: '2026-01-01', salary: 50000, employeeId: 'EMP-DEMO', batchNumbers: [11], staffType: 'teacher', status: 'active',
        }];
        await putDocument(client, instituteId!, 'teachers', teachersDoc.data);
      }
      if (!classes.some((c) => Number(c.classNumber) === 11)) {
        academicDoc.data.classes = [...classes, { id: 'BATCH-DEMO-11', name: 'JEE Class 11', classNumber: 11, sections: ['A'], subjects: ['Physics', 'Chemistry', 'Mathematics'], fee: 50000 }];
        await putDocument(client, instituteId!, 'academic', academicDoc.data);
      }
    });

    const byRole = Object.fromEntries(PORTAL_ACCOUNTS.map((a) => [a.role, a]));
    await upsertUser({ email: byRole['super-admin'].email, role: 'super-admin', name: 'Demo Super Admin', instituteId: null });
    await upsertUser({ email: byRole.admin.email, role: 'admin', name: 'Demo Admin', instituteId });
    await upsertUser({ email: byRole.student.email, role: 'student', name: 'Demo Student', instituteId, studentId: DEMO_IDS.student, familyId: DEMO_IDS.family });
    await upsertUser({ email: byRole.parent.email, role: 'parent', name: 'Demo Parent', instituteId, familyId: DEMO_IDS.family });
    await upsertUser({ email: byRole.teacher.email, role: 'teacher', name: 'Demo Teacher', instituteId, teacherId: DEMO_IDS.teacher });
}
