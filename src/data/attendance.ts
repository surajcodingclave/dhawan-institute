export interface MonthlyStats {
  month: string;
  totalWorkingDays: number;
  avgAttendance: number;
}

export interface ClassAttendance {
  class: number;
  section: string;
  present: number;
  absent: number;
  total: number;
}

export interface DailyRecord {
  date: string;
  classWise: ClassAttendance[];
}

export interface StudentAttendance {
  studentId: string;
  studentName: string;
  class: number;
  section: string;
  totalPresent: number;
  totalAbsent: number;
  totalDays: number;
  percentage: number;
}

export const monthlyStats: MonthlyStats[] = [
  { month: 'April 2025', totalWorkingDays: 24, avgAttendance: 93.5 },
  { month: 'May 2025', totalWorkingDays: 22, avgAttendance: 91.2 },
  { month: 'June 2025', totalWorkingDays: 10, avgAttendance: 88.7 },
  { month: 'July 2025', totalWorkingDays: 25, avgAttendance: 94.1 },
  { month: 'August 2025', totalWorkingDays: 23, avgAttendance: 95.3 },
  { month: 'September 2025', totalWorkingDays: 24, avgAttendance: 94.8 },
  { month: 'October 2025', totalWorkingDays: 18, avgAttendance: 92.6 },
  { month: 'November 2025', totalWorkingDays: 23, avgAttendance: 93.9 },
  { month: 'December 2025', totalWorkingDays: 20, avgAttendance: 90.4 },
  { month: 'January 2026', totalWorkingDays: 24, avgAttendance: 94.2 },
  { month: 'February 2026', totalWorkingDays: 22, avgAttendance: 95.1 },
  { month: 'March 2026', totalWorkingDays: 25, avgAttendance: 93.8 },
];

