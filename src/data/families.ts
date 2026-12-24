import { students, type Student } from './students';
import { feeRecords, feeStructure, type FeeRecord } from './fees';

/** Sibling order: 1 = eldest (full fee), 2 = second child, 3+ = further concession */
export type SiblingOrder = 1 | 2 | 3 | 4;

export interface Family {
  id: string;
  familyCode: string;
  fatherName: string;
  motherName: string;
  phone: string;
  email: string;
  address: string;
  /** Primary parent login / contact name shown on statements */
  primaryContact: string;
  status: 'active' | 'inactive';
  linkedSince: string;
}

/**
 * Production-style sibling concession policy (CBSE / Indian private schools).
 * Discount applies to tuition fee only — transport, exam, sports, lab stay full.
 */
export interface SiblingDiscountTier {
  siblingOrder: SiblingOrder;
  label: string;
  tuitionDiscountPercent: number;
  description: string;
}

export const siblingDiscountPolicy: SiblingDiscountTier[] = [
  {
    siblingOrder: 1,
    label: '1st Child (Eldest)',
    tuitionDiscountPercent: 0,
    description: 'Full tuition — no sibling concession',
  },
  {
    siblingOrder: 2,
    label: '2nd Child',
    tuitionDiscountPercent: 15,
    description: '15% concession on tuition fee only',
  },
  {
    siblingOrder: 3,
    label: '3rd Child',
    tuitionDiscountPercent: 25,
    description: '25% concession on tuition fee only',
  },
  {
    siblingOrder: 4,
    label: '4th Child & above',
    tuitionDiscountPercent: 30,
    description: '30% concession on tuition fee only',
  },
];

export const families: Family[] = [
  {
    id: 'FAM001',
    familyCode: 'FAM-2020-001',
    fatherName: 'Rajesh Sharma',
    motherName: 'Sunita Sharma',
    phone: '9415201234',
    email: 'rajesh.sharma@email.com',
    address: '42, Gomti Nagar Extension, Lucknow - 226010',
    primaryContact: 'Rajesh Sharma',
    status: 'active',
    linkedSince: '2020-04-01',
  },
  {
    id: 'FAM002',
    familyCode: 'FAM-2020-002',
    fatherName: 'Deepak Verma',
    motherName: 'Kavita Verma',
    phone: '9839056789',
    email: 'deepak.verma@email.com',
    address: '15/3, Hazratganj, Lucknow - 226001',
    primaryContact: 'Deepak Verma',
    status: 'active',
    linkedSince: '2020-04-01',
  },
  {
    id: 'FAM003',
    familyCode: 'FAM-2020-003',
    fatherName: 'Amit Gupta',
    motherName: 'Priya Gupta',
    phone: '7080345612',
    email: 'amit.gupta@email.com',
    address: '78, Indira Nagar, Sector 12, Lucknow - 226016',
    primaryContact: 'Amit Gupta',
    status: 'active',
    linkedSince: '2020-04-01',
  },
  {
    id: 'FAM004',
    familyCode: 'FAM-2020-004',
    fatherName: 'Manoj Kumar Singh',
    motherName: 'Rani Singh',
    phone: '8953127845',
    email: 'manoj.singh@email.com',
    address: '23, Aliganj, Lucknow - 226024',
    primaryContact: 'Manoj Kumar Singh',
    status: 'active',
    linkedSince: '2020-04-01',
  },
  {
    id: 'FAM005',
    familyCode: 'FAM-2020-005',
    fatherName: 'Sanjay Mishra',
    motherName: 'Meera Mishra',
    phone: '9454078923',
    email: 'sanjay.mishra@email.com',
    address: '56, Mahanagar, Lucknow - 226006',
    primaryContact: 'Sanjay Mishra',
    status: 'active',
    linkedSince: '2020-04-01',
  },
  {
    id: 'FAM006',
    familyCode: 'FAM-2021-006',
    fatherName: 'Ashutosh Pandey',
    motherName: 'Neha Pandey',
    phone: '7388045612',
    email: 'ashutosh.pandey@email.com',
    address: '112, Chinhat, Lucknow - 226028',
    primaryContact: 'Ashutosh Pandey',
    status: 'active',
    linkedSince: '2021-04-01',
  },
  {
    id: 'FAM007',
    familyCode: 'FAM-2021-007',
    fatherName: 'Vinod Tripathi',
    motherName: 'Sarita Tripathi',
    phone: '9336712345',
    email: 'vinod.tripathi@email.com',
    address: '34, Alambagh, Lucknow - 226005',
    primaryContact: 'Vinod Tripathi',
    status: 'active',
    linkedSince: '2021-04-01',
  },
  {
    id: 'FAM008',
    familyCode: 'FAM-2021-008',
    fatherName: 'Pankaj Agarwal',
    motherName: 'Rekha Agarwal',
    phone: '8400912345',
    email: 'pankaj.agarwal@email.com',
    address: '67, Rajajipuram, Sector C, Lucknow - 226017',
    primaryContact: 'Pankaj Agarwal',
    status: 'active',
    linkedSince: '2021-04-01',
  },
];

/** Default family used when a parent session has no familyId linked */
export const DEFAULT_PARENT_FAMILY_ID = 'FAM001';


