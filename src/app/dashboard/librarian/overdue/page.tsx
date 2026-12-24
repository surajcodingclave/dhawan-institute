'use client';

import { useMemo } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatCard } from '@/components/dashboard/stat-card';
import { useLibraryStore } from '@/lib/stores/library-store';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { todayISO } from '@/lib/ids';
import { AlertTriangle, IndianRupee, Bell, Clock } from 'lucide-react';

export default function LibrarianOverduePage() {
  const issuedBooks = useLibraryStore((s) => s.issuedBooks);
  const sendMessage = useMessagesStore((s) => s.sendMessage);
  const messages = useMessagesStore((s) => s.messages);

  const today = todayISO();

  const overdueWithDetails = useMemo(() => {
    return issuedBooks
      .filter((b) => b.status !== 'Returned' && (b.status === 'Overdue' || b.dueDate < today))
      .map((b) => {
        const due = new Date(b.dueDate);
        const now = new Date();
        const diffDays = Math.max(0, Math.ceil((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)));
        const fine = diffDays * 5;
        return { ...b, overdueDays: diffDays, calculatedFine: fine };
      });
  }, [issuedBooks, today]);

  const totalFine = overdueWithDetails.reduce((sum, b) => sum + b.calculatedFine, 0);
  const reminderCount = messages.filter((m) => m.senderRole === 'librarian').length;
  const avgOverdue = Math.round(
    overdueWithDetails.reduce((s, b) => s + b.overdueDays, 0) / (overdueWithDetails.length || 1)
  );

  const sendReminder = (record: (typeof overdueWithDetails)[0]) => {
    sendMessage({
      to: record.studentName,
      recipient: record.studentName,
      recipientCount: 1,
      subject: 'Library overdue reminder',
      body: `Please return "${record.bookTitle}" (due ${record.dueDate}). Fine ₹${record.calculatedFine}.`,
      channel: 'SMS',
      senderRole: 'librarian',
    });
    toast.success(`Reminder sent to ${record.studentName}`);
  };

  const sendAllReminders = () => {
    if (overdueWithDetails.length === 0) {
      toast.error('No overdue books to remind');
      return;
    }
    overdueWithDetails.forEach((record) => {
      sendMessage({
        to: record.studentName,
        recipient: record.studentName,
        recipientCount: 1,
        subject: 'Library overdue reminder',
        body: `Please return "${record.bookTitle}" (due ${record.dueDate}). Fine ₹${record.calculatedFine}.`,
        channel: 'SMS',
        senderRole: 'librarian',
      });
    });
    toast.success(`Reminders sent to ${overdueWithDetails.length} members`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Overdue Books</h1>
        <p className="text-muted-foreground">Track and manage overdue book returns</p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Overdue Books"
          value={overdueWithDetails.length}
          change="Needs attention"
          changeType="negative"
          icon={AlertTriangle}
          iconColor="text-red-600"
          iconBg="bg-red-100"
        />
        <StatCard
          title="Total Fine"
          value={`₹${totalFine}`}
          change="At ₹5/day rate"
          icon={IndianRupee}
          iconColor="text-orange-600"
          iconBg="bg-orange-100"
        />
        <StatCard
          title="Reminders Sent"
          value={reminderCount}
          change="Library notices"
          icon={Bell}
          iconColor="text-blue-600"
          iconBg="bg-blue-100"
        />
        <StatCard
          title="Avg Overdue"
          value={`${avgOverdue} days`}
          change="Per book"
          icon={Clock}
          iconColor="text-purple-600"
          iconBg="bg-purple-100"
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Overdue Records
            </CardTitle>
            <Button variant="outline" onClick={sendAllReminders}>
              <Bell className="mr-2 h-4 w-4" />
              Send All Reminders
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Issue ID</TableHead>
                <TableHead>Book</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-center">Overdue Days</TableHead>
                <TableHead className="text-right">Fine</TableHead>
                <TableHead className="text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {overdueWithDetails.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-mono text-xs">{record.id}</TableCell>
                  <TableCell className="font-medium max-w-[150px] truncate">{record.bookTitle}</TableCell>
                  <TableCell>{record.studentName}</TableCell>
                  <TableCell>{record.issueDate}</TableCell>
                  <TableCell className="text-red-600">{record.dueDate}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="destructive">{record.overdueDays} days</Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium text-red-600">
                    ₹{record.calculatedFine}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => sendReminder(record)}
                    >
                      <Bell className="mr-1 h-3 w-3" />
                      Remind
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {overdueWithDetails.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-8">
              No overdue books at the moment
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
