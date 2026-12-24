export interface Expense {
  id: string;
  date: string;
  category: 'Utilities' | 'Maintenance' | 'Supplies' | 'Transport' | 'Events' | 'Other';
  description: string;
  amount: number;
  vendor: string;
  status: 'Paid' | 'Pending';
}

export const expenses: Expense[] = [
  { id: 'EXP001', date: '2026-03-28', category: 'Utilities', description: 'Electricity Bill - March', amount: 85000, vendor: 'UP Power Corp', status: 'Paid' },
  { id: 'EXP002', date: '2026-03-25', category: 'Maintenance', description: 'Classroom AC Repair', amount: 24000, vendor: 'CoolTech Services', status: 'Paid' },
  { id: 'EXP003', date: '2026-03-22', category: 'Supplies', description: 'Lab Chemicals & Equipment', amount: 45000, vendor: 'ScienceMart India', status: 'Paid' },
  { id: 'EXP004', date: '2026-03-20', category: 'Utilities', description: 'Water Supply - Quarterly', amount: 32000, vendor: 'Jal Nigam', status: 'Paid' },
  { id: 'EXP005', date: '2026-03-18', category: 'Transport', description: 'Bus Diesel - March', amount: 120000, vendor: 'Indian Oil Corp', status: 'Pending' },
  { id: 'EXP006', date: '2026-03-15', category: 'Maintenance', description: 'Building Whitewash', amount: 95000, vendor: 'Sharma Contractors', status: 'Paid' },
  { id: 'EXP007', date: '2026-03-12', category: 'Supplies', description: 'Stationery & Printing', amount: 28000, vendor: 'Gupta Stationers', status: 'Paid' },
  { id: 'EXP008', date: '2026-03-10', category: 'Utilities', description: 'Internet & Phone Bill', amount: 18000, vendor: 'Airtel Business', status: 'Paid' },
  { id: 'EXP009', date: '2026-03-08', category: 'Events', description: 'Annual Day Decorations', amount: 65000, vendor: 'Event Creators', status: 'Pending' },
  { id: 'EXP010', date: '2026-03-05', category: 'Maintenance', description: 'Plumbing Repair Work', amount: 15000, vendor: 'Quick Fix Services', status: 'Paid' },
];
