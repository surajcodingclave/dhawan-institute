// ─── Admissions seed data for EduClave admission flow ───

export const ADMISSION_STAGES = [
  'Inquiry',
  'Application',
  'Document Verification',
  'Entrance Test',
  'Interview',
  'Approved',
  'Enrolled',
] as const;

export type AdmissionStage = (typeof ADMISSION_STAGES)[number];

// ─── Interfaces ─────────────────────────────────────────────────────────────

export interface EligibilityCriteria {
  class: string;
  ageRange: string;
  academicReq: string;
  entranceTest: boolean;
  documents: string[];
}

export interface SeatAvailability {
  class: string;
  totalSeats: number;
  filled: number;
  available: number;
}

export interface RequiredDocument {
  id: string;
  name: string;
  description: string;
  mandatory: boolean;
}

export interface AdmissionTimelineStep {
  step: number;
  title: string;
  description: string;
  icon: string;
}

export interface ApplicationExtended {
  id: string;
  applicationNo: string;
  studentName: string;
  class: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  dob: string;
  gender: string;
  previousSchool: string;
  stage: AdmissionStage;
  appliedDate: string;
  source: string;
  entranceTestScore?: number;
  interviewRemarks?: string;
  documents: { name: string; submitted: boolean }[];
}

export interface StatusLookup {
  applicationNo: string;
  studentName: string;
  class: string;
  currentStage: AdmissionStage;
  timeline: {
    stage: string;
    date: string;
    status: 'completed' | 'current' | 'pending';
    note?: string;
  }[];
}

// ─── Eligibility Criteria ───────────────────────────────────────────────────

export const eligibilityCriteria: EligibilityCriteria[] = [
  {
    class: 'Pre-Primary (Nursery - KG)',
    ageRange: '3 - 5 years',
    academicReq: 'No formal academic requirement',
    entranceTest: false,
    documents: ['Birth Certificate', 'Aadhaar Card', '4 Passport Photos', 'Address Proof'],
  },
  {
    class: 'Primary (Class I - V)',
    ageRange: '5.5 - 10 years',
    academicReq: 'Previous class report card',
    entranceTest: true,
    documents: [
      'Birth Certificate',
      'Transfer Certificate',
      'Report Card (Last 2 Years)',
      'Aadhaar Card',
      '4 Passport Photos',
      'Address Proof',
    ],
  },
  {
    class: 'Middle School (Class VI - VIII)',
    ageRange: '10 - 13 years',
    academicReq: 'Minimum 50% in previous class',
    entranceTest: true,
    documents: [
      'Birth Certificate',
      'Transfer Certificate',
      'Report Card (Last 2 Years)',
      'Aadhaar Card',
      '4 Passport Photos',
      'Address Proof',
      'Medical Fitness Certificate',
    ],
  },
  {
    class: 'Secondary (Class IX - X)',
    ageRange: '13 - 15 years',
    academicReq: 'Minimum 55% in previous class',
    entranceTest: true,
    documents: [
      'Birth Certificate',
      'Transfer Certificate',
      'Report Card (Last 2 Years)',
      'Aadhaar Card',
      '4 Passport Photos',
      'Address Proof',
      'Caste Certificate (if applicable)',
      'Medical Fitness Certificate',
    ],
  },
  {
    class: 'Senior Secondary (Class XI)',
    ageRange: '15 - 17 years',
    academicReq: 'Minimum 60% in Class X Board Examination',
    entranceTest: true,
    documents: [
      'Birth Certificate',
      'Transfer Certificate',
      'Class X Board Mark Sheet',
      'Aadhaar Card',
      '4 Passport Photos',
      'Address Proof',
      'Caste Certificate (if applicable)',
      'Medical Fitness Certificate',
    ],
  },
];

// ─── Seat Availability ──────────────────────────────────────────────────────

