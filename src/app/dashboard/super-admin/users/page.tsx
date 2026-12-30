'use client';
import { AdminCredentials, type Credentials } from '../admin-credentials';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatCard } from '@/components/dashboard/stat-card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useDirectory } from '../use-directory';
import type { PortalUser } from '@/data/portal-users';
import type { UserRole } from '@/lib/types';
import { Users, UserCheck, UserX, UserPlus, Pencil, Trash2, Eye, EyeOff, Power } from 'lucide-react';

const ROLE_LABELS: Record<UserRole, string> = {
  'super-admin': 'Super Admin',
  admin: 'Admin',
  teacher: 'Teacher',
  accountant: 'Accountant',
  student: 'Student',
  parent: 'Parent',
  librarian: 'Librarian',
};

const ROLE_OPTIONS: UserRole[] = [
  'super-admin',
  'admin',
  'teacher',
  'accountant',
  'student',
  'parent',
  'librarian',
];

const roleBadgeColor: Record<string, string> = {
  'super-admin': 'bg-purple-100 text-purple-700',
  admin: 'bg-blue-100 text-blue-700',
  teacher: 'bg-green-100 text-green-700',
  accountant: 'bg-cyan-100 text-cyan-700',
  student: 'bg-amber-100 text-amber-700',
  parent: 'bg-orange-100 text-orange-700',
  librarian: 'bg-teal-100 text-teal-700',
};

const emptyForm = {
  instituteId: '', studentId: '', familyId: '',
  name: '',
  email: '',
  password: '',
  role: 'admin' as UserRole,
  status: 'Active' as PortalUser['status'],
};

