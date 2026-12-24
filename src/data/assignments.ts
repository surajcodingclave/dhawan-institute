export interface Assignment {
  id: string;
  title: string;
  class: string;
  subject: string;
  dueDate: string;
  submissions: number;
  total: number;
  status: 'Active' | 'Closed';
  maxMarks: number;
  description: string;
  createdBy?: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  submittedAt: string;
  status: 'Submitted' | 'Pending' | 'Late';
  marks?: number;
}

export const assignments: Assignment[] = [
  {
    id: 'ASG001',
    title: 'Chapter 5 - Quadratic Equations Practice Set',
    class: '10-A',
    subject: 'Mathematics',
    dueDate: '2026-04-10',
    submissions: 38,
    total: 45,
    status: 'Active',
    maxMarks: 50,
    description: 'Solve all problems from Exercise 5.1 to 5.4. Show complete working for each solution.',
    createdBy: 'Anita Verma',
  },
  {
    id: 'ASG002',
    title: 'Trigonometry Worksheet - Heights & Distances',
    class: '10-A',
    subject: 'Mathematics',
    dueDate: '2026-04-08',
    submissions: 42,
    total: 45,
    status: 'Active',
    maxMarks: 40,
    description: 'Complete the worksheet on heights and distances with diagram for each problem.',
    createdBy: 'Anita Verma',
  },
  {
    id: 'ASG003',
    title: 'Linear Equations Word Problems',
    class: '9-B',
    subject: 'Mathematics',
    dueDate: '2026-04-12',
    submissions: 30,
    total: 44,
    status: 'Active',
    maxMarks: 30,
    description: 'Solve 20 word problems on linear equations in two variables. Include graphical solutions.',
    createdBy: 'Anita Verma',
  },
  {
    id: 'ASG004',
    title: 'Mensuration - Surface Area and Volume',
    class: '8-A',
    subject: 'Mathematics',
    dueDate: '2026-04-15',
    submissions: 25,
    total: 45,
    status: 'Active',
    maxMarks: 50,
    description: 'Calculate surface area and volume for given 3D shapes. Draw neat labelled figures.',
    createdBy: 'Anita Verma',
  },
  {
    id: 'ASG005',
    title: 'Number System Revision Worksheet',
    class: '7-A',
    subject: 'Mathematics',
    dueDate: '2026-04-07',
    submissions: 40,
    total: 44,
    status: 'Active',
    maxMarks: 25,
    description: 'Revision worksheet covering rational numbers, integers, and number properties.',
    createdBy: 'Anita Verma',
  },
];