export const seatAvailability: SeatAvailability[] = [
  { class: 'Nursery', totalSeats: 60, filled: 48, available: 12 },
  { class: 'LKG', totalSeats: 60, filled: 55, available: 5 },
  { class: 'UKG', totalSeats: 60, filled: 52, available: 8 },
  { class: 'Class I', totalSeats: 90, filled: 78, available: 12 },
  { class: 'Class II', totalSeats: 90, filled: 85, available: 5 },
  { class: 'Class III', totalSeats: 90, filled: 82, available: 8 },
  { class: 'Class IV', totalSeats: 90, filled: 88, available: 2 },
  { class: 'Class V', totalSeats: 90, filled: 76, available: 14 },
  { class: 'Class VI', totalSeats: 120, filled: 102, available: 18 },
  { class: 'Class VII', totalSeats: 120, filled: 115, available: 5 },
  { class: 'Class VIII', totalSeats: 120, filled: 108, available: 12 },
  { class: 'Class IX', totalSeats: 120, filled: 95, available: 25 },
  { class: 'Class X', totalSeats: 120, filled: 118, available: 2 },
  { class: 'Class XI', totalSeats: 100, filled: 72, available: 28 },
];

// ─── Required Documents ─────────────────────────────────────────────────────

export const requiredDocuments: RequiredDocument[] = [
  {
    id: 'birth-cert',
    name: 'Birth Certificate',
    description:
      'Original birth certificate issued by the Municipal Corporation or Registrar of Births.',
    mandatory: true,
  },
  {
    id: 'transfer-cert',
    name: 'Transfer Certificate (TC)',
    description:
      'Transfer Certificate from the previous school, countersigned by the competent authority.',
    mandatory: true,
  },
  {
    id: 'aadhaar',
    name: 'Aadhaar Card',
    description:
      "Copy of student's Aadhaar card for identity verification and records.",
    mandatory: true,
  },
  {
    id: 'report-card',
    name: 'Report Card (Last 2 Years)',
    description:
      'Academic report cards of the previous two academic years from the last school attended.',
    mandatory: true,
  },
  {
    id: 'photos',
    name: '4 Passport Size Photos',
    description:
      'Recent passport-size colour photographs with white background (3.5 cm x 4.5 cm).',
    mandatory: true,
  },
  {
    id: 'address-proof',
    name: 'Address Proof',
    description:
      'Any government-issued address proof such as Aadhaar, Voter ID, Passport, or Utility Bill.',
    mandatory: true,
  },
  {
    id: 'caste-cert',
    name: 'Caste Certificate (if applicable)',
    description:
      'Caste certificate issued by the competent authority for SC/ST/OBC category students.',
    mandatory: false,
  },
  {
    id: 'medical-cert',
    name: 'Medical Fitness Certificate',
    description:
      'Medical fitness certificate from a registered medical practitioner certifying the student is fit for schooling.',
    mandatory: false,
  },
];

// ─── Admission Timeline ─────────────────────────────────────────────────────

export const admissionTimeline: AdmissionTimelineStep[] = [
  {
    step: 1,
    title: 'Online Registration',
    description:
      'Fill the online registration form with student and parent details. Pay the registration fee of Rs. 500.',
    icon: 'ClipboardList',
  },
  {
    step: 2,
    title: 'Document Submission',
    description:
      'Upload required documents online or submit physical copies at the admission office within 7 days of registration.',
    icon: 'FileText',
  },
  {
    step: 3,
    title: 'Entrance Test',
    description:
      'Appear for the entrance test at the school campus. Test covers English, Mathematics, and General Awareness.',
    icon: 'PenTool',
  },
  {
    step: 4,
    title: 'Personal Interview',
    description:
      'Shortlisted candidates along with parents are called for a personal interaction with the admission panel.',
    icon: 'Users',
  },
  {
    step: 5,
    title: 'Admission Approval',
    description:
      'Selected students receive an offer letter via email and SMS. Parents must confirm acceptance within 5 working days.',
    icon: 'CheckCircle',
  },
  {
    step: 6,
    title: 'Fee Payment & Enrollment',
    description:
      'Complete the fee payment (online/offline) and collect the admission kit, uniform details, and school ID card.',
    icon: 'CreditCard',
  },
];

