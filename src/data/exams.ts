export interface ExamType {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'Upcoming' | 'Ongoing' | 'Completed';
}

export interface SubjectResult {
  name: string;
  maxMarks: number;
  obtainedMarks: number;
  grade: string;
}

export interface ExamResult {
  studentId: string;
  studentName: string;
  class: number;
  section: string;
  examId: string;
  subjects: SubjectResult[];
  totalMarks: number;
  obtainedTotal: number;
  percentage: number;
  rank: number;
  grade: string;
}

export const examTypes: ExamType[] = [
  { id: 'EXAM001', name: 'Unit Test 1', startDate: '2025-07-14', endDate: '2025-07-18', status: 'Completed' },
  { id: 'EXAM002', name: 'Unit Test 2', startDate: '2025-09-15', endDate: '2025-09-19', status: 'Completed' },
  { id: 'EXAM003', name: 'Half Yearly', startDate: '2025-10-20', endDate: '2025-11-05', status: 'Completed' },
  { id: 'EXAM004', name: 'Unit Test 3', startDate: '2026-01-12', endDate: '2026-01-16', status: 'Completed' },
  { id: 'EXAM005', name: 'Unit Test 4', startDate: '2026-02-16', endDate: '2026-02-20', status: 'Completed' },
  { id: 'EXAM006', name: 'Pre-Board', startDate: '2026-02-25', endDate: '2026-03-08', status: 'Completed' },
  { id: 'EXAM007', name: 'Annual Examination', startDate: '2026-03-15', endDate: '2026-03-28', status: 'Completed' },
];