export const dailyRecords: DailyRecord[] = [
  {
    date: '2026-03-31',
    classWise: [
      { class: 1, section: 'A', present: 38, absent: 4, total: 42 },
      { class: 2, section: 'A', present: 36, absent: 3, total: 39 },
      { class: 2, section: 'B', present: 35, absent: 5, total: 40 },
      { class: 3, section: 'A', present: 40, absent: 2, total: 42 },
      { class: 3, section: 'B', present: 37, absent: 4, total: 41 },
      { class: 4, section: 'A', present: 39, absent: 3, total: 42 },
      { class: 5, section: 'A', present: 41, absent: 2, total: 43 },
      { class: 5, section: 'B', present: 38, absent: 3, total: 41 },
      { class: 6, section: 'A', present: 42, absent: 3, total: 45 },
      { class: 7, section: 'A', present: 40, absent: 4, total: 44 },
      { class: 7, section: 'B', present: 39, absent: 2, total: 41 },
      { class: 8, section: 'A', present: 43, absent: 2, total: 45 },
      { class: 8, section: 'B', present: 38, absent: 5, total: 43 },
      { class: 9, section: 'A', present: 44, absent: 1, total: 45 },
      { class: 9, section: 'B', present: 41, absent: 3, total: 44 },
      { class: 10, section: 'A', present: 43, absent: 2, total: 45 },
      { class: 10, section: 'B', present: 40, absent: 4, total: 44 },
      { class: 11, section: 'A', present: 38, absent: 3, total: 41 },
      { class: 11, section: 'B', present: 36, absent: 4, total: 40 },
      { class: 12, section: 'A', present: 39, absent: 2, total: 41 },
    ],
  },
  {
    date: '2026-04-01',
    classWise: [
      { class: 1, section: 'A', present: 39, absent: 3, total: 42 },
      { class: 2, section: 'A', present: 37, absent: 2, total: 39 },
      { class: 2, section: 'B', present: 36, absent: 4, total: 40 },
      { class: 3, section: 'A', present: 41, absent: 1, total: 42 },
      { class: 3, section: 'B', present: 38, absent: 3, total: 41 },
      { class: 4, section: 'A', present: 40, absent: 2, total: 42 },
      { class: 5, section: 'A', present: 40, absent: 3, total: 43 },
      { class: 5, section: 'B', present: 39, absent: 2, total: 41 },
      { class: 6, section: 'A', present: 43, absent: 2, total: 45 },
      { class: 7, section: 'A', present: 41, absent: 3, total: 44 },
      { class: 7, section: 'B', present: 40, absent: 1, total: 41 },
      { class: 8, section: 'A', present: 42, absent: 3, total: 45 },
      { class: 8, section: 'B', present: 40, absent: 3, total: 43 },
      { class: 9, section: 'A', present: 43, absent: 2, total: 45 },
      { class: 9, section: 'B', present: 42, absent: 2, total: 44 },
      { class: 10, section: 'A', present: 44, absent: 1, total: 45 },
      { class: 10, section: 'B', present: 41, absent: 3, total: 44 },
      { class: 11, section: 'A', present: 39, absent: 2, total: 41 },
      { class: 11, section: 'B', present: 37, absent: 3, total: 40 },
      { class: 12, section: 'A', present: 40, absent: 1, total: 41 },
    ],
  },
  {
    date: '2026-04-02',
    classWise: [
      { class: 1, section: 'A', present: 37, absent: 5, total: 42 },
      { class: 2, section: 'A', present: 35, absent: 4, total: 39 },
      { class: 2, section: 'B', present: 37, absent: 3, total: 40 },
      { class: 3, section: 'A', present: 39, absent: 3, total: 42 },
      { class: 3, section: 'B', present: 36, absent: 5, total: 41 },
      { class: 4, section: 'A', present: 38, absent: 4, total: 42 },
      { class: 5, section: 'A', present: 42, absent: 1, total: 43 },
      { class: 5, section: 'B', present: 37, absent: 4, total: 41 },
      { class: 6, section: 'A', present: 41, absent: 4, total: 45 },
      { class: 7, section: 'A', present: 42, absent: 2, total: 44 },
      { class: 7, section: 'B', present: 38, absent: 3, total: 41 },
      { class: 8, section: 'A', present: 41, absent: 4, total: 45 },
      { class: 8, section: 'B', present: 39, absent: 4, total: 43 },
      { class: 9, section: 'A', present: 42, absent: 3, total: 45 },
      { class: 9, section: 'B', present: 40, absent: 4, total: 44 },
      { class: 10, section: 'A', present: 42, absent: 3, total: 45 },
      { class: 10, section: 'B', present: 42, absent: 2, total: 44 },
      { class: 11, section: 'A', present: 37, absent: 4, total: 41 },
      { class: 11, section: 'B', present: 35, absent: 5, total: 40 },
      { class: 12, section: 'A', present: 38, absent: 3, total: 41 },
    ],
  },
];

