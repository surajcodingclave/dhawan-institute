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

/** Shared test password for login-page role shortcuts (min 12 chars). */
export const DEMO_PASSWORD = 'DemoLogin@2026';

export const PORTAL_ACCOUNTS = [
  { role: 'super-admin', email: 'superadmin@dhawaninstitute.com', password: DEMO_PASSWORD, label: 'Super Admin' },
  { role: 'admin', email: 'admin@dhawaninstitute.com', password: DEMO_PASSWORD, label: 'Admin' },
  { role: 'student', email: 'student@dhawaninstitute.com', password: DEMO_PASSWORD, label: 'Student' },
  { role: 'parent', email: 'parent@dhawaninstitute.com', password: DEMO_PASSWORD, label: 'Parent' },
  { role: 'teacher', email: 'teacher@dhawaninstitute.com', password: DEMO_PASSWORD, label: 'Teacher' },
];

