'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useTimetableStore } from '@/lib/stores/timetable-store';
import { Clock, BookOpen } from 'lucide-react';

const subjectColors: Record<string, string> = {
  Mathematics: 'bg-blue-50 border-blue-200 text-blue-700',
  English: 'bg-green-50 border-green-200 text-green-700',
  Hindi: 'bg-orange-50 border-orange-200 text-orange-700',
  'Science (Physics)': 'bg-purple-50 border-purple-200 text-purple-700',
  'Science (Chemistry)': 'bg-indigo-50 border-indigo-200 text-indigo-700',
  'Science (Biology)': 'bg-pink-50 border-pink-200 text-pink-700',
  'Science (Chemistry Lab)': 'bg-indigo-50 border-indigo-200 text-indigo-700',
  'Social Science': 'bg-yellow-50 border-yellow-200 text-yellow-700',
  'Computer Science': 'bg-cyan-50 border-cyan-200 text-cyan-700',
  'Computer Science (Lab)': 'bg-cyan-50 border-cyan-200 text-cyan-700',
  'Physical Education': 'bg-red-50 border-red-200 text-red-700',
  Art: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  Music: 'bg-violet-50 border-violet-200 text-violet-700',
  Library: 'bg-amber-50 border-amber-200 text-amber-700',
  'Class Assembly': 'bg-gray-50 border-gray-200 text-gray-700',
};

function getSubjectStyle(subject: string) {
  return subjectColors[subject] || 'bg-gray-50 border-gray-200 text-gray-700';
}

export default function TimetablePage() {
  const periods = useTimetableStore((s) => s.periods);
  const timetables = useTimetableStore((s) => s.timetables);
  const classTimetable = timetables[0];

  if (!classTimetable) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Timetable</h1>
          <p className="text-muted-foreground">Weekly class schedule and period timings</p>
        </div>
        <p className="text-sm text-muted-foreground">No timetable configured.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Timetable</h1>
        <p className="text-muted-foreground">Weekly class schedule and period timings</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Class {classTimetable.class} - Section {classTimetable.section}
            </CardTitle>
            <Badge variant="outline" className="text-xs">
              8 Periods / Day
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            {periods.map((p) => (
              <div key={p.periodNo} className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-2.5 py-1.5 rounded-md">
                <Clock className="h-3 w-3" />
                <span className="font-medium">P{p.periodNo}:</span>
                <span>{p.startTime} - {p.endTime}</span>
              </div>
            ))}
          </div>

          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px] sticky left-0 bg-background z-10">Day</TableHead>
                  {periods.map((p) => (
                    <TableHead key={p.periodNo} className="text-center min-w-[140px]">
                      <div className="text-xs">Period {p.periodNo}</div>
                      <div className="text-[10px] text-muted-foreground font-normal">
                        {p.startTime}
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {classTimetable.schedule.map((day) => (
                  <TableRow key={day.day}>
                    <TableCell className="font-semibold sticky left-0 bg-background z-10">
                      {day.day}
                    </TableCell>
                    {day.slots.map((slot) => (
                      <TableCell key={slot.periodNo} className="p-1.5">
                        <div
                          className={`rounded-md border p-2 text-center ${getSubjectStyle(slot.subject)}`}
                        >
                          <p className="text-xs font-semibold leading-tight">{slot.subject}</p>
                          <p className="text-[10px] mt-0.5 opacity-75 truncate">{slot.teacher.split(' ').slice(-1)[0]}</p>
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-medium">Break Times:</span>
            <Badge variant="outline" className="text-[10px]">Short Break: 10:00 - 10:20 AM</Badge>
            <Badge variant="outline" className="text-[10px]">Lunch Break: 12:20 - 12:50 PM</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
