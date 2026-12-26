'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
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
import { Users, GraduationCap, UserMinus, UserPlus, Search, Download, Eye, Pencil, Trash2 } from 'lucide-react';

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

      <Dialog open={!!viewTeacher} onOpenChange={(open) => { if (!open) setViewTeacher(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Staff Profile</DialogTitle>
            <DialogDescription>Complete details for {viewTeacher?.name}</DialogDescription>
          </DialogHeader>
          {viewTeacher && (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center text-lg font-semibold text-muted-foreground">
                  {getInitials(viewTeacher.name)}
                </div>
                <div>
                  <p className="text-lg font-semibold">{viewTeacher.name}</p>
                  <p className="text-sm text-muted-foreground">{viewTeacher.department}</p>
                  <Badge
                    variant={viewTeacher.designation === 'PGT' ? 'default' : viewTeacher.designation === 'TGT' ? 'secondary' : 'outline'}
                    className="mt-1"
                  >
                    {viewTeacher.designation}
                  </Badge>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Employment Details</h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  <div><span className="text-muted-foreground">Employee ID:</span> <span className="font-medium">{viewTeacher.employeeId}</span></div>
                  <div><span className="text-muted-foreground">Designation:</span> <span className="font-medium">{viewTeacher.designation}</span></div>
                  <div><span className="text-muted-foreground">Department:</span> <span className="font-medium">{viewTeacher.department}</span></div>
                  <div><span className="text-muted-foreground">Experience:</span> <span className="font-medium">{viewTeacher.experience} years</span></div>
                  <div><span className="text-muted-foreground">Joining Date:</span> <span className="font-medium">{new Date(viewTeacher.joiningDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span></div>
                  <div><span className="text-muted-foreground">Salary:</span> <span className="font-medium">&#8377;{viewTeacher.salary.toLocaleString('en-IN')}/month</span></div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Qualifications</h4>
                <p className="text-sm font-medium">{viewTeacher.qualification}</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Subjects Taught</h4>
                <div className="flex flex-wrap gap-1.5">
                  {viewTeacher.subjects.map((sub) => (
                    <Badge key={sub} variant="secondary">{sub}</Badge>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wide">Contact Information</h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  <div><span className="text-muted-foreground">Phone:</span> <span className="font-medium">{viewTeacher.phone}</span></div>
                  <div><span className="text-muted-foreground">Email:</span> <span className="font-medium">{viewTeacher.email}</span></div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter showCloseButton>
            <Button variant="outline" onClick={() => viewTeacher && openEdit(viewTeacher)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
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
