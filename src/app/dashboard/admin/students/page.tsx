'use client';

import { RevealLogin } from '@/app/dashboard/super-admin/reveal-login';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { StatCard } from '@/components/dashboard/stat-card';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useFamiliesStore } from '@/lib/stores/families-store';
import { useAuthStore } from '@/lib/store';
import { useBatches } from '@/hooks/use-batches';
import { downloadCsv } from '@/lib/export';
import { todayISO } from '@/lib/ids';
import { getSiblings, getSiblingOrderLabel, getSiblingDiscountPercent } from '@/data/families';
import type { Student } from '@/data/students';
import { Check, Copy, KeyRound, Search, Download, Eye, Pencil, Trash2, ArrowUpDown, ChevronLeft, ChevronRight, X, Users, UserCheck, UserPlus } from 'lucide-react';

type PortalAccount = { id: string; email: string; role: string; studentId?: string; familyId?: string; instituteId?: string; status?: string };
type StudentForm = {
  feePlan: 'one-time' | 'installment';
  installmentCount: string;
  courseDurationMonths: string;
  studentPassword: string;
  parentEmail: string;
  parentPassword: string;
  firstName: string;
  lastName: string;
  formClass: string;
  formGender: string;
  formDob: string;
  formFather: string;
  formMother: string;
  formPhone: string;
  formEmail: string;
  formAddress: string;
  formCategory: string;
  formReligion: string;
  formBloodGroup: string;
  formAadhaar: string;
};

const emptyForm: StudentForm = {
  feePlan: 'one-time', installmentCount: '1', courseDurationMonths: '6',
  studentPassword: '', parentEmail: '', parentPassword: '',
  firstName: '', lastName: '', formClass: '', formGender: '', formDob: '',
  formFather: '', formMother: '', formPhone: '', formEmail: '', formAddress: '',
  formCategory: '', formReligion: '', formBloodGroup: '', formAadhaar: '',
};

const field = 'mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100';

function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  return { firstName: parts[0] ?? '', lastName: parts.slice(1).join(' ') };
}

