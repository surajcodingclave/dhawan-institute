'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useBatches } from '@/hooks/use-batches';
import { localISO } from '@/lib/date-local';
import { Clock } from 'lucide-react';

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function matchesDay(days: string[], weekday: string) {
  const short = weekday.slice(0, 3).toLowerCase();
  return days.some((value) => value.toLowerCase().startsWith(short) || value.toLowerCase() === weekday.toLowerCase());
}

export default function StudentTimetablePage() {
  const student = useCurrentStudent();
  const batches = useBatches();
  const batch = student ? batches.find((item) => item.classNumber === student.class) : undefined;
  const today = new Date();
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(localISO(today));
  const [openSlot, setOpenSlot] = useState<string | null>(null);
  const weekDates = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay() + weekOffset * 7);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [weekOffset]);
  const batchSchedule = [...(batch?.schedule ?? [])].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const selectedWeekday = dayNames[new Date(`${selectedDate}T00:00:00`).getDay()];
  const daySlots = batchSchedule.filter((slot) => matchesDay(slot.days, selectedWeekday));

  const shiftWeek = (offset: number) => {
    setWeekOffset(offset);
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay() + offset * 7);
    const still = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return localISO(date);
    });
    if (!still.includes(selectedDate)) setSelectedDate(still.includes(localISO(today)) ? localISO(today) : still[0]);
  };

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Weekly Timetable</h1>
        <p className="text-muted-foreground">{batch?.name || 'Your batch'} · tap a day, then a class</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base">Pick a day</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => shiftWeek(weekOffset - 1)}>Previous</Button>
              <Button variant="outline" size="sm" onClick={() => shiftWeek(0)}>This week</Button>
              <Button variant="outline" size="sm" onClick={() => shiftWeek(weekOffset + 1)}>Next</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
            {weekDates.map((date) => {
              const day = dayNames[date.getDay()];
              const dateKey = localISO(date);
              const slots = batchSchedule.filter((slot) => matchesDay(slot.days, day));
              const selected = selectedDate === dateKey;
              const isToday = dateKey === localISO(today);
              return (
                <button
                  type="button"
                  key={dateKey}
                  onClick={() => { setSelectedDate(dateKey); setOpenSlot(null); }}
                  className={`rounded-xl border p-3 text-left transition ${selected ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200' : isToday ? 'border-indigo-200 bg-white' : 'bg-white hover:border-indigo-300'}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-muted-foreground">{day.slice(0, 3)}</p>
                    {isToday && <Badge className="text-[10px]">Today</Badge>}
                  </div>
                  <p className="mt-1 text-2xl font-bold">{date.getDate()}</p>
                  <p className="mt-2 text-xs text-indigo-700">{slots.length ? `${slots.length} class${slots.length > 1 ? 'es' : ''}` : 'Off'}</p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{new Date(`${selectedDate}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</CardTitle>
        </CardHeader>
        <CardContent>
          {!daySlots.length && <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">Is din koi class nahi hai. Koi aur din choose karo.</p>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {daySlots.map((slot, index) => {
              const key = `${slot.subject}-${slot.startTime}-${index}`;
              const open = openSlot === key;
              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => setOpenSlot(open ? null : key)}
                  className={`rounded-xl border-l-4 border-indigo-500 bg-indigo-50/60 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${open ? 'ring-2 ring-indigo-300' : ''}`}
                >
                  <p className="font-semibold">{slot.subject}</p>
                  <p className="mt-2 flex items-center gap-1 text-sm"><Clock className="h-4 w-4" />{slot.startTime} – {slot.endTime}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{slot.teacherName ?? 'Teacher'}</p>
                  {open && (
                    <div className="mt-3 rounded-lg bg-white p-3 text-xs text-slate-600">
                      <p>Batch: {batch?.name}</p>
                      <p>Days: {slot.days.join(', ')}</p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
