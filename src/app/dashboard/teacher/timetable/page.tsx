'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTimetableStore } from '@/lib/stores/timetable-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { useCurrentTeacher } from '@/hooks/use-current-records';
import { effectiveSchedule } from '@/lib/batch-schedule';
import { Clock } from 'lucide-react';

const subjectColors: Record<string, string> = {
  Mathematics: 'bg-blue-50 border-blue-200 text-blue-800',
  English: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  Hindi: 'bg-orange-50 border-orange-200 text-orange-800',
  'Science (Physics)': 'bg-purple-50 border-purple-200 text-purple-800',
  'Science (Chemistry)': 'bg-rose-50 border-rose-200 text-rose-800',
  'Science (Biology)': 'bg-pink-50 border-pink-200 text-pink-800',
  'Science (Chemistry Lab)': 'bg-rose-50 border-rose-200 text-rose-800',
  'Social Science': 'bg-amber-50 border-amber-200 text-amber-800',
  'Computer Science': 'bg-cyan-50 border-cyan-200 text-cyan-800',
  'Computer Science (Lab)': 'bg-cyan-50 border-cyan-200 text-cyan-800',
  'Physical Education': 'bg-green-50 border-green-200 text-green-800',
  Art: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-800',
  Music: 'bg-violet-50 border-violet-200 text-violet-800',
  Library: 'bg-stone-50 border-stone-200 text-stone-800',
  'Class Assembly': 'bg-gray-50 border-gray-200 text-gray-800',
};

export default function TeacherTimetablePage() {
  const sharedPeriods = useTimetableStore((s) => s.periods);
  const teacher = useCurrentTeacher();
  const batches = useAcademicStore((s) => s.classes);
  const delays = useAcademicStore((s) => s.delays) || [];
  const timetables = useTimetableStore((s) => s.timetables);
  const classTimetable = timetables[0];
  const periods = classTimetable?.periods ?? sharedPeriods;
  const days = classTimetable?.schedule ?? [];
  const assigned = batches.filter((batch) => effectiveSchedule(batch, undefined, delays).some((slot) => slot.teacherId === teacher?.id) || teacher?.batchNumbers?.includes(batch.classNumber));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Class Timetable</h1>
        <p className="text-muted-foreground">
          Weekly schedule for Class {classTimetable?.class}-{classTimetable?.section}
        </p>
      </div>

      <Card className="hidden">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">Weekly Timetable</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="border p-2 bg-muted text-left font-medium w-28">Day / Period</th>
                {periods.map((p) => (
                  <th key={p.periodNo} className="border p-2 bg-muted text-center font-medium">
                    <div>P{p.periodNo}</div>
                    <div className="text-[10px] text-muted-foreground font-normal">
                      {p.startTime} - {p.endTime}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.day}>
                  <td className="border p-2 font-medium bg-muted/50">{day.day}</td>
                  {day.slots.map((slot) => {
                    const color =
                      subjectColors[slot.subject] || 'bg-gray-50 border-gray-200 text-gray-800';
                    return (
                      <td key={slot.periodNo} className="border p-1">
                        <div
                          className={`rounded-md p-1.5 border text-center min-h-[60px] flex flex-col justify-center ${color}`}
                        >
                          <p className="text-xs font-medium leading-tight">{slot.subject}</p>
                          <p className="text-[10px] mt-0.5 opacity-70 leading-tight truncate">
                            {slot.teacher}
                          </p>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card><CardHeader><CardTitle className="text-lg">My Batch Schedule</CardTitle></CardHeader><CardContent><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{assigned.flatMap((batch) => effectiveSchedule(batch, undefined, delays).filter((slot) => slot.teacherId === teacher?.id || teacher?.batchNumbers?.includes(batch.classNumber)).map((slot, index) => <article key={`${batch.id}-${slot.subject}-${index}`} className={`rounded-xl border-l-4 p-4 shadow-sm ${subjectColors[slot.subject] ?? 'bg-slate-50 border-slate-200 text-slate-800'}`}><div className="flex items-start justify-between gap-2"><div><p className="text-xs font-semibold uppercase opacity-70">{batch.name}</p><h3 className="mt-1 font-semibold">{slot.subject}</h3></div><Badge variant="secondary">{slot.days.join(', ')}</Badge></div><p className="mt-3 flex items-center gap-2 text-sm"><Clock className="h-4 w-4" />{slot.startTime} – {slot.endTime}</p><p className="mt-2 text-xs opacity-75">{slot.teacherName ?? teacher?.name ?? 'Teacher'}</p></article>))}{!assigned.length && <p className="col-span-full py-8 text-center text-sm text-muted-foreground">No batch schedule assigned yet.</p>}</div></CardContent></Card>

    </div>
  );
}
