import { currentUser } from '@/lib/server/auth';
import { assert, endpoint } from '@/lib/server/http';
import { pool } from '@/lib/server/db';
import { document, GLOBAL } from '@/lib/server/documents';
import { rows } from '@/lib/module-contracts';
import type { AcademicClass } from '@/data/academic-config';
import type { ClassTimetable } from '@/data/timetable';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  return endpoint(async () => {
    const actor = await currentUser();
    assert(actor.role === 'super-admin', 403, 'Super Admin required');
    const { id } = await context.params;
    const account = (await pool().query(
      "SELECT institute_id,role,email,profile->>'studentId' AS student,profile->>'teacherId' AS teacher FROM app_users WHERE id=$1 AND role IN ('student','teacher')", [id]
    )).rows[0];
    assert(account?.institute_id, 404, 'Account or institute unavailable');
    const scope = account.institute_id;
    const student = account.role === 'student';
    const moduleName = student ? 'students' : 'teachers';
    const records = rows((await document(scope, moduleName)).data, moduleName);
    const linkedId = student ? account.student : account.teacher;
    const matches = records.filter(r => linkedId ? r.id === linkedId :
      String(r.email).trim().toLowerCase() === account.email.toLowerCase());
    assert(matches.length === 1, 404, 'No unique profile linked to this account in its institute.');
    const r = matches[0];
    const [local, shared] = await Promise.all([document(scope, 'academic'), document(GLOBAL, 'academic')]);
    const classes = (local.data.classes || []) as AcademicClass[];
    const batches = classes.concat(((shared.data.classes || []) as AcademicClass[])
      .filter(b => !classes.some(c => c.classNumber === b.classNumber)));
    const batch = batches.find(b => b.classNumber === r.class);
    const contact = { 'Profile name': r.name, 'Record ID': r.id, Phone: r.phone, 'Contact email': r.email, 'Profile status': r.status };
    const photo = r.photo;
    if (student) {
      const family = r.familyId ? rows((await document(scope, 'families')).data, 'families').find(f => f.id === r.familyId) : undefined;
      return { photo, sections: {
        'Student profile': { ...contact, Batch: batch?.name ?? r.class, Section: r.section, 'Roll number': r.rollNo,
          'Admission date': r.admissionDate, Gender: r.gender, 'Date of birth': r.dob, 'Blood group': r.bloodGroup,
          Category: r.category, Religion: r.religion, 'Aadhaar reference': r.aadhaarRef, Address: r.address },
        'Family contacts': { Father: r.fatherName, Mother: r.motherName, 'Family ID': r.familyId, 'Sibling order': r.siblingOrder,
          'Parent email': family?.email, 'Parent phone': family?.phone },
        'Fee plan': { 'Batch fee (₹)': batch?.fee, Plan: r.feePlan, Installments: r.installmentCount, 'Duration (months)': r.courseDurationMonths },
      }};
    }
    const timetables = ((await document(scope, 'timetable')).data.timetables || []) as ClassTimetable[];
    const assigned = new Set<number>((r.batchNumbers || []) as number[]);
    for (const b of batches) if (b.schedule?.some(slot => slot.teacherId === r.id)) assigned.add(b.classNumber);
    for (const t of timetables) if (t.schedule.some(d => d.slots.some(slot => slot.teacherId === r.id))) assigned.add(t.class);
    return { photo, sections: {
      'Staff profile': { ...contact, 'Employee ID': r.employeeId, Type: r.staffType, Designation: r.designation,
        Department: r.department, Qualification: r.qualification, 'Experience (years)': r.experience,
        'Joining date': r.joiningDate, 'Salary (₹)': r.salary },
      'Teaching assignments': { Subjects: r.subjects, Batches: Array.from(assigned, n => batches.find(b => b.classNumber === n)?.name ?? n) },
    }};
  });
}
