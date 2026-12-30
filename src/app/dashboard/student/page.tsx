'use client';

import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useTimetableStore } from '@/lib/stores/timetable-store';
import { useAnnouncementsStore } from '@/lib/stores/announcements-store';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useExamsStore } from '@/lib/stores/exams-store';
import { useAssignmentsStore } from '@/lib/stores/assignments-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { useOnlineClassesStore } from '@/lib/stores/online-classes-store';
import { absoluteJoinUrl } from '@/lib/meet-link';
import {
  CalendarCheck,
  GraduationCap,
  ClipboardList,
  BookOpen,
  Clock,
  Megaphone,
  FileText,
  TrendingUp,
  CreditCard,
  Calendar,
  Video,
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
  ResponsiveContainer,
} from 'recharts';

const weeklyPerformance: { day: string; score: number }[] = [];

const ATTENDANCE_COLORS = ['#3B82F6', '#EF4444', '#F59E0B'];


const quickLinks = [
  { label: 'Report Card', icon: FileText, color: 'from-blue-500 to-blue-600', shadowColor: 'shadow-blue-500/20', path: '/dashboard/student/results' },
  { label: 'Assignments', icon: ClipboardList, color: 'from-amber-500 to-amber-600', shadowColor: 'shadow-amber-500/20', path: '/dashboard/student/assignments' },
  { label: 'Fee Details', icon: CreditCard, color: 'from-purple-500 to-purple-600', shadowColor: 'shadow-purple-500/20', path: '/dashboard/student/fees' },
];

const subjectColors: Record<string, string> = {
  Mathematics: 'border-l-blue-500 bg-blue-50/50',
  English: 'border-l-green-500 bg-green-50/50',
  Hindi: 'border-l-orange-500 bg-orange-50/50',
  'Science (Physics)': 'border-l-purple-500 bg-purple-50/50',
  'Science (Chemistry)': 'border-l-red-500 bg-red-50/50',
  'Science (Biology)': 'border-l-emerald-500 bg-emerald-50/50',
  'Social Science': 'border-l-yellow-500 bg-yellow-50/50',
  'Computer Science': 'border-l-cyan-500 bg-cyan-50/50',
  'Computer Science (Lab)': 'border-l-cyan-500 bg-cyan-50/50',
  'Physical Education': 'border-l-rose-500 bg-rose-50/50',
  Art: 'border-l-pink-500 bg-pink-50/50',
  Music: 'border-l-violet-500 bg-violet-50/50',
  Library: 'border-l-amber-500 bg-amber-50/50',
  'Science (Chemistry Lab)': 'border-l-red-500 bg-red-50/50',
  'Class Assembly': 'border-l-slate-500 bg-slate-50/50',
};

