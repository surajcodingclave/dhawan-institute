export interface FeeStructure {
  class: number;
  /** Coaching course/batch label shown in Fee Setup. */
  courseName?: string;
  tuitionFee: number;
  transportFee: number;
  examFee: number;
  sportsFee: number;
  labFee: number;
  totalAnnual: number;
  /** Monthly installment (annual ÷ 12) */
  monthly: number;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  class: number;
  section: string;
  feeType: 'Monthly';
  /** Billing month label, e.g. January 2026 */
  billingMonth: string;
  /** Pre-concession monthly total */
  grossAmount: number;
  /** Sibling / other concession % applied on tuition only */
  discountPercent: number;
  discountAmount: number;
  concessionType: 'Sibling' | 'Staff' | 'EWS' | 'Merit' | null;
  familyId: string | null;
  siblingOrder: number;
  /** Net payable after concession */
  amount: number;
  paid: number;
  due: number;
  status: 'Paid' | 'Partial' | 'Pending';
  paymentDate: string | null;
  paymentMode: 'Cash' | 'Online' | 'Cheque' | 'UPI' | null;
  receiptNo: string | null;
  dueDate: string;
}

export interface FeePayment {
  id: string;
  studentId: string;
  studentName: string;
  class: number;
  section: string;
  amount: number;
  status: 'Paid';
  receiptNo: string;
  paymentDate: string;
  paymentMode: 'Razorpay' | NonNullable<FeeRecord['paymentMode']>;
  feeRecordId?: string;
  historical?: boolean;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  dummy: boolean;
  remarks: string;
}

/** Combined family payment against multiple sibling fee dues */
export interface FamilyPayment {
  id: string;
  familyId: string;
  familyName: string;
  amount: number;
  paymentDate: string;
  paymentMode: 'Cash' | 'Online' | 'Cheque' | 'UPI';
  receiptNo: string;
  studentIds: string[];
  billingMonth: string;
  remarks: string;
}

export const CURRENT_BILLING_MONTH = 'January 2026';
export const CURRENT_DUE_DATE = '2026-01-10';

export const feeStructure: FeeStructure[] = [
  { class: 1, courseName: 'JEE Foundation (Class 9–10)', tuitionFee: 72000, transportFee: 0, examFee: 6000, sportsFee: 5000, labFee: 3000, totalAnnual: 86000, monthly: 7167 },
  { class: 2, courseName: 'JEE Main & Advanced (Class 11)', tuitionFee: 120000, transportFee: 0, examFee: 10000, sportsFee: 8000, labFee: 5000, totalAnnual: 143000, monthly: 11917 },
  { class: 3, courseName: 'JEE Main & Advanced (Class 12)', tuitionFee: 120000, transportFee: 0, examFee: 10000, sportsFee: 8000, labFee: 5000, totalAnnual: 143000, monthly: 11917 },
  { class: 4, courseName: 'JEE Dropper / Repeater Batch', tuitionFee: 135000, transportFee: 0, examFee: 12000, sportsFee: 8000, labFee: 5000, totalAnnual: 160000, monthly: 13333 },
];

/**
 * Current month (January 2026) fee ledger with sibling concessions.
 * Discount = % of monthly tuition only.
 */
