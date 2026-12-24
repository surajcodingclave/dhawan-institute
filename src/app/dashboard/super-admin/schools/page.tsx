'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useSchoolsStore } from '@/lib/stores/schools-store';
import type { SchoolCampus } from '@/data/schools';
import { Building2, Plus, Users, UserCheck, MapPin, Settings, Pencil } from 'lucide-react';

const emptyForm = {
  name: '',
  address: '',
  students: '',
  staff: '',
  status: 'Active' as SchoolCampus['status'],
  phone: '',
  email: '',
};

export default function SchoolsPage() {
  const schools = useSchoolsStore((s) => s.schools);
  const addSchool = useSchoolsStore((s) => s.addSchool);
  const updateSchool = useSchoolsStore((s) => s.updateSchool);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolCampus | null>(null);
  const [form, setForm] = useState(emptyForm);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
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
    });
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.address.trim()) {
      toast.error('School name and address are required.');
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
      addSchool(payload);
      toast.success(`Added ${payload.name}`);
    }
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Coaching Management</h1>
          <p className="text-muted-foreground">Manage all coaching centres and batches</p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Add Centre
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {schools.map((school) => (
          <Card key={school.id}>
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
                  onClick={() => toast.info(`Manage ${school.name}`, { description: 'Campus overview is available on this card. Use Edit to update details.' })}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Manage
                </Button>
                <Button variant="outline" onClick={() => openEdit(school)}>
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
          <DialogTitle>{editing ? 'Edit Coaching Centre' : 'Add Coaching Centre'}</DialogTitle>
            <DialogDescription>{editing ? 'Update campus details.' : 'Register a new campus.'}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="sch-name">Coaching Centre Name</Label>
              <Input id="sch-name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sch-address">Address</Label>
              <Input id="sch-address" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
          <Button onClick={handleSave}>{editing ? 'Save Changes' : 'Add Centre'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