export default function StudentsPage() {
  const batches = useBatches();
  const students = useStudentsStore((s) => s.students);
  const setStudents = useStudentsStore((s) => s.setStudents);
  const addStudent = useStudentsStore((s) => s.addStudent);
  const updateStudent = useStudentsStore((s) => s.updateStudent);
  const removeStudent = useStudentsStore((s) => s.removeStudent);
  const [accounts, setAccounts] = useState<PortalAccount[]>([]);

  const loadUsers = () => {
    fetch('/api/users', { credentials: 'include', cache: 'no-store' }).then(async (response) => {
      if (response.ok) {
        const result = await response.json() as { users?: PortalAccount[] };
        setAccounts(result.users ?? []);
      }
    }).catch(() => undefined);
  };

  useEffect(() => {
    fetch('/api/state/students', { credentials: 'include', cache: 'no-store' }).then(async (response) => {
      if (response.ok) { const result = await response.json(); setStudents(result.state?.students ?? []); }
    }).catch(() => undefined);
  }, [setStudents]);
  useEffect(loadUsers, []);

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState<{ key: 'name' | 'class' | 'rollNo'; ascending: boolean }>({ key: 'name', ascending: true });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const changeSort = (key: typeof sort.key) => { setSort((previous) => ({ key, ascending: previous.key === key ? !previous.ascending : true })); setPage(1); };
  const clearFilters = () => { setSearch(''); setClassFilter('all'); setStatusFilter('all'); setPage(1); };

  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const selectedBatch = batches.find((batch) => String(batch.classNumber) === form.formClass);
  const defaultSection = (batch = selectedBatch) => batch?.sections?.[0] || 'A';
  const batchName = (number: number) => batches.find((batch) => batch.classNumber === number)?.name ?? `Batch ${number}`;

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.fatherName.toLowerCase().includes(search.toLowerCase()) ||
        s.phone.includes(search) || s.id.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase());
      const matchesClass = classFilter === 'all' || s.class === Number(classFilter);
      return matchesSearch && matchesClass && (statusFilter === 'all' || s.status === statusFilter);
    }).sort((a, b) => {
      const comparison = sort.key === 'name' ? a.name.localeCompare(b.name) : a[sort.key] - b[sort.key];
      return sort.ascending ? comparison : -comparison;
    });
  }, [students, search, classFilter, statusFilter, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageStudents = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const boys = students.filter((s) => s.gender === 'Male').length;
  const girls = students.filter((s) => s.gender === 'Female').length;
  const newThisSession = students.filter((s) => s.admissionDate.startsWith('2025') || s.admissionDate.startsWith('2026')).length;

  const getInitials = (name: string) => name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  const studentAccount = (student: Student) =>
    accounts.find((u) => u.role === 'student' && u.studentId === student.id)
    || accounts.find((u) => u.role === 'student' && u.email.toLowerCase() === student.email.toLowerCase());
  const parentAccount = (student: Student) =>
    accounts.find((u) => u.role === 'parent' && !!student.familyId && u.familyId === student.familyId);

  const copyText = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField((current) => current === label ? null : current), 2000);
    } catch {
      toast.error('Clipboard unavailable');
    }
  };

  const openAdd = () => { setEditing(null); setForm(emptyForm); setFormOpen(true); };

  const openEdit = (student: Student) => {
    const { firstName, lastName } = splitName(student.name);
    const linkedParent = parentAccount(student);
    setEditing(student);
    setForm({
      studentPassword: '', parentEmail: linkedParent?.email ?? '', parentPassword: '',
      firstName, lastName, formClass: String(student.class), formGender: student.gender, formDob: student.dob,
      formFather: student.fatherName, formMother: student.motherName, formPhone: student.phone, formEmail: student.email,
      formAddress: student.address, formCategory: student.category, formReligion: student.religion,
      formBloodGroup: student.bloodGroup, formAadhaar: student.aadhaarRef,
      feePlan: student.feePlan ?? 'one-time', installmentCount: String(student.installmentCount ?? 1), courseDurationMonths: String(student.courseDurationMonths ?? 6),
    });
    setViewStudent(null);
    setFormOpen(true);
  };

  const nextRollNo = (classNum: number, excludeId?: string) => {
    const rolls = students.filter((s) => s.class === classNum && s.id !== excludeId).map((s) => s.rollNo);
    return (rolls.length ? Math.max(...rolls) : 0) + 1;
  };

  const handleSave = async () => {
    const name = `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
    if (!name || !form.formFather.trim() || !form.formMother.trim() || !form.formClass) {
      toast.error('Name, parents, and batch are required.');
      return;
    }
    const instituteId = useAuthStore.getState().user?.instituteId;
    const studentEmail = form.formEmail.trim().toLowerCase();
    const parentEmail = form.parentEmail.trim().toLowerCase();
    const existingParent = accounts.find((u) => u.email.toLowerCase() === parentEmail);
    if (!editing) {
      if (!instituteId) { toast.error('Your admin account must be linked to an institute.'); return; }
      if (![studentEmail, parentEmail].every((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || studentEmail === parentEmail) { toast.error('Enter separate valid student and parent email addresses.'); return; }
      if (form.studentPassword.length < 12 || form.parentPassword.length < 12) { toast.error('Both portal passwords must contain at least 12 characters.'); return; }
      if (accounts.some((u) => u.email.toLowerCase() === studentEmail)) { toast.error('Student email is already registered.'); return; }
      if (existingParent && !window.confirm('This parent account already exists. Is this student a sibling of the existing child? Click OK to link both children to the same parent account.')) { return; }
      if (existingParent && (existingParent.role !== 'parent' || existingParent.instituteId !== instituteId || !existingParent.familyId || existingParent.status !== 'Active')) { toast.error('Parent email is already registered with a different or inactive account.'); return; }
      if (existingParent && !useFamiliesStore.getState().families.some((f) => f.id === existingParent.familyId && f.status === 'active')) { toast.error('The parent’s family record must be active.'); return; }
    } else {
      if ((form.studentPassword && form.studentPassword.length < 12) || (form.parentPassword && form.parentPassword.length < 12)) { toast.error('New passwords must contain at least 12 characters.'); return; }
      const linkedAccount = accounts.find((u) => u.role === 'student' && u.studentId === editing.id && u.instituteId === instituteId);
      if (linkedAccount && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail) || accounts.some((u) => u.id !== linkedAccount.id && u.email.toLowerCase() === studentEmail))) { toast.error('Enter a valid, unused student login email.'); return; }
    }
    const classNum = Number(form.formClass);
    if (!selectedBatch) { toast.error('Select an existing batch.'); return; }
    const section = defaultSection(selectedBatch);
    const gender = form.formGender === 'Female' ? 'Female' : 'Male';
    const category = (['General', 'SC', 'ST', 'OBC', 'EWS'].includes(form.formCategory) ? form.formCategory : 'General') as Student['category'];
    const payload: Omit<Student, 'id'> = {
      name, fatherName: form.formFather.trim(), motherName: form.formMother.trim(),
      class: classNum, section, rollNo: editing ? editing.rollNo : nextRollNo(classNum),
      gender, dob: form.formDob || '2011-01-01', bloodGroup: form.formBloodGroup || 'O+',
      category, religion: form.formReligion.trim() || 'Hindu', phone: form.formPhone.trim(),
      email: form.formEmail.trim(), address: form.formAddress.trim(),
      admissionDate: editing?.admissionDate ?? todayISO(),
      aadhaarRef: form.formAadhaar.trim() || 'XXXX-XXXX-0000',
      photo: editing?.photo ?? '/images/students/student-1.jpg',
      status: editing?.status ?? 'active',
      familyId: editing?.familyId ?? null,
      siblingOrder: editing?.siblingOrder ?? 1,
      feePlan: form.feePlan, installmentCount: Number(form.installmentCount) || 1, courseDurationMonths: Number(form.courseDurationMonths) || 6,
    };
    if (editing) {
      updateStudent(editing.id, payload);
      const linked = accounts.find((u) => u.role === 'student' && u.studentId === editing.id && u.instituteId === instituteId);
      if (form.studentPassword && linked) await fetch(`/api/users/${linked.id}`, { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: form.studentPassword }) });
      const parent = editing.familyId ? accounts.find((u) => u.role === 'parent' && u.familyId === editing.familyId && u.instituteId === instituteId) : undefined;
      if (parent && parentEmail && parentEmail !== parent.email.toLowerCase()) await fetch(`/api/users/${parent.id}`, { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: parentEmail }) });
      if (form.parentPassword && parent) await fetch(`/api/users/${parent.id}`, { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: form.parentPassword }) });
      toast.success(`Updated ${name}`);
      loadUsers();
    } else {
      const response = await fetch('/api/enrollments', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ student: { ...payload, email: studentEmail }, studentPassword: form.studentPassword, parentEmail, parentPassword: form.parentPassword }) });
      const result = await response.json().catch(() => null) as { student?: Student; error?: string } | null;
      if (!response.ok || !result?.student) { toast.error(result?.error || 'Could not enroll student'); return; }
      addStudent(result.student);
      toast.success(`Added ${name}. Student and parent portal logins are ready.`);
      loadUsers();
    }
    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleting) return;
    removeStudent(deleting.id);
    toast.success(`Deleted ${deleting.name}`);
    setDeleting(null);
    if (viewStudent?.id === deleting.id) setViewStudent(null);
  };

  return (
    <div className="min-w-0 w-full max-w-full space-y-6 overflow-x-hidden">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-3xl bg-slate-950 p-5 text-white shadow-lg sm:p-7">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-indigo-300">Directory</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Students</h1>
          <p className="mt-1 text-sm text-slate-300">Find, enrol and manage every student profile.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white" disabled={!filtered.length} onClick={() => { downloadCsv('students.csv', filtered.map((s) => ({ ...s }))); toast.success('Downloaded student records'); }}>
            <Download className="mr-2 h-4 w-4" />Export
          </Button>
          <Button className="rounded-full bg-white text-slate-950 hover:bg-indigo-50" onClick={openAdd}>
            <UserPlus className="mr-2 h-4 w-4" />Add student
          </Button>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Students" value={students.length.toLocaleString('en-IN')} change="Session 2025-26" icon={Users} iconColor="text-blue-600" iconBg="bg-blue-100" />
        <StatCard title="Boys" value={boys.toLocaleString('en-IN')} change={students.length ? `${((boys / students.length) * 100).toFixed(1)}%` : '0%'} icon={UserCheck} iconColor="text-indigo-600" iconBg="bg-indigo-100" />
        <StatCard title="Girls" value={girls.toLocaleString('en-IN')} change={students.length ? `${((girls / students.length) * 100).toFixed(1)}%` : '0%'} icon={UserCheck} iconColor="text-pink-600" iconBg="bg-pink-100" />
        <StatCard title="New This Session" value={newThisSession} change="This session" changeType="positive" icon={UserPlus} iconColor="text-green-600" iconBg="bg-green-100" />
      </div>

      <Card className="min-w-0 max-w-full overflow-hidden rounded-3xl border-slate-200 shadow-sm">
        <CardHeader>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <CardTitle className="text-base">Student records</CardTitle>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input aria-label="Search students" placeholder="Name, ID, email or phone" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="w-[240px] rounded-full pl-9" />
              </div>
              <select aria-label="Filter by batch" className="h-10 rounded-full border border-slate-200 bg-white px-3 text-sm" value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setPage(1); }}>
                <option value="all">All batches</option>
                {batches.map((batch) => <option key={batch.id} value={String(batch.classNumber)}>{batch.name}</option>)}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
              {['all', 'active', 'inactive'].map((status) => (
                <button key={status} aria-pressed={statusFilter === status} onClick={() => { setStatusFilter(status); setPage(1); }} className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize ${statusFilter === status ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:bg-white/60'}`}>{status === 'all' ? 'All students' : status}</button>
              ))}
            </div>
            {(search || classFilter !== 'all' || statusFilter !== 'all') && <Button size="sm" variant="ghost" onClick={clearFilters}><X className="mr-1 h-3 w-3" />Clear filters</Button>}
          </div>
          <div className="min-w-0 max-w-full overflow-x-auto rounded-xl border">
            <Table className="min-w-[900px]">
              <TableHeader className="bg-slate-50 [&_th]:text-slate-600">
                <TableRow>
                  <TableHead aria-sort={sort.key === 'name' ? sort.ascending ? 'ascending' : 'descending' : 'none'}><button onClick={() => changeSort('name')} className="flex items-center gap-2 py-3">Student<ArrowUpDown className="h-3 w-3" /></button></TableHead>
                  <TableHead aria-sort={sort.key === 'class' ? sort.ascending ? 'ascending' : 'descending' : 'none'}><button onClick={() => changeSort('class')} className="flex items-center gap-2 py-3">Batch<ArrowUpDown className="h-3 w-3" /></button></TableHead>
                  <TableHead aria-sort={sort.key === 'rollNo' ? sort.ascending ? 'ascending' : 'descending' : 'none'}><button onClick={() => changeSort('rollNo')} className="flex items-center gap-2 py-3">Roll No<ArrowUpDown className="h-3 w-3" /></button></TableHead>
                  <TableHead>Father&apos;s Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageStudents.map((s) => (
                  <TableRow key={s.id} className="transition-colors hover:bg-blue-50/60">
                    <TableCell>
                      <button onClick={() => setViewStudent(s)} className="flex items-center gap-3 rounded-lg text-left">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 font-semibold text-indigo-700">{getInitials(s.name)}</span>
                        <span><span className="block font-semibold text-slate-900 hover:text-blue-700">{s.name}</span><span className="text-xs text-slate-500">{s.id} · {s.email || 'No email added'}</span></span>
                      </button>
                    </TableCell>
                    <TableCell>{batchName(s.class)}</TableCell>
                    <TableCell>{s.rollNo}</TableCell>
                    <TableCell>{s.fatherName}</TableCell>
                    <TableCell>{s.phone}</TableCell>
                    <TableCell><Badge variant={s.category === 'General' ? 'secondary' : 'outline'}>{s.category}</Badge></TableCell>
                    <TableCell><Badge variant={s.status === 'active' ? 'default' : 'destructive'}>{s.status === 'active' ? 'Active' : 'Inactive'}</Badge></TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button aria-label={`View ${s.name}`} variant="ghost" size="sm" onClick={() => setViewStudent(s)}><Eye className="h-4 w-4" /></Button>
                        <Button aria-label={`Edit ${s.name}`} variant="ghost" size="sm" onClick={() => openEdit(s)}><Pencil className="h-4 w-4" /></Button>
                        <Button aria-label={`Delete ${s.name}`} className="text-red-500 hover:bg-red-50 hover:text-red-700" variant="ghost" size="sm" onClick={() => setDeleting(s)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-8 text-center text-muted-foreground">
                      <Users className="mx-auto mb-3 h-9 w-9 text-blue-300" />
                      <p className="font-medium text-slate-700">{students.length ? 'No matching students' : 'Build your student directory'}</p>
                      <Button className="mt-4" variant="outline" onClick={students.length ? clearFilters : openAdd}>{students.length ? 'Clear filters' : 'Add first student'}</Button>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <p aria-live="polite">Showing {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}</p>
            <div className="flex items-center gap-2">
              <label htmlFor="students-page-size">Rows</label>
              <select id="students-page-size" className="rounded-lg border bg-white p-2" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>{[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}</select>
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft className="h-4 w-4" /></Button>
              <span>Page {currentPage} of {totalPages}</span>
              <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!viewStudent} onOpenChange={(open) => { if (!open) { setViewStudent(null); setCopiedField(null); } }}>
        <DialogContent className="max-h-[92dvh] w-[calc(100vw-1rem)] overflow-y-auto border-0 bg-gradient-to-b from-blue-950 via-indigo-950 to-slate-950 p-0 text-white shadow-2xl sm:max-w-3xl [&_[data-slot=dialog-close]]:text-white [&_[data-slot=dialog-close]]:hover:bg-white/10">
          <DialogHeader className="border-b border-white/10 px-6 py-6">
            {viewStudent && (
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-lg font-semibold">{getInitials(viewStudent.name)}</div>
                <div>
                  <DialogTitle className="text-2xl text-white">{viewStudent.name}</DialogTitle>
                  <DialogDescription className="mt-1 text-indigo-200">{batchName(viewStudent.class)} · Roll {viewStudent.rollNo}</DialogDescription>
                </div>
              </div>
            )}
          </DialogHeader>
          {viewStudent && (
            <div className="space-y-4 px-6 py-5">
              <section className="rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-sky-300" />
                  <h4 className="text-sm font-semibold uppercase tracking-wide text-sky-200">Portal login credentials</h4>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {([
                    ['Student', studentAccount(viewStudent), viewStudent.email],
                    ['Parent', parentAccount(viewStudent), parentAccount(viewStudent)?.email],
                  ] as const).map(([label, account, fallback]) => {
                    const loginId = account?.email || fallback;
                    return (
                      <div key={label} className="space-y-3 rounded-2xl bg-black/25 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-sky-200">{label} login</p>
                        <div>
                          <p className="text-[11px] uppercase text-indigo-300">Login ID / email</p>
                          <div className="mt-1 flex items-start justify-between gap-2">
                            <p className="select-all break-all font-mono text-sm">{loginId || 'No linked account'}</p>
                            {loginId && <button type="button" className="shrink-0 rounded-full bg-white/10 p-2 hover:bg-white/20" onClick={() => copyText(label, loginId)}>{copiedField === label ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</button>}
                          </div>
                        </div>
                        {account ? (
                          <div className="rounded-xl bg-white p-3 text-slate-900 [&_button]:rounded-full">
                            <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-indigo-500">Password</p>
                            <RevealLogin key={account.id} id={account.id} />
                          </div>
                        ) : <p className="text-sm text-indigo-200">No linked {label.toLowerCase()} account.</p>}
                      </div>
                    );
                  })}
                </div>
              </section>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ['Date of birth', new Date(viewStudent.dob).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })],
                  ['Gender', viewStudent.gender],
                  ['Father', viewStudent.fatherName],
                  ['Mother', viewStudent.motherName],
                  ['Phone', viewStudent.phone],
                  ['Admission', new Date(viewStudent.admissionDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:border-sky-400/40 hover:bg-white/10">
                    <p className="text-[11px] uppercase tracking-wide text-indigo-300">{label}</p>
                    <p className="mt-1 text-sm font-medium">{value}</p>
                  </div>
                ))}
              </div>
              {viewStudent.familyId && getSiblings(viewStudent.id, students).length > 0 && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-[11px] uppercase tracking-wide text-indigo-300">Siblings</p>
                  {getSiblings(viewStudent.id, students).map((sib) => (
                    <p key={sib.id} className="mt-2 text-sm">{sib.name} · {batchName(sib.class)} · {getSiblingOrderLabel(sib.siblingOrder)}{sib.siblingOrder > 1 ? ` · ${getSiblingDiscountPercent(sib.siblingOrder)}% off` : ''}</p>
                  ))}
                </div>
              )}
            </div>
          )}
          <DialogFooter className="border-t border-white/10 bg-black/20 px-6 py-4">
            <Button className="rounded-full bg-white text-blue-950 hover:bg-sky-100" onClick={() => viewStudent && openEdit(viewStudent)}><Pencil className="mr-2 h-4 w-4" />Edit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[92dvh] w-[calc(100vw-1rem)] overflow-y-auto rounded-3xl border-0 p-0 sm:max-w-3xl [&_[data-slot=dialog-close]]:text-white [&_[data-slot=dialog-close]]:hover:bg-white/15 [&_[data-slot=dialog-close]]:hover:text-white">
          <DialogHeader className="border-b bg-slate-950 px-6 py-6 text-white">
            <DialogTitle className="text-2xl">{editing ? 'Edit student' : 'Add student'}</DialogTitle>
            <DialogDescription className="text-slate-300">{editing ? 'Update this student profile.' : 'Choose a batch, then fill student and parent login details.'}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 bg-[#f7f8fb] p-5 sm:p-6">
            <section className="grid gap-4 rounded-2xl border bg-white p-4 shadow-sm sm:grid-cols-2">
              <div><Label htmlFor="s-fname">First name</Label><Input id="s-fname" className="mt-2 h-11" placeholder="First name" value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} /></div>
              <div><Label htmlFor="s-lname">Last name</Label><Input id="s-lname" className="mt-2 h-11" placeholder="Last name" value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} /></div>
              <div className="sm:col-span-2">
                <Label htmlFor="s-batch">Batch</Label>
                <select id="s-batch" disabled={!batches.length} className={field} value={form.formClass} onChange={(e) => setForm((f) => ({ ...f, formClass: e.target.value }))}>
                  <option value="">{batches.length ? 'Select batch' : 'No batches yet'}</option>
                  {batches.map((batch) => <option key={batch.id} value={String(batch.classNumber)}>{batch.name}</option>)}
                </select>
                {!batches.length && <p className="mt-2 text-xs text-amber-700">Create a batch in Academic Config before adding students.</p>}
                {selectedBatch && <p className="mt-2 text-xs text-indigo-700">Selected: <span className="font-semibold">{selectedBatch.name}</span></p>}
              </div>
              <div>
                <Label htmlFor="s-gender">Gender</Label>
                <select id="s-gender" className={field} value={form.formGender} onChange={(e) => setForm((f) => ({ ...f, formGender: e.target.value }))}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div><Label htmlFor="s-dob">Date of birth</Label><Input id="s-dob" className="mt-2 h-11" type="date" value={form.formDob} onChange={(e) => setForm((f) => ({ ...f, formDob: e.target.value }))} /></div>
            </section>
            <section className="grid gap-4 rounded-2xl border bg-white p-4 shadow-sm sm:grid-cols-2">
              <div><Label htmlFor="s-father">Father&apos;s name</Label><Input id="s-father" className="mt-2 h-11" value={form.formFather} onChange={(e) => setForm((f) => ({ ...f, formFather: e.target.value }))} /></div>
              <div><Label htmlFor="s-mother">Mother&apos;s name</Label><Input id="s-mother" className="mt-2 h-11" value={form.formMother} onChange={(e) => setForm((f) => ({ ...f, formMother: e.target.value }))} /></div>
              <div><Label htmlFor="s-phone">Phone</Label><Input id="s-phone" className="mt-2 h-11" value={form.formPhone} onChange={(e) => setForm((f) => ({ ...f, formPhone: e.target.value }))} /></div>
              <div>
                <Label htmlFor="s-blood">Blood group</Label>
                <select id="s-blood" className={field} value={form.formBloodGroup} onChange={(e) => setForm((f) => ({ ...f, formBloodGroup: e.target.value }))}>
                  <option value="">Select</option>
                  {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div>
                <Label htmlFor="s-category">Category</Label>
                <select id="s-category" className={field} value={form.formCategory} onChange={(e) => setForm((f) => ({ ...f, formCategory: e.target.value }))}>
                  <option value="">Select</option>
                  {['General', 'SC', 'ST', 'OBC', 'EWS'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div><Label htmlFor="s-religion">Religion</Label><Input id="s-religion" className="mt-2 h-11" value={form.formReligion} onChange={(e) => setForm((f) => ({ ...f, formReligion: e.target.value }))} /></div>
              <div className="sm:col-span-2"><Label htmlFor="s-address">Address</Label><Textarea id="s-address" className="mt-2" rows={2} value={form.formAddress} onChange={(e) => setForm((f) => ({ ...f, formAddress: e.target.value }))} /></div>
              <div><Label htmlFor="s-aadhaar">Aadhaar</Label><Input id="s-aadhaar" className="mt-2 h-11" value={form.formAadhaar} onChange={(e) => setForm((f) => ({ ...f, formAadhaar: e.target.value }))} /></div>
            </section>
            <section className="space-y-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
              <h3 className="font-semibold text-emerald-900">Fee plan</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <Label htmlFor="s-fee">Payment type</Label>
                  <select id="s-fee" className={field} value={form.feePlan} onChange={(e) => setForm({ ...form, feePlan: e.target.value as 'one-time' | 'installment' })}>
                    <option value="one-time">One-time</option>
                    <option value="installment">Installments</option>
                  </select>
                </div>
                <div><Label>Duration (months)</Label><Input className="mt-2 h-11" type="number" min="1" value={form.courseDurationMonths} onChange={(e) => setForm({ ...form, courseDurationMonths: e.target.value })} /></div>
                {form.feePlan === 'installment' && <div><Label>Installments</Label><Input className="mt-2 h-11" type="number" min="1" value={form.installmentCount} onChange={(e) => setForm({ ...form, installmentCount: e.target.value })} /></div>}
              </div>
            </section>
            <section className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm">
              <div>
                <h3 className="font-semibold text-indigo-900">Student & parent portal access</h3>
                <p className="mt-1 text-xs text-slate-600">{editing ? 'Optional: enter a new password to reset a login.' : 'Emails are login IDs. Passwords must be at least 12 characters.'}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label htmlFor="s-email">Student login email</Label><Input id="s-email" className="mt-2 h-11" type="email" value={form.formEmail} onChange={(e) => setForm((f) => ({ ...f, formEmail: e.target.value }))} /></div>
                <div><Label htmlFor="s-login-password">Student {editing ? 'new ' : ''}password</Label><Input id="s-login-password" className="mt-2 h-11" type="password" autoComplete="new-password" value={form.studentPassword} onChange={(e) => setForm({ ...form, studentPassword: e.target.value })} /></div>
                <div><Label htmlFor="p-login-email">Parent login email</Label><Input id="p-login-email" className="mt-2 h-11" type="email" value={form.parentEmail} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} /></div>
                <div><Label htmlFor="p-login-password">Parent {editing ? 'new ' : ''}password</Label><Input id="p-login-password" className="mt-2 h-11" type="password" autoComplete="new-password" value={form.parentPassword} onChange={(e) => setForm({ ...form, parentPassword: e.target.value })} /></div>
              </div>
            </section>
          </div>
          <DialogFooter className="border-t bg-white px-6 py-4">
            <Button variant="outline" className="rounded-full" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button className="rounded-full" onClick={handleSave}>{editing ? 'Save changes' : 'Save student'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete student</DialogTitle>
            <DialogDescription>Remove {deleting?.name} from student records.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
