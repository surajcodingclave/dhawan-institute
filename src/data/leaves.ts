export interface StaffLeave {
  id: string;
  applicantId: string;
  applicantName: string;
  type: 'Casual Leave' | 'Sick Leave' | 'Earned Leave';
  from: string;
  to: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedOn: string;
  hodStatus: 'Pending' | 'Approved' | 'Rejected';
  hodDate: string;
  principalStatus: 'Pending' | 'Approved' | 'Rejected';
  principalDate: string;
}

export interface StudentLeave {
  id: string;
  studentId: string;
  studentName: string;
  fromDate: string;
  toDate: string;
  days: number;
  type: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedOn: string;
  approvedBy: string;
}

export const staffLeaves: StaffLeave[] = [
  {
    id: 'SLV001',
    applicantId: 'USR003',
    applicantName: 'Anita Verma',
    type: 'Casual Leave',
    from: '2026-03-10',
    to: '2026-03-11',
    days: 2,
    reason: 'Family function at native place',
    status: 'Approved',
    appliedOn: '2026-03-05',
    hodStatus: 'Approved',
    hodDate: '2026-03-06',
    principalStatus: 'Approved',
    principalDate: '2026-03-06',
  },
  {
    id: 'SLV002',
    applicantId: 'USR003',
    applicantName: 'Anita Verma',
    type: 'Sick Leave',
    from: '2026-02-15',
    to: '2026-02-18',
    days: 4,
    reason: 'Viral fever and doctor advised rest',
    status: 'Approved',
    appliedOn: '2026-02-15',
    hodStatus: 'Approved',
    hodDate: '2026-02-15',
    principalStatus: 'Approved',
    principalDate: '2026-02-16',
  },
];

export const studentLeaves: StudentLeave[] = [
  {
    id: 'LV001',
    studentId: 'STU001',
    studentName: 'Aarav Sharma',
    fromDate: '2026-03-10',
    toDate: '2026-03-11',
    days: 2,
    type: 'Sick Leave',
    reason: 'Fever and cold. Doctor advised rest for two days.',
    status: 'Approved',
    appliedOn: '2026-03-09',
    approvedBy: 'Shri Devendra Nath Mishra',
  },
  {
    id: 'LV002',
    studentId: 'STU001',
    studentName: 'Aarav Sharma',
    fromDate: '2026-02-15',
    toDate: '2026-02-15',
    days: 1,
    type: 'Family Function',
    reason: 'Family wedding ceremony. Request for one day leave.',
    status: 'Approved',
    appliedOn: '2026-02-12',
    approvedBy: 'Shri Devendra Nath Mishra',
  },
  {
    id: 'LV003',
    studentId: 'STU001',
    studentName: 'Aarav Sharma',
    fromDate: '2026-01-20',
    toDate: '2026-01-22',
    days: 3,
    type: 'Personal',
    reason: 'Family outstation travel.',
    status: 'Rejected',
    appliedOn: '2026-01-18',
    approvedBy: 'Shri Devendra Nath Mishra',
  },
];
