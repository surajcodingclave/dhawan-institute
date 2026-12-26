export interface SchoolCampus {
  id: string;
  name: string;
  address: string;
  students: number;
  staff: number;
  status: 'Active' | 'Inactive';
  phone?: string;
  email?: string;
  adminUserId?: string;
  adminEmail?: string;
}

// New coaching centres are registered by Super Admin from the dashboard.
export const schools: SchoolCampus[] = [];
