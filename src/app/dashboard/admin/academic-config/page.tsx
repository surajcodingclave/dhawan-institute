'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { useBatches } from '@/hooks/use-batches';
import type { AcademicClass } from '@/data/academic-config';
import type { BatchSubjectSchedule } from '@/data/academic-config';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useTimetableStore } from '@/lib/stores/timetable-store';
import { ALL_TEACHERS, findScheduleClashes, formatRange, isTemporaryActive, previewTeacherDelay, swappedDaySchedules, todayISO, upsertDayOverride, weeklySchedule, type ScheduleClash } from '@/lib/batch-schedule';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertTriangle, BookOpen, Clock, GraduationCap, Pencil, Plus, Search, Trash2, Users, X } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const QUICK_SUBJECTS = ['Physics', 'Chemistry', 'Mathematics'];
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

function ClashPanel({ clashes, onEditBatch }: { clashes: ScheduleClash[]; onEditBatch?: (id: string) => void }) {
  if (!clashes.length) return null;
  return (
    <div className="space-y-2 rounded-2xl border border-red-300 bg-red-50 p-4 text-red-950">
      <p className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4" />Batch cannot be created with this teacher and time</p>
      {clashes.map((clash, index) => (
        <div key={index} className="rounded-xl border border-red-200 bg-white p-3 text-sm">
          <p>
            {clash.windowStart || clash.windowEnd
              ? <>From <b>{formatRange(clash.windowStart, clash.windowEnd)}</b>, </>
              : null}
            <b>{clash.teacherName}</b> already has {clash.sameBatch ? 'another subject in this batch' : <>batch <b>{clash.otherBatchName}</b></>}: {clash.otherSubject} at {clash.otherTime} ({clash.days}).
            You can keep {clash.otherSubject} at {clash.otherTime} there, or pick a different teacher / time / duration here.
          </p>
          {!clash.sameBatch && onEditBatch && clash.otherBatchId && (
            <Button type="button" size="sm" variant="outline" className="mt-2 rounded-full" onClick={() => onEditBatch(clash.otherBatchId)}>
              Open {clash.otherBatchName} timings
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}

export default function AcademicConfigPage() {
  const batches = useBatches();
  const localBatches = useAcademicStore((s) => s.classes);
  const addClass = useAcademicStore((s) => s.addClass);
  const updateClass = useAcademicStore((s) => s.updateClass);
  const removeClass = useAcademicStore((s) => s.removeClass);
  const delays = useAcademicStore((s) => s.delays) || [];
  const saveDelay = useAcademicStore((s) => s.saveDelay);
  const clearDelay = useAcademicStore((s) => s.clearDelay);
  const students = useStudentsStore((s) => s.students);
  const removeBatchTimetables = useTimetableStore((s) => s.removeBatchTimetables);
  const updateTeacher = useTeachersStore((s) => s.updateTeacher);
  const teachers = useTeachersStore((s) => s.teachers).filter((teacher) => teacher.staffType !== 'staff' && teacher.status !== 'inactive');

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AcademicClass | null>(null);
  const [name, setName] = useState('');
  const [fee, setFee] = useState('');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [subjectInput, setSubjectInput] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [schedule, setSchedule] = useState<BatchSubjectSchedule[]>([]);
  const [search, setSearch] = useState('');
  const [timingBatch, setTimingBatch] = useState<AcademicClass | null>(null);
  const [tempFrom, setTempFrom] = useState(todayISO());
  const [tempTo, setTempTo] = useState(todayISO());
  const [timingDraft, setTimingDraft] = useState<BatchSubjectSchedule[]>([]);
  const [timingMode, setTimingMode] = useState<'temporary' | 'permanent'>('permanent');
  const [delayOpen, setDelayOpen] = useState(false);
  const [delayDate, setDelayDate] = useState(todayISO());
  const [delayTeacher, setDelayTeacher] = useState('');
  const [delayMinutes, setDelayMinutes] = useState(60);
  const [dayTab, setDayTab] = useState<'delay' | 'swap'>('delay');
  const [swapA, setSwapA] = useState('');
  const [swapB, setSwapB] = useState('');

  const nextBatchNumber = () => Math.max(0, ...batches.map((b) => b.classNumber)) + 1;
  const isOwned = (batch: AcademicClass) => localBatches.some((b) => b.id === batch.id && b.classNumber === batch.classNumber);

  const liveSchedule = useMemo(() => {
    const allSubjects = [...new Map([...subjects, ...subjectInput.split(',')].map((value) => value.trim()).filter(Boolean).map((value) => [value.toLowerCase(), value])).values()];
    return allSubjects.map((subject) => schedule.find((entry) => entry.subject === subject) || { subject, teacherId: '', teacherName: '', startTime: '08:00', endTime: '09:00', days: ['Mon'] });
  }, [subjects, subjectInput, schedule]);
  const formClashes = findScheduleClashes(liveSchedule.filter((s) => s.teacherId), batches, { id: editing?.id, startDate, endDate });
  const timingClashes = findScheduleClashes(timingDraft.filter((s) => s.teacherId), batches, { id: timingBatch?.id, startDate: timingBatch?.startDate, endDate: timingBatch?.endDate });
  const delayPreview = delayTeacher ? previewTeacherDelay(batches, { date: delayDate, teacherId: delayTeacher, delayMinutes }, delays) : [];

  const deleteBatch = (batch: AcademicClass) => {
    if (students.some((student) => student.class === batch.classNumber)) {
      toast.error('Move students to another batch before deleting this batch.');
      return;
    }
    if (!window.confirm(`Delete ${batch.name} and its timetable? This cannot be undone.`)) return;
    removeBatchTimetables(batch.classNumber);
    teachers.forEach((teacher) => {
      if (teacher.batchNumbers?.includes(batch.classNumber)) {
        updateTeacher(teacher.id, { batchNumbers: teacher.batchNumbers.filter((number) => number !== batch.classNumber) });
      }
    });
    removeClass(batch.id);
    toast.success(`${batch.name} deleted`);
  };

  const parseSubjects = (values: string[]) => [...new Map(values.map((value) => value.trim()).filter(Boolean).map((value) => [value.toLowerCase(), value])).values()];
  const addSubjects = () => { setSubjects(parseSubjects([...subjects, ...subjectInput.split(',')])); setSubjectInput(''); };

  const openForm = (batch?: AcademicClass) => {
    setEditing(batch || null);
    setName(batch?.name || '');
    setFee(batch?.fee === undefined ? '' : String(batch.fee));
    setSubjects(batch?.subjects || []);
    setSubjectInput('');
    setStartDate(batch?.startDate || '');
    setEndDate(batch?.endDate || '');
    setSchedule(batch?.schedule || []);
    setOpen(true);
  };

  const openTiming = (batch: AcademicClass, mode: 'temporary' | 'permanent' = 'permanent') => {
    setOpen(false);
    setTimingBatch(batch);
    setTimingMode(mode);
    const temp = batch.temporaryTiming;
    setTempFrom(temp?.from || todayISO());
    setTempTo(temp?.to || todayISO());
    setTimingDraft((mode === 'temporary' && temp?.schedule?.length ? temp.schedule : batch.schedule || []).map((slot) => ({ ...slot, days: [...slot.days] })));
  };

  const upsertSchedule = (subject: string, patch: Partial<BatchSubjectSchedule>, fallback: BatchSubjectSchedule) => {
    setSchedule(schedule.some((entry) => entry.subject === subject)
      ? schedule.map((entry) => entry.subject === subject ? { ...entry, ...patch } : entry)
      : [...schedule, { ...fallback, ...patch }]);
  };

  const updateTimingSlot = (index: number, patch: Partial<BatchSubjectSchedule>) => {
    setTimingDraft(timingDraft.map((slot, i) => i === index ? { ...slot, ...patch } : slot));
  };

  const save = () => {
    const batchNumber = editing?.classNumber ?? nextBatchNumber();
    const batchFee = Number(fee);
    if (!fee.trim() || !Number.isFinite(batchFee) || batchFee < 0 || !/^\d+(\.\d{1,2})?$/.test(fee)) {
      toast.error('Enter a non-negative batch fee in INR, with up to two decimal places.');
      return;
    }
    const allSubjects = parseSubjects([...subjects, ...subjectInput.split(',')]);
    const sectionList = editing?.sections?.length ? editing.sections : ['A'];
    if (!name.trim() || !Number.isInteger(batchNumber) || batchNumber < 1 || !sectionList.length || !allSubjects.length) {
      toast.error('Enter a batch name and at least one subject.');
      return;
    }
    if (batches.some((b) => (!editing || b.classNumber !== editing.classNumber) && (b.classNumber === batchNumber || b.name.toLowerCase() === name.trim().toLowerCase()))) {
      toast.error('A batch with this name already exists.');
      return;
    }
    const normalizedSchedule = allSubjects.flatMap((subject) => {
      const item = schedule.find((entry) => entry.subject === subject) || { subject, teacherId: '', teacherName: '', startTime: '08:00', endTime: '09:00', days: ['Mon'] };
      return item.days.join(',').split('/').map((group) => ({ ...item, days: group.split(',').map((day) => day.trim()).filter(Boolean) })).filter((entry) => entry.days.length);
    });
    if (!startDate || !endDate || endDate < startDate) {
      toast.error('Enter a batch duration: start date and end date.');
      return;
    }
    if (normalizedSchedule.some((item) => !item.teacherId || !item.startTime || !item.endTime || item.startTime >= item.endTime || !item.days.length)) {
      toast.error('Assign a teacher and valid timing for every subject.');
      return;
    }
    const clashes = findScheduleClashes(normalizedSchedule, batches, { id: editing?.id, startDate, endDate });
    if (clashes.length) {
      toast.error('Resolve teacher timing clashes before saving. Use Change timings on the clashing batch.');
      return;
    }
    const patch = { name: name.trim(), classNumber: batchNumber, sections: sectionList, subjects: allSubjects, fee: batchFee, startDate, endDate, schedule: normalizedSchedule };
    if (editing) {
      const owned = localBatches.find((b) => b.id === editing.id && b.classNumber === editing.classNumber);
      if (!owned) { toast.error('Shared batches must be edited by Super Admin.'); return; }
      updateClass(owned.id, patch);
    } else addClass(patch);
    setOpen(false);
    toast.success(editing ? 'Batch updated' : 'Batch and subjects created');
  };

  const saveTiming = () => {
    if (!timingBatch) return;
    if (!isOwned(timingBatch)) { toast.error('Shared batches must be edited by Super Admin.'); return; }
    if (timingDraft.some((item) => !item.startTime || !item.endTime || item.startTime >= item.endTime || !item.days.length)) {
      toast.error('Every subject needs valid times and at least one day.');
      return;
    }
    if (timingClashes.length) {
      toast.error('Resolve teacher timing clashes, or change the other batch’s slot.');
      return;
    }
    if (timingMode === 'temporary') {
      if (!tempFrom || !tempTo || tempTo < tempFrom) { toast.error('Choose a valid temporary window.'); return; }
      updateClass(timingBatch.id, { temporaryTiming: { from: tempFrom, to: tempTo, schedule: timingDraft } });
      toast.success(`Temporary timings saved for ${timingBatch.name}`);
    } else {
      updateClass(timingBatch.id, { schedule: timingDraft, temporaryTiming: undefined });
      toast.success(`Timings updated for ${timingBatch.name}`);
    }
    setTimingBatch(null);
  };

  const visible = batches.filter((b) => `${b.name} ${(b.subjects || []).join(' ')}`.toLowerCase().includes(search.toLowerCase()));

  const jumpToClash = (id: string) => {
    const batch = batches.find((item) => item.id === id);
    if (batch) openTiming(batch, 'permanent');
  };

  return (
    <div className="space-y-6">
      <header className="overflow-hidden rounded-3xl bg-[#0f2348] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-indigo-300">Academic configuration</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Batches & subjects</h1>
            <p className="mt-2 text-sm leading-6 text-slate-300">Weekly slots clash only while two batches overlap in dates. A late teacher is a one-day cascade, not a timetable error.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" variant="outline" className="rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white" onClick={() => setDelayOpen(true)}>Day change (delay / swap)</Button>
            <Button size="lg" className="rounded-full bg-white text-[#0f2348] hover:bg-indigo-50" onClick={() => openForm()}>
              <Plus className="mr-2 h-4 w-4" />Add batch
            </Button>
          </div>
        </div>
      </header>

      <div className="rounded-3xl border bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <div className="relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input aria-label="Search batches and subjects" className="h-11 rounded-full pl-11" placeholder="Search by batch or subject" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <p className="text-xs text-slate-500">{visible.length} of {batches.length} batches</p>
        </div>
        <div className="overflow-x-auto">
          <Table className="min-w-[980px]">
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead>Batch</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Subjects</TableHead>
                <TableHead>Timings</TableHead>
                <TableHead>Students</TableHead>
                <TableHead className="text-right">Manage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((batch) => {
                const owned = isOwned(batch);
                const slots = weeklySchedule(batch);
                const clashes = findScheduleClashes(slots, batches, batch);
                const count = students.filter((student) => student.class === batch.classNumber).length;
                return (
                  <TableRow key={`${batch.id}:${batch.classNumber}`} className="align-top">
                    <TableCell>
                      <p className="font-semibold text-slate-900">{batch.name}</p>
                      <p className="text-xs text-slate-500">{owned ? 'Institute batch' : 'Shared'}</p>
                      {isTemporaryActive(batch) && <Badge className="mt-1 bg-amber-100 text-amber-800">Temp timings</Badge>}
                      {!!clashes.length && <p className="mt-1 flex items-center gap-1 text-xs text-amber-700"><AlertTriangle className="h-3 w-3" />Clash</p>}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm">{batch.startDate || '—'}{batch.endDate ? ` → ${batch.endDate}` : ''}</TableCell>
                    <TableCell className="whitespace-nowrap">{batch.fee === undefined ? '—' : inr.format(batch.fee)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {batch.subjects?.length ? batch.subjects.map((subject) => <Badge key={subject} variant="secondary" className="rounded-full bg-indigo-50 text-indigo-700">{subject}</Badge>) : '—'}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs text-xs text-slate-600">
                      {slots.length ? slots.map((slot, index) => (
                        <p key={`${slot.subject}-${index}`} className="truncate">{slot.subject}: {slot.startTime}–{slot.endTime} ({slot.days.join(', ')})</p>
                      )) : 'Not set'}
                    </TableCell>
                    <TableCell>{count}</TableCell>
                    <TableCell className="text-right">
                      {owned && (
                        <div className="flex flex-wrap justify-end gap-1">
                          <Button size="sm" variant="outline" className="rounded-full" onClick={() => openForm(batch)}><Pencil className="mr-1 h-3.5 w-3.5" />Edit</Button>
                          <Button size="sm" variant="outline" className="rounded-full" onClick={() => openTiming(batch, 'permanent')}><Clock className="mr-1 h-3.5 w-3.5" />Timings</Button>
                          <Button size="sm" variant="ghost" className="rounded-full text-amber-800" onClick={() => openTiming(batch, 'temporary')}>Temporary</Button>
                          <Button size="sm" variant="ghost" className="rounded-full text-red-600" onClick={() => deleteBatch(batch)}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {!visible.length && (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-slate-500">
                    <GraduationCap className="mx-auto mb-3 h-10 w-10 text-indigo-200" />
                    <p>{batches.length ? 'No matching batches.' : 'Create your first batch.'}</p>
                    <Button className="mt-4 rounded-full" variant="outline" onClick={() => batches.length ? setSearch('') : openForm()}>{batches.length ? 'Clear search' : 'Add batch'}</Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-3xl max-h-[92dvh] overflow-x-hidden overflow-y-auto rounded-3xl border-0 p-0 shadow-2xl [&_[data-slot=dialog-close]]:text-white [&_[data-slot=dialog-close]]:hover:bg-white/15">
          <DialogHeader className="border-b bg-[#0f2348] px-6 py-6 text-white">
            <DialogTitle className="text-2xl font-semibold">{editing ? 'Edit batch' : 'Create batch'}</DialogTitle>
            <DialogDescription className="text-slate-300">Name, duration, fee, subjects, and weekly timings.</DialogDescription>
          </DialogHeader>
          <form id="batch-form" onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-5 bg-[#f7f8fb] p-5 sm:p-6">
            <ClashPanel clashes={formClashes} onEditBatch={jumpToClash} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:col-span-2">
                <Label htmlFor="batch-name">Batch name</Label>
                <Input className="mt-2 h-11" id="batch-name" autoFocus required placeholder="e.g. Tejasya" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
                <Label htmlFor="batch-fee">Total batch fee (INR)</Label>
                <Input className="mt-2 h-11" id="batch-fee" required type="number" min="0" step="0.01" placeholder="e.g. 45000" value={fee} onChange={(e) => setFee(e.target.value)} />
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:col-span-2">
                <p className="text-sm font-medium">Batch duration</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div><Label htmlFor="batch-start-date">From</Label><Input className="mt-2 h-11" id="batch-start-date" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} /></div>
                  <div><Label htmlFor="batch-end-date">To</Label><Input className="mt-2 h-11" id="batch-end-date" type="date" required min={startDate || undefined} value={endDate} onChange={(e) => setEndDate(e.target.value)} /></div>
                </div>
              </div>
            </div>
            <section className="space-y-3 rounded-2xl border bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-indigo-600" /><Label htmlFor="batch-subject">Subjects</Label></div>
              <div className="flex gap-2">
                <Input id="batch-subject" placeholder="Type a subject and press Enter" value={subjectInput} onChange={(e) => setSubjectInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSubjects(); } }} />
                <Button type="button" variant="outline" disabled={!subjectInput.trim()} onClick={addSubjects}>Add</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_SUBJECTS.map((subject) => (
                  <Button key={subject} type="button" size="sm" variant={subjects.some((s) => s.toLowerCase() === subject.toLowerCase()) ? 'default' : 'outline'} className="rounded-full" onClick={() => setSubjects(subjects.some((s) => s.toLowerCase() === subject.toLowerCase()) ? subjects.filter((s) => s.toLowerCase() !== subject.toLowerCase()) : [...subjects, subject])}>{subject}</Button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {subjects.map((subject) => (
                  <span key={subject} className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-sm">{subject}<button type="button" aria-label={`Remove ${subject}`} onClick={() => setSubjects(subjects.filter((s) => s !== subject))}><X className="h-3 w-3" /></button></span>
                ))}
              </div>
            </section>
            <section className="space-y-3 rounded-2xl border bg-white p-4 shadow-sm">
              <h3 className="flex items-center gap-2 font-semibold"><Users className="h-4 w-4 text-amber-600" />Subject-wise timetable</h3>
              {subjects.map((subject) => {
                const item = schedule.find((entry) => entry.subject === subject) || { subject, teacherId: '', teacherName: '', startTime: '08:00', endTime: '09:00', days: ['Mon'] };
                const slotClashes = formClashes.filter((clash) => clash.subject === subject);
                return (
                  <div key={subject} className={`grid min-w-0 gap-3 rounded-2xl border p-3 sm:grid-cols-12 sm:items-end ${slotClashes.length ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50/70'}`}>
                    <div className="font-medium sm:col-span-2">{subject}</div>
                    <div className="sm:col-span-3">
                      <Label>Teacher</Label>
                      <select className="mt-1 h-10 w-full rounded-md border px-2 text-sm" value={item.teacherId || ''} onChange={(e) => upsertSchedule(subject, { teacherId: e.target.value, teacherName: teachers.find((teacher) => teacher.id === e.target.value)?.name || '' }, item)}>
                        <option value="">Select teacher</option>
                        {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}
                      </select>
                    </div>
                    <div className="sm:col-span-2"><Label>From</Label><Input className="min-w-0 px-2 text-sm" type="time" value={item.startTime} onChange={(e) => upsertSchedule(subject, { startTime: e.target.value }, item)} /></div>
                    <div className="sm:col-span-2"><Label>To</Label><Input className="min-w-0 px-2 text-sm" type="time" value={item.endTime} onChange={(e) => upsertSchedule(subject, { endTime: e.target.value }, item)} /></div>
                    <div className="sm:col-span-3">
                      <Label>Class days</Label>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {DAYS.map((day) => (
                          <button key={day} type="button" className={`rounded-full border px-2 py-1 text-xs ${item.days.includes(day) ? 'border-blue-600 bg-blue-600 text-white' : 'bg-white'}`} onClick={() => upsertSchedule(subject, { days: item.days.includes(day) ? item.days.filter((value) => value !== day) : [...item.days, day] }, item)}>{day}</button>
                        ))}
                      </div>
                    </div>
                    {!!slotClashes.length && (
                      <p className="sm:col-span-12 text-xs text-red-800">
                        {slotClashes.map((clash) => `${clash.teacherName} already teaches ${clash.otherSubject} ${clash.otherTime} in ${clash.otherBatchName} during ${formatRange(clash.windowStart, clash.windowEnd)}.`).join(' ')}
                      </p>
                    )}
                  </div>
                );
              })}
              {!subjects.length && <p className="text-sm text-slate-500">Add subjects above to assign teachers and timings.</p>}
            </section>
          </form>
          <DialogFooter className="border-t bg-white px-6 py-4">
            <Button variant="outline" className="rounded-full" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="batch-form" className="rounded-full" disabled={!!formClashes.length}>{editing ? 'Save changes' : 'Create batch'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!timingBatch} onOpenChange={(openDialog) => { if (!openDialog) setTimingBatch(null); }}>
        <DialogContent className="max-h-[92dvh] w-[calc(100vw-2rem)] overflow-y-auto rounded-3xl border-0 p-0 sm:max-w-3xl [&_[data-slot=dialog-close]]:text-white [&_[data-slot=dialog-close]]:hover:bg-white/15">
          <DialogHeader className="border-b bg-[#0f2348] px-6 py-6 text-white">
            <DialogTitle>{timingMode === 'temporary' ? 'Temporary timings' : 'Edit timings'} · {timingBatch?.name}</DialogTitle>
            <DialogDescription className="text-indigo-200">{timingMode === 'temporary' ? 'Applies only in the date window. Regular timetable stays unless you save as permanent.' : 'Update the regular weekly slots. Clashes with the same teacher are blocked until you change a time.'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 bg-[#f7f8fb] p-5 sm:p-6">
            <ClashPanel clashes={timingClashes} onEditBatch={jumpToClash} />
            {timingMode === 'temporary' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label htmlFor="temp-from">From</Label><Input id="temp-from" className="mt-2 h-11" type="date" value={tempFrom} onChange={(e) => setTempFrom(e.target.value)} /></div>
                <div><Label htmlFor="temp-to">To</Label><Input id="temp-to" className="mt-2 h-11" type="date" min={tempFrom || undefined} value={tempTo} onChange={(e) => setTempTo(e.target.value)} /></div>
              </div>
            )}
            {timingDraft.map((slot, index) => (
              <div key={`${slot.subject}-${index}`} className="grid gap-3 rounded-2xl border bg-white p-3 sm:grid-cols-12 sm:items-end">
                <p className="font-medium sm:col-span-2">{slot.subject}</p>
                <div className="sm:col-span-3">
                  <Label>Teacher</Label>
                  <select className="mt-1 h-10 w-full rounded-md border px-2 text-sm" value={slot.teacherId || ''} onChange={(e) => updateTimingSlot(index, { teacherId: e.target.value, teacherName: teachers.find((t) => t.id === e.target.value)?.name || '' })}>
                    <option value="">Select teacher</option>
                    {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2"><Label>From</Label><Input className="mt-1" type="time" value={slot.startTime} onChange={(e) => updateTimingSlot(index, { startTime: e.target.value })} /></div>
                <div className="sm:col-span-2"><Label>To</Label><Input className="mt-1" type="time" value={slot.endTime} onChange={(e) => updateTimingSlot(index, { endTime: e.target.value })} /></div>
                <div className="sm:col-span-3">
                  <Label>Days</Label>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {DAYS.map((day) => (
                      <button key={day} type="button" className={`rounded-full border px-2 py-1 text-xs ${slot.days.includes(day) ? 'border-blue-600 bg-blue-600 text-white' : 'bg-white'}`} onClick={() => updateTimingSlot(index, { days: slot.days.includes(day) ? slot.days.filter((d) => d !== day) : [...slot.days, day] })}>{day}</button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            {!timingDraft.length && <p className="text-sm text-slate-500">Add subjects on Edit batch first.</p>}
            {timingBatch?.temporaryTiming && timingMode === 'permanent' && (
              <Button type="button" variant="ghost" className="rounded-full text-amber-800" onClick={() => { updateClass(timingBatch.id, { temporaryTiming: undefined }); toast.success('Temporary override cleared'); setTimingBatch(null); }}>Clear temporary override</Button>
            )}
          </div>
          <DialogFooter className="flex-wrap gap-2 border-t bg-white px-6 py-4">
            <Button variant="outline" className="rounded-full" onClick={() => setTimingBatch(null)}>Cancel</Button>
            {timingMode === 'temporary' && <Button variant="outline" className="rounded-full" disabled={!!timingClashes.length || !timingDraft.length} onClick={() => { setTimingMode('permanent'); if (!timingBatch || timingClashes.length) return; updateClass(timingBatch.id, { schedule: timingDraft, temporaryTiming: undefined }); toast.success(`Timings updated for ${timingBatch.name}`); setTimingBatch(null); }}>Save as permanent</Button>}
            <Button className="rounded-full bg-[#0f2348]" disabled={!!timingClashes.length || !timingDraft.length} onClick={saveTiming}>{timingMode === 'temporary' ? 'Save temporary' : 'Save timings'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={delayOpen} onOpenChange={setDelayOpen}>
        <DialogContent className="max-h-[92dvh] w-[calc(100vw-2rem)] overflow-y-auto rounded-3xl border-0 p-0 sm:max-w-lg [&_[data-slot=dialog-close]]:text-white [&_[data-slot=dialog-close]]:hover:bg-white/15">
          <DialogHeader className="border-b bg-[#0f2348] px-6 py-6 text-white">
            <DialogTitle>One-day change</DialogTitle>
            <DialogDescription className="text-indigo-200">Delay running classes, or swap two batches’ times for a single date. Weekly timetable stays the same.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 bg-[#f7f8fb] p-5">
            <div className="flex gap-1 rounded-full bg-slate-200 p-1">
              <button type="button" className={`flex-1 rounded-full py-2 text-sm font-medium ${dayTab === 'delay' ? 'bg-white shadow' : ''}`} onClick={() => setDayTab('delay')}>Delay</button>
              <button type="button" className={`flex-1 rounded-full py-2 text-sm font-medium ${dayTab === 'swap' ? 'bg-white shadow' : ''}`} onClick={() => setDayTab('swap')}>Swap batches</button>
            </div>
            <div><Label htmlFor="delay-date">Date</Label><Input id="delay-date" className="mt-2 h-11" type="date" value={delayDate} onChange={(e) => setDelayDate(e.target.value)} /></div>
            {dayTab === 'delay' ? <>
              <div>
                <Label htmlFor="delay-teacher">Who is late</Label>
                <select id="delay-teacher" className="mt-2 h-11 w-full rounded-md border px-2 text-sm" value={delayTeacher} onChange={(e) => setDelayTeacher(e.target.value)}>
                  <option value="">Select</option>
                  <option value={ALL_TEACHERS}>Every batch that day</option>
                  {teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}
                </select>
              </div>
              <div>
                <Label htmlFor="delay-mins">Shift by</Label>
                <select id="delay-mins" className="mt-2 h-11 w-full rounded-md border px-2 text-sm" value={delayMinutes} onChange={(e) => setDelayMinutes(Number(e.target.value))}>
                  <option value={10}>10 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={90}>1 hour 30 minutes</option>
                  <option value={120}>2 hours</option>
                </select>
              </div>
              {delayPreview.length ? (
                <div className="space-y-2 rounded-2xl border bg-white p-3 text-sm">
                  <p className="font-medium">That day’s cascade (only batches running on this date)</p>
                  {delayPreview.map((row) => (
                    <p key={`${row.batchId}-${row.subject}`}>{row.batchName} · {row.subject}: {row.from}–{row.to} → <span className="font-semibold">{row.newFrom}–{row.newTo}</span></p>
                  ))}
                </div>
              ) : delayTeacher ? <p className="text-sm text-slate-500">No running classes match this date.</p> : null}
            </> : <>
              <div>
                <Label htmlFor="swap-a">First batch</Label>
                <select id="swap-a" className="mt-2 h-11 w-full rounded-md border px-2 text-sm" value={swapA} onChange={(e) => setSwapA(e.target.value)}>
                  <option value="">Select batch</option>
                  {batches.map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}
                </select>
              </div>
              <div>
                <Label htmlFor="swap-b">Second batch</Label>
                <select id="swap-b" className="mt-2 h-11 w-full rounded-md border px-2 text-sm" value={swapB} onChange={(e) => setSwapB(e.target.value)}>
                  <option value="">Select batch</option>
                  {batches.filter((batch) => batch.id !== swapA).map((batch) => <option key={batch.id} value={batch.id}>{batch.name}</option>)}
                </select>
              </div>
              <p className="text-xs text-slate-600">On this date only, the two batches exchange class times in order (9–10 with the other batch’s first slot, and so on). Subjects and teachers stay with their batch.</p>
            </>}
            {!!delays.length && (
              <div className="space-y-2 text-sm">
                <p className="font-medium">Saved delays</p>
                {delays.map((item) => (
                  <div key={`${item.date}-${item.teacherId}`} className="flex items-center justify-between rounded-xl border bg-white px-3 py-2">
                    <span>{item.date} · {item.teacherId === ALL_TEACHERS ? 'All batches' : teachers.find((t) => t.id === item.teacherId)?.name || 'Teacher'} · +{item.delayMinutes} min</span>
                    <Button size="sm" variant="ghost" onClick={() => { clearDelay(item.date, item.teacherId); toast.success('Delay cleared'); }}>Clear</Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter className="border-t bg-white px-6 py-4">
            <Button variant="outline" className="rounded-full" onClick={() => setDelayOpen(false)}>Close</Button>
            {dayTab === 'delay' ? (
              <Button className="rounded-full bg-[#0f2348]" disabled={!delayTeacher || !delayPreview.length} onClick={() => {
                saveDelay({ date: delayDate, teacherId: delayTeacher, delayMinutes });
                toast.success('That day’s classes are shifted. Regular weekly slots are unchanged.');
                setDelayOpen(false);
              }}>Save delay</Button>
            ) : (
              <Button className="rounded-full bg-[#0f2348]" disabled={!swapA || !swapB || swapA === swapB} onClick={() => {
                const first = batches.find((batch) => batch.id === swapA);
                const second = batches.find((batch) => batch.id === swapB);
                if (!first || !second) return;
                const { aSchedule, bSchedule } = swappedDaySchedules(first, second, delayDate, delays);
                updateClass(first.id, { dayOverrides: upsertDayOverride(first, delayDate, aSchedule) });
                updateClass(second.id, { dayOverrides: upsertDayOverride(second, delayDate, bSchedule) });
                toast.success(`${first.name} and ${second.name} times swapped for ${delayDate}.`);
                setDelayOpen(false);
              }}>Swap for this day</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
