'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuthStore } from '@/lib/store';
import { useCurrentFamily } from '@/hooks/use-current-records';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useAnnouncementsStore } from '@/lib/stores/announcements-store';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { useLeavesStore } from '@/lib/stores/leaves-store';
import { useTransportStore } from '@/lib/stores/transport-store';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useExamsStore } from '@/lib/stores/exams-store';
import { familyFeeSummary, formatINR } from '@/lib/selectors';
import { toast } from 'sonner';
import type { FeeRecord } from '@/data/fees';
import {
  CalendarCheck,
  GraduationCap,
  IndianRupee,
  ClipboardList,
  Megaphone,
  MessageSquare,
  Bus,
  FileText,
  CreditCard,
  TrendingUp,
  MapPin,
  Clock,
  Users,
} from 'lucide-react';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const performanceTrend = [
  { exam: 'UT-1', score: 82 },
  { exam: 'UT-2', score: 85 },
  { exam: 'Mid', score: 79 },
  { exam: 'UT-3', score: 88 },
  { exam: 'UT-4', score: 84 },
  { exam: 'Final', score: 87.5 },
];

const ATTENDANCE_COLORS = ['#3B82F6', '#EF4444', '#F59E0B'];

function mapPayMode(mode: string): NonNullable<FeeRecord['paymentMode']> {
  if (mode === 'UPI') return 'UPI';
  return 'Online';
}

