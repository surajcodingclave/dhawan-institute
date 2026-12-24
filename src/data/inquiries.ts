export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  classInterest: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'New' | 'Responded';
}

export const inquiries: Inquiry[] = [];
