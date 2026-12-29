'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { StatCard } from '@/components/dashboard/stat-card';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useUsersStore } from '@/lib/stores/users-store';
import { useFamiliesStore } from '@/lib/stores/families-store';
import { useAuthStore } from '@/lib/store';
import { useBatches } from '@/hooks/use-batches';
import { downloadCsv } from '@/lib/export';
import { todayISO } from '@/lib/ids';
import { getSiblings, getSiblingOrderLabel, getSiblingDiscountPercent } from '@/data/families';
import type { Student } from '@/data/students';
import { Users, UserCheck, UserPlus, Search, Download, Eye, Pencil, Trash2, ArrowUpDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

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
  formSection: string;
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
  firstName: '',
  lastName: '',
  formClass: '',
  formSection: '',
  formGender: '',
  formDob: '',
  formFather: '',
  formMother: '',
  formPhone: '',
  formEmail: '',
  formAddress: '',
  formCategory: '',
  formReligion: '',
  formBloodGroup: '',
  formAadhaar: '',
};

function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  return { firstName: parts[0] ?? '', lastName: parts.slice(1).join(' ') };
}

export default function StudentsPage() {
  const batches = useBatches();
  const students = useStudentsStore((s) => s.students);
  const portalUsers = useUsersStore((s) => s.users);
  const setStudents = useStudentsStore((s) => s.setStudents);
  const addStudent = useStudentsStore((s) => s.addStudent);
  const updateStudent = useStudentsStore((s) => s.updateStudent);
  const removeStudent = useStudentsStore((s) => s.removeStudent);
  useEffect(() => {
    fetch('/api/state/students', { credentials: 'include', cache: 'no-store' }).then(async (response) => {
      if (response.ok) { const result = await response.json(); setStudents(result.state?.students ?? []); }
    }).catch(() => undefined);
  }, [setStudents]);

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState<{ key: 'name' | 'class' | 'rollNo'; ascending: boolean }>({ key: 'name', ascending: true });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const changeSort = (key: typeof sort.key) => { setSort((previous) => ({ key, ascending: previous.key === key ? !previous.ascending : true })); setPage(1); };
  const clearFilters = () => { setSearch(''); setClassFilter('all'); setSectionFilter('all'); setStatusFilter('all'); setPage(1); };

  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const selectedBatch = batches.find((batch) => String(batch.classNumber) === form.formClass);
  const batchName = (number: number) => batches.find((batch) => batch.classNumber === number)?.name ?? `Batch ${number}`;

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.fatherName.toLowerCase().includes(search.toLowerCase()) ||
        s.phone.includes(search) || s.id.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase());
      const matchesClass = classFilter === 'all' || s.class === Number(classFilter);
      const matchesSection = sectionFilter === 'all' || s.section === sectionFilter;
      return matchesSearch && matchesClass && matchesSection && (statusFilter === 'all' || s.status === statusFilter);
    }).sort((a, b) => {
      const comparison = sort.key === 'name' ? a.name.localeCompare(b.name) : a[sort.key] - b[sort.key];
      return sort.ascending ? comparison : -comparison;
    });
  }, [students, search, classFilter, sectionFilter, statusFilter, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageStudents = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const boys = students.filter((s) => s.gender === 'Male').length;
  const girls = students.filter((s) => s.gender === 'Female').length;
  const newThisSession = students.filter((s) => s.admissionDate.startsWith('2025') || s.admissionDate.startsWith('2026')).length;

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const resetForm = () => setForm(emptyForm);

  const openAdd = () => {
    setEditing(null);
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (student: Student) => {
    const { firstName, lastName } = splitName(student.name);
    const linkedParent = portalUsers.find((u) => u.role === 'parent' && u.familyId === student.familyId);
    setEditing(student);
    setForm({
      studentPassword: '', parentEmail: linkedParent?.email ?? '', parentPassword: '',
      firstName,
      lastName,
      formClass: String(student.class),
      formSection: student.section,
      formGender: student.gender,
      formDob: student.dob,
      formFather: student.fatherName,
      formMother: student.motherName,
      formPhone: student.phone,
      formEmail: student.email,
      formAddress: student.address,
      formCategory: student.category,
      formReligion: student.religion,
      formBloodGroup: student.bloodGroup,
      formAadhaar: student.aadhaarRef,
      feePlan: student.feePlan ?? 'one-time', installmentCount: String(student.installmentCount ?? 1), courseDurationMonths: String(student.courseDurationMonths ?? 6),
    });
    setViewStudent(null);
    setFormOpen(true);
  };

  const nextRollNo = (classNum: number, section: string, excludeId?: string) => {
    const rolls = students
      .filter((s) => s.class === classNum && s.section === section && s.id !== excludeId)
      .map((s) => s.rollNo);
    return (rolls.length ? Math.max(...rolls) : 0) + 1;
  };

  const handleSave = async () => {
    const name = `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
    if (!name || !form.formFather.trim() || !form.formMother.trim() || !form.formClass || !form.formSection) {
      toast.error('Name, parents, batch, and section are required.');
      return;
    }
    const accountStore = useUsersStore.getState();
    const instituteId = useAuthStore.getState().user?.instituteId;
    const studentEmail = form.formEmail.trim().toLowerCase();
    const parentEmail = form.parentEmail.trim().toLowerCase();
    const parentAccount = accountStore.users.find((u) => u.email.toLowerCase() === parentEmail);
    if (!editing) {
      if (!instituteId) { toast.error('Your admin account must be linked to an institute.'); return; }
      if (![studentEmail, parentEmail].every((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || studentEmail === parentEmail) { toast.error('Enter separate valid student and parent email addresses.'); return; }
      if (form.studentPassword.length < 12 || form.parentPassword.length < 12) { toast.error('Both portal passwords must contain at least 12 characters.'); return; }
      if (accountStore.users.some((u) => u.email.toLowerCase() === studentEmail)) { toast.error('Student email is already registered.'); return; }
      if (parentAccount && !window.confirm('This parent account already exists. Is this student a sibling of the existing child? Click OK to link both children to the same parent account.')) { return; }
      if (parentAccount && (parentAccount.role !== 'parent' || parentAccount.instituteId !== instituteId || !parentAccount.familyId || parentAccount.status !== 'Active')) { toast.error('Parent email is already registered with a different or inactive account.'); return; }
      if (parentAccount && !useFamiliesStore.getState().families.some((f) => f.id === parentAccount.familyId && f.status === 'active')) { toast.error('The parent’s family record must be active.'); return; }
    } else {
      if ((form.studentPassword && form.studentPassword.length < 12) || (form.parentPassword && form.parentPassword.length < 12)) { toast.error('New passwords must contain at least 12 characters.'); return; }
      const linkedAccount = accountStore.users.find((u) => u.role === 'student' && u.studentId === editing.id && u.instituteId === instituteId);
      if (linkedAccount && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail) || accountStore.users.some((u) => u.id !== linkedAccount.id && u.email.toLowerCase() === studentEmail))) { toast.error('Enter a valid, unused student login email.'); return; }
    }
    const classNum = Number(form.formClass);
    if (!selectedBatch || !selectedBatch.sections.includes(form.formSection)) { toast.error('Select an existing batch and one of its configured sections.'); return; }
    const gender = form.formGender === 'Female' ? 'Female' : 'Male';
    const category = (['General', 'SC', 'ST', 'OBC', 'EWS'].includes(form.formCategory)
      ? form.formCategory
      : 'General') as Student['category'];
    const payload: Omit<Student, 'id'> = {
      name,
      fatherName: form.formFather.trim(),
      motherName: form.formMother.trim(),
      class: classNum,
      section: form.formSection,
      rollNo: editing ? editing.rollNo : nextRollNo(classNum, form.formSection),
      gender,
      dob: form.formDob || '2011-01-01',
      bloodGroup: form.formBloodGroup || 'O+',
      category,
      religion: form.formReligion.trim() || 'Hindu',
      phone: form.formPhone.trim(),
      email: form.formEmail.trim(),
      address: form.formAddress.trim(),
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
      const linked = accountStore.users.find((u) => u.role === 'student' && u.studentId === editing.id && u.instituteId === instituteId);
      if (linked) accountStore.updateUser(linked.id, { name, email: studentEmail });
      if (form.studentPassword && linked) await fetch(`/api/users/${linked.id}`, { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: form.studentPassword }) });
      const parent = editing.familyId ? accountStore.users.find((u) => u.role === 'parent' && u.familyId === editing.familyId && u.instituteId === instituteId) : undefined;
      if (parent && parentEmail && parentEmail !== parent.email.toLowerCase()) await fetch(`/api/users/${parent.id}`, { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: parentEmail }) });
      if (form.parentPassword && parent) await fetch(`/api/users/${parent.id}`, { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: form.parentPassword }) });
      toast.success(`Updated ${name}`);
    } else {
      const response = await fetch('/api/enrollments', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ student: { ...payload, email: studentEmail }, studentPassword: form.studentPassword, parentEmail, parentPassword: form.parentPassword }) });
      const result = await response.json().catch(() => null) as { student?: Student; error?: string } | null;
      if (!response.ok || !result?.student) { toast.error(result?.error || 'Could not enroll student'); return; }
      const student = addStudent(result.student);
      toast.success(`Added ${name}. Student and parent portal logins are ready.`);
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

  const handleExport = () => {
    downloadCsv(
      'students.csv',
      filtered.map((s) => ({ ...s }))
    );
    toast.success('Downloaded student records');
  };

  return (
    <div className="min-w-0 w-full max-w-full space-y-6 overflow-x-hidden">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-900 p-4 text-white shadow-lg sm:p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Students</h1>
          <p className="mt-1 text-blue-200">Your student directory. Find, organise and manage every profile.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white" disabled={!filtered.length} onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={openAdd}>
            <UserPlus className="mr-2 h-4 w-4" />
            Add Student
          </Button>
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Students" value={students.length.toLocaleString('en-IN')} change="Session 2025-26" icon={Users} iconColor="text-blue-600" iconBg="bg-blue-100" />
        <StatCard
          title="Boys"
          value={boys.toLocaleString('en-IN')}
          change={students.length ? `${((boys / students.length) * 100).toFixed(1)}%` : '0%'}
          icon={UserCheck}
          iconColor="text-indigo-600"
          iconBg="bg-indigo-100"
        />
        <StatCard
          title="Girls"
          value={girls.toLocaleString('en-IN')}
          change={students.length ? `${((girls / students.length) * 100).toFixed(1)}%` : '0%'}
          icon={UserCheck}
          iconColor="text-pink-600"
          iconBg="bg-pink-100"
        />
        <StatCard title="New This Session" value={newThisSession} change="This session" changeType="positive" icon={UserPlus} iconColor="text-green-600" iconBg="bg-green-100" />
      </div>

      <Card className="min-w-0 max-w-full overflow-hidden rounded-2xl border-slate-200 shadow-sm">
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <CardTitle className="text-base">Student Records</CardTitle>
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  aria-label="Search students"
                  placeholder="Name, ID, email or phone…"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  className="pl-9 w-[240px]"
                />
              </div>
              <Select value={classFilter} onValueChange={(v) => { if (v) { setClassFilter(v); setPage(1); } }}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="All Batches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Batches</SelectItem>
                  {batches.map((batch) => (
                    <SelectItem key={batch.id} value={String(batch.classNumber)}>{batch.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sectionFilter} onValueChange={(v) => { if (v) { setSectionFilter(v); setPage(1); } }}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="All Sections" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  {[...new Set(batches.filter((batch) => classFilter === 'all' || batch.classNumber === Number(classFilter)).flatMap((batch) => batch.sections))].map((section) => <SelectItem key={section} value={section}>Section {section}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex gap-1 rounded-xl bg-slate-100 p-1">{['all', 'active', 'inactive'].map((status) => <button key={status} aria-pressed={statusFilter === status} onClick={() => { setStatusFilter(status); setPage(1); }} className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${statusFilter === status ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:bg-white/60'}`}>{status === 'all' ? 'All students' : status}</button>)}</div>{(search || classFilter !== 'all' || sectionFilter !== 'all' || statusFilter !== 'all') && <Button size="sm" variant="ghost" onClick={clearFilters}><X className="mr-1 h-3 w-3" />Clear filters</Button>}</div>
          <div className="min-w-0 max-w-full overflow-x-auto rounded-xl border">
            <Table className="min-w-[980px]">
              <TableHeader className="bg-slate-50 [&_th]:text-slate-600">
                <TableRow>
                  <TableHead aria-sort={sort.key === 'name' ? sort.ascending ? 'ascending' : 'descending' : 'none'}><button onClick={() => changeSort('name')} className="flex items-center gap-2 py-3">Student<ArrowUpDown className="h-3 w-3" /></button></TableHead>
                  <TableHead aria-sort={sort.key === 'class' ? sort.ascending ? 'ascending' : 'descending' : 'none'}><button onClick={() => changeSort('class')} className="flex items-center gap-2 py-3">Batch / Section<ArrowUpDown className="h-3 w-3" /></button></TableHead>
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
                    <TableCell><button onClick={() => setViewStudent(s)} className="flex items-center gap-3 text-left rounded-lg focus-visible:outline-2 focus-visible:outline-blue-600"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 font-semibold text-indigo-700">{getInitials(s.name)}</span><span><span className="block font-semibold text-slate-900 hover:text-blue-700">{s.name}</span><span className="text-xs text-slate-500">{s.id} · {s.email || 'No email added'}</span></span></button></TableCell>
                    <TableCell>{batchName(s.class)} · {s.section}</TableCell>
                    <TableCell>{s.rollNo}</TableCell>
                    <TableCell>{s.fatherName}</TableCell>
                    <TableCell>{s.phone}</TableCell>
                    <TableCell>
                      <Badge variant={s.category === 'General' ? 'secondary' : 'outline'}>
                        {s.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={s.status === 'active' ? 'default' : 'destructive'}>
                        {s.status === 'active' ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button aria-label={`View ${s.name}`} title="View profile" variant="ghost" size="sm" onClick={() => setViewStudent(s)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button aria-label={`Edit ${s.name}`} title="Edit student" variant="ghost" size="sm" onClick={() => openEdit(s)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button aria-label={`Delete ${s.name}`} title="Delete student" className="text-red-500 hover:bg-red-50 hover:text-red-700" variant="ghost" size="sm" onClick={() => setDeleting(s)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      <Users className="mx-auto mb-3 h-9 w-9 text-blue-300" /><p className="font-medium text-slate-700">{students.length ? 'No matching students' : 'Build your student directory'}</p><p className="mt-1 mb-4 text-sm">{students.length ? 'Try another search or clear your filters.' : 'Add your first student to start managing records.'}</p><Button variant="outline" onClick={students.length ? clearFilters : openAdd}>{students.length ? 'Clear filters' : 'Add first student'}</Button>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500"><p aria-live="polite">Showing {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} results · {students.length} students total</p><div className="flex items-center gap-2"><label htmlFor="students-page-size">Rows</label><select id="students-page-size" className="rounded-lg border bg-white p-2" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>{[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}</select><Button variant="outline" size="sm" aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft className="h-4 w-4" /></Button><span>Page {currentPage} of {totalPages}</span><Button variant="outline" size="sm" aria-label="Next page" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}><ChevronRight className="h-4 w-4" /></Button></div></div>
        </CardContent>
      </Card>

      <Dialog open={!!viewStudent} onOpenChange={(open) => { if (!open) setViewStudent(null); }}>
        <DialogContent className="w-[calc(100vw-1rem)] sm:max-w-4xl max-h-[92dvh] overflow-y-auto rounded-2xl p-0">
          <DialogHeader>
            <DialogTitle>Student Details</DialogTitle>
            <DialogDescription>Complete profile for {viewStudent?.name}</DialogDescription>
          </DialogHeader>
          {viewStudent && (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center text-lg font-semibold text-muted-foreground">
                  {getInitials(viewStudent.name)}
                </div>
                <div>
                  <p className="text-lg font-semibold">{viewStudent.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {batchName(viewStudent.class)} · {viewStudent.section} | Roll No. {viewStudent.rollNo}
                  </p>
                  <Badge variant={viewStudent.status === 'active' ? 'default' : 'destructive'} className="mt-1">
                    {viewStudent.status === 'active' ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Personal Information</h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  <div><span className="text-muted-foreground">Date of Birth:</span> <span className="font-medium">{new Date(viewStudent.dob).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span></div>
                  <div><span className="text-muted-foreground">Gender:</span> <span className="font-medium">{viewStudent.gender}</span></div>
                  <div><span className="text-muted-foreground">Blood Group:</span> <span className="font-medium">{viewStudent.bloodGroup}</span></div>
                  <div><span className="text-muted-foreground">Category:</span> <span className="font-medium">{viewStudent.category}</span></div>
                  <div><span className="text-muted-foreground">Religion:</span> <span className="font-medium">{viewStudent.religion}</span></div>
                  <div><span className="text-muted-foreground">Aadhaar Ref:</span> <span className="font-medium">{viewStudent.aadhaarRef}</span></div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Parent Information</h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  <div><span className="text-muted-foreground">Father&apos;s Name:</span> <span className="font-medium">{viewStudent.fatherName}</span></div>
                  <div><span className="text-muted-foreground">Mother&apos;s Name:</span> <span className="font-medium">{viewStudent.motherName}</span></div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Contact Details</h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium">{viewStudent.phone}</span></div>
                  <div><span className="text-muted-foreground">Email:</span> <span className="font-medium">{viewStudent.email}</span></div>
                </div>
                <div className="text-sm mt-2">
                  <span className="text-muted-foreground">Address:</span> <span className="font-medium">{viewStudent.address}</span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Academic Details</h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  <div><span className="text-muted-foreground">Admission Date:</span> <span className="font-medium">{new Date(viewStudent.admissionDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span></div>
                  <div><span className="text-muted-foreground">Student ID:</span> <span className="font-medium">{viewStudent.id}</span></div>
                  {viewStudent.familyId && (
                    <>
                      <div><span className="text-muted-foreground">Family ID:</span> <span className="font-medium">{viewStudent.familyId}</span></div>
                      <div><span className="text-muted-foreground">Sibling Order:</span> <span className="font-medium">{getSiblingOrderLabel(viewStudent.siblingOrder)}</span></div>
                    </>
                  )}
                </div>
              </div>
              {viewStudent.familyId && getSiblings(viewStudent.id, students).length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Siblings in School</h4>
                  <div className="space-y-2">
                    {getSiblings(viewStudent.id, students).map((sib) => (
                      <div key={sib.id} className="flex items-center justify-between rounded-lg border p-2 text-sm">
                        <div>
                          <p className="font-medium">{sib.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {batchName(sib.class)} · {sib.section} · {getSiblingOrderLabel(sib.siblingOrder)}
                          </p>
                        </div>
                        {sib.siblingOrder > 1 && (
                          <Badge variant="outline" className="text-emerald-600">
                            {getSiblingDiscountPercent(sib.siblingOrder)}% off tuition
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <section className="rounded-xl border border-blue-200 bg-blue-50/60 p-4"><h4 className="text-sm font-semibold text-blue-900">Portal Logins</h4><div className="mt-2 grid gap-2 text-sm sm:grid-cols-2"><div><span className="text-slate-500">Student email:</span> <span className="font-medium text-slate-900">{viewStudent?.email || 'Not configured'}</span><p className="text-xs text-slate-500">Password protected; reset from Edit.</p></div><div><span className="text-slate-500">Parent email:</span> <span className="font-medium text-slate-900">{portalUsers.find((u) => u.role === 'parent' && u.familyId === viewStudent?.familyId)?.email || 'Not configured'}</span><p className="text-xs text-slate-500">Parent password is protected and cannot be revealed.</p></div></div></section>
          <DialogFooter showCloseButton>
            <Button variant="outline" onClick={() => viewStudent && openEdit(viewStudent)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="w-[calc(100vw-1rem)] max-w-[calc(100vw-1rem)] overflow-y-auto rounded-2xl border-slate-200 p-0 sm:max-w-3xl">
          <DialogHeader className="border-b bg-gradient-to-r from-blue-50 via-indigo-50 to-white px-4 py-4 sm:px-6">
            <DialogTitle>{editing ? 'Edit Student' : 'Add New Student'}</DialogTitle>
            <DialogDescription>
              {editing ? 'Update student record details.' : 'Fill in the details to register a new student.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 bg-slate-50/70 p-4 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="s-fname">First Name</Label>
                <Input id="s-fname" placeholder="First name" value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-lname">Last Name</Label>
                <Input id="s-lname" placeholder="Last name" value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>Batch</Label>
                <Select disabled={!batches.length} value={form.formClass} onValueChange={(v) => v && setForm((f) => ({ ...f, formClass: v, formSection: '' }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch.id} value={String(batch.classNumber)}>{batch.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!batches.length && <p className="text-xs text-amber-700">Create a batch in Academic Config before adding students.</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Section</Label>
                <Select disabled={!selectedBatch} value={form.formSection} onValueChange={(v) => v && setForm((f) => ({ ...f, formSection: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {selectedBatch?.sections.map((section) => <SelectItem key={section} value={section}>{section}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Gender</Label>
                <Select value={form.formGender} onValueChange={(v) => v && setForm((f) => ({ ...f, formGender: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="s-dob">Date of Birth</Label>
                <Input id="s-dob" type="date" value={form.formDob} onChange={(e) => setForm((f) => ({ ...f, formDob: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Blood Group</Label>
                <Select value={form.formBloodGroup} onValueChange={(v) => v && setForm((f) => ({ ...f, formBloodGroup: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                      <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="s-father">Father&apos;s Name</Label>
                <Input id="s-father" placeholder="Father's name" value={form.formFather} onChange={(e) => setForm((f) => ({ ...f, formFather: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-mother">Mother&apos;s Name</Label>
                <Input id="s-mother" placeholder="Mother's name" value={form.formMother} onChange={(e) => setForm((f) => ({ ...f, formMother: e.target.value }))} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="s-phone">Phone Number</Label>
                <Input id="s-phone" placeholder="10-digit mobile" value={form.formPhone} onChange={(e) => setForm((f) => ({ ...f, formPhone: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-email">Student Login Email</Label>
                <Input id="s-email" type="email" placeholder="student@gmail.com" value={form.formEmail} onChange={(e) => setForm((f) => ({ ...f, formEmail: e.target.value }))} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select value={form.formCategory} onValueChange={(v) => v && setForm((f) => ({ ...f, formCategory: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {['General', 'SC', 'ST', 'OBC', 'EWS'].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-religion">Religion</Label>
                <Input id="s-religion" placeholder="Religion" value={form.formReligion} onChange={(e) => setForm((f) => ({ ...f, formReligion: e.target.value }))} />
              </div>
            </div>
            <section className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3"><h3 className="font-semibold text-emerald-900">Fee Payment Plan</h3><div className="grid gap-3 sm:grid-cols-3"><div><Label>Payment type</Label><Select value={form.feePlan} onValueChange={(v) => setForm({ ...form, feePlan: v as 'one-time' | 'installment' })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="one-time">One-time payment</SelectItem><SelectItem value="installment">Installments</SelectItem></SelectContent></Select></div><div><Label>Course duration (months)</Label><Input type="number" min="1" value={form.courseDurationMonths} onChange={(e) => setForm({ ...form, courseDurationMonths: e.target.value })} /></div>{form.feePlan === 'installment' && <div><Label>Number of installments</Label><Input type="number" min="1" value={form.installmentCount} onChange={(e) => setForm({ ...form, installmentCount: e.target.value })} /></div>}</div></section>
            <section className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-4"><div><h3 className="font-semibold text-indigo-900">{editing ? 'Reset Portal Passwords' : 'Student & Parent Portal Access'}</h3><p className="mt-1 text-xs text-slate-600">{editing ? 'Optional: enter a new password to reset the linked login. Existing passwords are never revealed.' : 'Use email addresses as login IDs and create passwords for this portal. Passwords must contain at least 12 characters.'}</p></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-1.5"><Label htmlFor="s-login-password">Student {editing ? 'New ' : ''}Password</Label><Input id="s-login-password" type="password" autoComplete="new-password" placeholder="At least 12 characters" value={form.studentPassword} onChange={(e) => setForm({ ...form, studentPassword: e.target.value })} /></div><div className="space-y-1.5"><Label htmlFor="p-login-email">Parent Login Email</Label><Input id="p-login-email" type="email" placeholder="parent@gmail.com" value={form.parentEmail} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} /></div></div><div className="space-y-1.5"><Label htmlFor="p-login-password">Parent {editing ? 'New ' : ''}Password</Label><Input id="p-login-password" type="password" autoComplete="new-password" placeholder="At least 12 characters" value={form.parentPassword} onChange={(e) => setForm({ ...form, parentPassword: e.target.value })} /></div></section>
            <div className="space-y-1.5">
              <Label htmlFor="s-address">Address</Label>
              <Textarea id="s-address" placeholder="Full residential address" rows={2} value={form.formAddress} onChange={(e) => setForm((f) => ({ ...f, formAddress: e.target.value }))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="s-aadhaar">Aadhaar Number</Label>
                <Input id="s-aadhaar" placeholder="XXXX-XXXX-XXXX" value={form.formAadhaar} onChange={(e) => setForm((f) => ({ ...f, formAadhaar: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-photo">Photo Upload</Label>
                <Input id="s-photo" type="file" accept="image/*" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {editing ? 'Save Changes' : 'Save Student'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Student</DialogTitle>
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