// ─── Admission Fees ─────────────────────────────────────────────────────────

export const admissionFees = {
  registrationFee: 500,
  admissionFee: {
    nursery: 5000,
    primary: 8000,
    middle: 10000,
    secondary: 12000,
    srSecondary: 15000,
  },
  cautionDeposit: 5000,
} as const;

// ─── Applications ───────────────────────────────────────────────────────────

export const applications: ApplicationExtended[] = [
  {
    id: '1',
    applicationNo: 'DPA/2026/0001',
    studentName: 'Aarav Sharma',
    class: 'Class VI',
    parentName: 'Rajesh Sharma',
    parentPhone: '+91 98765-43210',
    parentEmail: 'rajesh.sharma@email.com',
    dob: '2015-03-12',
    gender: 'Male',
    previousSchool: "St. Xavier's School, Lucknow",
    stage: 'Enrolled',
    appliedDate: '2026-01-15',
    source: 'Website',
    entranceTestScore: 87,
    interviewRemarks: 'Excellent communication skills. Keen interest in science.',
    documents: [
      { name: 'Birth Certificate', submitted: true },
      { name: 'Transfer Certificate', submitted: true },
      { name: 'Aadhaar Card', submitted: true },
      { name: 'Report Card', submitted: true },
      { name: 'Passport Photos', submitted: true },
      { name: 'Address Proof', submitted: true },
    ],
  },
  {
    id: '2',
    applicationNo: 'DPA/2026/0002',
    studentName: 'Priya Gupta',
    class: 'Class IX',
    parentName: 'Anil Gupta',
    parentPhone: '+91 88776-54321',
    parentEmail: 'anil.gupta@email.com',
    dob: '2012-07-22',
    gender: 'Female',
    previousSchool: 'Army Public School, Lucknow',
    stage: 'Approved',
    appliedDate: '2026-01-20',
    source: 'Referral',
    entranceTestScore: 92,
    interviewRemarks: 'Outstanding academic record. Strong analytical thinking.',
    documents: [
      { name: 'Birth Certificate', submitted: true },
      { name: 'Transfer Certificate', submitted: true },
      { name: 'Aadhaar Card', submitted: true },
      { name: 'Report Card', submitted: true },
      { name: 'Passport Photos', submitted: true },
      { name: 'Address Proof', submitted: true },
    ],
  },
  {
    id: '3',
    applicationNo: 'DPA/2026/0003',
    studentName: 'Rohan Verma',
    class: 'Class I',
    parentName: 'Vikram Verma',
    parentPhone: '+91 99001-23456',
    parentEmail: 'vikram.verma@email.com',
    dob: '2020-11-05',
    gender: 'Male',
    previousSchool: 'Little Flower Kindergarten',
    stage: 'Interview',
    appliedDate: '2026-02-01',
    source: 'Walk-in',
    entranceTestScore: 74,
    documents: [
      { name: 'Birth Certificate', submitted: true },
      { name: 'Transfer Certificate', submitted: true },
      { name: 'Aadhaar Card', submitted: true },
      { name: 'Report Card', submitted: true },
      { name: 'Passport Photos', submitted: true },
      { name: 'Address Proof', submitted: false },
    ],
  },
  {
    id: '4',
    applicationNo: 'DPA/2026/0004',
    studentName: 'Ananya Singh',
    class: 'Class XI',
    parentName: 'Manoj Singh',
    parentPhone: '+91 77665-44332',
    parentEmail: 'manoj.singh@email.com',
    dob: '2010-09-18',
    gender: 'Female',
    previousSchool: 'Kendriya Vidyalaya, Lucknow',
    stage: 'Entrance Test',
    appliedDate: '2026-02-10',
    source: 'Website',
    documents: [
      { name: 'Birth Certificate', submitted: true },
      { name: 'Transfer Certificate', submitted: false },
      { name: 'Aadhaar Card', submitted: true },
      { name: 'Report Card', submitted: true },
      { name: 'Passport Photos', submitted: true },
      { name: 'Address Proof', submitted: true },
    ],
  },
  {
    id: '5',
    applicationNo: 'DPA/2026/0005',
    studentName: 'Kabir Patel',
    class: 'Nursery',
    parentName: 'Sanjay Patel',
    parentPhone: '+91 91234-56789',
    parentEmail: 'sanjay.patel@email.com',
    dob: '2022-04-25',
    gender: 'Male',
    previousSchool: 'N/A',
    stage: 'Document Verification',
    appliedDate: '2026-02-18',
    source: 'Newspaper Ad',
    documents: [
      { name: 'Birth Certificate', submitted: true },
      { name: 'Aadhaar Card', submitted: true },
      { name: 'Passport Photos', submitted: false },
      { name: 'Address Proof', submitted: true },
    ],
  },
  {
    id: '6',
    applicationNo: 'DPA/2026/0006',
    studentName: 'Diya Mehra',
    class: 'Class III',
    parentName: 'Amit Mehra',
    parentPhone: '+91 85432-10987',
    parentEmail: 'amit.mehra@email.com',
    dob: '2018-01-30',
    gender: 'Female',
    previousSchool: 'Modern Public School, Kanpur',
    stage: 'Application',
    appliedDate: '2026-03-01',
    source: 'Website',
    documents: [
      { name: 'Birth Certificate', submitted: true },
      { name: 'Transfer Certificate', submitted: false },
      { name: 'Aadhaar Card', submitted: false },
      { name: 'Report Card', submitted: false },
      { name: 'Passport Photos', submitted: false },
      { name: 'Address Proof', submitted: false },
    ],
  },
  {
    id: '7',
    applicationNo: 'DPA/2026/0007',
    studentName: 'Vivaan Joshi',
    class: 'Class VIII',
    parentName: 'Rakesh Joshi',
    parentPhone: '+91 99887-76655',
    parentEmail: 'rakesh.joshi@email.com',
    dob: '2013-06-14',
    gender: 'Male',
    previousSchool: 'DAV School, Lucknow',
    stage: 'Inquiry',
    appliedDate: '2026-03-10',
    source: 'Social Media',
    documents: [],
  },
  {
    id: '8',
    applicationNo: 'DPA/2026/0008',
    studentName: 'Ishita Reddy',
    class: 'LKG',
    parentName: 'Suresh Reddy',
    parentPhone: '+91 70098-76543',
    parentEmail: 'suresh.reddy@email.com',
    dob: '2022-08-09',
    gender: 'Female',
    previousSchool: 'N/A',
    stage: 'Approved',
    appliedDate: '2026-01-28',
    source: 'Referral',
    documents: [
      { name: 'Birth Certificate', submitted: true },
      { name: 'Aadhaar Card', submitted: true },
      { name: 'Passport Photos', submitted: true },
      { name: 'Address Proof', submitted: true },
    ],
  },
];

