'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useBatches } from '@/hooks/use-batches';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { useTimetableStore } from '@/lib/stores/timetable-store';
import type { ClassTimetable, Period } from '@/data/timetable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableHeader, TableHead, TableRow, TableBody, TableCell } from '@/components/ui/table';
import { Plus, Save, Trash2, CalendarDays, Clock, UserRound } from 'lucide-react';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const selectClass = 'w-full rounded-lg border bg-white p-2 text-sm';
const minutes = (time: string) => /^\d{2}:\d{2}$/.test(time) ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) : NaN;
function BatchScheduleCards({ batch }: { batch: ReturnType<typeof useBatches>[number] }) {
  const start = batch.startDate
    ? new Date(`${batch.startDate}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
    : 'No date';
  return (
    <section className="flex min-w-0 flex-col rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-2.5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Batch</p>
          <h2 className="truncate text-sm font-bold text-slate-900">{batch.name}</h2>
        </div>
        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500 shadow-sm">{start}</span>
      </div>
      {batch.schedule?.length ? (
        <div className="mt-2 space-y-1.5">
          {batch.schedule.map((slot, index) => (
            <article key={`${slot.subject}-${index}`} className="rounded-lg border-l-4 border-indigo-400 bg-white/90 px-2 py-1.5">
              <div className="flex items-start justify-between gap-1">
                <h3 className="min-w-0 truncate text-xs font-semibold text-slate-900">{slot.subject}</h3>
                <span className="max-w-[48%] shrink-0 truncate rounded-full bg-cyan-100 px-1.5 py-0.5 text-[9px] font-semibold text-cyan-700">{slot.days.join(', ')}</span>
              </div>
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-slate-600">
                <Clock className="h-3 w-3 shrink-0 text-indigo-600" />
                {slot.startTime} – {slot.endTime}
              </p>
              <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-slate-500">
                <UserRound className="h-3 w-3 shrink-0 text-pink-500" />
                {slot.teacherName || 'Teacher not assigned'}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-2 rounded-lg border border-dashed p-2 text-[11px] text-slate-500">No subject schedule configured.</p>
      )}
    </section>
  );
}
export default function TimetablePage() {
  const batches = useBatches();
  const teachers = useTeachersStore((s) => s.teachers);
  const { timetables, periods: sharedPeriods, upsertTimetable } = useTimetableStore();
  const [batchNumber, setBatchNumber] = useState('');
  const [section, setSection] = useState('');
  const [periods, setPeriods] = useState<Period[]>([]);
  const [schedule, setSchedule] = useState<ClassTimetable['schedule']>([]);
  const [dirty, setDirty] = useState(false);
  const batch = batches.find((b) => String(b.classNumber) === batchNumber);
  const faculty = teachers.filter((t) => t.staffType !== 'staff' && t.status !== 'inactive');
  const load = (number: string, group: string) => {
    const existing = timetables.find((t) => t.class === Number(number) && t.section === group);
    setPeriods(existing ? (existing.periods || sharedPeriods).map((p) => ({ ...p })) : [{ periodNo: 1, startTime: '09:00', endTime: '10:00' }]);
    setSchedule(existing ? existing.schedule.map((d) => ({ ...d, slots: d.slots.map((s) => ({ ...s })) })) : days.map((day) => ({ day, slots: [] })));
    setDirty(false);
  };
  const changeSelection = (number: string, group: string) => {
    if (dirty && !window.confirm('Discard unsaved timetable changes?')) return;
    setBatchNumber(number); setSection(group); load(number, group);
  };
  const changeSlot = (day: string, periodNo: number, field: 'subject' | 'teacherId', value: string) => {
    setDirty(true);
    setSchedule((previous) => days.map((name) => {
      const record = previous.find((d) => d.day === name) || { day: name, slots: [] };
      if (name !== day) return record;
      const current = record.slots.find((s) => s.periodNo === periodNo) || { periodNo, subject: '', teacherId: '', teacher: '' };
      const updated = { ...current, [field]: value, ...(field === 'teacherId' ? { teacher: teachers.find((t) => t.id === value)?.name || '' } : {}) };
      return { ...record, slots: [...record.slots.filter((s) => s.periodNo !== periodNo), updated] };
    }));
  };
  const save = () => {
    if (!batch || !batch.sections.includes(section)) { toast.error('Choose a configured batch and section.'); return; }
    if (!periods.length || periods.some((p) => !Number.isFinite(minutes(p.startTime)) || !Number.isFinite(minutes(p.endTime)) || minutes(p.startTime) >= minutes(p.endTime))) { toast.error('Each period needs valid start and end times.'); return; }
    if (periods.some((p, i) => periods.some((q, j) => i !== j && minutes(p.startTime) < minutes(q.endTime) && minutes(q.startTime) < minutes(p.endTime)))) { toast.error('Period times cannot overlap.'); return; }
    const cleaned = days.map((day) => ({ day, slots: (schedule.find((d) => d.day === day)?.slots || []).filter((s) => periods.some((p) => p.periodNo === s.periodNo) && (s.subject || s.teacherId)) }));
    if (!cleaned.some((d) => d.slots.length)) { toast.error('Add at least one lesson before saving.'); return; }
    for (const day of cleaned) for (const slot of day.slots) {
      if (!batch.subjects?.includes(slot.subject) || !faculty.some((t) => t.id === slot.teacherId)) { toast.error('Choose a batch subject and active teacher for every lesson.'); return; }
      const period = periods.find((p) => p.periodNo === slot.periodNo)!;
      for (const other of timetables.filter((t) => !(t.class === batch.classNumber && t.section === section))) {
        for (const lesson of other.schedule.find((d) => d.day === day.day)?.slots || []) {
          const otherTime = (other.periods || sharedPeriods).find((p) => p.periodNo === lesson.periodNo);
          if (lesson.teacherId === slot.teacherId && otherTime && minutes(period.startTime) < minutes(otherTime.endTime) && minutes(otherTime.startTime) < minutes(period.endTime)) { toast.error(`${slot.teacher} already has an overlapping lesson on ${day.day}.`); return; }
        }
      }
    }
    upsertTimetable({ class: batch.classNumber, section, periods, schedule: cleaned }); setDirty(false); toast.success(`Timetable saved for ${batch.name} · ${section}`);
  };
  return <div className="min-w-0 space-y-6"><header className="rounded-2xl bg-gradient-to-r from-blue-950 to-indigo-800 p-4 text-white sm:p-6"><h1 className="flex items-center gap-3 text-xl font-bold sm:text-2xl"><CalendarDays className="h-6 w-6 shrink-0" />Batch Timetable</h1><p className="mt-2 text-sm text-blue-100 sm:text-base">Plan weekly lessons, assign faculty and set timings for each batch.</p></header>
    <div className="grid gap-4 rounded-xl border bg-white p-4 sm:grid-cols-2 sm:p-5"><div className="min-w-0"><Label htmlFor="tt-batch">Batch</Label><select id="tt-batch" className={selectClass} value={batchNumber} onChange={(e) => changeSelection(e.target.value, batches.find((b) => String(b.classNumber) === e.target.value)?.sections[0] || '')}><option value="">Select batch</option>{batches.map((b) => <option key={b.id} value={b.classNumber}>{b.name}</option>)}</select></div><div className="min-w-0"><Label htmlFor="tt-section">Section</Label><select id="tt-section" disabled={!batch} className={selectClass} value={section} onChange={(e) => changeSelection(batchNumber, e.target.value)}><option value="">Select section</option>{batch?.sections.map((s) => <option key={s}>{s}</option>)}</select></div></div>
    {batches.length > 0 && <section className="min-w-0 space-y-3"><div><h2 className="text-lg font-semibold">Configured Batch Schedules</h2><p className="text-sm text-slate-500">Schedules assigned while creating each batch.</p></div><div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">{batches.map((configuredBatch) => <BatchScheduleCards key={configuredBatch.id} batch={configuredBatch} />)}</div></section>}
    {!batches.length && <p className="rounded-xl border border-dashed p-8 text-center text-slate-500">Create a batch and its subjects in Batches & Subjects first.</p>}
    {batch && section && <><section className="rounded-xl border bg-white p-5 space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">{batch.name} · Section {section}</h2><span className="text-xs text-slate-500" aria-live="polite">{dirty ? 'Unsaved changes' : 'Ready'}</span></div>{!batch.subjects?.length && <p className="text-sm text-amber-700">Configure subjects for this batch before scheduling lessons.</p>}{!faculty.length && <p className="text-sm text-amber-700">Add active teachers in Staff / HR first.</p>}<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{periods.map((p) => <div key={p.periodNo} className="rounded-xl border bg-slate-50 p-3"><div className="mb-2 flex justify-between items-center"><strong className="text-sm">Period {p.periodNo}</strong><Button variant="ghost" size="sm" aria-label={`Remove period ${p.periodNo}`} onClick={() => { setPeriods(periods.filter((item) => item.periodNo !== p.periodNo)); setSchedule(schedule.map((day) => ({ ...day, slots: day.slots.filter((s) => s.periodNo !== p.periodNo) }))); setDirty(true); }}><Trash2 className="h-4 w-4" /></Button></div><div className="flex gap-2"><Input aria-label={`Period ${p.periodNo} start`} type="time" value={p.startTime} onChange={(e) => { setPeriods(periods.map((item) => item.periodNo === p.periodNo ? { ...item, startTime: e.target.value } : item)); setDirty(true); }} /><Input aria-label={`Period ${p.periodNo} end`} type="time" value={p.endTime} onChange={(e) => { setPeriods(periods.map((item) => item.periodNo === p.periodNo ? { ...item, endTime: e.target.value } : item)); setDirty(true); }} /></div></div>)}</div><Button variant="outline" onClick={() => { setPeriods([...periods, { periodNo: Math.max(0, ...periods.map((p) => p.periodNo)) + 1, startTime: '', endTime: '' }]); setDirty(true); }}><Plus className="mr-2 h-4 w-4" />Add period</Button></section>
    <div className="min-w-0 overflow-x-auto rounded-xl border bg-white"><Table><TableHeader><TableRow><TableHead>Day</TableHead>{periods.map((p) => <TableHead key={p.periodNo} className="min-w-52">Period {p.periodNo}<p className="text-xs font-normal">{p.startTime || '—'} – {p.endTime || '—'}</p></TableHead>)}</TableRow></TableHeader><TableBody>{days.map((day) => <TableRow key={day}><TableCell className="font-medium">{day}</TableCell>{periods.map((p) => {
      const slot = schedule.find((d) => d.day === day)?.slots.find((s) => s.periodNo === p.periodNo);
      return <TableCell key={p.periodNo}><div className="space-y-2"><select aria-label={`${day} period ${p.periodNo} subject`} className={selectClass} value={slot?.subject || ''} onChange={(e) => changeSlot(day, p.periodNo, 'subject', e.target.value)}><option value="">No lesson / break</option>{batch.subjects?.map((subject) => <option key={subject}>{subject}</option>)}</select><select aria-label={`${day} period ${p.periodNo} teacher`} className={selectClass} value={slot?.teacherId || ''} onChange={(e) => changeSlot(day, p.periodNo, 'teacherId', e.target.value)}><option value="">Choose teacher</option>{faculty.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>{(slot?.subject || slot?.teacherId) && <button className="text-xs text-slate-500 underline" onClick={() => { setSchedule(schedule.map((d) => d.day === day ? { ...d, slots: d.slots.filter((s) => s.periodNo !== p.periodNo) } : d)); setDirty(true); }}>Clear lesson</button>}</div></TableCell>;
    })}</TableRow>)}</TableBody></Table></div><Button onClick={save}><Save className="mr-2 h-4 w-4" />Save timetable</Button></>}
  </div>;
}
