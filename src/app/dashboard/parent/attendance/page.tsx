'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCurrentFamily } from '@/hooks/use-current-records';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { CalendarCheck, CalendarX, CalendarMinus, Calendar, AlertTriangle } from 'lucide-react';


function generateCalendarDays() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const presentSet = new Set([1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 21, 22, 23, 24, 25, 28, 29]);
  const absentSet = new Set([12, 30]);
  const holidaySet = new Set([6, 13, 20, 27]);
  const halfDaySet = new Set([19]);

  const days: { day: number; status: 'present' | 'absent' | 'holiday' | 'halfday' | 'future' | 'empty' }[] = [];

  for (let i = 0; i < firstDay; i++) {
    days.push({ day: 0, status: 'empty' });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    if (d > now.getDate()) {
      days.push({ day: d, status: 'future' });
    } else if (holidaySet.has(d)) {
      days.push({ day: d, status: 'holiday' });
    } else if (absentSet.has(d)) {
      days.push({ day: d, status: 'absent' });
    } else if (halfDaySet.has(d)) {
      days.push({ day: d, status: 'halfday' });
    } else if (presentSet.has(d)) {
      days.push({ day: d, status: 'present' });
    } else {
      days.push({ day: d, status: 'future' });
    }
  }

  return days;
}

const calendarDays = generateCalendarDays();
const monthName = new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' });

const statusColors: Record<string, string> = {
  present: 'bg-green-500 text-white',
  absent: 'bg-red-500 text-white',
  holiday: 'bg-gray-300 text-gray-600',
  halfday: 'bg-yellow-400 text-yellow-900',
  future: 'bg-muted text-muted-foreground',
  empty: '',
};

export default function ParentAttendancePage() {
  const { children } = useCurrentFamily();
  const marks = useAttendanceStore((s) => s.marks);
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const primaryChild = children[0];
  const childStats = primaryChild ? studentAttendance.find((item) => item.studentId === primaryChild.id) : undefined;
  const childMarks = Object.values(marks).flat().filter((mark) => mark.studentId === primaryChild?.id);
  const presentDays = childMarks.filter((mark) => mark.status === 'present').length || childStats?.totalPresent || 0;
  const absentDays = childMarks.filter((mark) => mark.status === 'absent').length || childStats?.totalAbsent || 0;
  const halfDays = childMarks.filter((mark) => mark.status === 'late').length;
  const totalDays = childMarks.length || childStats?.totalDays || 0;
  const percentage = childStats?.percentage ?? (totalDays ? Math.round(((presentDays + halfDays) / totalDays) * 1000) / 10 : 0);
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const [selectedId, setSelectedChildId] = useState(children[0]?.id ?? '');
  const child = children.find((c) => c.id === selectedId) ?? children[0];
  const attendance = child
    ? studentAttendance.find((a) => a.studentId === child.id)
    : undefined;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Your Child&apos;s Attendance</h1>
        <p className="text-muted-foreground">
          {child
            ? `Attendance record for ${child.name} - Class ${child.class}-${child.section}`
            : 'No child linked'}
        </p>
        {children.length > 1 && (
          <div className="w-64 mt-3">
            <Select value={selectedId} onValueChange={(v) => v && setSelectedChildId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select child" />
              </SelectTrigger>
              <SelectContent>
                {children.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} — Class {c.class}-{c.section}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {absentDays > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-orange-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-orange-800">
                  Attendance Alert
                </p>
                <p className="text-xs text-orange-700">
                  {child?.name} was absent on {absentDays} day(s) this month. Please ensure regular attendance for better academic performance.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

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
            <CardTitle className="text-base">Monthly Calendar</CardTitle>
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
