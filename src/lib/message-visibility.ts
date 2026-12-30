export type MessageAudience = 'all-students' | 'all-parents' | 'all-teachers' | 'class-wise' | 'individual';

export type MessageRecord = {
  senderId?: string;
  recipientId?: string;
  familyId?: string;
  studentId?: string;
  classNumber?: number;
  audience?: string;
  to?: string;
  recipient?: string;
};

export function messageAudience(message: MessageRecord) {
  if (message.audience) return message.audience;
  const to = `${message.to || ''} ${message.recipient || ''}`.toLowerCase();
  if (to.includes('all student')) return 'all-students';
  if (to.includes('all parent')) return 'all-parents';
  if (to.includes('all teacher')) return 'all-teachers';
  return '';
}

export function canReceiveMessage(
  message: MessageRecord,
  viewer: { id: string; role: string; familyId?: string; studentId?: string },
  ownStudents: { id: string; class: number; familyId?: string | null }[] = [],
) {
  if (message.senderId === viewer.id || message.recipientId === viewer.id) return true;
  if (viewer.familyId && message.familyId === viewer.familyId) return true;
  const audience = messageAudience(message);
  if (viewer.role === 'student') {
    if (audience === 'all-students') return true;
    if (audience === 'class-wise' && ownStudents.some((student) => student.class === message.classNumber)) return true;
    if (audience === 'individual' && (message.studentId === viewer.studentId || ownStudents.some((student) => student.id === message.studentId))) return true;
  }
  if (viewer.role === 'parent') {
    if (audience === 'all-parents') return true;
    if (audience === 'class-wise' && ownStudents.some((student) => student.class === message.classNumber)) return true;
    if (audience === 'individual' && ownStudents.some((student) => student.id === message.studentId)) return true;
  }
  if (viewer.role === 'teacher' && (audience === 'all-teachers' || messageAudience(message) === 'all-teachers')) return true;
  return false;
}
