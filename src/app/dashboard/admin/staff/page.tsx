'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { RevealLogin } from '@/app/dashboard/super-admin/reveal-login';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { StatCard } from '@/components/dashboard/stat-card';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { downloadCsv } from '@/lib/export';
import { todayISO } from '@/lib/ids';
import type { Teacher } from '@/data/teachers';
import { useBatches } from '@/hooks/use-batches';
import { Check, Copy, GraduationCap, KeyRound, Mail, Phone, Search, Download, Eye, Pencil, Trash2, UserMinus, UserPlus, Users } from 'lucide-react';

type PortalAccount = { id: string; email: string; role: string; teacherId?: string; status?: string };

type TeacherForm = {
  batchNumbers: number[];
  staffType: 'teacher' | 'staff';
  status: 'active' | 'inactive';
  formName: string;
  formDesignation: string;
  formDept: string;
  formSubjects: string;
  formQualification: string;
  formExperience: string;
  formPhone: string;
  formEmail: string;
  formPassword: string;
  formSalary: string;
  formJoining: string;
};

const emptyForm: TeacherForm = {
  batchNumbers: [], staffType: 'teacher', status: 'active',
  formName: '',
  formDesignation: '',
  formDept: '',
  formSubjects: '',
  formQualification: '',
  formExperience: '',
  formPhone: '',
  formEmail: '',
  formPassword: '',
  formSalary: '',
  formJoining: '',
};

