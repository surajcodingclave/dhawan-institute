'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/lib/store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useBatches } from '@/hooks/use-batches';
import { useTimetableStore } from '@/lib/stores/timetable-store';
import { Clock, BookOpen } from 'lucide-react';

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Weekly Timetable</h1>
        <p className="text-muted-foreground">
          {batches.find((batch) => batch.classNumber === classTimetable?.class)?.name || 'Batch'} · {classTimetable?.section || 'No timetable configured'} Schedule
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Period Timings
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {periods.map((p) => (
              <Badge key={p.periodNo} variant="outline" className="text-xs">
                P{p.periodNo}: {p.startTime} - {p.endTime}
              </Badge>
            ))}
            <Badge variant="secondary" className="text-xs">Break: 10:00 - 10:20 AM</Badge>
            <Badge variant="secondary" className="text-xs">Lunch: 12:20 - 12:50 PM</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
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

      <Card>
        <CardContent className="pt-4">
          <h4 className="text-sm font-medium mb-3">Subject Color Legend</h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries(subjectColors).slice(0, 10).map(([subject, color]) => (
              <div key={subject} className={`rounded-md border px-2 py-1 text-xs ${color}`}>
                {subject}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