// ─── Status Lookup ──────────────────────────────────────────────────────────

export const statusLookup: Record<string, StatusLookup> = {
  'DPA/2026/0001': {
    applicationNo: 'DPA/2026/0001',
    studentName: 'Aarav Sharma',
    class: 'Class VI',
    currentStage: 'Enrolled',
    timeline: [
      { stage: 'Inquiry', date: '2026-01-10', status: 'completed', note: 'Online inquiry submitted.' },
      { stage: 'Application', date: '2026-01-15', status: 'completed', note: 'Application form completed and fee paid.' },
      { stage: 'Document Verification', date: '2026-01-22', status: 'completed', note: 'All documents verified successfully.' },
      { stage: 'Entrance Test', date: '2026-02-01', status: 'completed', note: 'Scored 87/100 in entrance test.' },
      { stage: 'Interview', date: '2026-02-10', status: 'completed', note: 'Interview cleared. Recommended for admission.' },
      { stage: 'Approved', date: '2026-02-15', status: 'completed', note: 'Admission offer letter sent.' },
      { stage: 'Enrolled', date: '2026-02-25', status: 'completed', note: 'Fee paid. Enrollment confirmed.' },
    ],
  },
  'DPA/2026/0002': {
    applicationNo: 'DPA/2026/0002',
    studentName: 'Priya Gupta',
    class: 'Class IX',
    currentStage: 'Approved',
    timeline: [
      { stage: 'Inquiry', date: '2026-01-12', status: 'completed' },
      { stage: 'Application', date: '2026-01-20', status: 'completed', note: 'Application received with all documents.' },
      { stage: 'Document Verification', date: '2026-01-28', status: 'completed', note: 'Documents verified.' },
      { stage: 'Entrance Test', date: '2026-02-05', status: 'completed', note: 'Scored 92/100. Top performer.' },
      { stage: 'Interview', date: '2026-02-14', status: 'completed', note: 'Excellent interview performance.' },
      { stage: 'Approved', date: '2026-02-20', status: 'current', note: 'Offer letter sent. Awaiting fee payment.' },
      { stage: 'Enrolled', date: '', status: 'pending' },
    ],
  },
  'DPA/2026/0003': {
    applicationNo: 'DPA/2026/0003',
    studentName: 'Rohan Verma',
    class: 'Class I',
    currentStage: 'Interview',
    timeline: [
      { stage: 'Inquiry', date: '2026-01-25', status: 'completed' },
      { stage: 'Application', date: '2026-02-01', status: 'completed', note: 'Walk-in application submitted.' },
      { stage: 'Document Verification', date: '2026-02-08', status: 'completed', note: 'Address proof pending; rest verified.' },
      { stage: 'Entrance Test', date: '2026-02-15', status: 'completed', note: 'Scored 74/100.' },
      { stage: 'Interview', date: '2026-03-01', status: 'current', note: 'Interview scheduled for March 5, 2026.' },
      { stage: 'Approved', date: '', status: 'pending' },
      { stage: 'Enrolled', date: '', status: 'pending' },
    ],
  },
  'DPA/2026/0004': {
    applicationNo: 'DPA/2026/0004',
    studentName: 'Ananya Singh',
    class: 'Class XI',
    currentStage: 'Entrance Test',
    timeline: [
      { stage: 'Inquiry', date: '2026-02-02', status: 'completed' },
      { stage: 'Application', date: '2026-02-10', status: 'completed' },
      { stage: 'Document Verification', date: '2026-02-18', status: 'completed', note: 'TC still pending from previous school.' },
      { stage: 'Entrance Test', date: '2026-03-05', status: 'current', note: 'Entrance test scheduled for March 10, 2026.' },
      { stage: 'Interview', date: '', status: 'pending' },
      { stage: 'Approved', date: '', status: 'pending' },
      { stage: 'Enrolled', date: '', status: 'pending' },
    ],
  },
  'DPA/2026/0005': {
    applicationNo: 'DPA/2026/0005',
    studentName: 'Kabir Patel',
    class: 'Nursery',
    currentStage: 'Document Verification',
    timeline: [
      { stage: 'Inquiry', date: '2026-02-10', status: 'completed' },
      { stage: 'Application', date: '2026-02-18', status: 'completed', note: 'Registration fee paid online.' },
      { stage: 'Document Verification', date: '2026-02-28', status: 'current', note: 'Passport photos not yet submitted.' },
      { stage: 'Interview', date: '', status: 'pending' },
      { stage: 'Approved', date: '', status: 'pending' },
      { stage: 'Enrolled', date: '', status: 'pending' },
    ],
  },
};
