export interface SentMessage {
  id: string;
  to: string;
  recipient: string;
  recipientCount: number;
  subject: string;
  body: string;
  channel: string;
  date: string;
  status: 'Delivered' | 'Pending' | 'Failed';
  delivered: number;
  pending: number;
  failed: number;
  senderRole: string;
  audience?: string;
  familyId?: string;
  studentId?: string;
  classNumber?: number;
  senderId?: string;
  recipientId?: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  subject: string;
  message: string;
}

export const messageTemplates: MessageTemplate[] = [
  {
    id: 'TPL001',
    name: 'Fee Reminder',
    subject: 'Fee Payment Reminder - Due Date Approaching',
    message:
      'Dear Parent, this is a gentle reminder that the school fee for the current quarter is due on [DATE]. Please ensure timely payment to avoid late fee charges. You can pay online through the parent portal or at the school office. Thank you for your cooperation.',
  },
  {
    id: 'TPL002',
    name: 'Holiday Notice',
    subject: 'School Holiday Notice',
    message:
      'Dear Parents and Students, please be informed that the school will remain closed on [DATE] on account of [OCCASION]. Classes will resume on [RESUME_DATE]. Wishing you all a happy holiday!',
  },
  {
    id: 'TPL003',
    name: 'Exam Schedule',
    subject: 'Upcoming Examination Schedule',
    message:
      'Dear Students and Parents, the [EXAM_NAME] examinations are scheduled from [START_DATE] to [END_DATE]. The detailed date sheet has been uploaded on the parent portal. Students are advised to prepare well and report 30 minutes before the exam time.',
  },
  {
    id: 'TPL004',
    name: 'PTM Invite',
    subject: 'Parent-Teacher Meeting Invitation',
    message:
      "Dear Parent, you are cordially invited to the Parent-Teacher Meeting scheduled on [DATE] from [TIME]. Please carry your ward's report card and diary. Your presence is important to discuss your child's academic progress and well-being.",
  },
  {
    id: 'TPL005',
    name: 'General Announcement',
    subject: 'Important Announcement',
    message:
      'Dear School Community, we would like to inform you about [TOPIC]. Please take note of the following details and reach out to the school office for any queries. Thank you.',
  },
];

export const sentMessages: SentMessage[] = [
  {
    id: 'MSG001',
    to: 'All Parents',
    recipient: 'All Parents',
    recipientCount: 1547,
    subject: 'Fee Payment Reminder — January 2026',
    body: 'Dear Parent, this is a gentle reminder that the school fee for January 2026 is due.',
    channel: 'SMS',
    date: '2026-01-02',
    status: 'Delivered',
    delivered: 94,
    pending: 4,
    failed: 2,
    senderRole: 'admin',
  },
  {
    id: 'MSG002',
    to: 'Parents of Class 10-A',
    recipient: 'Parents of Class 10-A',
    recipientCount: 45,
    subject: 'PTM Schedule - April 2026',
    body: 'Parent-Teacher Meeting is scheduled for 5th April 2026.',
    channel: 'SMS & App',
    date: '2026-04-01',
    status: 'Delivered',
    delivered: 98,
    pending: 1,
    failed: 1,
    senderRole: 'teacher',
  },
];
