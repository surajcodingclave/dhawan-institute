'use client';

import { useMemo, useState } from 'react';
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
import { downloadCsv } from '@/lib/export';
import { todayISO } from '@/lib/ids';
import { getSiblings, getSiblingOrderLabel, getSiblingDiscountPercent } from '@/data/families';
import type { Student } from '@/data/students';
import { Users, UserCheck, UserPlus, Search, Download, Eye, Pencil, Trash2 } from 'lucide-react';

type StudentForm = {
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
  const students = useStudentsStore((s) => s.students);
  const addStudent = useStudentsStore((s) => s.addStudent);
  const updateStudent = useStudentsStore((s) => s.updateStudent);
  const removeStudent = useStudentsStore((s) => s.removeStudent);

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');

  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [form, setForm] = useState<StudentForm>(emptyForm);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.fatherName.toLowerCase().includes(search.toLowerCase()) ||
        s.phone.includes(search);
      const matchesClass = classFilter === 'all' || s.class === Number(classFilter);
      const matchesSection = sectionFilter === 'all' || s.section === sectionFilter;
      return matchesSearch && matchesClass && matchesSection;
    });
  }, [students, search, classFilter, sectionFilter]);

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
    setEditing(student);
    setForm({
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

  const handleSave = () => {
    const name = `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
    if (!name || !form.formFather.trim() || !form.formMother.trim() || !form.formClass || !form.formSection) {
      toast.error('Name, parents, class, and section are required.');
      return;
    }
    const classNum = Number(form.formClass);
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
    };
    if (editing) {
      updateStudent(editing.id, payload);
      toast.success(`Updated ${name}`);
    } else {
      addStudent(payload);
      toast.success(`Added ${name}`);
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Students</h1>
          <p className="text-muted-foreground">Manage student records and information</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={openAdd}>
            <UserPlus className="mr-2 h-4 w-4" />
            Add Student
          </Button>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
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

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <CardTitle className="text-base">Student Records</CardTitle>
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, father, phone..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 w-[240px]"
                />
              </div>
              <Select value={classFilter} onValueChange={(v) => v && setClassFilter(v)}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="All Classes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((c) => (
                    <SelectItem key={c} value={String(c)}>Class {c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sectionFilter} onValueChange={(v) => v && setSectionFilter(v)}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="All Sections" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  <SelectItem value="A">Section A</SelectItem>
                  <SelectItem value="B">Section B</SelectItem>
                  <SelectItem value="C">Section C</SelectItem>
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
                  <TableHead>Class-Section</TableHead>
                  <TableHead>Roll No</TableHead>
                  <TableHead>Father&apos;s Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.class}-{s.section}</TableCell>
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
                        <Button variant="ghost" size="sm" onClick={() => setViewStudent(s)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(s)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(s)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No students found matching your criteria.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Showing {filtered.length} of {students.length} students
          </p>
        </CardContent>
      </Card>

      <Dialog open={!!viewStudent} onOpenChange={(open) => { if (!open) setViewStudent(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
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
                    Class {viewStudent.class}-{viewStudent.section} | Roll No. {viewStudent.rollNo}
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
                            Class {sib.class}-{sib.section} · {getSiblingOrderLabel(sib.siblingOrder)}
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
          <DialogFooter showCloseButton>
            <Button variant="outline" onClick={() => viewStudent && openEdit(viewStudent)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Student' : 'Add New Student'}</DialogTitle>
            <DialogDescription>
              {editing ? 'Update student record details.' : 'Fill in the details to register a new student.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-3">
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
                <Label>Class</Label>
                <Select value={form.formClass} onValueChange={(v) => v && setForm((f) => ({ ...f, formClass: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((c) => (
                      <SelectItem key={c} value={String(c)}>Class {c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Section</Label>
                <Select value={form.formSection} onValueChange={(v) => v && setForm((f) => ({ ...f, formSection: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">A</SelectItem>
                    <SelectItem value="B">B</SelectItem>
                    <SelectItem value="C">C</SelectItem>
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
            <div className="grid grid-cols-2 gap-3">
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
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="s-father">Father&apos;s Name</Label>
                <Input id="s-father" placeholder="Father's name" value={form.formFather} onChange={(e) => setForm((f) => ({ ...f, formFather: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-mother">Mother&apos;s Name</Label>
                <Input id="s-mother" placeholder="Mother's name" value={form.formMother} onChange={(e) => setForm((f) => ({ ...f, formMother: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="s-phone">Phone Number</Label>
                <Input id="s-phone" placeholder="10-digit mobile" value={form.formPhone} onChange={(e) => setForm((f) => ({ ...f, formPhone: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-email">Email Address</Label>
                <Input id="s-email" type="email" placeholder="parent@email.com" value={form.formEmail} onChange={(e) => setForm((f) => ({ ...f, formEmail: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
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
            <div className="space-y-1.5">
              <Label htmlFor="s-address">Address</Label>
              <Textarea id="s-address" placeholder="Full residential address" rows={2} value={form.formAddress} onChange={(e) => setForm((f) => ({ ...f, formAddress: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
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
