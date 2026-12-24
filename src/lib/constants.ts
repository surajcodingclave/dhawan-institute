export const APP_NAME = 'EduClave';
export const APP_TAGLINE = 'IIT-JEE Preparation & Coaching Management System';
export const COMPANY_NAME = 'CodingClave';
export const COMPANY_URL = 'https://codingclave.com';
export const PRODUCT_URL = 'https://codingclave.com';
export const SCHOOL_NAME = 'Dhawan Institute';
export const SCHOOL_ADDRESS = 'Dhawan Institute Coaching Centre';
export const SCHOOL_PHONE = '+91 00000-00000';
export const SCHOOL_EMAIL = 'info@dhawaninstitute.in';
export const ACADEMIC_YEAR = '2025-26';
export const BOARD = 'IIT-JEE';
export const AFFILIATION_NO = 'JEE-COACHING';

export const ROLE_LABELS: Record<string, string> = {
  'super-admin': 'Super Administrator',
  'admin': 'Institute Admin / Director',
  'teacher': 'Faculty',
  'accountant': 'Accountant',
  'student': 'Aspirant',
  'parent': 'Parent / Guardian',
  'librarian': 'Study Material Manager',
};

export const ROLE_COLORS: Record<string, string> = {
  'super-admin': 'bg-purple-600',
  'admin': 'bg-blue-600',
  'teacher': 'bg-green-600',
  'accountant': 'bg-amber-600',
  'student': 'bg-cyan-600',
  'parent': 'bg-rose-600',
  'librarian': 'bg-teal-600',
};

export const PORTAL_ACCOUNTS = [
  { role: 'super-admin', email: 'admin@dhawaninstitute.in', password: 'Dhawan@2026', label: 'Institute Admin', icon: 'Shield', color: 'purple' },
  { role: 'admin', email: 'director@dhawaninstitute.in', password: 'Dhawan@2026', label: 'Director / Admin', icon: 'Crown', color: 'blue' },
  { role: 'teacher', email: 'faculty@dhawaninstitute.in', password: 'Dhawan@2026', label: 'Faculty', icon: 'GraduationCap', color: 'green' },
  { role: 'accountant', email: 'accounts@dhawaninstitute.in', password: 'Dhawan@2026', label: 'Accounts', icon: 'Calculator', color: 'amber' },
  { role: 'student', email: 'aspirant@dhawaninstitute.in', password: 'Dhawan@2026', label: 'Aspirant', icon: 'BookOpen', color: 'cyan' },
  { role: 'parent', email: 'parent@dhawaninstitute.in', password: 'Dhawan@2026', label: 'Parent / Guardian', icon: 'Users', color: 'rose' },
  { role: 'librarian', email: 'materials@dhawaninstitute.in', password: 'Dhawan@2026', label: 'Study Material', icon: 'Library', color: 'teal' },
];