export const studentAttendance: StudentAttendance[] = [
  { studentId: 'STU001', studentName: 'Aarav Sharma', class: 10, section: 'A', totalPresent: 228, totalAbsent: 12, totalDays: 240, percentage: 95.0 },
  { studentId: 'STU002', studentName: 'Ananya Verma', class: 10, section: 'A', totalPresent: 232, totalAbsent: 8, totalDays: 240, percentage: 96.7 },
  { studentId: 'STU003', studentName: 'Vivaan Gupta', class: 10, section: 'A', totalPresent: 218, totalAbsent: 22, totalDays: 240, percentage: 90.8 },
  { studentId: 'STU004', studentName: 'Ishita Singh', class: 10, section: 'B', totalPresent: 225, totalAbsent: 15, totalDays: 240, percentage: 93.8 },
  { studentId: 'STU005', studentName: 'Arjun Mishra', class: 10, section: 'B', totalPresent: 210, totalAbsent: 30, totalDays: 240, percentage: 87.5 },
  { studentId: 'STU006', studentName: 'Diya Pandey', class: 9, section: 'A', totalPresent: 234, totalAbsent: 6, totalDays: 240, percentage: 97.5 },
  { studentId: 'STU007', studentName: 'Reyansh Tripathi', class: 9, section: 'A', totalPresent: 221, totalAbsent: 19, totalDays: 240, percentage: 92.1 },
  { studentId: 'STU008', studentName: 'Saanvi Agarwal', class: 9, section: 'B', totalPresent: 226, totalAbsent: 14, totalDays: 240, percentage: 94.2 },
  { studentId: 'STU009', studentName: 'Mohammed Zaid Khan', class: 8, section: 'A', totalPresent: 230, totalAbsent: 10, totalDays: 240, percentage: 95.8 },
  { studentId: 'STU010', studentName: 'Priya Yadav', class: 8, section: 'A', totalPresent: 215, totalAbsent: 25, totalDays: 240, percentage: 89.6 },
  { studentId: 'STU011', studentName: 'Kabir Saxena', class: 8, section: 'B', totalPresent: 224, totalAbsent: 16, totalDays: 240, percentage: 93.3 },
  { studentId: 'STU012', studentName: 'Anika Rastogi', class: 7, section: 'A', totalPresent: 233, totalAbsent: 7, totalDays: 240, percentage: 97.1 },
  { studentId: 'STU013', studentName: 'Rudra Tiwari', class: 7, section: 'A', totalPresent: 220, totalAbsent: 20, totalDays: 240, percentage: 91.7 },
  { studentId: 'STU014', studentName: 'Myra Srivastava', class: 7, section: 'B', totalPresent: 227, totalAbsent: 13, totalDays: 240, percentage: 94.6 },
  { studentId: 'STU015', studentName: 'Advait Dubey', class: 6, section: 'A', totalPresent: 231, totalAbsent: 9, totalDays: 240, percentage: 96.3 },
  { studentId: 'STU016', studentName: 'Siya Bajpai', class: 6, section: 'A', totalPresent: 219, totalAbsent: 21, totalDays: 240, percentage: 91.3 },
  { studentId: 'STU017', studentName: 'Vihaan Chauhan', class: 5, section: 'A', totalPresent: 229, totalAbsent: 11, totalDays: 240, percentage: 95.4 },
  { studentId: 'STU018', studentName: 'Navya Awasthi', class: 5, section: 'B', totalPresent: 235, totalAbsent: 5, totalDays: 240, percentage: 97.9 },
  { studentId: 'STU019', studentName: 'Ayaan Rizvi', class: 4, section: 'A', totalPresent: 222, totalAbsent: 18, totalDays: 240, percentage: 92.5 },
  { studentId: 'STU020', studentName: 'Kiara Mehrotra', class: 4, section: 'A', totalPresent: 228, totalAbsent: 12, totalDays: 240, percentage: 95.0 },
  { studentId: 'STU021', studentName: 'Arnav Dwivedi', class: 3, section: 'A', totalPresent: 230, totalAbsent: 10, totalDays: 240, percentage: 95.8 },
  { studentId: 'STU022', studentName: 'Aadhya Kulshreshtha', class: 3, section: 'B', totalPresent: 216, totalAbsent: 24, totalDays: 240, percentage: 90.0 },
  { studentId: 'STU023', studentName: 'Dhruv Nigam', class: 12, section: 'A', totalPresent: 225, totalAbsent: 15, totalDays: 240, percentage: 93.8 },
  { studentId: 'STU024', studentName: 'Riya Kapoor', class: 12, section: 'A', totalPresent: 236, totalAbsent: 4, totalDays: 240, percentage: 98.3 },
  { studentId: 'STU025', studentName: 'Shaurya Patel', class: 11, section: 'A', totalPresent: 217, totalAbsent: 23, totalDays: 240, percentage: 90.4 },
  { studentId: 'STU026', studentName: 'Aditi Jaiswal', class: 11, section: 'B', totalPresent: 223, totalAbsent: 17, totalDays: 240, percentage: 92.9 },
  { studentId: 'STU027', studentName: 'Ritvik Chaturvedi', class: 2, section: 'A', totalPresent: 232, totalAbsent: 8, totalDays: 240, percentage: 96.7 },
  { studentId: 'STU028', studentName: 'Anvi Shukla', class: 2, section: 'B', totalPresent: 226, totalAbsent: 14, totalDays: 240, percentage: 94.2 },
  { studentId: 'STU029', studentName: 'Krishna Maurya', class: 1, section: 'A', totalPresent: 220, totalAbsent: 20, totalDays: 240, percentage: 91.7 },
  { studentId: 'STU030', studentName: 'Sara Ahmad', class: 1, section: 'A', totalPresent: 229, totalAbsent: 11, totalDays: 240, percentage: 95.4 },
];
