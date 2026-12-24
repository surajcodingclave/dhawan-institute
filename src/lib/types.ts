export type UserRole =
  | 'super-admin'
  | 'admin'
  | 'teacher'
  | 'accountant'
  | 'student'
  | 'parent'
  | 'librarian';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  designation?: string;
  studentId?: string;
  familyId?: string;
  teacherId?: string;
}