export const feeRecords: FeeRecord[] = [
  // FAM001 Sharma — Aarav (1st), Advait (2nd 15%), Krishna (3rd 25%)
  { id: 'FEE001', studentId: 'STU001', studentName: 'Aarav Sharma', class: 10, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 5583, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: 'FAM001', siblingOrder: 1, amount: 5583, paid: 5583, due: 0, status: 'Paid', paymentDate: '2026-01-08', paymentMode: 'Online', receiptNo: 'REC-2026-0001', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE015', studentId: 'STU015', studentName: 'Advait Sharma', class: 6, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 4500, discountPercent: 15, discountAmount: 413, concessionType: 'Sibling', familyId: 'FAM001', siblingOrder: 2, amount: 4087, paid: 4087, due: 0, status: 'Paid', paymentDate: '2026-01-08', paymentMode: 'Online', receiptNo: 'REC-2026-0015', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE029', studentId: 'STU029', studentName: 'Krishna Sharma', class: 1, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 3292, discountPercent: 25, discountAmount: 500, concessionType: 'Sibling', familyId: 'FAM001', siblingOrder: 3, amount: 2792, paid: 2792, due: 0, status: 'Paid', paymentDate: '2026-01-08', paymentMode: 'Online', receiptNo: 'REC-2026-0029', dueDate: CURRENT_DUE_DATE },

  // FAM002 Verma
  { id: 'FEE002', studentId: 'STU002', studentName: 'Ananya Verma', class: 10, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 5583, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: 'FAM002', siblingOrder: 1, amount: 5583, paid: 5583, due: 0, status: 'Paid', paymentDate: '2026-01-07', paymentMode: 'UPI', receiptNo: 'REC-2026-0002', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE016', studentId: 'STU016', studentName: 'Siya Verma', class: 6, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 4500, discountPercent: 15, discountAmount: 413, concessionType: 'Sibling', familyId: 'FAM002', siblingOrder: 2, amount: 4087, paid: 0, due: 4087, status: 'Pending', paymentDate: null, paymentMode: null, receiptNo: null, dueDate: CURRENT_DUE_DATE },

  // FAM003 Gupta
  { id: 'FEE003', studentId: 'STU003', studentName: 'Vivaan Gupta', class: 10, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 5583, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: 'FAM003', siblingOrder: 1, amount: 5583, paid: 3000, due: 2583, status: 'Partial', paymentDate: '2026-01-12', paymentMode: 'Cash', receiptNo: 'REC-2026-0003', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE021', studentId: 'STU021', studentName: 'Arnav Gupta', class: 3, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 3583, discountPercent: 15, discountAmount: 338, concessionType: 'Sibling', familyId: 'FAM003', siblingOrder: 2, amount: 3245, paid: 3245, due: 0, status: 'Paid', paymentDate: '2026-01-12', paymentMode: 'Cash', receiptNo: 'REC-2026-0021', dueDate: CURRENT_DUE_DATE },

  // FAM004 Singh
  { id: 'FEE004', studentId: 'STU004', studentName: 'Ishita Singh', class: 10, section: 'B', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 5583, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: 'FAM004', siblingOrder: 1, amount: 5583, paid: 5583, due: 0, status: 'Paid', paymentDate: '2026-01-05', paymentMode: 'Cheque', receiptNo: 'REC-2026-0004', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE018', studentId: 'STU018', studentName: 'Navya Singh', class: 5, section: 'B', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 3875, discountPercent: 15, discountAmount: 375, concessionType: 'Sibling', familyId: 'FAM004', siblingOrder: 2, amount: 3500, paid: 3500, due: 0, status: 'Paid', paymentDate: '2026-01-05', paymentMode: 'Cheque', receiptNo: 'REC-2026-0018', dueDate: CURRENT_DUE_DATE },

  // FAM005 Mishra
  { id: 'FEE005', studentId: 'STU005', studentName: 'Arjun Mishra', class: 10, section: 'B', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 5583, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: 'FAM005', siblingOrder: 1, amount: 5583, paid: 0, due: 5583, status: 'Pending', paymentDate: null, paymentMode: null, receiptNo: null, dueDate: CURRENT_DUE_DATE },
  { id: 'FEE027', studentId: 'STU027', studentName: 'Ritvik Mishra', class: 2, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 3292, discountPercent: 15, discountAmount: 300, concessionType: 'Sibling', familyId: 'FAM005', siblingOrder: 2, amount: 2992, paid: 0, due: 2992, status: 'Pending', paymentDate: null, paymentMode: null, receiptNo: null, dueDate: CURRENT_DUE_DATE },

  // FAM006 Pandey
  { id: 'FEE006', studentId: 'STU006', studentName: 'Diya Pandey', class: 9, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 5333, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: 'FAM006', siblingOrder: 1, amount: 5333, paid: 5333, due: 0, status: 'Paid', paymentDate: '2026-01-09', paymentMode: 'Online', receiptNo: 'REC-2026-0006', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE019', studentId: 'STU019', studentName: 'Ayaan Pandey', class: 4, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 3583, discountPercent: 15, discountAmount: 338, concessionType: 'Sibling', familyId: 'FAM006', siblingOrder: 2, amount: 3245, paid: 3245, due: 0, status: 'Paid', paymentDate: '2026-01-09', paymentMode: 'Online', receiptNo: 'REC-2026-0019', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE030', studentId: 'STU030', studentName: 'Sara Pandey', class: 1, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 3292, discountPercent: 25, discountAmount: 500, concessionType: 'Sibling', familyId: 'FAM006', siblingOrder: 3, amount: 2792, paid: 2792, due: 0, status: 'Paid', paymentDate: '2026-01-09', paymentMode: 'Online', receiptNo: 'REC-2026-0030', dueDate: CURRENT_DUE_DATE },

  // FAM007 Tripathi
  { id: 'FEE007', studentId: 'STU007', studentName: 'Reyansh Tripathi', class: 9, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 5333, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: 'FAM007', siblingOrder: 1, amount: 5333, paid: 5333, due: 0, status: 'Paid', paymentDate: '2026-01-06', paymentMode: 'UPI', receiptNo: 'REC-2026-0007', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE022', studentId: 'STU022', studentName: 'Aadhya Tripathi', class: 3, section: 'B', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 3583, discountPercent: 15, discountAmount: 338, concessionType: 'Sibling', familyId: 'FAM007', siblingOrder: 2, amount: 3245, paid: 0, due: 3245, status: 'Pending', paymentDate: null, paymentMode: null, receiptNo: null, dueDate: CURRENT_DUE_DATE },

  // FAM008 Agarwal
  { id: 'FEE008', studentId: 'STU008', studentName: 'Saanvi Agarwal', class: 9, section: 'B', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 5333, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: 'FAM008', siblingOrder: 1, amount: 5333, paid: 2500, due: 2833, status: 'Partial', paymentDate: '2026-01-14', paymentMode: 'Cash', receiptNo: 'REC-2026-0008', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE028', studentId: 'STU028', studentName: 'Anvi Agarwal', class: 2, section: 'B', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 3292, discountPercent: 15, discountAmount: 300, concessionType: 'Sibling', familyId: 'FAM008', siblingOrder: 2, amount: 2992, paid: 0, due: 2992, status: 'Pending', paymentDate: null, paymentMode: null, receiptNo: null, dueDate: CURRENT_DUE_DATE },

  // Single-child students
  { id: 'FEE009', studentId: 'STU009', studentName: 'Mohammed Zaid Khan', class: 8, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 4792, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 4792, paid: 4792, due: 0, status: 'Paid', paymentDate: '2026-01-04', paymentMode: 'Online', receiptNo: 'REC-2026-0009', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE010', studentId: 'STU010', studentName: 'Priya Yadav', class: 8, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 4792, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 4792, paid: 0, due: 4792, status: 'Pending', paymentDate: null, paymentMode: null, receiptNo: null, dueDate: CURRENT_DUE_DATE },
  { id: 'FEE011', studentId: 'STU011', studentName: 'Kabir Saxena', class: 8, section: 'B', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 4792, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 4792, paid: 4792, due: 0, status: 'Paid', paymentDate: '2026-01-08', paymentMode: 'Cheque', receiptNo: 'REC-2026-0011', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE012', studentId: 'STU012', studentName: 'Anika Rastogi', class: 7, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 4500, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 4500, paid: 4500, due: 0, status: 'Paid', paymentDate: '2026-01-03', paymentMode: 'UPI', receiptNo: 'REC-2026-0012', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE013', studentId: 'STU013', studentName: 'Rudra Tiwari', class: 7, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 4500, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 4500, paid: 4500, due: 0, status: 'Paid', paymentDate: '2026-01-11', paymentMode: 'Online', receiptNo: 'REC-2026-0013', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE014', studentId: 'STU014', studentName: 'Myra Srivastava', class: 7, section: 'B', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 4500, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 4500, paid: 2000, due: 2500, status: 'Partial', paymentDate: '2026-01-15', paymentMode: 'Cash', receiptNo: 'REC-2026-0014', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE017', studentId: 'STU017', studentName: 'Vihaan Chauhan', class: 5, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 3875, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 3875, paid: 3875, due: 0, status: 'Paid', paymentDate: '2026-01-10', paymentMode: 'UPI', receiptNo: 'REC-2026-0017', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE020', studentId: 'STU020', studentName: 'Kiara Mehrotra', class: 4, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 3583, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 3583, paid: 1500, due: 2083, status: 'Partial', paymentDate: '2026-01-18', paymentMode: 'UPI', receiptNo: 'REC-2026-0020', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE023', studentId: 'STU023', studentName: 'Dhruv Nigam', class: 12, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 6458, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 6458, paid: 6458, due: 0, status: 'Paid', paymentDate: '2026-01-02', paymentMode: 'Online', receiptNo: 'REC-2026-0023', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE024', studentId: 'STU024', studentName: 'Riya Kapoor', class: 12, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 6458, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 6458, paid: 6458, due: 0, status: 'Paid', paymentDate: '2026-01-06', paymentMode: 'Cheque', receiptNo: 'REC-2026-0024', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE025', studentId: 'STU025', studentName: 'Shaurya Patel', class: 11, section: 'A', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 6208, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 6208, paid: 6208, due: 0, status: 'Paid', paymentDate: '2026-01-05', paymentMode: 'UPI', receiptNo: 'REC-2026-0025', dueDate: CURRENT_DUE_DATE },
  { id: 'FEE026', studentId: 'STU026', studentName: 'Aditi Jaiswal', class: 11, section: 'B', feeType: 'Monthly', billingMonth: CURRENT_BILLING_MONTH, grossAmount: 6208, discountPercent: 0, discountAmount: 0, concessionType: null, familyId: null, siblingOrder: 1, amount: 6208, paid: 3000, due: 3208, status: 'Partial', paymentDate: '2026-01-16', paymentMode: 'Cash', receiptNo: 'REC-2026-0026', dueDate: CURRENT_DUE_DATE },
];

/** Combined sibling payments for the current month */
export const familyPayments: FamilyPayment[] = [
  {
    id: 'FPAY001',
    familyId: 'FAM001',
    familyName: 'Sharma Family',
    amount: 12462,
    paymentDate: '2026-01-08',
    paymentMode: 'Online',
    receiptNo: 'FAM-REC-2026-0001',
    studentIds: ['STU001', 'STU015', 'STU029'],
    billingMonth: CURRENT_BILLING_MONTH,
    remarks: 'January 2026 combined monthly fee — 3 siblings (sibling concession applied)',
  },
  {
    id: 'FPAY002',
    familyId: 'FAM004',
    familyName: 'Singh Family',
    amount: 9083,
    paymentDate: '2026-01-05',
    paymentMode: 'Cheque',
    receiptNo: 'FAM-REC-2026-0002',
    studentIds: ['STU004', 'STU018'],
    billingMonth: CURRENT_BILLING_MONTH,
    remarks: 'January 2026 combined monthly fee — 2 siblings',
  },
  {
    id: 'FPAY003',
    familyId: 'FAM006',
    familyName: 'Pandey Family',
    amount: 11370,
    paymentDate: '2026-01-09',
    paymentMode: 'Online',
    receiptNo: 'FAM-REC-2026-0003',
    studentIds: ['STU006', 'STU019', 'STU030'],
    billingMonth: CURRENT_BILLING_MONTH,
    remarks: 'January 2026 combined monthly fee — 3 siblings with 2nd & 3rd child concession',
  },
];
