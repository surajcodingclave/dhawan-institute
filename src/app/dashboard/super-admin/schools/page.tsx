'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useSchoolsStore } from '@/lib/stores/schools-store';
import { useUsersStore } from '@/lib/stores/users-store';
import type { SchoolCampus } from '@/data/schools';
import { Building2, Plus, Users, UserCheck, MapPin, Settings, Pencil, Trash2, Eye, EyeOff, Search, CheckCircle2 } from 'lucide-react';

const emptyForm = {
  name: '',
  address: '',
  students: '',
  staff: '',
  status: 'Active' as SchoolCampus['status'],
  phone: '',
  email: '',
  adminName: '',
  adminEmail: '',
  adminPassword: '',
};

export default function SchoolsPage() {
  const schools = useSchoolsStore((s) => s.schools);
  const setSchools = useSchoolsStore((s) => s.setSchools);
  const addSchool = useSchoolsStore((s) => s.addSchool);
  const updateSchool = useSchoolsStore((s) => s.updateSchool);
  const users = useUsersStore((s) => s.users);
  const addUser = useUsersStore((s) => s.addUser);
  const removeSchool = useSchoolsStore((s) => s.removeSchool);
  const [deleting, setDeleting] = useState<SchoolCampus | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolCampus | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const visibleSchools = schools.filter((school) =>
    (statusFilter === 'All' || school.status === statusFilter) &&
    `${school.name} ${school.address} ${school.adminEmail ?? ''}`.toLowerCase().includes(search.toLowerCase())
  );
  const requiredFields = editing ? [form.name, form.address] : [form.name, form.address, form.adminName, form.adminEmail, form.adminPassword];
  const completedFields = requiredFields.filter((value) => value.trim()).length;
  const progress = Math.round(completedFields / requiredFields.length * 100);
  const duplicateEmail = !editing && !!form.adminEmail.trim() && users.some((user) => user.email.toLowerCase() === form.adminEmail.trim().toLowerCase());

  useEffect(() => {
    fetch('/api/institutes', { credentials: 'include', cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) return;
        const result = await response.json() as { schools?: SchoolCampus[] };
        if (result.schools) setSchools(result.schools);
      })
      .catch(() => undefined);
  }, [setSchools]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowPassword(false);
    setFormOpen(true);
  };

  const openEdit = (school: SchoolCampus) => {
    setEditing(school);
    setForm({
      name: school.name,
      address: school.address,
      students: String(school.students),
      staff: String(school.staff),
      status: school.status,
      phone: school.phone ?? '',
      email: school.email ?? '',
      adminName: '',
      adminEmail: school.adminEmail ?? '',
      adminPassword: '',
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.address.trim()) {
      toast.error('Centre name and address are required.');
      return;
    }
    if (!editing && (!form.adminName.trim() || !form.adminEmail.trim() || !form.adminPassword.trim())) {
      toast.error('Admin name, email, and password are required for a new centre.');
      return;
    }
    if (!editing && form.adminPassword.length < 12) {
      toast.error('Admin password must be at least 12 characters.');
      return;
    }
    if (!editing && users.some((user) => user.email.toLowerCase() === form.adminEmail.trim().toLowerCase())) {
      toast.error('This admin email is already registered.');
      return;
    }
    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      students: Number(form.students) || 0,
      staff: Number(form.staff) || 0,
      status: form.status,
      phone: form.phone.trim() || undefined,
      email: form.email.trim() || undefined,
    };
    if (editing) {
      updateSchool(editing.id, payload);
      toast.success(`Updated ${payload.name}`);
    } else {
      const response = await fetch('/api/institutes', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          institute: payload,
          admin: { name: form.adminName.trim(), email: form.adminEmail.trim(), password: form.adminPassword },
        }),
      });
      const result = await response.json().catch(() => null) as { school?: SchoolCampus; error?: string } | null;
      if (!response.ok || !result?.school) {
        toast.error(result?.error || 'Could not create coaching centre');
        return;
      }
      addSchool(result.school);
      toast.success(`${payload.name} registered. Admin login created for ${form.adminEmail.trim()}`);
    }
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div className="space-y-6 rounded-3xl bg-slate-50/80 p-3 sm:p-6">
      <div className="flex flex-wrap gap-5 items-center justify-between rounded-2xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-blue-700 p-6 sm:p-8 text-white shadow-lg shadow-indigo-900/15">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200">Dhawan Institute · Administration</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Coaching Management</h1>
          <p className="mt-2 text-indigo-100">Your centres, teams and new beginnings. All in one workspace.</p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs"><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">{schools.length} registered centres</span><span className="rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1.5 text-emerald-100">{schools.filter((school) => school.status === 'Active').length} active centres</span></div>
        </div>
        <Button onClick={openAdd} className="h-11 bg-white text-indigo-900 hover:bg-indigo-50 shadow-md transition-transform active:scale-95">
          <Plus className="h-4 w-4 mr-2" />
          Add Centre
        </Button>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between shadow-sm">
        <div className="relative sm:max-w-sm w-full"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input aria-label="Search coaching centres" placeholder="Search centres, address or admin…" className="pl-10 h-10" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1" aria-label="Filter centres by status">{['All', 'Active', 'Inactive'].map((status) => <button key={status} type="button" aria-pressed={statusFilter === status} onClick={() => setStatusFilter(status)} className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 ${statusFilter === status ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}>{status}</button>)}</div>
      </div>
      <p className="text-sm text-slate-500" aria-live="polite">Showing {visibleSchools.length} of {schools.length} centres</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleSchools.map((school) => (
          <Card key={school.id} className="group overflow-hidden rounded-2xl border-slate-200 border-t-4 border-t-indigo-500 bg-white shadow-sm motion-safe:transition-all motion-safe:duration-200 motion-safe:hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-900/10">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{school.name}</CardTitle>
                    <Badge
                      variant="secondary"
                      className={school.status === 'Active' ? 'bg-green-50 text-green-700 mt-1' : 'bg-red-50 text-red-700 mt-1'}
                    >
                      {school.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{school.address}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-lg font-bold text-blue-700">{school.students.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-blue-600">Students</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2">
                  <UserCheck className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-lg font-bold text-green-700">{school.staff}</p>
                    <p className="text-xs text-green-600">Staff</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  variant="outline"
                  onClick={() => openEdit(school)}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Manage
                </Button>
                <Button variant="outline" aria-label={`Edit ${school.name}`} onClick={() => openEdit(school)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="outline" aria-label={`Delete ${school.name}`} className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(school)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {visibleSchools.length === 0 && <div className="rounded-2xl border border-dashed border-indigo-200 bg-white px-6 py-12 text-center"><Building2 className="mx-auto mb-4 h-10 w-10 text-indigo-400" /><h2 className="font-semibold text-lg">{schools.length ? 'No matching centres' : 'Your next centre starts here'}</h2><p className="mt-2 mb-5 text-sm text-slate-500">{schools.length ? 'Try a different search or status filter.' : 'Register your coaching centre and set up its admin account.'}</p>{schools.length ? <Button variant="outline" onClick={() => { setSearch(''); setStatusFilter('All'); }}>Clear filters</Button> : <Button onClick={openAdd}><Plus className="mr-2 h-4 w-4" />Register your first centre</Button>}</div>}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90dvh] overflow-y-auto rounded-2xl border-indigo-100 bg-white p-0 shadow-2xl">
          <DialogHeader className="rounded-t-2xl bg-gradient-to-r from-indigo-950 to-blue-700 px-6 py-6 text-white [&_p]:text-indigo-200">
          <DialogTitle>{editing ? 'Edit Coaching Centre' : 'Add Coaching Centre'}</DialogTitle>
            <DialogDescription>{editing ? 'Update coaching centre details.' : 'Register a centre and create its admin login.'}</DialogDescription>
          </DialogHeader>
          <div className="px-6 space-y-2"><div className="flex justify-between text-xs font-medium text-indigo-700"><span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" />Required details completed</span><span aria-live="polite">{completedFields}/{requiredFields.length}</span></div><div role="progressbar" aria-label="Form completion" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-indigo-100"><div className="h-full rounded-full bg-indigo-600 motion-safe:transition-all motion-safe:duration-300" style={{ width: `${progress}%` }} /></div></div>
          <form id="centre-registration" onSubmit={(event) => { event.preventDefault(); handleSave(); }} className="grid gap-5 rounded-xl bg-slate-50/70 p-4 sm:p-6 sm:grid-cols-2 [&_input]:bg-white [&_input]:h-11">
            <div className="sm:col-span-2 border-b pb-3"><p className="font-semibold text-slate-900">Coaching centre details</p><p className="text-sm text-muted-foreground">Add your branch information, then set up its administrator.</p></div>
            <div className="space-y-1.5">
              <Label htmlFor="sch-name">Coaching Centre Name</Label>
              <Input id="sch-name" autoFocus required placeholder="e.g. Dhawan Institute – Main Centre" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sch-address">Address</Label>
              <Input id="sch-address" required placeholder="Street, area and city" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="sch-students">Students</Label>
                <Input id="sch-students" type="number" value={form.students} onChange={(e) => setForm((f) => ({ ...f, students: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sch-staff">Staff</Label>
                <Input id="sch-staff" type="number" value={form.staff} onChange={(e) => setForm((f) => ({ ...f, staff: e.target.value }))} />
              </div>
            </div>
            {!editing && (
              <div className="sm:col-span-2 rounded-xl border border-blue-100 bg-blue-50/60 p-5 space-y-4">
                <p className="text-sm font-semibold">Centre Admin Account</p>
                <p className="text-xs text-muted-foreground">These credentials will be used to sign in as the administrator of this centre.</p>
                <div className="space-y-1.5">
                  <Label htmlFor="centre-admin-name">Admin Name</Label>
                  <Input id="centre-admin-name" required placeholder="Administrator’s full name" value={form.adminName} onChange={(e) => setForm((f) => ({ ...f, adminName: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="centre-admin-email">Admin Email</Label>
                  <Input id="centre-admin-email" type="email" required placeholder="admin@dhawaninstitute.in" value={form.adminEmail} onChange={(e) => setForm((f) => ({ ...f, adminEmail: e.target.value }))} />
                  {duplicateEmail && <p role="alert" className="text-xs text-red-600">This email already has an account. Please use another email.</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="centre-admin-password">Admin Password</Label>
                  <div className="relative"><Input id="centre-admin-password" required type={showPassword ? 'text' : 'password'} className="pr-12" autoComplete="new-password" value={form.adminPassword} onChange={(e) => setForm((f) => ({ ...f, adminPassword: e.target.value }))} /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-slate-500">{showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></div>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="sch-phone">Phone</Label>
                <Input id="sch-phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sch-email">Email</Label>
                <Input id="sch-email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => v && setForm((f) => ({ ...f, status: v as SchoolCampus['status'] }))}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </form>
          <DialogFooter className="border-t bg-slate-50 px-6 py-4 rounded-b-2xl">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
          <Button type="submit" form="centre-registration" disabled={progress < 100 || duplicateEmail} className="bg-indigo-600 hover:bg-indigo-700 transition-colors">{editing ? 'Save Changes' : 'Register Centre & Create Admin'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={!!deleting} onOpenChange={(open) => { if (!open) setDeleting(null); }}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Delete coaching centre?</DialogTitle><DialogDescription>Remove {deleting?.name} from Coaching Management. Its admin account and other records will be preserved.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setDeleting(null)}>Keep Centre</Button><Button variant="destructive" onClick={() => { if (!deleting) return; removeSchool(deleting.id); toast.success(`${deleting.name} deleted`); setDeleting(null); }}>Delete Centre</Button></DialogFooter></DialogContent>
      </Dialog>
    </div>
  );
}
