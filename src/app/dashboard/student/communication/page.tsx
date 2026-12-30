'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/lib/store';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { canReceiveMessage } from '@/lib/message-visibility';
import { MessageSquare } from 'lucide-react';

export default function StudentCommunicationPage() {
  const user = useAuthStore((s) => s.user);
  const student = useCurrentStudent();
  const messages = useMessagesStore((s) => s.messages);
  const inbox = user && student
    ? messages.filter((m) => canReceiveMessage(m, user, [{ id: student.id, class: student.class, familyId: student.familyId }]))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
        <p className="text-muted-foreground">Institute notices sent to your batch or to all students</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><MessageSquare className="h-4 w-4" />Inbox</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {inbox.map((msg) => (
            <div key={msg.id} className="rounded-lg border p-3">
              <p className="text-sm font-medium">{msg.subject}</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{msg.body}</p>
              {/\/dashboard\/student\/online-exams/.test(msg.body) && (
                <a className="mt-2 inline-block text-sm font-medium text-indigo-700 underline" href="/dashboard/student/online-exams">Open Online Examinations</a>
              )}
              <p className="mt-2 text-[11px] text-muted-foreground">{msg.to} · {msg.date} · {msg.channel}</p>
            </div>
          ))}
          {!inbox.length && <p className="py-8 text-center text-sm text-muted-foreground">Abhi koi message nahi aaya.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
