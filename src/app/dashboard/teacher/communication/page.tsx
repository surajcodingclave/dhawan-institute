'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuthStore } from '@/lib/store';
import { canReceiveMessage } from '@/lib/message-visibility';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { useCurrentTeacher } from '@/hooks/use-current-records';
import { toast } from 'sonner';
import { Send, MessageSquare, Mail, Clock, Users } from 'lucide-react';

const recipientLabels: Record<string, string> = {
  'parents-10a': 'Parents of Class 10-A',
  'parents-9b': 'Parents of Class 9-B',
  'parents-8a': 'Parents of Class 8-A',
  'students-10a': 'Students of Class 10-A',
  'all-parents': 'All My Class Parents',
  individual: 'Individual Parent',
};

const channelLabels: Record<string, string> = {
  sms: 'SMS',
  app: 'App Notification',
  both: 'SMS & App',
};

function classFromRecipient(value: string): { classNum: number; section: string } | null {
  if (value === 'parents-10a' || value === 'students-10a') return { classNum: 10, section: 'A' };
  if (value === 'parents-9b') return { classNum: 9, section: 'B' };
  if (value === 'parents-8a') return { classNum: 8, section: 'A' };
  return null;
}

export default function TeacherCommunicationPage() {
  const user = useAuthStore((s) => s.user);
  const messages = useMessagesStore((s) => s.messages);
  const sendMessage = useMessagesStore((s) => s.sendMessage);
  const students = useStudentsStore((s) => s.students);
  const teacher = useCurrentTeacher();
  const batches = useAcademicStore((s) => s.classes);
  const assignedBatches = batches.filter((batch) => batch.schedule?.some((slot) => slot.teacherId === teacher?.id) || teacher?.batchNumbers?.includes(batch.classNumber));
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState('');

  const recentMessages = messages.filter((m) => m.senderRole === 'teacher' || (user && canReceiveMessage(m, user)) || m.senderRole === 'admin');

  const handleSend = () => {
    if (!subject.trim() || !message.trim()) {
      toast.error('Enter a subject and message');
      return;
    }
    const cls = classFromRecipient(recipient.split('|')[0]);
    const count = cls
      ? students.filter((s) => s.class === cls.classNum && s.section === cls.section && s.status === 'active').length
      : students.filter((s) => s.status === 'active').length;
    const [classValue, audience] = recipient.split('|');
    const to = `${audience === 'students' ? 'Students' : 'Parents'} of ${assignedBatches.find((b) => `${b.classNumber}-${b.sections[0]}` === classValue)?.name ?? 'selected batch'}`;
    sendMessage({
      to,
      recipient: to,
      recipientCount: count || 1,
      subject: subject.trim(),
      body: message.trim(),
      channel: channelLabels[channel] || 'SMS & App',
      senderRole: 'teacher',
    });
    setSubject('');
    setMessage('');
    toast.success('Message sent');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Communication</h1>
        <p className="text-muted-foreground">Send messages to parents and students</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Send Message Form */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Send className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">Send Message</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Recipient</Label>
              <Select items={assignedBatches.flatMap((batch) => batch.sections.flatMap((sec) => [{ value: `${batch.classNumber}-${sec}|parents`, label: `Parents of ${batch.name} (${sec})` }, { value: `${batch.classNumber}-${sec}|students`, label: `Students of ${batch.name} (${sec})` }]))} value={recipient} onValueChange={(v) => v && setRecipient(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Recipient" />
                </SelectTrigger>
                <SelectContent>
                  {assignedBatches.flatMap((batch) => batch.sections.flatMap((sec) => [<SelectItem key={`${batch.id}-${sec}-p`} value={`${batch.classNumber}-${sec}|parents`}>Parents of {batch.name} ({sec})</SelectItem>, <SelectItem key={`${batch.id}-${sec}-s`} value={`${batch.classNumber}-${sec}|students`}>Students of {batch.name} ({sec})</SelectItem>]))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Channel</Label>
              <Select value={channel} onValueChange={(v) => v && setChannel(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Channel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sms">SMS</SelectItem>
                  <SelectItem value="app">App Notification</SelectItem>
                  <SelectItem value="both">SMS & App</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="Message subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Type your message..."
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <Button className="w-full" onClick={handleSend}>
              <Send className="h-4 w-4 mr-2" />
              Send Message
            </Button>
          </CardContent>
        </Card>

        {/* Recent Messages */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-emerald-600" />
              <CardTitle className="text-lg">Recent Messages</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{msg.subject}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Users className="h-3 w-3" />
                        <span>{msg.to}</span>
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-green-50 text-green-700 text-xs"
                    >
                      {msg.status}
                    </Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      {msg.channel}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(msg.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
