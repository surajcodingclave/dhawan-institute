'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { CalendarCheck, CalendarX, CalendarMinus, Calendar } from 'lucide-react';

function generateCalendarDays(now: Date, statusByDate: Map<string, 'present' | 'absent' | 'halfday'>) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days: { day: number; status: 'present' | 'absent' | 'holiday' | 'halfday' | 'future' | 'empty' }[] = [];

  for (let i = 0; i < firstDay; i++) {
    days.push({ day: 0, status: 'empty' });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    if (d > now.getDate()) {
      days.push({ day: d, status: 'future' });
    } else {
      days.push({ day: d, status: statusByDate.get(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`) ?? 'future' });
    }
  }

  return days;
}

const statusColors: Record<string, string> = {
  present: 'bg-green-500 text-white',
  absent: 'bg-red-500 text-white',
  holiday: 'bg-gray-300 text-gray-600',
  halfday: 'bg-yellow-400 text-yellow-900',
  future: 'bg-muted text-muted-foreground',
  empty: '',
};

export default function StudentAttendancePage() {
  const student = useCurrentStudent();
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const marks = useAttendanceStore((s) => s.marks);
  const batches = useAcademicStore((s) => s.classes);
  const attendance = student
    ? studentAttendance.find((a) => a.studentId === student.id)
    : undefined;
  const batch = student ? batches.find((b) => b.classNumber === student.class && b.sections.includes(student.section)) : undefined;
  const startDate = batch?.startDate ?? student?.admissionDate ?? new Date().toISOString().slice(0, 10);
  const records = Object.entries(marks).flatMap(([key, values]) => values.filter((m) => m.studentId === student?.id).map((m) => ({ date: key.split(':')[0], status: m.status })));
  const validRecords = records.filter((r) => r.date >= startDate);
  const presentDays = validRecords.filter((r) => r.status === 'present').length;
  const absentDays = validRecords.filter((r) => r.status === 'absent').length;
  const halfDays = validRecords.filter((r) => r.status === 'late').length;
  const totalDays = validRecords.length;
  const percentage = totalDays ? Math.round(((presentDays + halfDays) / totalDays) * 1000) / 10 : 0;
  const now = new Date();
  const statusByDate = new Map<string, 'present' | 'absent' | 'halfday'>();
  validRecords.forEach((r) => statusByDate.set(r.date, r.status === 'late' ? 'halfday' : r.status));
  const calendarDays = generateCalendarDays(now, statusByDate);
  const monthName = now.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Attendance</h1>
        <p className="text-muted-foreground">Track your daily attendance record</p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Present</p>
                <p className="text-2xl font-bold text-green-600">{presentDays}</p>
                <p className="text-xs text-muted-foreground">days</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                <CalendarCheck className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Absent</p>
                <p className="text-2xl font-bold text-red-600">{absentDays}</p>
                <p className="text-xs text-muted-foreground">days</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-red-100 flex items-center justify-center">
                <CalendarX className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Half Day</p>
                <p className="text-2xl font-bold text-yellow-600">{halfDays}</p>
                <p className="text-xs text-muted-foreground">days</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-yellow-100 flex items-center justify-center">
                <CalendarMinus className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Working Days</p>
                <p className="text-2xl font-bold">{totalDays}</p>
                <p className="text-xs text-muted-foreground">this month</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Monthly Attendance</CardTitle>
            <Badge variant="outline">{monthName}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Attendance Rate</span>
              <span className="text-sm font-bold text-green-600">{attendance?.percentage ?? percentage}%</span>
            </div>
            <Progress value={attendance?.percentage ?? percentage} className="h-3" />
          </div>

          <div className="mt-6">
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="text-center text-xs font-medium text-muted-foreground py-1">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, idx) => (
                <div
                  key={idx}
                  className={`aspect-square flex items-center justify-center rounded-md text-xs font-medium ${
                    day.status === 'empty' ? '' : statusColors[day.status]
                  }`}
                >
                  {day.day > 0 ? day.day : ''}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-sm bg-green-500" />
              <span className="text-xs text-muted-foreground">Present</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-sm bg-red-500" />
              <span className="text-xs text-muted-foreground">Absent</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-sm bg-yellow-400" />
              <span className="text-xs text-muted-foreground">Half Day</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-sm bg-gray-300" />
              <span className="text-xs text-muted-foreground">Holiday</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Annual Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="text-center p-3 rounded-lg bg-muted">
              <p className="text-2xl font-bold">{attendance?.totalPresent ?? '—'}</p>
              <p className="text-xs text-muted-foreground">Total Present</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted">
              <p className="text-2xl font-bold">{attendance?.totalAbsent ?? '—'}</p>
              <p className="text-xs text-muted-foreground">Total Absent</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted">
              <p className="text-2xl font-bold">{attendance?.totalDays ?? '—'}</p>
              <p className="text-xs text-muted-foreground">Total Days</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted">
              <p className="text-2xl font-bold text-green-600">{attendance ? `${attendance.percentage}%` : '—'}</p>
              <p className="text-xs text-muted-foreground">Annual %</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
