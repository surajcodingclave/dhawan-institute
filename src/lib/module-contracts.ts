export const moduleFields: Record<string, string[]> = {
  students: ['students'], teachers: ['teachers'], families: ['families', 'policy'],
  academic: ['classes', 'subjects', 'grading', 'delays'], admissions: ['applications', 'inquiries', 'seats', 'eligibility'],
  assignments: ['assignments', 'submissions'], announcements: ['announcements'],
  attendance: ['monthlyStats', 'dailyRecords', 'studentAttendance', 'marks'], exams: ['examTypes', 'results'],
  fees: ['feeStructure', 'feeRecords', 'familyPayments', 'payments'], finance: ['expenses', 'payrollRuns'],
  leaves: ['staffLeaves', 'studentLeaves'], library: ['books', 'issuedBooks'],
  messages: ['messages', 'templates'], timetable: ['periods', 'timetables'], transport: ['routes'],
  'online-exams': ['exams', 'attempts'], 'online-classes': ['classes'], website: ['content'], settings: [],
};
export type DocumentData = Record<string, unknown>;
export type DataRow = Record<string, unknown>;
export function rows(data: DocumentData, key: string): DataRow[] { return (data[key] || []) as DataRow[]; }
export function emptyModule(module: string): DocumentData {
  return Object.fromEntries((moduleFields[module] || []).map((key) => [key, key === 'marks' ? {} : []]));
}
