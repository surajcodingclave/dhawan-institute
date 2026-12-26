'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useLeavesStore } from '@/lib/stores/leaves-store';
import { useAuthStore } from '@/lib/store';
import { useCurrentTeacher } from '@/hooks/use-current-records';
import { toast } from 'sonner';
import type { StaffLeave } from '@/data/leaves';
import { CalendarDays, Send, CheckCircle2, XCircle, Clock, Eye, Upload } from 'lucide-react';

const leaveLimits: Record<string, { total: number; color: string }> = { 'Casual Leave': { total: 12, color: 'bg-blue-500' }, 'Sick Leave': { total: 10, color: 'bg-amber-500' }, 'Earned Leave': { total: 15, color: 'bg-emerald-500' } };

function statusBadge(status: string) {
  if (status === 'Approved')
    return (
      <Badge variant="secondary" className="bg-green-50 text-green-700 text-xs">
        <CheckCircle2 className="h-3 w-3 mr-1" />
        Approved
      </Badge>
    );
  if (status === 'Rejected')
    return (
      <Badge variant="secondary" className="bg-red-50 text-red-700 text-xs">
        <XCircle className="h-3 w-3 mr-1" />
        Rejected
      </Badge>
    );
  return (
    <Badge variant="secondary" className="bg-amber-50 text-amber-700 text-xs">
      <Clock className="h-3 w-3 mr-1" />
      Pending
    </Badge>
  );
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

const leaveTypeMap: Record<string, StaffLeave['type']> = {
  casual: 'Casual Leave',
  sick: 'Sick Leave',
  earned: 'Earned Leave',
};

export default function TeacherLeavePage() {
  const user = useAuthStore((s) => s.user);
  const teacher = useCurrentTeacher();
  const staffLeaves = useLeavesStore((s) => s.staffLeaves);
  const addStaffLeave = useLeavesStore((s) => s.addStaffLeave);
  const [applyOpen, setApplyOpen] = useState(false);
  const [viewLeave, setViewLeave] = useState<StaffLeave | null>(null);

  const [leaveType, setLeaveType] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reason, setReason] = useState('');
  const [attachment, setAttachment] = useState('');

  const resetForm = () => {
    setLeaveType(''); setFromDate(''); setToDate(''); setReason(''); setAttachment('');
  };

  const applicantName = user?.name ?? teacher?.name ?? 'Teacher';
  const leaveHistory = staffLeaves.filter(
    (l) => l.applicantId === user?.id || l.applicantName === applicantName
  );
  const leaveBalance = Object.entries(leaveLimits).map(([type, config]) => { const used = leaveHistory.filter((leave) => leave.type === type && leave.status === 'Approved').reduce((sum, leave) => sum + leave.days, 0); return { type, used, total: config.total, color: config.color, remaining: Math.max(0, config.total - used) }; });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leave Management</h1>
          <p className="text-muted-foreground">Apply for leave and view leave history</p>
        </div>
        <Button onClick={() => { resetForm(); setApplyOpen(true); }}>
          <CalendarDays className="mr-2 h-4 w-4" />
          Apply for Leave
        </Button>
      </div>

      {/* Leave Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {leaveBalance.map((leave) => {
          const pct = (leave.remaining / leave.total) * 100;
          return (
            <Card key={leave.type}>
              <CardContent className="pt-4 pb-4">
                <p className="text-sm font-medium text-muted-foreground">{leave.type}</p>
                <div className="flex items-end gap-1 mt-1">
                  <span className="text-3xl font-bold">{leave.remaining}</span>
                  <span className="text-sm text-muted-foreground mb-1">/ {leave.total}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5 mt-3">
                  <div
                    className={`h-2.5 rounded-full ${leave.color} transition-all`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  {leave.used} used, {leave.remaining} remaining
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Leave History Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Leave History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead className="text-center">Days</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead>Applied On</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaveHistory.map((leave) => (
                <TableRow key={leave.id}>
                  <TableCell className="font-medium text-sm">{leave.type}</TableCell>
                  <TableCell className="text-sm">{formatDate(leave.from)}</TableCell>
                  <TableCell className="text-sm">{formatDate(leave.to)}</TableCell>
                  <TableCell className="text-center font-medium">{leave.days}</TableCell>
                  <TableCell className="text-sm max-w-[200px] truncate">{leave.reason}</TableCell>
                  <TableCell className="text-center">{statusBadge(leave.status)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(leave.appliedOn)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setViewLeave(leave)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* APPLY LEAVE DIALOG */}
      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-blue-600" />
              Apply for Leave
            </DialogTitle>
            <DialogDescription>Submit your leave application for approval</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Leave Type</Label>
              <Select value={leaveType} onValueChange={(v) => v && setLeaveType(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="casual">Casual Leave (8 remaining)</SelectItem>
                  <SelectItem value="sick">Sick Leave (6 remaining)</SelectItem>
                  <SelectItem value="earned">Earned Leave (15 remaining)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="from-date">From Date</Label>
                <Input
                  id="from-date"
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="to-date">To Date</Label>
                <Input
                  id="to-date"
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="leave-reason">Reason</Label>
              <Textarea
                id="leave-reason"
                placeholder="Describe the reason for your leave..."
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Attachment (optional)</Label>
              <div
                className="border-2 border-dashed rounded-lg p-3 text-center cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => setAttachment('medical-certificate.pdf')}
              >
                {attachment ? (
                  <p className="text-sm flex items-center justify-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    {attachment}
                  </p>
                ) : (
                  <div className="space-y-1">
                    <Upload className="h-5 w-5 mx-auto text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Click to upload supporting document</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!fromDate || !toDate) {
                  toast.error('Select from and to dates');
                  return;
                }
                addStaffLeave({
                  applicantId: user?.id ?? teacher?.id ?? 'USR003',
                  applicantName,
                  type: leaveTypeMap[leaveType] ?? 'Casual Leave',
                  from: fromDate,
                  to: toDate,
                  reason: reason.trim() || 'Leave application',
                });
                setApplyOpen(false);
                resetForm();
                toast.success('Leave application submitted');
              }}
            >
              <Send className="mr-2 h-4 w-4" />
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* VIEW LEAVE DETAIL MODAL */}
      <Dialog open={!!viewLeave} onOpenChange={(open) => { if (!open) setViewLeave(null); }}>
        <DialogContent className="sm:max-w-md">
          {viewLeave && (
            <>
              <DialogHeader>
                <DialogTitle>Leave Details</DialogTitle>
                <DialogDescription>Application #{viewLeave.id}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Leave Type</p>
                    <p className="text-sm font-medium">{viewLeave.type}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <p className="text-sm font-medium">{viewLeave.days} day(s)</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">From</p>
                    <p className="text-sm">{formatDate(viewLeave.from)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">To</p>
                    <p className="text-sm">{formatDate(viewLeave.to)}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground">Reason</p>
                    <p className="text-sm">{viewLeave.reason}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Applied On</p>
                    <p className="text-sm">{formatDate(viewLeave.appliedOn)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Current Status</p>
                    {statusBadge(viewLeave.status)}
                  </div>
                </div>

                {/* Approval Chain */}
                <div>
                  <p className="text-sm font-medium mb-3">Approval Chain</p>
                  <div className="space-y-0">
                    {/* Applied */}
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <div className="h-3 w-3 rounded-full bg-blue-500 border-2 border-blue-500" />
                        <div className="w-0.5 h-8 bg-blue-200" />
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">Applied</p>
                          <Badge variant="secondary" className="bg-blue-50 text-blue-700 text-[10px]">Submitted</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{formatDate(viewLeave.appliedOn)}</p>
                      </div>
                    </div>

                    {/* HOD */}
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`h-3 w-3 rounded-full border-2 ${viewLeave.hodStatus === 'Approved' ? 'bg-green-500 border-green-500' : viewLeave.hodStatus === 'Rejected' ? 'bg-red-500 border-red-500' : 'bg-white border-amber-400'}`} />
                        <div className="w-0.5 h-8 bg-gray-200" />
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">HOD Review</p>
                          {statusBadge(viewLeave.hodStatus)}
                        </div>
                        {viewLeave.hodDate && <p className="text-xs text-muted-foreground">{formatDate(viewLeave.hodDate)}</p>}
                      </div>
                    </div>

                    {/* Principal */}
                    <div className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <div className={`h-3 w-3 rounded-full border-2 ${viewLeave.principalStatus === 'Approved' ? 'bg-green-500 border-green-500' : viewLeave.principalStatus === 'Rejected' ? 'bg-red-500 border-red-500' : 'bg-white border-amber-400'}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">Principal Approval</p>
                          {statusBadge(viewLeave.principalStatus)}
                        </div>
                        {viewLeave.principalDate && <p className="text-xs text-muted-foreground">{formatDate(viewLeave.principalDate)}</p>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setViewLeave(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