export function getSiblingDiscountPercent(order: number): number {
  const tier =
    siblingDiscountPolicy.find((t) => t.siblingOrder === order) ??
    siblingDiscountPolicy[siblingDiscountPolicy.length - 1];
  return tier.tuitionDiscountPercent;
}

export function getSiblingOrderLabel(order: number): string {
  const tier =
    siblingDiscountPolicy.find((t) => t.siblingOrder === order) ??
    siblingDiscountPolicy[siblingDiscountPolicy.length - 1];
  return tier.label;
}

export function calculateSiblingFee(
  classNum: number,
  siblingOrder: number,
  structureList: typeof feeStructure = feeStructure
) {
  const structure = structureList.find((f) => f.class === classNum);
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
  const netMonthly = grossMonthly - discountAmount;
  const discountAnnual = discountAmount * 12;

  return {
    grossMonthly,
    tuitionMonthly,
    discountPercent,
    discountAmount,
    netMonthly,
    grossAnnual: structure.totalAnnual,
    discountAnnual,
    netAnnual: structure.totalAnnual - discountAnnual,
  };
}

export function getFamilyById(familyId: string, allFamilies: Family[] = families): Family | undefined {
  return allFamilies.find((f) => f.id === familyId);
}

export function getStudentsByFamily(familyId: string, allStudents: Student[] = students): Student[] {
  return allStudents
    .filter((s) => s.familyId === familyId && s.status === 'active')
    .sort((a, b) => a.siblingOrder - b.siblingOrder);
}

export function getSiblings(studentId: string, allStudents: Student[] = students): Student[] {
  const student = allStudents.find((s) => s.id === studentId);
  if (!student?.familyId) return [];
  return getStudentsByFamily(student.familyId, allStudents).filter((s) => s.id !== studentId);
}

export function getFamilyFeeRecords(
  familyId: string,
  allStudents: Student[] = students,
  allRecords: FeeRecord[] = feeRecords
): FeeRecord[] {
  const ids = new Set(getStudentsByFamily(familyId, allStudents).map((s) => s.id));
  return allRecords.filter((r) => ids.has(r.studentId));
}

export interface FamilyFeeSummary {
  family: Family;
  children: Student[];
  childCount: number;
  grossAmount: number;
  totalDiscount: number;
  netAmount: number;
  paid: number;
  due: number;
  status: 'Paid' | 'Partial' | 'Pending';
  records: FeeRecord[];
}

export function getFamilyFeeSummary(
  familyId: string,
  allFamilies: Family[] = families,
  allStudents: Student[] = students,
  allRecords: FeeRecord[] = feeRecords
): FamilyFeeSummary | null {
  const family = getFamilyById(familyId, allFamilies);
  if (!family) return null;

  const children = getStudentsByFamily(familyId, allStudents);
  const records = getFamilyFeeRecords(familyId, allStudents, allRecords);
  const grossAmount = records.reduce((s, r) => s + r.grossAmount, 0);
  const totalDiscount = records.reduce((s, r) => s + r.discountAmount, 0);
  const netAmount = records.reduce((s, r) => s + r.amount, 0);
  const paid = records.reduce((s, r) => s + r.paid, 0);
  const due = records.reduce((s, r) => s + r.due, 0);

  let status: 'Paid' | 'Partial' | 'Pending' = 'Pending';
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
    records,
  };
}

export function getMultiChildFamilies(allFamilies: Family[] = families, allStudents: Student[] = students): Family[] {
  return allFamilies.filter((f) => getStudentsByFamily(f.id, allStudents).length >= 2);
}

export function getAllFamilyFeeSummaries(
  allFamilies: Family[] = families,
  allStudents: Student[] = students,
  allRecords: FeeRecord[] = feeRecords
): FamilyFeeSummary[] {
  return allFamilies
    .map((f) => getFamilyFeeSummary(f.id, allFamilies, allStudents, allRecords))
    .filter((s): s is FamilyFeeSummary => s !== null && s.childCount >= 1)
    .sort((a, b) => b.childCount - a.childCount || b.due - a.due);
}

export function getSiblingDiscountStats(
  allFamilies: Family[] = families,
  allStudents: Student[] = students,
  allRecords: FeeRecord[] = feeRecords
) {
  const multiChild = getMultiChildFamilies(allFamilies, allStudents);
  const summaries = multiChild
    .map((f) => getFamilyFeeSummary(f.id, allFamilies, allStudents, allRecords))
    .filter((s): s is FamilyFeeSummary => s !== null);

  const siblingStudents = allStudents.filter(
    (s) => s.familyId && getStudentsByFamily(s.familyId, allStudents).length >= 2
  );
  const discountedStudents = siblingStudents.filter((s) => s.siblingOrder >= 2);

  const totalConcession = allRecords.reduce((s, r) => s + r.discountAmount, 0);
  const familiesWithDue = summaries.filter((s) => s.due > 0).length;

  return {
    multiChildFamilyCount: multiChild.length,
    siblingStudentCount: siblingStudents.length,
    discountedStudentCount: discountedStudents.length,
    totalConcessionMonthly: totalConcession,
    familiesWithDue,
    totalFamilyDue: summaries.reduce((s, x) => s + x.due, 0),
    totalFamilyCollected: summaries.reduce((s, x) => s + x.paid, 0),
  };
}

export function formatINR(n: number) {
  return '₹' + n.toLocaleString('en-IN');
}
