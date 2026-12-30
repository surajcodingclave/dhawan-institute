'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useBatches } from '@/hooks/use-batches';
import { localISO } from '@/lib/date-local';
import { CalendarCheck, CalendarX, CalendarClock, Calendar } from 'lucide-react';

type DayStatus = 'present' | 'absent' | 'late' | 'holiday' | 'future' | 'empty' | 'unmarked';

function isoDay(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatTime(iso?: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return null;
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

const statusColors: Record<DayStatus, string> = {
  present: 'bg-yellow-400 text-yellow-950',
  absent: 'bg-green-500 text-white',
  late: 'bg-red-500 text-white',
  holiday: 'bg-gray-400 text-white',
  future: 'bg-slate-200 text-slate-500',
  unmarked: 'bg-slate-200 text-slate-600',
  empty: 'bg-transparent',
};

const statusLabel: Record<string, string> = {
  present: 'Present',
  absent: 'Absent',
  late: 'Late',
  holiday: 'Sunday / holiday',
  future: 'Upcoming',
  unmarked: 'Not marked',
};

export default function StudentAttendancePage() {
  const student = useCurrentStudent();
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const marks = useAttendanceStore((s) => s.marks);
  const batches = useBatches();
  const attendance = student ? studentAttendance.find((a) => a.studentId === student.id) : undefined;
  const batch = student ? batches.find((b) => b.classNumber === student.class) : undefined;
  const startDate = batch?.startDate ?? student?.admissionDate ?? localISO();
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selected, setSelected] = useState(localISO(now));

  const records = useMemo(() => Object.entries(marks || {}).flatMap(([key, values]) =>
    (values || [])
      .filter((m) => m.studentId === student?.id)
      .map((m) => ({ date: key.split(':')[0], status: m.status, markedAt: m.markedAt })),
  ), [marks, student?.id]);
  const validRecords = records.filter((r) => r.date >= startDate);
  const byDate = useMemo(() => {
    const map = new Map<string, { status: 'present' | 'absent' | 'late'; markedAt?: string }>();
    validRecords.forEach((r) => map.set(r.date, { status: r.status, markedAt: r.markedAt }));
    return map;
  }, [validRecords]);

  const presentDays = validRecords.filter((r) => r.status === 'present').length;
  const absentDays = validRecords.filter((r) => r.status === 'absent').length;
  const lateDays = validRecords.filter((r) => r.status === 'late').length;
  const totalDays = validRecords.length;
  const percentage = totalDays ? Math.round(((presentDays + lateDays) / totalDays) * 1000) / 10 : 0;

  const year = cursor.year;
  const month = cursor.month;
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarDays: { day: number; date: string; status: DayStatus }[] = [];
  for (let i = 0; i < firstDay; i += 1) calendarDays.push({ day: 0, date: '', status: 'empty' });
  const todayKey = localISO(now);
  for (let d = 1; d <= daysInMonth; d += 1) {
    const date = isoDay(year, month, d);
    const marked = byDate.get(date);
    let status: DayStatus = 'unmarked';
    if (date > todayKey) status = 'future';
    else if (marked) status = marked.status;
    else if (new Date(year, month, d).getDay() === 0) status = 'holiday';
    calendarDays.push({ day: d, date, status });
  }

  const monthName = new Date(year, month, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' });
  const selectedMark = byDate.get(selected);
  const selectedMeta = calendarDays.find((day) => day.date === selected);
  const arrival = formatTime(selectedMark?.markedAt);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Attendance</h1>
        <p className="text-muted-foreground">{batch?.name || 'Your batch'} · tap a date to see arrival time</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardContent className="px-4 pb-4 pt-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Present</p>
                <p className="text-2xl font-bold text-yellow-600">{presentDays}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-yellow-100"><CalendarCheck className="h-6 w-6 text-yellow-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pb-4 pt-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Absent</p>
                <p className="text-2xl font-bold text-green-600">{absentDays}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100"><CalendarX className="h-6 w-6 text-green-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pb-4 pt-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Late</p>
                <p className="text-2xl font-bold text-red-600">{lateDays}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100"><CalendarClock className="h-6 w-6 text-red-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pb-4 pt-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Marked days</p>
                <p className="text-2xl font-bold">{totalDays}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100"><Calendar className="h-6 w-6 text-blue-600" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">Monthly calendar</CardTitle>
              <div className="flex items-center gap-2">
                <button type="button" className="rounded-md border px-2 py-1 text-xs" onClick={() => setCursor((c) => c.month === 0 ? { year: c.year - 1, month: 11 } : { year: c.year, month: c.month - 1 })}>Prev</button>
                <Badge variant="outline">{monthName}</Badge>
                <button type="button" className="rounded-md border px-2 py-1 text-xs" onClick={() => setCursor((c) => c.month === 11 ? { year: c.year + 1, month: 0 } : { year: c.year, month: c.month + 1 })}>Next</button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium">Attendance rate</span>
                <span className="text-sm font-bold text-green-600">{attendance?.percentage ?? percentage}%</span>
              </div>
              <Progress value={attendance?.percentage ?? percentage} className="h-3" />
            </div>
            <div className="mb-2 grid grid-cols-7 gap-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1 text-center text-xs font-medium text-muted-foreground">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 overflow-hidden rounded-xl border">
              {calendarDays.map((day, idx) => day.status === 'empty' ? <div key={idx} className="min-h-12 bg-slate-50" /> : (
                <button
                  type="button"
                  key={day.date}
                  onClick={() => setSelected(day.date)}
                  className={`flex min-h-12 w-full items-center justify-center text-sm font-bold ${statusColors[day.status]} ${selected === day.date ? 'outline outline-2 outline-offset-[-2px] outline-slate-900' : ''}`}
                >
                  {day.day}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 border-t pt-4">
              <Legend color="bg-yellow-400" label="Present" />
              <Legend color="bg-green-500" label="Absent" />
              <Legend color="bg-red-500" label="Late" />
              <Legend color="bg-gray-400" label="Sunday" />
              <Legend color="bg-slate-200" label="Not marked" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {new Date(`${selected}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              Status:{' '}
              <span className={`font-semibold ${selectedMark?.status === 'present' ? 'text-yellow-600' : selectedMark?.status === 'absent' ? 'text-green-600' : selectedMark?.status === 'late' ? 'text-red-600' : 'text-slate-500'}`}>
                {selectedMark ? statusLabel[selectedMark.status] : statusLabel[selectedMeta?.status || 'unmarked']}
              </span>
            </p>
            {selectedMark?.status === 'absent' && <p className="rounded-lg bg-green-50 p-3 text-green-900">You were marked absent on this day.</p>}
            {(selectedMark?.status === 'present' || selectedMark?.status === 'late') && (
              <p className={`rounded-lg p-3 ${selectedMark.status === 'late' ? 'bg-red-50 text-red-800' : 'bg-yellow-50 text-yellow-900'}`}>
                {selectedMark.status === 'late' ? 'Marked late' : 'Present'}
                {arrival ? ` · attendance marked at ${arrival}` : ' · arrival time was not recorded'}
              </p>
            )}
            {!selectedMark && selectedMeta?.status === 'holiday' && <p className="text-muted-foreground">Sunday / holiday — attendance is not taken.</p>}
            {!selectedMark && selectedMeta?.status === 'future' && <p className="text-muted-foreground">This date is in the future.</p>}
            {!selectedMark && selectedMeta?.status === 'unmarked' && <p className="text-muted-foreground">Attendance was not marked by a teacher or admin on this day.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`h-3 w-3 rounded-sm ${color}`} />
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
