export interface SchoolCampus {
  id: string;
  name: string;
  address: string;
  students: number;
  staff: number;
  status: 'Active' | 'Inactive';
  phone?: string;
  email?: string;
}

export const schools: SchoolCampus[] = [
  {
    id: 'SCH001',
    name: 'Dhawan Institute - Main Centre',
    address: 'Dhawan Institute Coaching Centre',
    students: 1547,
    staff: 128,
    status: 'Active',
    phone: '+91 522-4000-100',
    email: 'info@dhawaninstitute.in',
  },
];
