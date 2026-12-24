'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { toast } from 'sonner';
import { recentActivities } from '@/data/dashboard-stats';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { formatINR } from '@/lib/selectors';
import { todayISO } from '@/lib/ids';
import type { Student } from '@/data/students';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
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
import {
  Users,
  GraduationCap,
  IndianRupee,
  Clock,
  TrendingUp,
  TrendingDown,
  UserPlus,
  ClipboardCheck,
  Receipt,
  Megaphone,
  Calendar,
  UserCheck,
  CreditCard,
  Bell,
  Activity,
  FileText,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

const activityIcons: Record<string, typeof Users> = {
  admission: UserPlus,
  fee: CreditCard,
  attendance: ClipboardCheck,
  exam: GraduationCap,
  announcement: Bell,
  staff: UserCheck,
};

const activityColors: Record<string, string> = {
  admission: 'bg-emerald-500',
  fee: 'bg-blue-500',
  attendance: 'bg-violet-500',
  exam: 'bg-amber-500',
  announcement: 'bg-rose-500',
  staff: 'bg-cyan-500',
};

const upcomingEvents = [
  { name: 'Annual Day Celebration', date: 'Apr 15, 2026', badge: 'Cultural', color: 'bg-blue-100 text-blue-700' },
  { name: 'Parent-Teacher Meeting', date: 'Apr 20, 2026', badge: 'Meeting', color: 'bg-green-100 text-green-700' },
  { name: 'Mid-Term Examinations', date: 'Apr 28, 2026', badge: 'Exam', color: 'bg-red-100 text-red-700' },
  { name: 'Science Exhibition', date: 'May 05, 2026', badge: 'Event', color: 'bg-purple-100 text-purple-700' },
  { name: 'Summer Break Begins', date: 'May 15, 2026', badge: 'Holiday', color: 'bg-amber-100 text-amber-700' },
];

const attendanceData = [
  { name: 'Present', value: 94.2, color: '#10b981' },
  { name: 'Absent', value: 4.4, color: '#ef4444' },
  { name: 'Late', value: 1.4, color: '#f59e0b' },
];

const quickActions = [
  {
    label: 'Add Student',
    icon: UserPlus,
    gradient: 'from-blue-500 to-blue-600',
    dialogKey: 'add-student',
  },
  {
    label: 'Mark Attendance',
    icon: ClipboardCheck,
    gradient: 'from-emerald-500 to-emerald-600',
    dialogKey: 'mark-attendance',
  },
  {
    label: 'Collect Fee',
    icon: Receipt,
    gradient: 'from-violet-500 to-violet-600',
    dialogKey: 'collect-fee',
  },
  {
    label: 'Send Notice',
    icon: Megaphone,
    gradient: 'from-rose-500 to-rose-600',
    dialogKey: 'send-notice',
  },
  {
    label: 'View Reports',
    icon: FileText,
    gradient: 'from-amber-500 to-amber-600',
    dialogKey: 'view-reports',
  },
];

function formatRevenue(value: number) {
  return `₹${(value / 100000).toFixed(1)}L`;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeDialog, setActiveDialog] = useState<string | null>(null);
  const students = useStudentsStore((s) => s.students);
  const addStudent = useStudentsStore((s) => s.addStudent);
  const teachers = useTeachersStore((s) => s.teachers);
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const collectFee = useFeesStore((s) => s.collectFee);
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const dailyRecords = useAttendanceStore((s) => s.dailyRecords);
  const submitClassAttendance = useAttendanceStore((s) => s.submitClassAttendance);
  const sendMessage = useMessagesStore((s) => s.sendMessage);

  // Add Student form state
  const [addFirstName, setAddFirstName] = useState('');
  const [addLastName, setAddLastName] = useState('');
  const [addClass, setAddClass] = useState('');
  const [addSection, setAddSection] = useState('');
  const [addGender, setAddGender] = useState('');
  const [addDob, setAddDob] = useState('');
  const [addFatherName, setAddFatherName] = useState('');
  const [addMotherName, setAddMotherName] = useState('');
  const [addPhone, setAddPhone] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addAddress, setAddAddress] = useState('');
  const [addCategory, setAddCategory] = useState('');

  // Mark Attendance state
  const [attendanceClass, setAttendanceClass] = useState('');
  const [attendanceMarks, setAttendanceMarks] = useState<Record<string, 'present' | 'absent'>>({});

  // Collect Fee state
  const [feeStudentName, setFeeStudentName] = useState('');
  const [feeAmount, setFeeAmount] = useState('');
  const [feePaymentMode, setFeePaymentMode] = useState('');
  const [feeReferenceNo, setFeeReferenceNo] = useState('');

  // Send Notice state
  const [noticeTo, setNoticeTo] = useState('');
  const [noticeSubject, setNoticeSubject] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [noticeChannel, setNoticeChannel] = useState('');

  const filteredStudents = attendanceClass
    ? students.filter((s) => s.class === Number(attendanceClass))
    : [];

  function handleQuickAction(dialogKey: string) {
    if (dialogKey === 'view-reports') {
      router.push('/dashboard/admin/reports');
      return;
    }
    setActiveDialog(dialogKey);
  }

  function closeDialog() {
    setActiveDialog(null);
  }

  function handleAddStudentSubmit() {
    const name = `${addFirstName.trim()} ${addLastName.trim()}`.trim();
    if (!name || !addFatherName.trim() || !addMotherName.trim() || !addClass || !addSection) {
      toast.error('Name, parents, class, and section are required.');
      return;
    }
    const classNum = Number(addClass);
    const rolls = students.filter((s) => s.class === classNum && s.section === addSection).map((s) => s.rollNo);
    const category = (['General', 'SC', 'ST', 'OBC', 'EWS'].includes(addCategory) ? addCategory : 'General') as Student['category'];
    addStudent({
      name,
      fatherName: addFatherName.trim(),
      motherName: addMotherName.trim(),
      class: classNum,
      section: addSection,
      rollNo: (rolls.length ? Math.max(...rolls) : 0) + 1,
      gender: addGender === 'Female' ? 'Female' : 'Male',
      dob: addDob || '2011-01-01',
      bloodGroup: 'O+',
      category,
      religion: 'Hindu',
      phone: addPhone.trim(),
      email: addEmail.trim(),
      address: addAddress.trim(),
      admissionDate: todayISO(),
      aadhaarRef: 'XXXX-XXXX-0000',
      photo: '/images/students/student-1.jpg',
      status: 'active',
      familyId: null,
      siblingOrder: 1,
    });
    toast.success(`Added ${name}`);
    closeDialog();
    setAddFirstName('');
    setAddLastName('');
    setAddClass('');
    setAddSection('');
    setAddGender('');
    setAddDob('');
    setAddFatherName('');
    setAddMotherName('');
    setAddPhone('');
    setAddEmail('');
    setAddAddress('');
    setAddCategory('');
  }

  function handleMarkAttendanceSubmit() {
    if (!attendanceClass) {
      toast.error('Select a class.');
      return;
    }
    const classNum = Number(attendanceClass);
    const bySection = new Map<string, typeof students>();
    filteredStudents.forEach((s) => {
      const list = bySection.get(s.section) ?? [];
      list.push(s);
      bySection.set(s.section, list);
    });
    bySection.forEach((list, section) => {
      submitClassAttendance(
        todayISO(),
        classNum,
        section,
        list.map((s) => ({
          studentId: s.id,
          studentName: s.name,
          class: s.class,
          section: s.section,
          status: attendanceMarks[s.id] === 'absent' ? 'absent' : 'present',
        }))
      );
    });
    toast.success(`Attendance submitted for Class ${attendanceClass}`);
    closeDialog();
    setAttendanceClass('');
    setAttendanceMarks({});
  }

  function handleCollectFeeSubmit() {
    const q = feeStudentName.trim().toLowerCase();
    const student = students.find((s) => s.name.toLowerCase() === q || s.name.toLowerCase().includes(q));
    const record = student ? feeRecords.find((r) => r.studentId === student.id) : undefined;
    if (!student || !record) {
      toast.error('Matching student with a fee record was not found.');
      return;
    }
    const amount = Number(feeAmount) || 0;
    if (amount <= 0) {
      toast.error('Enter a valid amount.');
      return;
    }
    const mode = feePaymentMode === 'UPI' ? 'UPI' : feePaymentMode === 'Cheque' ? 'Cheque' : feePaymentMode === 'Cash' ? 'Cash' : 'Online';
    collectFee(record.id, amount, mode);
    toast.success(`Collected ${formatINR(amount)} for ${student.name}`);
    closeDialog();
    setFeeStudentName('');
    setFeeAmount('');
    setFeePaymentMode('');
    setFeeReferenceNo('');
  }

  function handleSendNoticeSubmit() {
    if (!noticeSubject.trim() || !noticeMessage.trim()) {
      toast.error('Subject and message are required.');
      return;
    }
    sendMessage({
      to: noticeTo || 'All',
      recipient: noticeTo || 'All',
      recipientCount: noticeTo === 'Teachers' ? teachers.length : noticeTo === 'Parents' ? students.length : students.length,
      subject: noticeSubject.trim(),
      body: noticeMessage.trim(),
      channel: noticeChannel || 'SMS',
      senderRole: 'admin',
    });
    toast.success('Notice sent');
    closeDialog();
    setNoticeTo('');
    setNoticeSubject('');
    setNoticeMessage('');
    setNoticeChannel('');
  }

  const collectedAmount = feeRecords.reduce((s, r) => s + r.paid, 0);
  const pendingAmount = feeRecords.reduce((s, r) => s + r.due, 0);
  const totalFee = collectedAmount + pendingAmount || 1;
  const collectedPercent = Math.round((collectedAmount / totalFee) * 100);
  const monthlyRevenue = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of feeRecords) {
      if (!r.paymentDate || r.paid <= 0) continue;
      const d = new Date(r.paymentDate);
      if (Number.isNaN(d.getTime())) continue;
      const key = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      map.set(key, (map.get(key) ?? 0) + r.paid);
    }
    return Array.from(map.entries()).map(([month, amount]) => ({ month, amount }));
  }, [feeRecords]);
  const classWiseStrength = useMemo(() => {
    const map = new Map<number, { class: number; boys: number; girls: number; total: number }>();
    for (const s of students.filter((row) => row.status === 'active')) {
      const row = map.get(s.class) ?? { class: s.class, boys: 0, girls: 0, total: 0 };
      if (s.gender === 'Female') row.girls += 1;
      else row.boys += 1;
      row.total += 1;
      map.set(s.class, row);
    }
    return Array.from(map.values()).sort((a, b) => a.class - b.class);
  }, [students]);
  const dueStudents = feeRecords.filter((r) => r.due > 0).length;
  const avgAttendance = studentAttendance.length
    ? Math.round((studentAttendance.reduce((s, r) => s + r.percentage, 0) / studentAttendance.length) * 10) / 10
    : 0;
  const newAdmissions = students.filter((s) => s.admissionDate.startsWith('2026') || s.admissionDate.startsWith('2025')).length;
  const latestDaily = dailyRecords[0];
  const presentToday = latestDaily?.classWise.reduce((s, c) => s + c.present, 0) ?? 0;
  const absentToday = latestDaily?.classWise.reduce((s, c) => s + c.absent, 0) ?? 0;

  const todaySummary = [
    { label: 'Present', count: presentToday, color: 'bg-emerald-500', textColor: 'text-emerald-600' },
    { label: 'Absent', count: absentToday, color: 'bg-red-500', textColor: 'text-red-600' },
    { label: 'Late', count: 0, color: 'bg-amber-500', textColor: 'text-amber-600' },
    { label: 'On Leave', count: 0, color: 'bg-slate-400', textColor: 'text-slate-600' },
  ];

  const statCards = [
    {
      title: 'Total Students',
      value: students.length.toLocaleString('en-IN'),
      change: '+3.2%',
      changeType: 'up' as const,
      icon: Users,
      gradient: 'from-blue-500 to-blue-700',
      shadowColor: 'shadow-blue-500/25',
    },
    {
      title: 'Total Teachers',
      value: teachers.length.toString(),
      change: '+5 new',
      changeType: 'up' as const,
      icon: GraduationCap,
      gradient: 'from-emerald-500 to-emerald-700',
      shadowColor: 'shadow-emerald-500/25',
    },
    {
      title: 'Revenue Collected',
      value: formatINR(collectedAmount),
      change: '+12.5%',
      changeType: 'up' as const,
      icon: IndianRupee,
      gradient: 'from-violet-500 to-violet-700',
      shadowColor: 'shadow-violet-500/25',
    },
    {
      title: 'Pending Fees',
      value: formatINR(pendingAmount),
      change: `${dueStudents} students`,
      changeType: 'down' as const,
      icon: Clock,
      gradient: 'from-rose-500 to-orange-600',
      shadowColor: 'shadow-rose-500/25',
    },
    {
      title: 'Avg Attendance',
      value: `${avgAttendance}%`,
      change: '+1.4%',
      changeType: 'up' as const,
      icon: TrendingUp,
      gradient: 'from-teal-500 to-teal-700',
      shadowColor: 'shadow-teal-500/25',
    },
    {
      title: 'New Admissions',
      value: newAdmissions.toString(),
      change: '2026-27',
      changeType: 'neutral' as const,
      icon: UserPlus,
      gradient: 'from-amber-500 to-amber-700',
      shadowColor: 'shadow-amber-500/25',
    },
  ];

  const today = new Date();
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            {greeting}, Dr. Priya Sharma
          </h1>
          <p className="text-muted-foreground mt-1">{dateStr} &mdash; Academic Session 2025-26</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <Button
                key={qa.label}
                size="sm"
                className={`bg-gradient-to-r ${qa.gradient} text-white border-0 shadow-md hover:shadow-lg transition-all hover:scale-105`}
                onClick={() => handleQuickAction(qa.dialogKey)}
              >
                <Icon className="mr-1.5 h-4 w-4" />
                {qa.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Stat Cards Row */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.gradient} ${stat.shadowColor} shadow-lg p-5 text-white transition-all hover:scale-[1.02] hover:shadow-xl`}
            >
              {/* Decorative circle */}
              <div className="absolute -top-4 -right-4 h-20 w-20 rounded-full bg-white/10" />
              <div className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-white/5" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  {stat.changeType === 'up' && (
                    <span className="flex items-center gap-0.5 text-xs font-medium bg-white/20 rounded-full px-2 py-0.5">
                      <TrendingUp className="h-3 w-3" /> {stat.change}
                    </span>
                  )}
                  {stat.changeType === 'down' && (
                    <span className="flex items-center gap-0.5 text-xs font-medium bg-white/20 rounded-full px-2 py-0.5">
                      <TrendingDown className="h-3 w-3" /> {stat.change}
                    </span>
                  )}
                  {stat.changeType === 'neutral' && (
                    <span className="text-xs font-medium bg-white/20 rounded-full px-2 py-0.5">
                      {stat.change}
                    </span>
                  )}
                </div>
                <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
                <p className="text-sm text-white/80 mt-1">{stat.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Revenue Trend */}
        <Card className="rounded-2xl shadow-lg border-0">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Monthly Revenue Trend</CardTitle>
              <Badge variant="secondary" className="text-xs">FY 2025-26</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={monthlyRevenue} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="month"
                  tickFormatter={(v: string) => v.split(' ')[0].slice(0, 3)}
                  tick={{ fontSize: 11, fill: '#9ca3af' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => `₹${(v / 100000).toFixed(0)}L`}
                  tick={{ fontSize: 11, fill: '#9ca3af' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [formatRevenue(Number(value)), 'Revenue']}
                  labelFormatter={(label) => String(label)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Class-wise Student Distribution */}
        <Card className="rounded-2xl shadow-lg border-0">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Class-wise Student Distribution</CardTitle>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-blue-500 inline-block" /> Boys</span>
                <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-pink-400 inline-block" /> Girls</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={classWiseStrength} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="class"
                  tickFormatter={(v: number) => `${v}`}
                  tick={{ fontSize: 11, fill: '#9ca3af' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#9ca3af' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  }}
                  formatter={(value, name) => [value, name === 'boys' ? 'Boys' : 'Girls']}
                  labelFormatter={(label) => `Class ${label}`}
                />
                <Bar dataKey="boys" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} name="boys" />
                <Bar dataKey="girls" stackId="a" fill="#f472b6" radius={[4, 4, 0, 0]} name="girls" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Middle Row - 3 Cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Attendance Overview */}
        <Card className="rounded-2xl shadow-lg border-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Attendance Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center">
              <div className="relative">
                <ResponsiveContainer width={200} height={200}>
                  <PieChart>
                    <Pie
                      data={attendanceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {attendanceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`${value}%`, '']}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">94.2%</span>
                  <span className="text-xs text-muted-foreground">Present</span>
                </div>
              </div>
            </div>
            <div className="flex justify-center gap-5 mt-2">
              {attendanceData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-muted-foreground">{item.name} ({item.value}%)</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Fee Collection Progress */}
        <Card className="rounded-2xl shadow-lg border-0">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Fee Collection Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="text-center">
              <p className="text-4xl font-bold text-gray-900 dark:text-white">{collectedPercent}%</p>
              <p className="text-xs text-muted-foreground mt-1">Overall Collection Rate</p>
            </div>

            <Progress value={collectedPercent} className="h-3 rounded-full" />

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Collected</span>
                </div>
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{formatINR(collectedAmount)}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-red-50 dark:bg-red-950/30">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium text-red-700 dark:text-red-400">Pending</span>
                </div>
                <span className="text-sm font-bold text-red-700 dark:text-red-400">{formatINR(pendingAmount)}</span>
              </div>
            </div>

            <Button
              className="w-full bg-gradient-to-r from-violet-500 to-violet-600 text-white border-0 shadow-md hover:shadow-lg"
              onClick={() => setActiveDialog('collect-fee')}
            >
              <Receipt className="mr-2 h-4 w-4" />
              Collect Fees Now
            </Button>
          </CardContent>
        </Card>

        {/* Today's Summary */}
        <Card className="rounded-2xl shadow-lg border-0">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Today&apos;s Summary</CardTitle>
              <Badge variant="secondary" className="text-xs">Live</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {todaySummary.map((item) => (
              <div key={item.label} className="flex items-center justify-between p-3 rounded-xl bg-muted/50 hover:bg-muted/80 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`h-3 w-3 rounded-full ${item.color}`} />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                <span className={`text-2xl font-bold ${item.textColor}`}>{item.count.toLocaleString('en-IN')}</span>
              </div>
            ))}

            <div className="pt-2 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Strength</span>
                <span className="text-lg font-bold">{todaySummary.reduce((a, b) => a + b.count, 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Recent Activity - Wider */}
        <Card className="lg:col-span-3 rounded-2xl shadow-lg border-0">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground"
                onClick={() => router.push('/dashboard/admin/reports')}
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.slice(0, 8).map((a, i) => {
                const Icon = activityIcons[a.type] || Activity;
                const bgColor = activityColors[a.type] || 'bg-gray-500';
                return (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors"
                  >
                    <div className={`h-9 w-9 rounded-full ${bgColor} flex items-center justify-center shrink-0 shadow-sm`}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-snug">{a.action}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground font-medium">{a.user}</span>
                        <span className="text-xs text-muted-foreground">&middot;</span>
                        <span className="text-xs text-muted-foreground">{a.time}</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0 capitalize">
                      {a.type}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card className="lg:col-span-2 rounded-2xl shadow-lg border-0">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Upcoming Events</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingEvents.map((event, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors"
                >
                  <div className="flex flex-col items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 shrink-0">
                    <span className="text-[10px] font-semibold text-blue-600 uppercase leading-none">
                      {event.date.split(' ')[0]}
                    </span>
                    <span className="text-lg font-bold text-blue-700 dark:text-blue-400 leading-none">
                      {event.date.split(' ')[1]?.replace(',', '')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{event.name}</p>
                    <p className="text-xs text-muted-foreground">{event.date}</p>
                  </div>
                  <Badge className={`${event.color} border-0 text-[10px] font-medium`}>
                    {event.badge}
                  </Badge>
                </div>
              ))}
            </div>

            <Button
              variant="outline"
              className="w-full mt-4 text-sm"
              onClick={() => router.push('/dashboard/admin/academics')}
            >
              <Calendar className="mr-2 h-4 w-4" />
              View Full Calendar
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* ===== Add Student Dialog ===== */}
      <Dialog open={activeDialog === 'add-student'} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-first-name">First Name</Label>
                <Input id="add-first-name" placeholder="First name" value={addFirstName} onChange={(e) => setAddFirstName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-last-name">Last Name</Label>
                <Input id="add-last-name" placeholder="Last name" value={addLastName} onChange={(e) => setAddLastName(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Class</Label>
                <Select value={addClass} onValueChange={(v) => v && setAddClass(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Class" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>Class {i + 1}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Section</Label>
                <Select value={addSection} onValueChange={(v) => v && setAddSection(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Section" />
                  </SelectTrigger>
                  <SelectContent>
                    {['A', 'B', 'C'].map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select value={addGender} onValueChange={(v) => v && setAddGender(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-dob">Date of Birth</Label>
              <Input id="add-dob" type="date" value={addDob} onChange={(e) => setAddDob(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-father">Father&apos;s Name</Label>
                <Input id="add-father" placeholder="Father's name" value={addFatherName} onChange={(e) => setAddFatherName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-mother">Mother&apos;s Name</Label>
                <Input id="add-mother" placeholder="Mother's name" value={addMotherName} onChange={(e) => setAddMotherName(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-phone">Phone</Label>
                <Input id="add-phone" placeholder="Phone number" value={addPhone} onChange={(e) => setAddPhone(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-email">Email</Label>
                <Input id="add-email" type="email" placeholder="Email address" value={addEmail} onChange={(e) => setAddEmail(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-address">Address</Label>
              <Textarea id="add-address" placeholder="Full address" value={addAddress} onChange={(e) => setAddAddress(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={addCategory} onValueChange={(v) => v && setAddCategory(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {['General', 'SC', 'ST', 'OBC', 'EWS'].map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button onClick={handleAddStudentSubmit} className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
              <UserPlus className="mr-2 h-4 w-4" />
              Save Student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== Mark Attendance Dialog ===== */}
      <Dialog open={activeDialog === 'mark-attendance'} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Mark Attendance</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Select Class</Label>
              <Select value={attendanceClass} onValueChange={(v) => { if (v) { setAttendanceClass(v); setAttendanceMarks({}); } }}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a class" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => (
                    <SelectItem key={i + 1} value={String(i + 1)}>Class {i + 1}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {attendanceClass && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm font-medium text-muted-foreground px-1">
                  <span>Student</span>
                  <span>Status</span>
                </div>
                <div className="space-y-1 max-h-60 overflow-y-auto rounded-lg border p-2">
                  {filteredStudents.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No students found for Class {attendanceClass}</p>
                  )}
                  {filteredStudents.map((s) => {
                    const status = attendanceMarks[s.id] || 'present';
                    return (
                      <div key={s.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                        <div>
                          <p className="text-sm font-medium">{s.name}</p>
                          <p className="text-xs text-muted-foreground">Roll #{s.rollNo} &middot; Section {s.section}</p>
                        </div>
                        <Button
                          size="sm"
                          variant={status === 'present' ? 'default' : 'destructive'}
                          className="text-xs min-w-[80px]"
                          onClick={() =>
                            setAttendanceMarks((prev) => ({
                              ...prev,
                              [s.id]: prev[s.id] === 'absent' ? 'present' : 'absent',
                            }))
                          }
                        >
                          {status === 'present' ? 'Present' : 'Absent'}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button onClick={handleMarkAttendanceSubmit} className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0">
              <ClipboardCheck className="mr-2 h-4 w-4" />
              Submit Attendance
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== Collect Fee Dialog ===== */}
      <Dialog open={activeDialog === 'collect-fee'} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Collect Fee</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="fee-student">Student Name</Label>
              <Input id="fee-student" placeholder="Search student name" value={feeStudentName} onChange={(e) => setFeeStudentName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fee-amount">Amount (₹)</Label>
              <Input id="fee-amount" type="number" placeholder="Enter amount" value={feeAmount} onChange={(e) => setFeeAmount(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Payment Mode</Label>
              <Select value={feePaymentMode} onValueChange={(v) => v && setFeePaymentMode(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select payment mode" />
                </SelectTrigger>
                <SelectContent>
                  {['Cash', 'UPI', 'Card', 'Cheque'].map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fee-ref">Reference No.</Label>
              <Input id="fee-ref" placeholder="Transaction / cheque reference" value={feeReferenceNo} onChange={(e) => setFeeReferenceNo(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button onClick={handleCollectFeeSubmit} className="bg-gradient-to-r from-violet-500 to-violet-600 text-white border-0">
              <Receipt className="mr-2 h-4 w-4" />
              Collect Fee
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== Send Notice Dialog ===== */}
      <Dialog open={activeDialog === 'send-notice'} onOpenChange={(open) => { if (!open) closeDialog(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Compose Notice</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label>To</Label>
              <Select value={noticeTo} onValueChange={(v) => v && setNoticeTo(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select recipients" />
                </SelectTrigger>
                <SelectContent>
                  {['All', 'Class', 'Teachers', 'Parents'].map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notice-subject">Subject</Label>
              <Input id="notice-subject" placeholder="Notice subject" value={noticeSubject} onChange={(e) => setNoticeSubject(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notice-message">Message</Label>
              <Textarea id="notice-message" placeholder="Write your notice here..." rows={4} value={noticeMessage} onChange={(e) => setNoticeMessage(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Channel</Label>
              <Select value={noticeChannel} onValueChange={(v) => v && setNoticeChannel(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select channel" />
                </SelectTrigger>
                <SelectContent>
                  {['SMS', 'WhatsApp', 'Email'].map((ch) => (
                    <SelectItem key={ch} value={ch}>{ch}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button onClick={handleSendNoticeSubmit} className="bg-gradient-to-r from-rose-500 to-rose-600 text-white border-0">
              <Megaphone className="mr-2 h-4 w-4" />
              Send Notice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