export default function UsersPage() {
  const { users, schools, refresh } = useDirectory('accounts');
  const [saving, setSaving] = useState(false);
  const [viewing, setViewing] = useState<PortalUser | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [editing, setEditing] = useState<PortalUser | null>(null);
  const [deleting, setDeleting] = useState<PortalUser | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === 'Active').length;
    const inactive = total - active;
    const newThisMonth = users.filter((u) => u.lastLogin === '—').length;
    return { total, active, inactive, newThisMonth };
  }, [users]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowPassword(false);
    setFormOpen(true);
  };

  const openEdit = (user: PortalUser) => {
    setEditing(user);
    setForm({
      instituteId: user.instituteId || '', studentId: user.studentId || '', familyId: user.familyId || '',
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      status: user.status,
    });
    setShowPassword(false);
    setFormOpen(true);
  };

  async function mutate(method: string, id?: string, body?: Partial<PortalUser>) {
    if (saving) return false;
    setSaving(true);
    try {
      const response = await fetch('/api/users' + (id ? '/' + encodeURIComponent(id) : ''), {
        method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Account change failed');
      refresh();
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Account change failed');
      return false;
    } finally {
      setSaving(false);
    }
  }

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) return void toast.error('Name and email are required.');
    if ((!editing || form.password) && form.password.length < 12) return void toast.error('Password must contain at least 12 characters');
    if (form.role !== 'super-admin' && !form.instituteId) return void toast.error('Select an institute');
    if (await mutate(editing ? 'PATCH' : 'POST', editing?.id, {
      ...form, email: form.email.trim(), name: form.name.trim(), password: form.password || undefined,
      instituteId: form.role === 'super-admin' ? undefined : form.instituteId,
      studentId: form.studentId || undefined, familyId: form.familyId || undefined,
    })) {
      toast.success((editing ? 'Updated ' : 'Added ') + form.name);
      if (!editing && form.role === 'admin') setCredentials({ email: form.email.trim().toLowerCase(), password: form.password });
      setForm(emptyForm);
      setShowPassword(false);
      setFormOpen(false);
      setEditing(null);
    }
  };

  const handleDelete = async () => {
    if (deleting && await mutate('DELETE', deleting.id)) {
      toast.success('Deleted ' + deleting.name);
      setDeleting(null);
    }
  };

  const toggleAdminStatus = async (user: PortalUser) => {
    const status = user.status === 'Active' ? 'Inactive' : 'Active';
    if (await mutate('PATCH', user.id, { status })) toast.success(user.name + ' is now ' + status);
  };

  const admins = users.filter((user) => user.role === 'admin');
  const passwordStrength = form.password.length >= 10 ? 'Strong' : form.password.length >= 6 ? 'Medium' : 'Weak';
  const passwordColor = passwordStrength === 'Strong' ? 'text-emerald-600' : passwordStrength === 'Medium' ? 'text-amber-600' : 'text-red-600';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-muted-foreground">Manage all system users and their roles</p>
        </div>
        <Button onClick={openAdd}>
          <UserPlus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={stats.total} change="All registered users" changeType="neutral" icon={Users} iconBg="bg-blue-100" iconColor="text-blue-600" />
        <StatCard
          title="Active Users"
          value={stats.active}
          change={stats.total ? `${Math.round((stats.active / stats.total) * 100)}% of total` : '0% of total'}
          changeType="positive"
          icon={UserCheck}
          iconBg="bg-green-100"
          iconColor="text-green-600"
        />
        <StatCard
          title="Inactive Users"
          value={stats.inactive}
          change={stats.total ? `${Math.round((stats.inactive / stats.total) * 100)}% of total` : '0% of total'}
          changeType="negative"
          icon={UserX}
          iconBg="bg-red-100"
          iconColor="text-red-600"
        />
        <StatCard title="New This Month" value={stats.newThisMonth} change="Recently added" changeType="positive" icon={UserPlus} iconBg="bg-purple-100" iconColor="text-purple-600" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All Users</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell className="text-muted-foreground">{user.email}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={roleBadgeColor[user.role] || ''}>
                      {ROLE_LABELS[user.role]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={user.status === 'Active' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{user.lastLogin}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEdit(user)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      {(user.role === 'student' || user.role === 'teacher') && (
                        <Button variant="outline" size="sm" className="text-indigo-700 hover:bg-indigo-50" title="View profile" aria-label={`View ${user.name} profile`} onClick={() => setViewing(user)}>
                          <Eye className="size-4" />
                        </Button>
                      )}
                      <Button variant="outline" size="sm" onClick={() => setDeleting(user)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Admin Accounts</CardTitle>
          <p className="text-sm text-muted-foreground">Complete admin details and access controls for registered coaching centres.</p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead><TableHead>Email / Login ID</TableHead><TableHead>Designation</TableHead>
                <TableHead>Status</TableHead><TableHead>Last Login</TableHead><TableHead className="text-right">Access</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {admins.length ? admins.map((admin) => (
                <TableRow key={admin.id}>
                  <TableCell className="font-medium">{admin.name}</TableCell>
                  <TableCell className="text-muted-foreground">{admin.email}</TableCell>
                  <TableCell>{admin.designation || 'Centre Administrator'}</TableCell>
                  <TableCell><Badge variant="secondary" className={admin.status === 'Active' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}>{admin.status}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{admin.lastLogin}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => toggleAdminStatus(admin)}>
                      <Power className="h-3.5 w-3.5 mr-1.5" />{admin.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </Button>
                  </TableCell>
                </TableRow>
              )) : <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No admin accounts yet. Register a coaching centre to create one.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {viewing && <ProfileDialog key={viewing.id} user={viewing} institute={schools.find(s => s.id === viewing.instituteId)?.name} close={() => setViewing(null)} />}
      {credentials && <AdminCredentials credentials={credentials} close={() => setCredentials(null)} />}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">{editing ? 'Edit User Account' : 'Create New User Account'}</DialogTitle>
            <DialogDescription>
              {editing ? 'Update access, identity and account status.' : 'Set up a secure portal account for a coaching team member.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 py-3">
            <section className="rounded-xl border bg-muted/20 p-4 space-y-4">
              <div><p className="font-semibold">Account details</p><p className="text-xs text-muted-foreground mt-1">These details identify the person across the portal.</p></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5"><Label htmlFor="user-name">Full name</Label><Input id="user-name" placeholder="e.g. Rahul Sharma" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label htmlFor="user-email">Login email</Label><Input id="user-email" type="email" placeholder="name@dhawaninstitute.in" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} /></div>
              </div>
            </section>
            <section className="rounded-xl border bg-muted/20 p-4 space-y-4">
              <div><p className="font-semibold">Login security</p><p className="text-xs text-muted-foreground mt-1">Share the password securely with the account owner.</p></div>
              <div className="space-y-1.5">
                <Label htmlFor="user-password">Password</Label>
                <div className="relative">
                  <Input id="user-password" type={showPassword ? 'text' : 'password'} placeholder={editing ? 'Leave blank to keep password' : 'Minimum 12 characters'} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className="pr-10" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
                {form.password && <p className={`text-xs font-medium ${passwordColor}`}>Password strength: {passwordStrength}</p>}
              </div>
            </section>
            <section className="rounded-xl border bg-muted/20 p-4 space-y-4">
              <div><p className="font-semibold">Access control</p><p className="text-xs text-muted-foreground mt-1">Choose what this user can access.</p></div>
              <div className="grid gap-3 sm:grid-cols-3"><div><Label htmlFor="link-institute">Institute</Label><select className="w-full rounded-md border p-2" id="link-institute" disabled={!!editing || form.role === 'super-admin'} value={form.instituteId} onChange={e => setForm({...form, instituteId:e.target.value})}><option value="">Select institute</option>{schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div><div><Label htmlFor="link-student">Student record ID</Label><Input id="link-student" placeholder="For student accounts" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value.trim() })} /></div><div><Label htmlFor="link-family">Family ID</Label><Input id="link-family" placeholder="For parent accounts" value={form.familyId} onChange={(e) => setForm({ ...form, familyId: e.target.value.trim() })} /></div></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5"><Label>Role</Label>
                <Select disabled={!!editing} value={form.role} onValueChange={(v) => v && setForm((f) => ({ ...f, role: v as UserRole }))}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map((role) => (
                      <SelectItem key={role} value={role}>
                        {ROLE_LABELS[role]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
                <div className="space-y-1.5"><Label>Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => v && setForm((f) => ({ ...f, status: v as PortalUser['status'] }))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['admin', 'teacher', 'accountant', 'student', 'parent'] as UserRole[]).map((role) => (
                  <Button disabled={!!editing} key={role} type="button" size="sm" variant={form.role === role ? 'default' : 'outline'} onClick={() => setForm((f) => ({ ...f, role }))}>{ROLE_LABELS[role]}</Button>
                ))}
              </div>
            </section>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button disabled={saving} onClick={handleSave}>{editing ? 'Save Changes' : 'Add User'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>Remove {deleting?.name} and revoke portal access.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type Profile = { photo?: string; sections: Record<string, Record<string, unknown>> };

function ProfileDialog({ user, institute, close }: { user: PortalUser; institute?: string; close: () => void }) {
  const [profile, setProfile] = useState<Profile>();
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/users/' + encodeURIComponent(user.id) + '/details', { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error);
        setProfile(body);
      })
      .catch(err => { if (!controller.signal.aborted) setError(err.message || 'Unable to load profile'); });
    return () => controller.abort();
  }, [user.id]);

  const sections: Profile['sections'] = {
    'Account details': { 'Login email': user.email, 'Account status': user.status, 'Account ID': user.id,
      'Last login': user.lastLogin === '—' ? 'Never' : new Date(user.lastLogin).toLocaleString('en-IN') },
    ...profile?.sections,
  };
  return <Dialog open onOpenChange={open => { if (!open) close(); }}>
    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl p-0 gap-0 [overflow-wrap:anywhere]">
      <DialogHeader className="flex-row items-center gap-4 bg-indigo-50 p-6 pr-10 text-left">
        {profile?.photo && /^(data:image\/|\/(?!\/)|https:\/\/)/.test(profile.photo)
          ? <img alt="" src={profile.photo} referrerPolicy="no-referrer" className="size-14 shrink-0 rounded-full object-cover"/>
          : <span className="grid size-14 shrink-0 place-items-center rounded-full bg-indigo-600 text-xl font-semibold uppercase text-white">{user.name.slice(0,2)}</span>}
        <div><DialogTitle className="text-xl">{user.name}</DialogTitle>
          <DialogDescription>{ROLE_LABELS[user.role]} · {institute || user.instituteId}</DialogDescription></div>
      </DialogHeader>
      <div className="divide-y px-6">
        {Object.entries(sections).map(([title, fields]) => <section key={title} className="py-5">
          <h3 className="mb-4 font-semibold text-indigo-800">{title}</h3>
          <dl className="grid gap-4 sm:grid-cols-2">
            {Object.entries(fields).map(([label,value]) => <div key={label}>
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="mt-1 text-sm font-medium">{(Array.isArray(value) ? value.join(', ') : String(value ?? '')) || '—'}</dd>
            </div>)}
          </dl>
        </section>)}
        {!profile && <p role="status" className="py-4 text-sm">{error || 'Loading profile…'}</p>}
      </div>
      <DialogFooter className="sticky bottom-0 border-t bg-white p-4"><Button onClick={close}>Close</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