export const results: ExamResult[] = [
  {
    studentId: 'STU001', studentName: 'Aarav Sharma', class: 10, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 82, grade: 'A' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 78, grade: 'B+' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 91, grade: 'A+' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 85, grade: 'A' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 76, grade: 'B+' },
    ],
    totalMarks: 500, obtainedTotal: 412, percentage: 82.4, rank: 3, grade: 'A',
  },
  {
    studentId: 'STU002', studentName: 'Ananya Verma', class: 10, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 92, grade: 'A+' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 88, grade: 'A' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 95, grade: 'A+' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 90, grade: 'A+' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 87, grade: 'A' },
    ],
    totalMarks: 500, obtainedTotal: 452, percentage: 90.4, rank: 1, grade: 'A+',
  },
  {
    studentId: 'STU003', studentName: 'Vivaan Gupta', class: 10, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 74, grade: 'B+' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 69, grade: 'B' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 88, grade: 'A' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 79, grade: 'B+' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 72, grade: 'B+' },
    ],
    totalMarks: 500, obtainedTotal: 382, percentage: 76.4, rank: 5, grade: 'B+',
  },
  {
    studentId: 'STU004', studentName: 'Ishita Singh', class: 10, section: 'B', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 88, grade: 'A' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 84, grade: 'A' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 78, grade: 'B+' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 92, grade: 'A+' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 89, grade: 'A' },
    ],
    totalMarks: 500, obtainedTotal: 431, percentage: 86.2, rank: 2, grade: 'A',
  },
  {
    studentId: 'STU005', studentName: 'Arjun Mishra', class: 10, section: 'B', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 65, grade: 'B' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 58, grade: 'C+' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 72, grade: 'B+' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 68, grade: 'B' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 61, grade: 'B' },
    ],
    totalMarks: 500, obtainedTotal: 324, percentage: 64.8, rank: 8, grade: 'B',
  },
  {
    studentId: 'STU006', studentName: 'Diya Pandey', class: 9, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 90, grade: 'A+' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 86, grade: 'A' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 82, grade: 'A' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 88, grade: 'A' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 91, grade: 'A+' },
    ],
    totalMarks: 500, obtainedTotal: 437, percentage: 87.4, rank: 1, grade: 'A',
  },
  {
    studentId: 'STU007', studentName: 'Reyansh Tripathi', class: 9, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 71, grade: 'B+' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 75, grade: 'B+' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 68, grade: 'B' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 73, grade: 'B+' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 79, grade: 'B+' },
    ],
    totalMarks: 500, obtainedTotal: 366, percentage: 73.2, rank: 4, grade: 'B+',
  },
  {
    studentId: 'STU023', studentName: 'Dhruv Nigam', class: 12, section: 'A', examId: 'EXAM006',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 79, grade: 'B+' },
      { name: 'Physics', maxMarks: 100, obtainedMarks: 85, grade: 'A' },
      { name: 'Chemistry', maxMarks: 100, obtainedMarks: 78, grade: 'B+' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 92, grade: 'A+' },
      { name: 'Computer Science', maxMarks: 100, obtainedMarks: 88, grade: 'A' },
    ],
    totalMarks: 500, obtainedTotal: 422, percentage: 84.4, rank: 2, grade: 'A',
  },
  {
    studentId: 'STU024', studentName: 'Riya Kapoor', class: 12, section: 'A', examId: 'EXAM006',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 94, grade: 'A+' },
      { name: 'Physics', maxMarks: 100, obtainedMarks: 88, grade: 'A' },
      { name: 'Chemistry', maxMarks: 100, obtainedMarks: 91, grade: 'A+' },
      { name: 'Biology', maxMarks: 100, obtainedMarks: 96, grade: 'A+' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 89, grade: 'A' },
    ],
    totalMarks: 500, obtainedTotal: 458, percentage: 91.6, rank: 1, grade: 'A+',
  },
  {
    studentId: 'STU025', studentName: 'Shaurya Patel', class: 11, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 76, grade: 'B+' },
      { name: 'Physics', maxMarks: 100, obtainedMarks: 70, grade: 'B+' },
      { name: 'Chemistry', maxMarks: 100, obtainedMarks: 65, grade: 'B' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 82, grade: 'A' },
      { name: 'Computer Science', maxMarks: 100, obtainedMarks: 78, grade: 'B+' },
    ],
    totalMarks: 500, obtainedTotal: 371, percentage: 74.2, rank: 3, grade: 'B+',
  },
  {
    studentId: 'STU009', studentName: 'Mohammed Zaid Khan', class: 8, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 81, grade: 'A' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 77, grade: 'B+' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 84, grade: 'A' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 79, grade: 'B+' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 83, grade: 'A' },
    ],
    totalMarks: 500, obtainedTotal: 404, percentage: 80.8, rank: 1, grade: 'A',
  },
  {
    studentId: 'STU012', studentName: 'Anika Rastogi', class: 7, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 93, grade: 'A+' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 89, grade: 'A' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 87, grade: 'A' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 91, grade: 'A+' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 85, grade: 'A' },
    ],
    totalMarks: 500, obtainedTotal: 445, percentage: 89.0, rank: 1, grade: 'A',
  },
  {
    studentId: 'STU015', studentName: 'Advait Dubey', class: 6, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 85, grade: 'A' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 80, grade: 'A' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 90, grade: 'A+' },
      { name: 'Science', maxMarks: 100, obtainedMarks: 82, grade: 'A' },
      { name: 'Social Science', maxMarks: 100, obtainedMarks: 78, grade: 'B+' },
    ],
    totalMarks: 500, obtainedTotal: 415, percentage: 83.0, rank: 2, grade: 'A',
  },
  {
    studentId: 'STU017', studentName: 'Vihaan Chauhan', class: 5, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 78, grade: 'B+' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 82, grade: 'A' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 75, grade: 'B+' },
      { name: 'EVS', maxMarks: 100, obtainedMarks: 80, grade: 'A' },
      { name: 'Computer', maxMarks: 100, obtainedMarks: 85, grade: 'A' },
    ],
    totalMarks: 500, obtainedTotal: 400, percentage: 80.0, rank: 2, grade: 'A',
  },
  {
    studentId: 'STU019', studentName: 'Ayaan Rizvi', class: 4, section: 'A', examId: 'EXAM003',
    subjects: [
      { name: 'English', maxMarks: 100, obtainedMarks: 88, grade: 'A' },
      { name: 'Hindi', maxMarks: 100, obtainedMarks: 74, grade: 'B+' },
      { name: 'Mathematics', maxMarks: 100, obtainedMarks: 92, grade: 'A+' },
      { name: 'EVS', maxMarks: 100, obtainedMarks: 86, grade: 'A' },
      { name: 'Computer', maxMarks: 100, obtainedMarks: 90, grade: 'A+' },
    ],
    totalMarks: 500, obtainedTotal: 430, percentage: 86.0, rank: 1, grade: 'A',
  },
];
