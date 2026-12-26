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
  totalSchools: 0,
  totalStudents: 0,
  totalStaff: 0,
  systemHealth: 'Not measured',
  activeUsers: 1,
  storageUsed: 'Not measured',
};

export const adminStats: AdminStats = {
  totalStudents: 0,
  totalTeachers: 0,
  totalRevenue: '0',
  pendingFees: '0',
  avgAttendance: 0,
  newAdmissions: 0,
};

export const monthlyRevenue: MonthlyRevenue[] = [];

export const classWiseStrength: ClassStrength[] = [];

export const recentActivities: RecentActivity[] = [];