export default function ParentDashboard() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { family, children } = useCurrentFamily();
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const collectFamilyFees = useFeesStore((s) => s.collectFamilyFees);
  const announcements = useAnnouncementsStore((s) => s.announcements);
  const sendMessage = useMessagesStore((s) => s.sendMessage);
  const addStudentLeave = useLeavesStore((s) => s.addStudentLeave);
  const routes = useTransportStore((s) => s.routes);
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const results = useExamsStore((s) => s.results);

  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [paymentDetail, setPaymentDetail] = useState('');
  const [msgTo, setMsgTo] = useState('Class Teacher');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [leaveFrom, setLeaveFrom] = useState('');
  const [leaveTo, setLeaveTo] = useState('');
  const [leaveType, setLeaveType] = useState('');
  const [leaveReason, setLeaveReason] = useState('');

  const familyFee = family ? familyFeeSummary(family, children, feeRecords) : null;
  const feePaid = familyFee?.paid ?? 0;
  const feeTotal = familyFee?.netAmount ?? 0;
  const feePercent = feeTotal > 0 ? Math.round((feePaid / feeTotal) * 100) : 0;
  const firstChild = children[0];
  const attendance = firstChild
    ? studentAttendance.find((a) => a.studentId === firstChild.id)
    : undefined;
  const latestResult = firstChild
    ? results.find((r) => r.studentId === firstChild.id)
    : undefined;

  const parentAnnouncements = announcements
    .filter((a) => a.audience === 'All' || a.audience === 'Parents')
    .slice(0, 3);

  const route = routes.find((item) => firstChild && (item as typeof item & { studentIds?: string[] }).studentIds?.includes(firstChild.id));
  const pickupStop =
    route?.stops.find((s) => s.name === 'Chinhat Tiraha') ?? route?.stops[0];
  const nextStopIndex = route && pickupStop
    ? route.stops.findIndex((s) => s.name === pickupStop.name) + 1
    : 0;
  const nextStop = route?.stops[nextStopIndex] ?? pickupStop;

  const presentPct = attendance?.percentage ?? 94.2;
  const absentPct = attendance
    ? Math.round((attendance.totalAbsent / Math.max(attendance.totalDays, 1)) * 1000) / 10
    : 3.8;
  const latePct = Math.max(0, Math.round((100 - presentPct - absentPct) * 10) / 10);
  const attendanceSummary = [
    { name: 'Present', value: presentPct },
    { name: 'Absent', value: absentPct },
    { name: 'Late', value: latePct },
  ];

  const openPay = () => {
    setPayAmount(String(familyFee?.due || familyFee?.netAmount || 0));
    setActiveDialog('pay-fees');
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-700 p-6 shadow-lg shadow-indigo-500/20">
        <h1 className="text-2xl font-bold text-white">Welcome, {user?.name ?? family?.primaryContact ?? 'Parent'}</h1>
        <p className="text-indigo-200 text-sm mt-1">
          Parent Dashboard · {children.length} children enrolled
        </p>
      </div>

      {/* Children overview */}
      <Card className="rounded-2xl shadow-lg border-0 bg-gradient-to-r from-slate-50 to-blue-50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-indigo-900">My Children</h2>
            {familyFee && familyFee.totalDiscount > 0 && (
              <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 ml-auto">
                Sibling savings {formatINR(familyFee.totalDiscount)} this quarter
              </Badge>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {children.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => router.push('/dashboard/parent/children')}
                className="flex items-center gap-3 rounded-xl border bg-white p-3 text-left hover:shadow-md transition-shadow"
              >
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-lg font-bold shrink-0">
                  {child.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold truncate">{child.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Class {child.class}-{child.section} · Child #{child.siblingOrder}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 4 Gradient Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 p-5 shadow-lg shadow-blue-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <CalendarCheck className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{attendance ? `${attendance.percentage}%` : '—'}</p>
          <p className="text-sm text-white/80 mt-1">Attendance</p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-green-500 to-green-700 p-5 shadow-lg shadow-green-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{latestResult ? `${latestResult.percentage}%` : '—'}</p>
          <p className="text-sm text-white/80 mt-1">Last Exam</p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-red-500 to-red-700 p-5 shadow-lg shadow-red-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <IndianRupee className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{formatINR(familyFee?.due ?? 0)}</p>
          <p className="text-sm text-white/80 mt-1">Family Fees Due</p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 p-5 shadow-lg shadow-amber-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <ClipboardList className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{children.length}</p>
          <p className="text-sm text-white/80 mt-1">Children Linked</p>
        </div>
      </div>

      {/* Performance Trend + Attendance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              Child Performance Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="exam" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} domain={[60, 100]} />
                  <Tooltip
                    formatter={(value) => [`${value}%`, 'Score']}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    dot={{ fill: '#10B981', r: 5 }}
                    activeDot={{ r: 7, fill: '#059669' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-blue-500" />
              Attendance Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendanceSummary}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, value }) => `${name} ${value}%`}
                  >
                    {attendanceSummary.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={ATTENDANCE_COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value}%`, 'Percentage']}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fee Status */}
      <Card className="rounded-2xl shadow-lg">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-green-500" />
            Fee Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Annual Fee (2025-26)</p>
                <p className="text-2xl font-bold mt-1">{formatINR(feePaid)} <span className="text-sm font-normal text-muted-foreground">of {formatINR(feeTotal)}</span></p>
              </div>
              <div className="text-right">
                <Badge className={feePercent >= 75 ? 'bg-green-100 text-green-700 hover:bg-green-100' : 'bg-amber-100 text-amber-700 hover:bg-amber-100'}>
                  {feePercent}% Paid
                </Badge>
              </div>
            </div>
            <div className="w-full h-4 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-500"
                style={{ width: `${feePercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Paid: {formatINR(feePaid)}</span>
              <span className="text-red-600 font-medium">Due: {formatINR(familyFee?.due ?? 0)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Announcements + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-amber-500" />
              Institute Announcements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {parentAnnouncements.map((ann) => (
                <div key={ann.id} className="rounded-xl border p-3.5 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium">{ann.title}</p>
                    <Badge
                      className={
                        ann.priority === 'High'
                          ? 'bg-red-100 text-red-700 hover:bg-red-100'
                          : ann.priority === 'Medium'
                          ? 'bg-amber-100 text-amber-700 hover:bg-amber-100'
                          : 'bg-green-100 text-green-700 hover:bg-green-100'
                      }
                    >
                      {ann.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{ann.content}</p>
                  <p className="text-[10px] text-muted-foreground mt-1.5">{ann.date}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 grid-cols-2">
              <Button
                className="h-auto py-5 flex-col gap-2 rounded-xl bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg shadow-green-500/20"
                onClick={openPay}
              >
                <CreditCard className="h-5 w-5" />
                <span className="text-xs font-medium">Pay Fees</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-5 flex-col gap-2 rounded-xl border-2 hover:bg-blue-50 hover:border-blue-200"
                onClick={() => setActiveDialog('message-teacher')}
              >
                <MessageSquare className="h-5 w-5 text-blue-500" />
                <span className="text-xs font-medium">Message Teacher</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-5 flex-col gap-2 rounded-xl border-2 hover:bg-amber-50 hover:border-amber-200"
                onClick={() => setActiveDialog('apply-leave')}
              >
                <FileText className="h-5 w-5 text-amber-500" />
                <span className="text-xs font-medium">Apply Leave</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-5 flex-col gap-2 rounded-xl border-2 hover:bg-purple-50 hover:border-purple-200"
                onClick={() => router.push('/dashboard/parent/academics')}
              >
                <GraduationCap className="h-5 w-5 text-purple-500" />
                <span className="text-xs font-medium">View Report Card</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transport Info Mini Card */}
      <Card className="rounded-2xl shadow-lg border-0 bg-gradient-to-r from-cyan-50 to-blue-50">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Bus className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold">Transport Information</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {route ? `${route.routeName}` : 'No route assigned'}
              </p>
            </div>
            <div className="hidden sm:flex flex-col items-end gap-1">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span>Stop: {pickupStop?.name ?? '—'}</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>Pickup: {pickupStop?.time ?? '—'}</span>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg"
              onClick={() => {
                if (!nextStop) {
                  toast.info('No route stops on file');
                  return;
                }
                toast.info(`Next stop: ${nextStop.name} at ${nextStop.time}`);
              }}
            >
              Track Live
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Pay Fees Dialog */}
      <Dialog open={activeDialog === 'pay-fees'} onOpenChange={(open) => !open && setActiveDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Pay Fees</DialogTitle>
            <DialogDescription>
              Make a fee payment{firstChild ? ` for ${firstChild.name}` : ''}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="rounded-lg border p-3 bg-muted/30">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Amount Due</span>
                <span className="text-lg font-bold text-red-600">{formatINR(familyFee?.due ?? 0)}</span>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pay-amount">Amount to Pay</Label>
              <Input id="pay-amount" type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label>Payment Mode</Label>
              <Select value={paymentMode} onValueChange={(v) => v && setPaymentMode(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select payment mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UPI">UPI</SelectItem>
                  <SelectItem value="Card">Debit / Credit Card</SelectItem>
                  <SelectItem value="Net Banking">Net Banking</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pay-detail">
                {paymentMode === 'UPI' ? 'UPI ID' : paymentMode === 'Card' ? 'Card Number' : 'Account Reference'}
              </Label>
              <Input
                id="pay-detail"
                placeholder={paymentMode === 'UPI' ? 'yourname@upi' : paymentMode === 'Card' ? 'XXXX XXXX XXXX XXXX' : 'Reference number'}
                value={paymentDetail}
                onChange={(e) => setPaymentDetail(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveDialog(null)}>Cancel</Button>
            <Button onClick={() => {
              if (!family || !familyFee) {
                toast.error('No family fee record');
                return;
              }
              const amount = Number(payAmount) || familyFee.due;
              if (familyFee.due <= 0) {
                toast.info('All family fees are paid');
                setActiveDialog(null);
                return;
              }
              const dueIds = familyFee.records.filter((r) => r.due > 0).map((r) => r.id);
              collectFamilyFees(
                family.id,
                family.primaryContact,
                dueIds,
                amount,
                mapPayMode(paymentMode),
                paymentDetail || 'Parent portal payment'
              );
              setActiveDialog(null);
              toast.success(`Paid ${formatINR(amount)}`);
            }}>
              Pay {formatINR(Number(payAmount) || 0)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Message Teacher Dialog */}
      <Dialog open={activeDialog === 'message-teacher'} onOpenChange={(open) => !open && setActiveDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Message Teacher</DialogTitle>
            <DialogDescription>Send a message to your child&apos;s teacher.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="msg-to">To</Label>
              <Input id="msg-to" value={msgTo} onChange={(e) => setMsgTo(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="msg-subject">Subject</Label>
              <Input id="msg-subject" placeholder="e.g. Regarding progress" value={msgSubject} onChange={(e) => setMsgSubject(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="msg-body">Message</Label>
              <Textarea id="msg-body" placeholder="Type your message..." rows={4} value={msgBody} onChange={(e) => setMsgBody(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveDialog(null)}>Cancel</Button>
            <Button onClick={() => {
              if (!msgSubject.trim() || !msgBody.trim()) {
                toast.error('Enter a subject and message');
                return;
              }
              sendMessage({
                to: msgTo,
                recipient: msgTo,
                recipientCount: 1,
                subject: msgSubject.trim(),
                body: msgBody.trim(),
                channel: 'App Notification',
                senderRole: 'parent',
              });
              setActiveDialog(null);
              setMsgSubject('');
              setMsgBody('');
              toast.success('Message sent');
            }}>
              Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Apply Leave Dialog */}
      <Dialog open={activeDialog === 'apply-leave'} onOpenChange={(open) => !open && setActiveDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Apply Leave</DialogTitle>
            <DialogDescription>
              Submit a leave application{firstChild ? ` for ${firstChild.name}` : ''}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Student Name</Label>
              <Input value={firstChild ? firstChild.name : ''} disabled />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="leave-from">From Date</Label>
                <Input id="leave-from" type="date" value={leaveFrom} onChange={(e) => setLeaveFrom(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="leave-to">To Date</Label>
                <Input id="leave-to" type="date" value={leaveTo} onChange={(e) => setLeaveTo(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Leave Type</Label>
              <Select value={leaveType} onValueChange={(v) => v && setLeaveType(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sick">Sick Leave</SelectItem>
                  <SelectItem value="Personal">Personal</SelectItem>
                  <SelectItem value="Family">Family Emergency</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="leave-reason">Reason</Label>
              <Textarea id="leave-reason" placeholder="Please describe the reason for leave..." rows={3} value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveDialog(null)}>Cancel</Button>
            <Button onClick={() => {
              if (!firstChild) {
                toast.error('No child linked');
                return;
              }
              if (!leaveFrom || !leaveTo) {
                toast.error('Select from and to dates');
                return;
              }
              addStudentLeave({
                studentId: firstChild.id,
                studentName: firstChild.name,
                fromDate: leaveFrom,
                toDate: leaveTo,
                type: leaveType || 'Personal',
                reason: leaveReason.trim() || 'Leave application',
              });
              setActiveDialog(null);
              setLeaveFrom('');
              setLeaveTo('');
              setLeaveType('');
              setLeaveReason('');
              toast.success('Leave application submitted');
            }}>
              Apply Leave
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