export default function StudentDashboard() {
  const router = useRouter();
  const student = useCurrentStudent();
  const periods = useTimetableStore((s) => s.periods);
  const timetables = useTimetableStore((s) => s.timetables);
  const announcements = useAnnouncementsStore((s) => s.announcements);
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const results = useExamsStore((s) => s.results);
  const assignments = useAssignmentsStore((s) => s.assignments);
  const submissions = useAssignmentsStore((s) => s.submissions);
  const academicClasses = useAcademicStore((s) => s.classes);
  const onlineClasses = useOnlineClassesStore((s) => s.classes);
  const examTypes = useExamsStore((s) => s.examTypes);

  const today = new Date();
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = dayNames[today.getDay()];
  const batch = student ? academicClasses.find((item) => item.classNumber === student.class && item.sections.includes(student.section)) : undefined;

  const classTimetable =
    timetables.find((t) => student && t.class === student.class && t.section === student.section) ??
    timetables[0];
  const todaySchedule = classTimetable?.schedule.find((s) => s.day === todayName);
  const batchTodaySchedule = batch?.schedule?.filter((slot) => slot.days.some((day) => day.toLowerCase().startsWith(todayName.slice(0, 3).toLowerCase())));

  const recentAnnouncements = announcements
    .filter((a) => a.audience === 'All' || a.audience === 'Students')
    .slice(0, 3);

  const attendance = student
    ? studentAttendance.find((a) => a.studentId === student.id)
    : undefined;
  const latestResult = student
    ? [...results.filter((r) => r.studentId === student.id)].sort((a, b) => b.percentage - a.percentage)[0]
    : undefined;
  const classKey = student ? `${student.class}-${student.section}` : '';
  const pendingAssignments = student
    ? assignments.filter(
        (a) =>
          a.status === 'Active' &&
          a.class === classKey &&
          !submissions.some((sub) => sub.assignmentId === a.id && sub.studentId === student.id)
      ).length
    : 0;
  const upcomingExams = examTypes.filter((exam) => exam.status !== 'Completed' && new Date(exam.startDate) >= today).slice(0, 3);

  const presentPct = attendance?.percentage ?? 94.2;
  const absentPct = attendance
    ? Math.round((attendance.totalAbsent / Math.max(attendance.totalDays, 1)) * 1000) / 10
    : 3.8;
  const latePct = Math.max(0, Math.round((100 - presentPct - absentPct) * 10) / 10);
  const attendanceDonut = [
    { name: 'Present', value: presentPct },
    { name: 'Absent', value: absentPct },
    { name: 'Late', value: latePct },
  ];

  const firstName = student?.name.split(' ')[0] ?? 'Student';
  const nextLiveClass = student
    ? [...onlineClasses.filter((item) => item.classNumber === student.class && Date.parse(item.startAt) + item.duration * 60000 >= today.getTime())]
      .sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt))[0]
    : undefined;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 shadow-lg shadow-blue-500/20">
        <h1 className="text-2xl font-bold text-white">Welcome back, {firstName}!</h1>
        <p className="text-blue-100 mt-1">
          {student ? `${academicClasses.find((item) => item.classNumber === student.class && item.sections.includes(student.section))?.name ?? 'Batch'} | Roll No. ${student.rollNo}` : 'Student'}
        </p>
        <p className="text-blue-200 text-sm mt-1">{todayName}, {today.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>

      {nextLiveClass && (
        <Card className="border-indigo-200 bg-indigo-50/60">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-sm font-semibold text-indigo-800"><Video className="h-4 w-4" />Upcoming live class</p>
              <p className="mt-1 truncate font-medium">{nextLiveClass.title} · {nextLiveClass.subject}</p>
              <p className="text-sm text-slate-600">{new Date(nextLiveClass.startAt).toLocaleString('en-IN')} · {nextLiveClass.duration} min</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => window.open(absoluteJoinUrl(nextLiveClass.meetUrl), '_blank', 'noopener,noreferrer')}>Join Meet</Button>
              <Button variant="outline" onClick={() => router.push('/dashboard/student/online-classes')}>All classes</Button>
            </div>
          </CardContent>
        </Card>
      )}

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
          <p className="text-sm text-white/80 mt-1">Latest Score</p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 p-5 shadow-lg shadow-amber-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <ClipboardList className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{pendingAssignments}</p>
          <p className="text-sm text-white/80 mt-1">Pending Assignments</p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 p-5 shadow-lg shadow-purple-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{batch?.subjects?.length ?? 0}</p>
          <p className="text-sm text-white/80 mt-1">Batch Subjects</p>
        </div>
      </div>

      {/* Performance Chart + Attendance Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              Weekly Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={latestResult ? latestResult.subjects.map((subject) => ({ day: subject.name.slice(0, 8), score: Math.round(subject.obtainedMarks / subject.maxMarks * 100) })) : weeklyPerformance} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="day" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} domain={[60, 100]} />
                  <Tooltip
                    formatter={(value) => [`${value}%`, 'Score']}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    dot={{ fill: '#3B82F6', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-green-500" />
              Attendance Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendanceDonut}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, value }) => `${name} ${value}%`}
                  >
                    {attendanceDonut.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={ATTENDANCE_COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value}%`, 'Percentage']}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-4 mt-2">
              {attendanceDonut.map((item, i) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ATTENDANCE_COLORS[i] }} />
                  <span className="text-xs text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Timetable */}
      <Card className="rounded-2xl shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-indigo-500" />
              Today&apos;s Timetable
            </CardTitle>
            <Badge variant="outline" className="font-normal">{todayName}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {batchTodaySchedule?.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {batchTodaySchedule.map((slot, index) => {
                const colorClass = subjectColors[slot.subject] || 'border-l-gray-500 bg-gray-50/50';
                return (
                  <div
                    key={`${slot.subject}-${slot.startTime}`}
                    className={`rounded-xl border-l-4 p-3.5 ${colorClass} transition-all hover:shadow-md`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                    <Badge variant="secondary" className="text-[10px] font-medium">Class {index + 1}</Badge><span className="text-[10px] text-muted-foreground">{slot.startTime} - {slot.endTime}</span>
                    </div>
                    <p className="text-sm font-semibold leading-tight">{slot.subject}</p>
                    <p className="text-xs text-muted-foreground mt-1 truncate">{slot.teacherName ?? 'Teacher'}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              No classes today. Enjoy your holiday!
            </p>
          )}
        </CardContent>
      </Card>

      {/* Announcements + Upcoming Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-amber-500" />
              Recent Announcements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentAnnouncements.map((ann) => (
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
                  <p className="text-xs text-muted-foreground mt-1.5">{ann.date}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4 text-red-500" />
              Upcoming Exams
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingExams.map((exam) => (
                <div key={exam.id} className="rounded-xl border p-3.5 flex items-center justify-between hover:shadow-sm transition-shadow">
                  <div>
                    <p className="text-sm font-semibold">{exam.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{new Date(exam.startDate).toLocaleDateString('en-IN')}</p>
                  </div>
                  <Badge variant="outline">{exam.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {quickLinks.map((link) => (
          <Button
            key={link.label}
            className={`h-auto py-5 flex flex-col gap-2 rounded-2xl bg-gradient-to-br ${link.color} shadow-lg ${link.shadowColor} hover:opacity-90 transition-opacity`}
            onClick={() => router.push(link.path)}
          >
            <link.icon className="h-6 w-6" />
            <span className="text-xs font-medium">{link.label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
