'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCurrentFamily } from '@/hooks/use-current-records';
import { useLeavesStore } from '@/lib/stores/leaves-store';
import { toast } from 'sonner';
import { FileText, Send, CheckCircle2, Clock, XCircle } from 'lucide-react';

const leaveTypeLabels: Record<string, string> = {
  sick: 'Sick Leave',
  family: 'Family Function',
  personal: 'Personal',
  medical: 'Medical Appointment',
  emergency: 'Emergency',
  other: 'Other',
};

const statusIcon = {
  Approved: <CheckCircle2 className="h-4 w-4 text-green-600" />,
  Pending: <Clock className="h-4 w-4 text-yellow-600" />,
  Rejected: <XCircle className="h-4 w-4 text-red-600" />,
};

const statusColor = {
  Approved: 'bg-green-100 text-green-800',
  Pending: 'bg-yellow-100 text-yellow-800',
  Rejected: 'bg-red-100 text-red-800',
};

export default function ParentLeavePage() {
  const { children } = useCurrentFamily();
  const studentLeaves = useLeavesStore((s) => s.studentLeaves);
  const addStudentLeave = useLeavesStore((s) => s.addStudentLeave);
  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id ?? '');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [leaveType, setLeaveType] = useState('');
  const [reason, setReason] = useState('');

  const child = children.find((c) => c.id === selectedChildId) ?? children[0];
  const leaveHistory = child
    ? studentLeaves.filter((l) => l.studentId === child.id)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Leave Application</h1>
        <p className="text-muted-foreground">Apply for leave and view application history</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Apply for Leave
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="student">Student</Label>
                {children.length > 1 ? (
                  <Select value={selectedChildId} onValueChange={(v) => v && setSelectedChildId(v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select child" />
                    </SelectTrigger>
                    <SelectContent>
                      {children.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name} - Class {c.class}-{c.section}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id="student"
                    value={child ? `${child.name} - Class ${child.class}-${child.section}` : ''}
                    disabled
                    className="mt-1"
                  />
                )}
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div>
                  <Label htmlFor="fromDate">From Date</Label>
                  <Input id="fromDate" type="date" className="mt-1" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="toDate">To Date</Label>
                  <Input id="toDate" type="date" className="mt-1" value={toDate} onChange={(e) => setToDate(e.target.value)} />
                </div>
              </div>

              <div>
                <Label htmlFor="leaveType">Leave Type</Label>
                <Select value={leaveType} onValueChange={(v) => v && setLeaveType(v)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sick">Sick Leave</SelectItem>
                    <SelectItem value="family">Family Function</SelectItem>
                    <SelectItem value="personal">Personal</SelectItem>
                    <SelectItem value="medical">Medical Appointment</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="reason">Reason</Label>
                <Textarea
                  id="reason"
                  placeholder="Please provide the reason for leave..."
                  className="mt-1 min-h-[100px]"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>

              <Button
                className="w-full"
                onClick={() => {
                  if (!child) {
                    toast.error('No child selected');
                    return;
                  }
                  if (!fromDate || !toDate) {
                    toast.error('Select from and to dates');
                    return;
                  }
                  addStudentLeave({
                    studentId: child.id,
                    studentName: child.name,
                    fromDate,
                    toDate,
                    type: leaveTypeLabels[leaveType] ?? 'Personal',
                    reason: reason.trim() || 'Leave application',
                  });
                  setFromDate('');
                  setToDate('');
                  setLeaveType('');
                  setReason('');
                  toast.success('Leave application submitted');
                }}
              >
                <Send className="mr-2 h-4 w-4" />
                Submit Application
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Leave History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {leaveHistory.length === 0 && (
                <p className="text-sm text-muted-foreground">No leave applications yet.</p>
              )}
              {leaveHistory.map((leave) => (
                <div key={leave.id} className="rounded-lg border p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        {statusIcon[leave.status]}
                        <span className="font-semibold text-sm">{leave.type}</span>
                        <Badge className={statusColor[leave.status]}>
                          {leave.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">{leave.reason}</p>
                    </div>
                    <span className="text-sm font-medium shrink-0">
                      {leave.days} day{leave.days > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-3 text-xs text-muted-foreground">
                    <span>From: {leave.fromDate}</span>
                    <span>To: {leave.toDate}</span>
                    <span>Applied: {leave.appliedOn}</span>
                  </div>
                  {leave.approvedBy && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Reviewed by: {leave.approvedBy}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
