import type { UserRole } from '@/lib/types';

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar: string;
  designation?: string;
  status: 'Active' | 'Inactive';
  lastLogin: string;
  studentId?: string;
  familyId?: string;
  teacherId?: string;
}

const DEFAULT_PASSWORD = 'Dhawan@2026';

export const portalUsers: PortalUser[] = [
  {
    id: 'USR001',
    name: 'Dhawan Institute Admin',
    email: 'admin@dhawaninstitute.in',
    password: DEFAULT_PASSWORD,
    role: 'super-admin',
    avatar: '/images/avatars/super-admin.jpg',
    designation: 'Super Administrator',
    status: 'Active',
    lastLogin: '2026-04-03',
  },
  {
    id: 'USR002',
    name: 'Institute Director',
    email: 'director@dhawaninstitute.in',
    password: DEFAULT_PASSWORD,
    role: 'admin',
    avatar: '/images/avatars/admin.jpg',
    designation: 'Principal',
    status: 'Active',
    lastLogin: '2026-04-03',
  },
  {
    id: 'USR003',
    name: 'JEE Faculty',
    email: 'faculty@dhawaninstitute.in',
    password: DEFAULT_PASSWORD,
    role: 'teacher',
    avatar: '/images/avatars/teacher.jpg',
    designation: 'IIT-JEE Faculty',
    status: 'Active',
    lastLogin: '2026-04-03',
    teacherId: 'TCH001',
  },
  {
    id: 'USR004',
    name: 'Institute Accounts',
    email: 'accounts@dhawaninstitute.in',
    password: DEFAULT_PASSWORD,
    role: 'accountant',
    avatar: '/images/avatars/accountant.jpg',
    designation: 'Chief Accountant',
    status: 'Active',
    lastLogin: '2026-04-03',
  },
  {
    id: 'USR005',
    name: 'JEE Aspirant',
    email: 'aspirant@dhawaninstitute.in',
    password: DEFAULT_PASSWORD,
    role: 'student',
    avatar: '/images/avatars/student.jpg',
    designation: 'JEE Batch | Roll No. 1',
    status: 'Active',
    lastLogin: '2026-04-01',
    studentId: 'STU001',
    familyId: 'FAM001',
  },
  {
    id: 'USR006',
    name: 'Parent / Guardian',
    email: 'parent@dhawaninstitute.in',
    password: DEFAULT_PASSWORD,
    role: 'parent',
    avatar: '/images/avatars/parent.jpg',
    designation: 'Guardian of JEE Aspirant',
    status: 'Active',
    lastLogin: '2026-04-03',
    familyId: 'FAM001',
  },
  {
    id: 'USR007',
    name: 'Study Material Manager',
    email: 'materials@dhawaninstitute.in',
    password: DEFAULT_PASSWORD,
    role: 'librarian',
    avatar: '/images/avatars/librarian.jpg',
    designation: 'Study Material & Library',
    status: 'Active',
    lastLogin: '2026-04-02',
  },
  {
    id: 'USR008',
    name: 'Dr. Raghunath Prasad',
    email: 'physics@dhawaninstitute.in',
    password: DEFAULT_PASSWORD,
    role: 'teacher',
    avatar: '/images/teachers/teacher-1.jpg',
    designation: 'Physics Faculty',
    status: 'Active',
    lastLogin: '2026-04-03',
    teacherId: 'TCH001',
  },
  {
    id: 'USR009',
    name: 'Smt. Anupama Shukla',
    email: 'chemistry@dhawaninstitute.in',
    password: DEFAULT_PASSWORD,
    role: 'teacher',
    avatar: '/images/teachers/teacher-2.jpg',
    designation: 'Chemistry Faculty',
    status: 'Active',
    lastLogin: '2026-04-02',
    teacherId: 'TCH002',
  },
  {
    id: 'USR010',
    name: 'Smt. Sunita Devi',
    email: 'maths@dhawaninstitute.in',
    password: DEFAULT_PASSWORD,
    role: 'teacher',
    avatar: '/images/teachers/teacher-6.jpg',
    designation: 'Mathematics Faculty',
    status: 'Inactive',
    lastLogin: '2026-03-15',
    teacherId: 'TCH006',
  },
];
