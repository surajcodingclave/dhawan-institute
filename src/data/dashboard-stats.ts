export interface SuperAdminStats {
  totalSchools: number;
  totalStudents: number;
  totalStaff: number;
  systemHealth: string;
  activeUsers: number;
  storageUsed: string;
}

export interface AdminStats {
  totalStudents: number;
  totalTeachers: number;
  totalRevenue: string;
  pendingFees: string;
  avgAttendance: number;
  newAdmissions: number;
}

export interface MonthlyRevenue {
  month: string;
  amount: number;
}

export interface ClassStrength {
  class: number;
  boys: number;
  girls: number;
  total: number;
}

export interface RecentActivity {
  action: string;
  user: string;
  time: string;
  type: 'admission' | 'fee' | 'attendance' | 'exam' | 'announcement' | 'staff';
}

export const superAdminStats: SuperAdminStats = {
  totalSchools: 3,
  totalStudents: 4280,
  totalStaff: 385,
  systemHealth: '99.8%',
  activeUsers: 1247,
  storageUsed: '142 GB / 500 GB',
};

export const adminStats: AdminStats = {
  totalStudents: 1547,
  totalTeachers: 128,
  totalRevenue: '45,20,000',
  pendingFees: '12,30,000',
  avgAttendance: 94.2,
  newAdmissions: 42,
};

export const monthlyRevenue: MonthlyRevenue[] = [
  { month: 'Apr 2025', amount: 3850000 },
  { month: 'May 2025', amount: 1240000 },
  { month: 'Jun 2025', amount: 980000 },
  { month: 'Jul 2025', amount: 4120000 },
  { month: 'Aug 2025', amount: 1580000 },
  { month: 'Sep 2025', amount: 1120000 },
  { month: 'Oct 2025', amount: 4350000 },
  { month: 'Nov 2025', amount: 1450000 },
  { month: 'Dec 2025', amount: 1280000 },
  { month: 'Jan 2026', amount: 4520000 },
  { month: 'Feb 2026', amount: 1650000 },
  { month: 'Mar 2026', amount: 1380000 },
];

export const classWiseStrength: ClassStrength[] = [
  { class: 1, boys: 45, girls: 39, total: 84 },
  { class: 2, boys: 42, girls: 37, total: 79 },
  { class: 3, boys: 48, girls: 35, total: 83 },
  { class: 4, boys: 44, girls: 40, total: 84 },
  { class: 5, boys: 46, girls: 38, total: 84 },
  { class: 6, boys: 50, girls: 40, total: 90 },
  { class: 7, boys: 47, girls: 38, total: 85 },
  { class: 8, boys: 49, girls: 39, total: 88 },
  { class: 9, boys: 52, girls: 37, total: 89 },
  { class: 10, boys: 50, girls: 39, total: 89 },
  { class: 11, boys: 45, girls: 36, total: 81 },
  { class: 12, boys: 43, girls: 38, total: 81 },
];

export const recentActivities: RecentActivity[] = [
  { action: 'New admission registered for Class 3-A', user: 'Mrs. Meenakshi Verma', time: '10 minutes ago', type: 'admission' },
  { action: 'Fee payment of Rs. 16,750 received from Aarav Sharma (X-A)', user: 'Fee Counter', time: '25 minutes ago', type: 'fee' },
  { action: 'Attendance marked for Class 10-A (43/45 present)', user: 'Dr. Raghunath Prasad', time: '1 hour ago', type: 'attendance' },
  { action: 'Half Yearly exam results uploaded for Class 9', user: 'Smt. Anupama Shukla', time: '2 hours ago', type: 'exam' },
  { action: 'Annual Day announcement published for all', user: 'Admin Office', time: '3 hours ago', type: 'announcement' },
  { action: 'Fee payment of Rs. 18,625 received from Shaurya Patel (XI-A)', user: 'Fee Counter', time: '3 hours ago', type: 'fee' },
  { action: 'Leave application approved for Smt. Sunita Devi', user: 'Principal Office', time: '4 hours ago', type: 'staff' },
  { action: 'Transport route updated - Chinhat diversion added', user: 'Transport Dept.', time: '5 hours ago', type: 'announcement' },
  { action: 'Attendance marked for Class 12-A (40/41 present)', user: 'Shri Devendra Nath Mishra', time: '5 hours ago', type: 'attendance' },
  { action: 'New admission enquiry received for Class 6', user: 'Reception', time: '6 hours ago', type: 'admission' },
  { action: 'Fee reminder SMS sent to 23 parents with pending dues', user: 'System', time: '1 day ago', type: 'fee' },
  { action: 'Library books issued to 8 students of Class 7', user: 'Library', time: '1 day ago', type: 'announcement' },
  { action: 'PTM schedule updated for 5th April', user: 'Admin Office', time: '1 day ago', type: 'announcement' },
  { action: 'Salary processed for March 2026 - 128 teachers', user: 'Accounts Dept.', time: '2 days ago', type: 'staff' },
  { action: 'Unit Test 4 results published for Classes 6-8', user: 'Exam Cell', time: '2 days ago', type: 'exam' },
];
