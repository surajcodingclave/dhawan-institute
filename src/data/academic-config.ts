export interface AcademicClass {
  /** Total batch/course fee in INR. */
  fee?: number;
  subjects?: string[];
  id: string;
  name: string;
  classNumber: number;
  sections: string[];
  startDate?: string;
  endDate?: string;
  schedule?: BatchSubjectSchedule[];
  temporaryTiming?: {
    from: string;
    to: string;
    schedule: BatchSubjectSchedule[];
  };
  dayOverrides?: { date: string; schedule: BatchSubjectSchedule[] }[];
}

export interface BatchSubjectSchedule {
  subject: string;
  teacherId?: string;
  teacherName?: string;
  startTime: string;
  endTime: string;
  days: string[];
}

export interface AcademicSubject {
  id: string;
  name: string;
  code: string;
  type: 'Core' | 'Elective';
  classes: string;
}

export interface GradeBand {
  id: string;
  grade: string;
  range: string;
  gp: number;
  remark: string;
}

export const academicClasses: AcademicClass[] = Array.from({ length: 12 }, (_, i) => ({
  id: `CLS${String(i + 1).padStart(3, '0')}`,
  name: `Class ${i + 1}`,
  classNumber: i + 1,
  sections: i + 1 >= 6 && i + 1 <= 10 ? ['A', 'B', 'C'] : ['A', 'B'],
}));

export const academicSubjects: AcademicSubject[] = [
  { id: 'SUB001', name: 'Mathematics', code: 'MATH', type: 'Core', classes: '1-12' },
  { id: 'SUB002', name: 'English', code: 'ENG', type: 'Core', classes: '1-12' },
  { id: 'SUB003', name: 'Hindi', code: 'HIN', type: 'Core', classes: '1-12' },
  { id: 'SUB004', name: 'Science', code: 'SCI', type: 'Core', classes: '1-10' },
  { id: 'SUB005', name: 'Social Science', code: 'SST', type: 'Core', classes: '3-10' },
  { id: 'SUB006', name: 'Physics', code: 'PHY', type: 'Core', classes: '11-12' },
  { id: 'SUB007', name: 'Chemistry', code: 'CHE', type: 'Core', classes: '11-12' },
  { id: 'SUB008', name: 'Biology', code: 'BIO', type: 'Elective', classes: '11-12' },
  { id: 'SUB009', name: 'Computer Science', code: 'CS', type: 'Elective', classes: '6-12' },
  { id: 'SUB010', name: 'Physical Education', code: 'PE', type: 'Core', classes: '1-12' },
  { id: 'SUB011', name: 'Sanskrit', code: 'SKT', type: 'Elective', classes: '6-10' },
  { id: 'SUB012', name: 'Fine Arts', code: 'ART', type: 'Elective', classes: '1-10' },
  { id: 'SUB013', name: 'Music', code: 'MUS', type: 'Elective', classes: '1-8' },
  { id: 'SUB014', name: 'Economics', code: 'ECO', type: 'Elective', classes: '11-12' },
  { id: 'SUB015', name: 'Political Science', code: 'POL', type: 'Elective', classes: '11-12' },
];

export const gradingScale: GradeBand[] = [
  { id: 'GRD001', grade: 'A1', range: '91-100', gp: 10, remark: 'Outstanding' },
  { id: 'GRD002', grade: 'A2', range: '81-90', gp: 9, remark: 'Excellent' },
  { id: 'GRD003', grade: 'B1', range: '71-80', gp: 8, remark: 'Very Good' },
  { id: 'GRD004', grade: 'B2', range: '61-70', gp: 7, remark: 'Good' },
  { id: 'GRD005', grade: 'C1', range: '51-60', gp: 6, remark: 'Above Average' },
  { id: 'GRD006', grade: 'C2', range: '41-50', gp: 5, remark: 'Average' },
  { id: 'GRD007', grade: 'D', range: '33-40', gp: 4, remark: 'Below Average' },
  { id: 'GRD008', grade: 'E', range: '0-32', gp: 0, remark: 'Needs Improvement' },
];
