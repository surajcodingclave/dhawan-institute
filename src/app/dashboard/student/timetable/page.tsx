'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/lib/store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useBatches } from '@/hooks/use-batches';
import { useTimetableStore } from '@/lib/stores/timetable-store';
import { Clock, BookOpen } from 'lucide-react';
import { useMemo, useState } from 'react';

const subjectColors: Record<string, string> = {
  Mathematics: 'bg-blue-50 border-blue-200 text-blue-900',
  English: 'bg-green-50 border-green-200 text-green-900',
  Hindi: 'bg-orange-50 border-orange-200 text-orange-900',
  'Science (Physics)': 'bg-purple-50 border-purple-200 text-purple-900',
  'Science (Chemistry)': 'bg-pink-50 border-pink-200 text-pink-900',
  'Science (Biology)': 'bg-emerald-50 border-emerald-200 text-emerald-900',
  'Science (Chemistry Lab)': 'bg-pink-50 border-pink-200 text-pink-900',
  'Social Science': 'bg-amber-50 border-amber-200 text-amber-900',
  'Computer Science': 'bg-cyan-50 border-cyan-200 text-cyan-900',
  'Computer Science (Lab)': 'bg-cyan-50 border-cyan-200 text-cyan-900',
  'Physical Education': 'bg-red-50 border-red-200 text-red-900',
  Art: 'bg-indigo-50 border-indigo-200 text-indigo-900',
  Music: 'bg-violet-50 border-violet-200 text-violet-900',
  Library: 'bg-teal-50 border-teal-200 text-teal-900',
  'Class Assembly': 'bg-slate-50 border-slate-200 text-slate-900',
};

function getSubjectColor(subject: string) {
  return subjectColors[subject] || 'bg-gray-50 border-gray-200 text-gray-900';
}

export default function StudentTimetablePage() {
  const user = useAuthStore((s) => s.user);
  const student = useStudentsStore((s) => s.students.find((item) => item.id === user?.studentId));
  const batches = useBatches();
  const sharedPeriods = useTimetableStore((s) => s.periods);
  const timetables = useTimetableStore((s) => s.timetables);
  const classTimetable =
    timetables.find((t) => student && t.class === student.class && t.section === student.section);
  const periods = classTimetable?.periods ?? sharedPeriods;
  const today = new Date();
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = dayNames[today.getDay()];
  const batch = student ? batches.find((item) => item.classNumber === student.class && item.sections.includes(student.section)) : undefined;
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const weekDates = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay() + weekOffset * 7);
    return Array.from({ length: 7 }, (_, index) => { const date = new Date(start); date.setDate(start.getDate() + index); return date; });
  }, [weekOffset]);
  const batchSchedule = batch?.schedule ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Weekly Timetable</h1>
        <p className="text-muted-foreground">
          {batch?.name || 'Batch'} Schedule
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><CardTitle className="text-base">Daily Batch Schedule</CardTitle><p className="text-sm text-muted-foreground">{batch?.name ?? 'Your batch'} · Select a week to view classes</p></div>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setWeekOffset((value) => value - 1)}>Previous week</Button><Button variant="outline" size="sm" onClick={() => setWeekOffset(0)}>This week</Button><Button variant="outline" size="sm" onClick={() => setWeekOffset((value) => value + 1)}>Next week</Button></div>
          </div>
        </CardHeader>
        <CardContent><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {weekDates.map((date) => { const day = dayNames[date.getDay()]; const dateKey = date.toISOString().slice(0, 10); const slots = batchSchedule.filter((slot) => slot.days.some((value) => value.toLowerCase().startsWith(day.slice(0, 3).toLowerCase()))); return <button type="button" onClick={() => setSelectedDate(dateKey)} key={date.toISOString()} className={`rounded-xl border p-3 text-left ${selectedDate === dateKey ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200' : 'bg-white'}`}><div className="mb-2 flex items-center justify-between"><div><p className="text-xs font-semibold text-muted-foreground">{day.slice(0, 3)}</p><p className="text-lg font-bold">{date.getDate()}</p></div>{date.toDateString() === today.toDateString() && <Badge className="text-[10px]">Today</Badge>}</div><p className="py-4 text-center text-xs text-muted-foreground">{slots.length ? `${slots.length} class${slots.length > 1 ? 'es' : ''}` : 'No class'}</p></button> })}
        </div></CardContent>
      </Card>

      <Card><CardHeader><CardTitle className="text-base">{new Date(`${selectedDate}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</CardTitle></CardHeader><CardContent><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{batchSchedule.filter((slot) => slot.days.some((value) => value.toLowerCase().startsWith(dayNames[new Date(`${selectedDate}T00:00:00`).getDay()].slice(0, 3).toLowerCase()))).map((slot, index) => <div key={`${slot.subject}-${index}`} className={`rounded-xl border-l-4 p-4 ${getSubjectColor(slot.subject)}`}><p className="font-semibold">{slot.subject}</p><p className="mt-2 flex items-center gap-1 text-sm"><Clock className="h-4 w-4" />{slot.startTime} – {slot.endTime}</p><p className="mt-1 text-sm text-muted-foreground">{slot.teacherName ?? 'Teacher'}</p></div>)}</div></CardContent></Card>

      <Card className="hidden">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Weekly Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium text-muted-foreground min-w-[80px]">Day</th>
                  {periods.map((p) => (
                    <th key={p.periodNo} className="text-center p-2 font-medium text-muted-foreground min-w-[130px]">
                      <div>P{p.periodNo}</div>
                      <div className="text-[10px] font-normal">{p.startTime}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(classTimetable?.schedule ?? []).map((day) => (
                  <tr
                    key={day.day}
                    className={`border-b ${day.day === todayName ? 'bg-blue-50/50' : ''}`}
                  >
                    <td className="p-2 font-medium">
                      <div className="flex items-center gap-1">
                        {day.day.slice(0, 3)}
                        {day.day === todayName && (
                          <Badge className="text-[9px] px-1 py-0">Today</Badge>
                        )}
                      </div>
                    </td>
                    {day.slots.map((slot) => (
                      <td key={slot.periodNo} className="p-1">
                        <div
                          className={`rounded-md border p-2 text-center ${getSubjectColor(slot.subject)}`}
                        >
                          <p className="text-xs font-medium leading-tight">{slot.subject}</p>
                          <p className="text-[10px] mt-0.5 opacity-70 truncate">
                            {slot.teacher.split(' ').slice(-1)[0]}
                          </p>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
