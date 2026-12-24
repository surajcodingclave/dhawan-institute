import type { Student } from '@/data/students';
import type { Family, FamilyFeeSummary } from '@/data/families';
import type { FeeRecord, FeeStructure } from '@/data/fees';
import { getSiblingDiscountPercent } from '@/data/families';

export function studentsByFamily(familyId: string, students: Student[]): Student[] {
  return students
    .filter((s) => s.familyId === familyId && s.status === 'active')
    .sort((a, b) => a.siblingOrder - b.siblingOrder);
}

export function familyFeeRecords(familyId: string, students: Student[], records: FeeRecord[]): FeeRecord[] {
  const ids = new Set(studentsByFamily(familyId, students).map((s) => s.id));
  return records.filter((r) => ids.has(r.studentId));
}

export function familyFeeSummary(
  family: Family,
  students: Student[],
  records: FeeRecord[]
): FamilyFeeSummary {
  const children = studentsByFamily(family.id, students);
  const familyRecords = familyFeeRecords(family.id, students, records);
  const grossAmount = familyRecords.reduce((s, r) => s + r.grossAmount, 0);
  const totalDiscount = familyRecords.reduce((s, r) => s + r.discountAmount, 0);
  const netAmount = familyRecords.reduce((s, r) => s + r.amount, 0);
  const paid = familyRecords.reduce((s, r) => s + r.paid, 0);
  const due = familyRecords.reduce((s, r) => s + r.due, 0);

  let status: FamilyFeeSummary['status'] = 'Pending';
  if (due === 0 && paid > 0) status = 'Paid';
  else if (paid > 0 && due > 0) status = 'Partial';

  return {
    family,
    children,
    childCount: children.length,
    grossAmount,
    totalDiscount,
    netAmount,
    paid,
    due,
    status,
    records: familyRecords,
  };
}

export function calculateSiblingFeeFromStructure(structure: FeeStructure | undefined, siblingOrder: number) {
  if (!structure) {
    return {
      grossMonthly: 0,
      tuitionMonthly: 0,
      discountPercent: 0,
      discountAmount: 0,
      netMonthly: 0,
      grossAnnual: 0,
      discountAnnual: 0,
      netAnnual: 0,
    };
  }

  const discountPercent = getSiblingDiscountPercent(siblingOrder);
  const tuitionMonthly = Math.round(structure.tuitionFee / 12);
  const discountAmount = Math.round((tuitionMonthly * discountPercent) / 100);
  const grossMonthly = structure.monthly;
  const discountAnnual = discountAmount * 12;

  return {
    grossMonthly,
    tuitionMonthly,
    discountPercent,
    discountAmount,
    netMonthly: grossMonthly - discountAmount,
    grossAnnual: structure.totalAnnual,
    discountAnnual,
    netAnnual: structure.totalAnnual - discountAnnual,
  };
}

export function formatINR(n: number) {
  return '₹' + n.toLocaleString('en-IN');
}
