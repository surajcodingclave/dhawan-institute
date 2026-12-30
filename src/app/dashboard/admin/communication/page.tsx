'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuthStore } from '@/lib/store';
import { useBatches } from '@/hooks/use-batches';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { useFamiliesStore } from '@/lib/stores/families-store';
import { useAnnouncementsStore } from '@/lib/stores/announcements-store';
import { Send, MessageSquare, Mail, Phone, Clock, FileText, CheckCircle2, AlertCircle, Loader2, Radio } from 'lucide-react';

const channelIcons: Record<string, typeof Mail> = {
  SMS: Phone,
  WhatsApp: MessageSquare,
  Email: Mail,
  'Push Notification': Radio,
};

const recipientLabels: Record<string, string> = {
  'all-students': 'All Students',
  'all-parents': 'All Parents',
  'all-teachers': 'All Teachers',
  'class-wise': 'Class-wise',
  individual: 'Individual',
};

export default function CommunicationPage() {
  const user = useAuthStore((s) => s.user);
  const messages = useMessagesStore((s) => s.messages);
  const templates = useMessagesStore((s) => s.templates);
  const sendMessage = useMessagesStore((s) => s.sendMessage);
  const addAnnouncement = useAnnouncementsStore((s) => s.addAnnouncement);
  const students = useStudentsStore((s) => s.students);
  const teachers = useTeachersStore((s) => s.teachers);
  const families = useFamiliesStore((s) => s.families);
  const batches = useBatches();

  const [recipient, setRecipient] = useState('all-students');
  const [channel, setChannel] = useState('sms');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [schedule, setSchedule] = useState('now');
  const [batchNumber, setBatchNumber] = useState('');
  const [studentId, setStudentId] = useState('');

  const channelLabel = channel === 'sms' ? 'SMS' : channel === 'whatsapp' ? 'WhatsApp' : channel === 'email' ? 'Email' : 'Push Notification';
  const faculty = teachers.filter((t) => t.staffType !== 'staff' && t.status !== 'inactive');
  const activeStudents = students.filter((s) => s.status !== 'inactive');
  const batch = batches.find((item) => String(item.classNumber) === batchNumber);
  const batchStudents = activeStudents.filter((s) => s.class === batch?.classNumber);
  const selectedStudent = activeStudents.find((s) => s.id === studentId);

  const recipientCounts = useMemo(
    () => ({
      'all-students': activeStudents.length,
      'all-parents': families.length,
      'all-teachers': faculty.length,
      'class-wise': batchStudents.length,
      individual: selectedStudent ? 1 : 0,
    }),
    [activeStudents.length, families.length, faculty.length, batchStudents.length, selectedStudent]
  );

  const count = recipientCounts[recipient as keyof typeof recipientCounts] ?? 0;

  const applyTemplate = (t: (typeof templates)[0]) => {
    setSubject(t.subject);
    setMessage(t.message);
  };

  const handleSend = () => {
    if (!subject.trim() || !message.trim()) {
      toast.error('Subject and message are required.');
      return;
    }
    if (recipient === 'class-wise' && !batch) {
      toast.error('Choose a batch for class-wise messages.');
      return;
    }
    if (recipient === 'individual' && !selectedStudent) {
      toast.error('Choose a student for an individual message.');
      return;
    }
    if (!count) {
      toast.error('There are no recipients in this group.');
      return;
    }
    const to = recipient === 'class-wise'
      ? `${batch?.name} students`
      : recipient === 'individual'
        ? selectedStudent!.name
        : recipientLabels[recipient] ?? 'All Students';
    sendMessage({
      to,
      recipient: to,
      recipientCount: count,
      subject: subject.trim(),
      body: message.trim(),
      channel: `${channelLabel} + Portal`,
      senderRole: 'admin',
      senderId: user?.id,
      audience: recipient,
      classNumber: batch?.classNumber,
      studentId: selectedStudent?.id,
      familyId: selectedStudent?.familyId || undefined,
    });
    if (recipient === 'all-students' || recipient === 'all-parents' || recipient === 'all-teachers') {
      addAnnouncement({
        title: subject.trim(),
        content: message.trim(),
        category: 'General',
        priority: 'High',
        audience: recipient === 'all-teachers' ? 'Teachers' : recipient === 'all-parents' ? 'Parents' : 'Students',
      });
    }
    toast.success(`Message delivered to ${count} recipient(s) on the portal (${to}).`);
    setSubject('');
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Communication</h1>
        <p className="text-muted-foreground">Send notices, messages, and alerts to parents, students, and staff</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Send className="h-4 w-4" />
              Compose Message
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Recipient</Label>
                <Select value={recipient} onValueChange={(v) => v && setRecipient(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-students">All Students</SelectItem>
                    <SelectItem value="all-parents">All Parents</SelectItem>
                    <SelectItem value="all-teachers">All Teachers</SelectItem>
                    <SelectItem value="class-wise">Class-wise</SelectItem>
                    <SelectItem value="individual">Individual</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground">{count.toLocaleString()} recipient(s) on portal</p>
              </div>
              {recipient === 'class-wise' && (
                <div className="space-y-1.5">
                  <Label htmlFor="comm-batch">Batch</Label>
                  <select id="comm-batch" className="w-full rounded-lg border bg-white p-2 text-sm" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)}>
                    <option value="">Select batch</option>
                    {batches.map((item) => <option key={item.id} value={item.classNumber}>{item.name}</option>)}
                  </select>
                </div>
              )}
              {recipient === 'individual' && (
                <div className="space-y-1.5">
                  <Label htmlFor="comm-student">Student</Label>
                  <select id="comm-student" className="w-full rounded-lg border bg-white p-2 text-sm" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                    <option value="">Select student</option>
                    {activeStudents.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <Label>Channel</Label>
                <Select value={channel} onValueChange={(v) => v && setChannel(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="push">Push Notification</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="Enter message subject..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Type your message here..."
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <div className="flex justify-between">
                <p className="text-[11px] text-muted-foreground">Use [NAME], [DATE], [CLASS] as placeholders</p>
                <p className="text-[11px] text-muted-foreground">{message.length}/1000</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Schedule</Label>
              <Select value={schedule} onValueChange={(v) => v && setSchedule(v)}>
                <SelectTrigger className="w-64">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="now">Send Now</SelectItem>
                  <SelectItem value="later">Schedule for Later</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button className="w-full sm:w-auto" onClick={handleSend}>
              <Send className="mr-2 h-4 w-4" />
              {schedule === 'now' ? 'Send Message' : 'Schedule Message'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Message Templates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {templates.map((t) => (
                <div key={t.id} className="rounded-lg border p-3 space-y-2">
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{t.message}</p>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => applyTemplate(t)}>
                    Use Template
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Sent Messages
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {messages.map((msg) => {
              const Icon = channelIcons[msg.channel] || Mail;
              const deliveredPct = msg.recipientCount
                ? Math.min(100, msg.delivered <= 100 && msg.delivered + msg.pending + msg.failed <= 100
                  ? msg.delivered
                  : Math.round((msg.delivered / msg.recipientCount) * 100))
                : 0;
              const pendingPct = msg.recipientCount
                ? msg.delivered <= 100 && msg.delivered + msg.pending + msg.failed <= 100
                  ? msg.pending
                  : Math.round((msg.pending / msg.recipientCount) * 100)
                : 0;
              const failedPct = msg.recipientCount
                ? msg.delivered <= 100 && msg.delivered + msg.pending + msg.failed <= 100
                  ? msg.failed
                  : Math.round((msg.failed / msg.recipientCount) * 100)
                : 0;
              return (
                <div key={msg.id} className="flex items-start gap-3 p-3 rounded-lg border">
                  <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium leading-snug">{msg.subject}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">{msg.recipient || msg.to}</span>
                      <span className="text-xs text-muted-foreground">({msg.recipientCount})</span>
                      <span className="text-xs text-muted-foreground">-</span>
                      <span className="text-xs text-muted-foreground">{msg.date}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="flex items-center gap-1 text-[11px] text-green-600">
                        <CheckCircle2 className="h-3 w-3" /> {deliveredPct}% Delivered
                      </span>
                      {pendingPct > 0 && (
                        <span className="flex items-center gap-1 text-[11px] text-amber-600">
                          <Loader2 className="h-3 w-3" /> {pendingPct}% Pending
                        </span>
                      )}
                      {failedPct > 0 && (
                        <span className="flex items-center gap-1 text-[11px] text-red-600">
                          <AlertCircle className="h-3 w-3" /> {failedPct}% Failed
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">{msg.channel}</Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
