'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuthStore } from '@/lib/store';
import { canReceiveMessage } from '@/lib/message-visibility';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useAnnouncementsStore } from '@/lib/stores/announcements-store';
import { toast } from 'sonner';
import { MessageSquare, Send, Megaphone } from 'lucide-react';

export default function ParentCommunicationPage() {
  const user = useAuthStore((s) => s.user);
  const messages = useMessagesStore((s) => s.messages);
  const sendMessage = useMessagesStore((s) => s.sendMessage);
  const announcements = useAnnouncementsStore((s) => s.announcements);
  const children = useStudentsStore((s) => s.students.filter((item) => !!user?.familyId && item.familyId === user.familyId));
  const [body, setBody] = useState('');

  const thread = user
    ? messages.filter((m) => canReceiveMessage(m, user, children) || (m.senderRole === 'parent' && m.senderId === user.id))
    : [];
  const circulars = announcements
    .filter((a) => a.audience === 'All' || a.audience === 'Parents')
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Communication</h1>
        <p className="text-muted-foreground">Messages with faculty and institute circulars</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="lg:row-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Messages with Class Teacher
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mb-4 max-h-[400px] overflow-y-auto">
              {thread.map((msg) => {
                const isTeacher = msg.senderRole === 'teacher';
                const isInstitute = msg.senderRole === 'admin';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isTeacher ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg p-3 ${
                        isTeacher
                          ? 'bg-muted'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-semibold ${isTeacher ? '' : 'text-blue-100'}`}>
                          {isTeacher ? msg.to : isInstitute ? 'Dhawan Institute' : user?.name ?? 'Parent'}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[9px] ${isTeacher ? '' : 'border-blue-300 text-blue-100'}`}
                        >
                          {isTeacher ? 'Teacher' : isInstitute ? 'Institute' : 'Parent'}
                        </Badge>
                      </div>
                      {msg.subject && (
                        <p className={`text-xs mb-1 ${isTeacher ? 'text-muted-foreground' : 'text-blue-100'}`}>
                          {msg.subject}
                        </p>
                      )}
                      <p className={`text-sm ${isTeacher ? '' : 'text-white'}`}>{msg.body}</p>
                      <p className={`text-[10px] mt-1 ${isTeacher ? 'text-muted-foreground' : 'text-blue-200'}`}>
                        {msg.date}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t pt-4">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Type your message..."
                  className="min-h-[60px]"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
              </div>
              <div className="flex justify-end mt-2">
                <Button
                  onClick={() => {
                    if (!body.trim()) {
                      toast.error('Type a message');
                      return;
                    }
                    sendMessage({
                      to: 'Class Teacher',
                      recipient: 'Class Teacher',
                      recipientCount: 1,
                      subject: 'Parent message',
                      body: body.trim(),
                      channel: 'App Notification',
                      senderRole: 'parent',
                      senderId: user?.id,
                      familyId: user?.familyId,
                    });
                    setBody('');
                    toast.success('Message sent');
                  }}
                >
                  <Send className="mr-2 h-4 w-4" />
                  Send Message
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Megaphone className="h-4 w-4" />
              Institute Circulars
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {circulars.map((c) => (
                <div key={c.id} className="border-b last:border-0 pb-3 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{c.title}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {c.content}
                      </p>
                    </div>
                    <Badge
                      variant={c.priority === 'High' ? 'destructive' : 'secondary'}
                      className="shrink-0 text-[10px]"
                    >
                      {c.priority}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-[10px]">{c.category}</Badge>
                    <span className="text-[10px] text-muted-foreground">{c.date}</span>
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