export default function StaffPage() {
  const batches = useBatches();
  const teachers = useTeachersStore((s) => s.teachers);
  const setTeachers = useTeachersStore((s) => s.setTeachers);
  const addTeacher = useTeachersStore((s) => s.addTeacher);
  const updateTeacher = useTeachersStore((s) => s.updateTeacher);
  const removeTeacher = useTeachersStore((s) => s.removeTeacher);
  useEffect(() => {
    fetch('/api/state/teachers', { credentials: 'include', cache: 'no-store' }).then(async (response) => {
      if (response.ok) { const result = await response.json(); setTeachers(result.state?.teachers ?? []); }
    }).catch(() => undefined);
  }, [setTeachers]);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [viewTeacher, setViewTeacher] = useState<Teacher | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [deleting, setDeleting] = useState<Teacher | null>(null);
  const [form, setForm] = useState<TeacherForm>(emptyForm);
  const [accounts, setAccounts] = useState<PortalAccount[]>([]);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/users', { credentials: 'include', cache: 'no-store' }).then(async (response) => {
      if (response.ok) {
        const result = await response.json() as { users?: PortalAccount[] };
        setAccounts(result.users ?? []);
      }
    }).catch(() => undefined);
  }, [teachers.length]);

  const departments = [...new Set(teachers.map((t) => t.department))];

  const filtered = useMemo(() => {
    return teachers.filter((t) => {
      const matchesSearch =
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.department.toLowerCase().includes(search.toLowerCase()) ||
        t.employeeId.toLowerCase().includes(search.toLowerCase());
      const matchesDept = deptFilter === 'all' || t.department === deptFilter;
      return matchesSearch && matchesDept;
    });
  }, [teachers, search, deptFilter]);

  const getInitials = (name: string) =>
    name
      .split(' ')
      .filter((n) => n.length > 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const accountFor = (teacher: Teacher) =>
    accounts.find((account) => account.teacherId === teacher.id)
    || accounts.find((account) => ['teacher', 'accountant', 'librarian'].includes(account.role) && account.email?.toLowerCase() === teacher.email.toLowerCase());

  const copyText = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField((current) => current === label ? null : current), 2000);
    } catch {
      toast.error('Clipboard unavailable');
    }
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (teacher: Teacher) => {
    setEditing(teacher);
    setForm({
      batchNumbers: teacher.batchNumbers || [], staffType: teacher.staffType || 'teacher', status: teacher.status || 'active',
      formName: teacher.name,
      formDesignation: teacher.designation,
      formDept: teacher.department,
      formSubjects: teacher.subjects.join(', '),
      formQualification: teacher.qualification,
      formExperience: String(teacher.experience),
      formPhone: teacher.phone,
      formEmail: teacher.email,
      formPassword: '',
      formSalary: String(teacher.salary),
      formJoining: teacher.joiningDate,
    });
    setViewTeacher(null);
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.formName.trim() || !form.formDesignation || !form.formDept.trim()) {
      toast.error('Name, designation, and department are required.');
      return;
    }
    if (!editing && form.formPassword.length < 12) { toast.error('Staff login password must contain at least 12 characters.'); return; }
    const designation = (['PGT', 'TGT', 'PRT'].includes(form.formDesignation)
      ? form.formDesignation
      : 'TGT') as Teacher['designation'];
    const payload = {
      batchNumbers: form.batchNumbers, staffType: form.staffType, status: form.status,
      name: form.formName.trim(),
      designation,
      department: form.formDept.trim(),
      subjects: form.formSubjects.split(',').map((s) => s.trim()).filter(Boolean),
      qualification: form.formQualification.trim(),
      experience: Number(form.formExperience) || 0,
      phone: form.formPhone.trim(),
      email: form.formEmail.trim(),
      photo: editing?.photo ?? '/images/teachers/teacher-1.jpg',
      joiningDate: form.formJoining || todayISO(),
      salary: Number(form.formSalary) || 0,
    };
    if (editing) {
      updateTeacher(editing.id, payload);
      toast.success(`Updated ${payload.name}`);
    } else {
      const response = await fetch('/api/staff', { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ staff: payload, password: form.formPassword }) });
      const result = await response.json().catch(() => null) as { staff?: Teacher; error?: string } | null;
      if (!response.ok || !result?.staff) { toast.error(result?.error || 'Could not create staff login'); return; }
      addTeacher(result.staff);
      const created = result as { staff?: Teacher; account?: PortalAccount };
      if (created.account) setAccounts((list) => [...list, created.account!]);
      toast.success(`Added ${payload.name}`);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleting) return;
    removeTeacher(deleting.id);
    toast.success(`Deleted ${deleting.name}`);
    setDeleting(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Staff Management</h1>
          <p className="text-muted-foreground">Manage teaching and non-teaching staff</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              downloadCsv(
                'staff.csv',
                filtered.map((t) => ({ ...t, subjects: t.subjects.join('; ') }))
              );
              toast.success('Downloaded staff records');
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={openAdd}>
            <UserPlus className="mr-2 h-4 w-4" />
            Add Staff
          </Button>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Staff" value={teachers.length} change="All departments" icon={Users} iconColor="text-blue-600" iconBg="bg-blue-100" />
        <StatCard title="Teaching Staff" value={teachers.length} change="PGT, TGT, PRT" icon={GraduationCap} iconColor="text-green-600" iconBg="bg-green-100" />
        <StatCard title="Non-Teaching" value={0} change="Admin, Support" icon={Users} iconColor="text-orange-600" iconBg="bg-orange-100" />
        <StatCard title="On Leave" value={0} change="Today" changeType="negative" icon={UserMinus} iconColor="text-red-600" iconBg="bg-red-100" />
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <CardTitle className="text-base">Staff Directory</CardTitle>
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, dept, ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 w-[240px]"
                />
              </div>
              <Select value={deptFilter} onValueChange={(v) => v && setDeptFilter(v)}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Employee ID</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-right">Salary (&#8377;)</TableHead>
                  <TableHead>Joining Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.name}</TableCell>
                    <TableCell>
                      <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{t.employeeId}</code>
                    </TableCell>
                    <TableCell>
                      <Badge variant={t.designation === 'PGT' ? 'default' : t.designation === 'TGT' ? 'secondary' : 'outline'}>
                        {t.designation}
                      </Badge>
                    </TableCell>
                    <TableCell>{t.department}</TableCell>
                    <TableCell>{t.phone}</TableCell>
                    <TableCell className="text-right font-medium">
                      {t.salary.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell>
                      {new Date(t.joiningDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setViewTeacher(t)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(t)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(t)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No staff found matching your search.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Showing {filtered.length} of {teachers.length} staff members
          </p>
        </CardContent>
      </Card>

      <Dialog open={!!viewTeacher} onOpenChange={(open) => { if (!open) { setViewTeacher(null); setCopiedField(null); } }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-0 bg-gradient-to-b from-blue-950 via-indigo-950 to-slate-950 p-0 text-white shadow-2xl sm:max-w-xl [&_[data-slot=dialog-close]]:text-white [&_[data-slot=dialog-close]]:hover:bg-white/10">
          <DialogHeader className="space-y-4 border-b border-white/10 px-6 pb-6 pt-6">
            {viewTeacher && (
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-lg font-semibold shadow-lg shadow-indigo-500/30">
                  {getInitials(viewTeacher.name)}
                </div>
                <div className="min-w-0">
                  <DialogTitle className="text-2xl text-white">{viewTeacher.name}</DialogTitle>
                  <DialogDescription className="mt-1 text-indigo-200">
                    {viewTeacher.staffType === 'staff' ? 'Non-teaching staff' : 'Teacher'} · {viewTeacher.department}
                  </DialogDescription>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-sky-200">{viewTeacher.designation}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${viewTeacher.status === 'inactive' ? 'bg-red-500/20 text-red-200' : 'bg-emerald-500/20 text-emerald-200'}`}>{viewTeacher.status === 'inactive' ? 'Inactive' : 'Active'}</span>
                  </div>
                </div>
              </div>
            )}
          </DialogHeader>
          {viewTeacher && (() => {
            const login = accountFor(viewTeacher);
            const loginId = login?.email || viewTeacher.email;
            return (
              <div className="space-y-4 px-6 py-5">
                <section className="rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4 shadow-inner">
                  <div className="mb-3 flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-sky-300" />
                    <h4 className="text-sm font-semibold uppercase tracking-wide text-sky-200">Portal login</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-xl bg-black/20 p-3">
                      <p className="text-[11px] uppercase tracking-wide text-indigo-300">Login ID / email</p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="select-all break-all font-mono text-sm text-white">{loginId || 'Not assigned'}</p>
                        {loginId && (
                          <button type="button" className="shrink-0 rounded-full bg-white/10 p-2 text-sky-200 transition hover:bg-white/20" onClick={() => copyText('login', loginId)} aria-label="Copy login ID">
                            {copiedField === 'login' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          </button>
                        )}
                      </div>
                    </div>
                    {login ? (
                      <div className="rounded-xl bg-white p-3 text-slate-900 [&_button]:rounded-full [&_details]:text-indigo-800 [&_input]:border-indigo-200 [&_label]:text-slate-600">
                        <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-indigo-500">Password</p>
                        <RevealLogin key={login.id} id={login.id} />
                      </div>
                    ) : (
                      <p className="rounded-xl bg-black/20 p-3 text-sm text-indigo-200">No linked portal account. Add this staff again with a password, or create a login from Users.</p>
                    )}
                  </div>
                </section>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    ['Employee ID', viewTeacher.employeeId],
                    ['Experience', `${viewTeacher.experience} years`],
                    ['Joining date', new Date(viewTeacher.joiningDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })],
                    ['Salary', `₹${viewTeacher.salary.toLocaleString('en-IN')}/month`],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:border-sky-400/40 hover:bg-white/10">
                      <p className="text-[11px] uppercase tracking-wide text-indigo-300">{label}</p>
                      <p className="mt-1 text-sm font-medium">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-[11px] uppercase tracking-wide text-indigo-300">Qualification</p>
                  <p className="mt-1 text-sm">{viewTeacher.qualification || 'Not provided'}</p>
                  <p className="mt-3 text-[11px] uppercase tracking-wide text-indigo-300">Subjects</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {viewTeacher.subjects.length ? viewTeacher.subjects.map((sub) => (
                      <span key={sub} className="rounded-full bg-indigo-500/30 px-2.5 py-1 text-xs text-indigo-100">{sub}</span>
                    )) : <span className="text-sm text-indigo-200">None assigned</span>}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                    <Phone className="h-4 w-4 text-sky-300" />
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-indigo-300">Phone</p>
                      <p className="text-sm">{viewTeacher.phone || '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                    <Mail className="h-4 w-4 text-sky-300" />
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wide text-indigo-300">Contact email</p>
                      <p className="truncate text-sm">{viewTeacher.email || '—'}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
          <DialogFooter className="border-t border-white/10 bg-black/20 px-6 py-4 sm:justify-end">
            <Button className="rounded-full bg-white text-blue-950 hover:bg-sky-100" onClick={() => viewTeacher && openEdit(viewTeacher)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Staff Member' : 'Add New Staff Member'}</DialogTitle>
            <DialogDescription>
              {editing ? 'Update staff record details.' : 'Fill in the details to register a new staff member.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="t-name">Full Name</Label>
              <Input id="t-name" placeholder="Full name with title" value={form.formName} onChange={(e) => setForm((f) => ({ ...f, formName: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Designation</Label>
                <Select value={form.formDesignation} onValueChange={(v) => v && setForm((f) => ({ ...f, formDesignation: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PGT">PGT (Post Graduate Teacher)</SelectItem>
                    <SelectItem value="TGT">TGT (Trained Graduate Teacher)</SelectItem>
                    <SelectItem value="PRT">PRT (Primary Teacher)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-dept">Department</Label>
                <Input id="t-dept" placeholder="Department" value={form.formDept} onChange={(e) => setForm((f) => ({ ...f, formDept: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-subjects">Subjects (comma-separated)</Label>
              <Input id="t-subjects" placeholder="e.g. Mathematics, Applied Mathematics" value={form.formSubjects} onChange={(e) => setForm((f) => ({ ...f, formSubjects: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3"><div><Label htmlFor="staff-type">Staff type</Label><select id="staff-type" className="w-full rounded-lg border p-2" value={form.staffType} onChange={(e) => setForm({ ...form, staffType: e.target.value as 'teacher' | 'staff' })}><option value="teacher">Teacher</option><option value="staff">Non-teaching staff</option></select></div><div><Label htmlFor="staff-status">Status</Label><select id="staff-status" className="w-full rounded-lg border p-2" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}><option value="active">Active</option><option value="inactive">Inactive</option></select></div></div>
            <fieldset className="rounded-xl border p-3"><legend className="px-1 text-sm font-medium">Assigned batches</legend><div className="flex flex-wrap gap-3">{batches.map((batch) => <label key={batch.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.batchNumbers.includes(batch.classNumber)} onChange={(e) => setForm({ ...form, batchNumbers: e.target.checked ? [...form.batchNumbers, batch.classNumber] : form.batchNumbers.filter((number) => number !== batch.classNumber) })} />{batch.name}</label>)}{!batches.length && <p className="text-xs text-muted-foreground">Create batches in Batches & Subjects to assign staff.</p>}</div></fieldset>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="t-qual">Qualification</Label>
                <Input id="t-qual" placeholder="e.g. M.Sc., B.Ed." value={form.formQualification} onChange={(e) => setForm((f) => ({ ...f, formQualification: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-exp">Experience (years)</Label>
                <Input id="t-exp" type="number" placeholder="Years" value={form.formExperience} onChange={(e) => setForm((f) => ({ ...f, formExperience: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="t-phone">Phone Number</Label>
                <Input id="t-phone" placeholder="10-digit mobile" value={form.formPhone} onChange={(e) => setForm((f) => ({ ...f, formPhone: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-email">Email Address</Label>
                <Input id="t-email" type="email" placeholder="name@dhawaninstitute.in" value={form.formEmail} onChange={(e) => setForm((f) => ({ ...f, formEmail: e.target.value }))} />
                {!editing && <><Label htmlFor="t-password">Portal Password</Label><Input id="t-password" type="password" autoComplete="new-password" placeholder="At least 12 characters" value={form.formPassword} onChange={(e) => setForm((f) => ({ ...f, formPassword: e.target.value }))} /></>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="t-salary">Monthly Salary (&#8377;)</Label>
                <Input id="t-salary" type="number" placeholder="e.g. 55000" value={form.formSalary} onChange={(e) => setForm((f) => ({ ...f, formSalary: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-joining">Joining Date</Label>
                <Input id="t-joining" type="date" value={form.formJoining} onChange={(e) => setForm((f) => ({ ...f, formJoining: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Save Changes' : 'Save Staff'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Staff</DialogTitle>
            <DialogDescription>Remove {deleting?.name} from the staff directory.</DialogDescription>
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
