'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { useBatches } from '@/hooks/use-batches';
import type { AcademicClass } from '@/data/academic-config';
import type { BatchSubjectSchedule } from '@/data/academic-config';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useTimetableStore } from '@/lib/stores/timetable-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Plus, BookOpen, GraduationCap, Pencil, Trash2, X, Search } from 'lucide-react';

export default function AcademicConfigPage() {
  const batches = useBatches();
  const localBatches = useAcademicStore((s) => s.classes);
  const addClass = useAcademicStore((s) => s.addClass);
  const updateClass = useAcademicStore((s) => s.updateClass);
  const removeClass = useAcademicStore((s) => s.removeClass);
  const students = useStudentsStore((s) => s.students);
  const removeBatchTimetables = useTimetableStore((s) => s.removeBatchTimetables);
  const updateTeacher = useTeachersStore((s) => s.updateTeacher);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AcademicClass | null>(null);
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [fee, setFee] = useState('');
  const [sections, setSections] = useState('A');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [subjectInput, setSubjectInput] = useState('');
  const [startDate, setStartDate] = useState('');
  const [schedule, setSchedule] = useState<BatchSubjectSchedule[]>([]);
  const teachers = useTeachersStore((s) => s.teachers).filter((teacher) => teacher.staffType !== 'staff' && teacher.status !== 'inactive');
  const [search, setSearch] = useState('');
  const deleteBatch = (batch: AcademicClass) => {
    if (students.some((student) => student.class === batch.classNumber)) { toast.error('Move students to another batch before deleting this batch.'); return; }
    if (!window.confirm(`Delete ${batch.name} and its timetable? This cannot be undone.`)) return;
    removeBatchTimetables(batch.classNumber);
    teachers.forEach((teacher) => { if (teacher.batchNumbers?.includes(batch.classNumber)) updateTeacher(teacher.id, { batchNumbers: teacher.batchNumbers.filter((number) => number !== batch.classNumber) }); });
    removeClass(batch.id);
    toast.success(`${batch.name} deleted`);
  };
  const parseSubjects = (values: string[]) => [...new Map(values.map((value) => value.trim()).filter(Boolean).map((value) => [value.toLowerCase(), value])).values()];
  const addSubjects = () => { setSubjects(parseSubjects([...subjects, ...subjectInput.split(',')])); setSubjectInput(''); };
  const openForm = (batch?: AcademicClass) => {
    setEditing(batch || null); setName(batch?.name || '');
    setFee(batch?.fee === undefined ? '' : String(batch.fee));
    setNumber(String(batch?.classNumber || Math.max(0, ...batches.map((b) => b.classNumber)) + 1));
    setSections(batch?.sections.join(', ') || 'A'); setSubjects(batch?.subjects || []); setSubjectInput(''); setStartDate(batch?.startDate || ''); setSchedule(batch?.schedule || []); setOpen(true);
  };
  const save = () => {
    const batchNumber = Number(number);
    const batchFee = Number(fee);
    if (!fee.trim() || !Number.isFinite(batchFee) || batchFee < 0 || !/^\d+(\.\d{1,2})?$/.test(fee)) { toast.error('Enter a non-negative batch fee in INR, with up to two decimal places.'); return; }
    const allSubjects = parseSubjects([...subjects, ...subjectInput.split(',')]);
    const sectionList = [...new Set(sections.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean))];
    if (!name.trim() || !Number.isInteger(batchNumber) || batchNumber < 1 || !sectionList.length || !allSubjects.length) { toast.error('Enter a batch name, positive number, section and at least one subject.'); return; }
    if (batches.some((b) => (!editing || b.classNumber !== editing.classNumber) && (b.classNumber === batchNumber || b.name.toLowerCase() === name.trim().toLowerCase()))) { toast.error('A batch with this name or number already exists.'); return; }
    const normalizedSchedule = allSubjects.flatMap((subject) => {
      const item = schedule.find((entry) => entry.subject === subject) || { subject, teacherId: '', teacherName: '', startTime: '08:00', endTime: '09:00', days: ['Mon'] };
      return item.days.join(',').split('/').map((group) => ({ ...item, days: group.split(',').map((day) => day.trim()).filter(Boolean) })).filter((entry) => entry.days.length);
    });
    const overlaps = (a: BatchSubjectSchedule, b: BatchSubjectSchedule) => a.teacherId && a.teacherId === b.teacherId && a.days.some((day) => b.days.some((other) => other.toLowerCase() === day.toLowerCase())) && a.startTime < b.endTime && b.startTime < a.endTime;
    if (!startDate || normalizedSchedule.some((item) => !item.teacherId || !item.startTime || !item.endTime || item.startTime >= item.endTime || !item.days.length) || normalizedSchedule.some((item, index) => normalizedSchedule.slice(index + 1).some((other) => overlaps(item, other)))) { toast.error('Assign a teacher and valid non-overlapping timing for every subject. Use / between separate day groups.'); return; }
    const otherBatches = batches.filter((batch) => !editing || batch.id !== editing.id);
    if (normalizedSchedule.some((item) => otherBatches.some((batch) => (batch.schedule || []).some((other) => overlaps(item, other))))) { toast.error('This teacher already has another batch at the selected time. Choose a different slot.'); return; }
    const patch = { name: name.trim(), classNumber: batchNumber, sections: sectionList, subjects: allSubjects, fee: batchFee, startDate, schedule: normalizedSchedule };
    if (editing) {
      const owned = localBatches.find((b) => b.id === editing.id && b.classNumber === editing.classNumber);
      if (!owned) { toast.error('Shared batches must be edited by Super Admin.'); return; }
      updateClass(owned.id, patch);
    } else addClass(patch);
    setOpen(false); toast.success(editing ? 'Batch updated' : 'Batch and subjects created');
  };
  const visible = batches.filter((b) => `${b.name} ${(b.subjects || []).join(' ')}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="space-y-6">
    <header className="flex flex-wrap justify-between items-center gap-4 rounded-2xl bg-gradient-to-r from-blue-950 to-indigo-800 p-6 text-white"><div><p className="text-xs uppercase tracking-widest text-indigo-200">Academic Configuration</p><h1 className="mt-2 text-2xl font-bold">Batches & Subjects</h1><p className="mt-2 text-indigo-100">Define exactly what students will study in each batch.</p></div><Button onClick={() => openForm()}><Plus className="mr-2 h-4 w-4" />Add Batch</Button></header>
    <div className="relative max-w-md"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input aria-label="Search batches and subjects" className="pl-10" placeholder="Search batch or subject…" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visible.map((batch) => {
      const owned = localBatches.some((b) => b.id === batch.id && b.classNumber === batch.classNumber);
      return <Card key={`${batch.id}:${batch.classNumber}`} className="rounded-2xl border-t-4 border-t-indigo-500 hover:shadow-md transition-shadow"><CardHeader><div className="flex items-center justify-between gap-2"><CardTitle className="flex gap-2 items-center text-lg"><GraduationCap className="h-5 w-5 text-indigo-600" />{batch.name}</CardTitle>{owned && <div className="flex items-center gap-1"><Button variant="ghost" size="sm" aria-label={`Edit ${batch.name}`} onClick={() => openForm(batch)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="sm" className="text-red-600" aria-label={`Delete ${batch.name}`} onClick={() => deleteBatch(batch)}><Trash2 className="h-4 w-4" /></Button></div>}</div><p className="text-xs text-slate-500">Batch #{batch.classNumber} · Sections: {batch.sections.join(', ')}{!owned ? ' · Shared by Super Admin' : ''}</p></CardHeader><CardContent><div className="mb-4 rounded-lg bg-emerald-50 px-3 py-2"><p className="text-xs text-emerald-700">Total Batch Fee</p><p className="text-lg font-semibold text-emerald-800">{batch.fee === undefined ? 'Not configured' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(batch.fee)}</p></div><p className="mb-3 flex items-center gap-2 text-sm font-medium"><BookOpen className="h-4 w-4 text-indigo-600" />Subjects taught</p><div className="flex flex-wrap gap-2">{batch.subjects?.length ? batch.subjects.map((subject) => <Badge key={subject} variant="secondary" className="bg-indigo-50 text-indigo-700">{subject}</Badge>) : <p className="text-sm text-slate-500">Subjects have not been configured for this batch.</p>}</div></CardContent></Card>;
    })}</div>
    {!visible.length && <div className="rounded-2xl border border-dashed p-10 text-center text-slate-500"><GraduationCap className="mx-auto mb-3 h-10 w-10 text-indigo-300" /><p>{batches.length ? 'No matching batches.' : 'Create your first batch and add the subjects it will cover.'}</p><Button className="mt-4" variant="outline" onClick={() => batches.length ? setSearch('') : openForm()}>{batches.length ? 'Clear search' : 'Add Batch'}</Button></div>}
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="w-[calc(100vw-2rem)] max-w-4xl max-h-[92dvh] overflow-x-hidden overflow-y-auto rounded-xl border border-slate-200 bg-[#f6f8fb] p-0 shadow-xl"><DialogHeader className="min-w-0 border-b bg-[#f6f8fb] px-5 py-5 text-slate-900 sm:px-6 sm:py-6"><DialogTitle className="text-xl">{editing ? 'Edit Batch' : 'Create Batch'}</DialogTitle><DialogDescription className="text-slate-500">Add the batch details and select the subjects taught in this batch.</DialogDescription></DialogHeader>
      <form id="batch-form" onSubmit={(e) => { e.preventDefault(); save(); }} className="min-w-0 space-y-5 p-4 sm:p-6">
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm"><Label className="text-slate-800" htmlFor="batch-fee">Total Batch Fee (INR)</Label><Input className="mt-2 bg-slate-50" id="batch-fee" required type="number" min="0" step="0.01" placeholder="e.g. 45000" value={fee} onChange={(e) => setFee(e.target.value)} /><p className="mt-2 text-xs text-slate-500">Enter the total fee for this batch. Enter 0 for a free batch.</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><Label htmlFor="batch-name">Batch name</Label><Input className="mt-2 bg-slate-50" id="batch-name" autoFocus required placeholder="e.g. Tejasya or Vedash" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3"><div><Label htmlFor="batch-number">Batch number</Label><Input className="mt-2 bg-slate-50" id="batch-number" type="number" min="1" step="1" required disabled={!!editing} value={number} onChange={(e) => setNumber(e.target.value)} /></div><div><Label htmlFor="batch-sections">Sections</Label><Input className="mt-2 bg-slate-50" id="batch-sections" required placeholder="A, B" value={sections} onChange={(e) => setSections(e.target.value)} /></div><div><Label htmlFor="batch-start-date">Batch start date</Label><Input className="mt-2 bg-slate-50" id="batch-start-date" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} /></div></div>
        <section className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-3"><Label htmlFor="batch-subject">Subjects for this batch</Label><div className="flex gap-2"><Input id="batch-subject" placeholder="Type a subject and press Enter" value={subjectInput} onChange={(e) => setSubjectInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSubjects(); } }} /><Button type="button" variant="outline" disabled={!subjectInput.trim()} onClick={addSubjects}>Add</Button></div><div className="flex flex-wrap gap-2">{['Physics', 'Chemistry', 'Mathematics'].map((subject) => <Button key={subject} type="button" size="sm" variant={subjects.some((s) => s.toLowerCase() === subject.toLowerCase()) ? 'default' : 'outline'} aria-pressed={subjects.some((s) => s.toLowerCase() === subject.toLowerCase())} onClick={() => setSubjects(subjects.some((s) => s.toLowerCase() === subject.toLowerCase()) ? subjects.filter((s) => s.toLowerCase() !== subject.toLowerCase()) : [...subjects, subject])}>{subject}</Button>)}</div><div className="flex flex-wrap gap-2" aria-live="polite">{subjects.map((subject) => <span key={subject} className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1 text-sm">{subject}<button type="button" aria-label={`Remove ${subject}`} onClick={() => setSubjects(subjects.filter((s) => s !== subject))}><X className="h-3 w-3" /></button></span>)}</div><p className="text-xs text-slate-500">Add custom subjects individually or separate multiple names with commas. Choose at least one subject.</p></section>
        <section className="space-y-3 rounded-xl border border-amber-100 bg-amber-50/50 p-4"><div><h3 className="font-semibold">Subject-wise timetable</h3><p className="text-xs text-slate-500">Use `/` between separate day groups. Example: <b>Mon, Wed, Fri / Tue, Thu, Sat</b>. Each teacher sees these slots on their dashboard.</p></div>{subjects.map((subject) => { const item = schedule.find((entry) => entry.subject === subject) || { subject, teacherId: '', teacherName: '', startTime: '08:00', endTime: '09:00', days: ['Mon'] }; return <div key={subject} className="grid min-w-0 gap-2 rounded-lg border bg-white p-3 sm:grid-cols-12 sm:items-end"><div className="min-w-0 font-medium sm:col-span-2">{subject}</div><div className="min-w-0 sm:col-span-3"><Label>Teacher</Label><select className="mt-1 h-10 min-w-0 w-full rounded-md border bg-background px-2 text-sm" value={item.teacherId || ''} onChange={(e) => setSchedule(schedule.some((entry) => entry.subject === subject) ? schedule.map((entry) => entry.subject === subject ? { ...entry, teacherId: e.target.value, teacherName: teachers.find((teacher) => teacher.id === e.target.value)?.name || '' } : entry) : [...schedule, { ...item, teacherId: e.target.value, teacherName: teachers.find((teacher) => teacher.id === e.target.value)?.name || '' }])}><option value="">Select teacher</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}</select></div><div className="min-w-0 sm:col-span-2"><Label>From</Label><Input className="min-w-0 px-2 text-sm" type="time" value={item.startTime} onChange={(e) => setSchedule(schedule.some((entry) => entry.subject === subject) ? schedule.map((entry) => entry.subject === subject ? { ...entry, startTime: e.target.value } : entry) : [...schedule, { ...item, startTime: e.target.value }])} /></div><div className="min-w-0 sm:col-span-2"><Label>To</Label><Input className="min-w-0 px-2 text-sm" type="time" value={item.endTime} onChange={(e) => setSchedule(schedule.some((entry) => entry.subject === subject) ? schedule.map((entry) => entry.subject === subject ? { ...entry, endTime: e.target.value } : entry) : [...schedule, { ...item, endTime: e.target.value }])} /></div><div className="min-w-0 sm:col-span-3"><Label>Class days</Label><div className="mt-1 flex flex-wrap gap-1">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day) => <button key={day} type="button" aria-pressed={item.days.includes(day)} onClick={() => { const days = item.days.includes(day) ? item.days.filter((value) => value !== day) : [...item.days, day]; setSchedule(schedule.some((entry) => entry.subject === subject) ? schedule.map((entry) => entry.subject === subject ? { ...entry, days } : entry) : [...schedule, { ...item, days }]); }} className={`rounded-md border px-2 py-1 text-xs ${item.days.includes(day) ? "bg-blue-600 text-white" : "bg-white"}`}>{day}</button>)}</div></div></div>; })}</section>
      </form><DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" form="batch-form">{editing ? 'Save Changes' : 'Create Batch'}</Button></DialogFooter>
    </DialogContent></Dialog>
  </div>;
}
