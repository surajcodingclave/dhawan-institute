'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useAssignmentsStore } from '@/lib/stores/assignments-store';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { useAuthStore } from '@/lib/store';
import { toast } from 'sonner';
import type { Assignment } from '@/data/assignments';
import {
  Plus, FileText, Users, Calendar, CheckCircle2, Eye, Pencil, Trash2,
  Upload, Clock, AlertCircle,
} from 'lucide-react';

function getSubmissionStudents(assignment: Assignment, students: { id: string; name: string; rollNo: number; class: number; section: string; status: string }[]) {
  const classNum = parseInt(assignment.class.split('-')[0]);
  const section = assignment.class.split('-')[1];
  const classStudents = students.filter(
    (s) => s.class === classNum && s.section === section && s.status === 'active'
  );
  const submitted = classStudents.slice(0, assignment.submissions);
  const pending = classStudents.slice(assignment.submissions);
  return { submitted, pending };
}

export default function TeacherAssignmentsPage() {
  const students = useStudentsStore((s) => s.students);
  const assignments = useAssignmentsStore((s) => s.assignments);
  const addAssignment = useAssignmentsStore((s) => s.addAssignment);
  const updateAssignment = useAssignmentsStore((s) => s.updateAssignment);
  const removeAssignment = useAssignmentsStore((s) => s.removeAssignment);
  const sendMessage = useMessagesStore((s) => s.sendMessage);
  const user = useAuthStore((s) => s.user);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [assignClass, setAssignClass] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');
  const [maxMarks, setMaxMarks] = useState('50');

  const [viewOpen, setViewOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  const resetForm = () => {
    setTitle('');
    setAssignClass('');
    setSubject('');
    setDueDate('');
    setDescription('');
    setMaxMarks('50');
  };

  const classStudentCount = (classLabel: string) => {
    const classNum = parseInt(classLabel.split('-')[0]);
    const section = classLabel.split('-')[1];
    return students.filter((s) => s.class === classNum && s.section === section && s.status === 'active').length;
  };

  const handleViewSubmissions = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setViewOpen(true);
  };

  const handleCreateSubmit = () => {
    if (!title.trim()) {
      toast.error('Enter an assignment title');
      return;
    }
    const classLabel = assignClass || '10-A';
    addAssignment({
      title: title.trim(),
      class: classLabel,
      subject: subject || 'Mathematics',
      dueDate: dueDate || new Date().toISOString().slice(0, 10),
      total: classStudentCount(classLabel) || 0,
      maxMarks: parseInt(maxMarks) || 50,
      description,
      createdBy: user?.name,
    });
    setCreateOpen(false);
    resetForm();
    toast.success('Assignment created');
  };

  const openEdit = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setTitle(assignment.title);
    setAssignClass(assignment.class);
    setSubject(assignment.subject);
    setDueDate(assignment.dueDate);
    setDescription(assignment.description);
    setMaxMarks(String(assignment.maxMarks));
    setEditOpen(true);
  };

  const handleEditSubmit = () => {
    if (!selectedAssignment) return;
    updateAssignment(selectedAssignment.id, {
      title: title.trim() || selectedAssignment.title,
      class: assignClass || selectedAssignment.class,
      subject: subject || selectedAssignment.subject,
      dueDate: dueDate || selectedAssignment.dueDate,
      description,
      maxMarks: parseInt(maxMarks) || selectedAssignment.maxMarks,
    });
    setEditOpen(false);
    resetForm();
    toast.success('Assignment updated');
  };

  const handleDelete = () => {
    if (!selectedAssignment) return;
    removeAssignment(selectedAssignment.id);
    setDeleteOpen(false);
    setSelectedAssignment(null);
    toast.success('Assignment deleted');
  };

  const submissionData = selectedAssignment ? getSubmissionStudents(selectedAssignment, students) : null;
  const totals = assignments.reduce((a, b) => a + b.total, 0);
  const submittedCount = assignments.reduce((a, b) => a + b.submissions, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Assignments</h1>
          <p className="text-muted-foreground">Create and manage class assignments</p>
        </div>
        <Button onClick={() => { resetForm(); setCreateOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />
          Create Assignment
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-blue-700">{assignments.length}</p>
            <p className="text-xs text-muted-foreground">Active Assignments</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-green-700">{submittedCount}</p>
            <p className="text-xs text-muted-foreground">Total Submissions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-amber-700">
              {assignments.reduce((a, b) => a + Math.max(0, b.total - b.submissions), 0)}
            </p>
            <p className="text-xs text-muted-foreground">Pending Submissions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <p className="text-2xl font-bold text-purple-700">
              {totals > 0 ? Math.round((submittedCount / totals) * 100) : 0}%
            </p>
            <p className="text-xs text-muted-foreground">Avg Completion</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Assignments */}
      <div className="space-y-4">
        {assignments.map((assignment) => (
          <Card key={assignment.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-600 shrink-0" />
                    <p className="font-semibold">{assignment.title}</p>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-1">{assignment.description}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      Class {assignment.class}
                    </span>
                    <span>{assignment.subject}</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      Due:{' '}
                      {new Date(assignment.dueDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span>Max Marks: {assignment.maxMarks}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium">
                        {assignment.submissions}/{assignment.total} submissions
                      </span>
                    </div>
                    <div className="flex-1 max-w-[200px] bg-muted rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-green-500 transition-all"
                        style={{
                          width: `${assignment.total > 0 ? (assignment.submissions / assignment.total) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <Badge variant="secondary" className="bg-green-50 text-green-700">
                      {assignment.status}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewSubmissions(assignment)}
                  >
                    <Eye className="h-3.5 w-3.5 mr-1.5" />
                    View Submissions
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(assignment)}
                  >
                    <Pencil className="h-3.5 w-3.5 mr-1.5" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => {
                      setSelectedAssignment(assignment);
                      setDeleteOpen(true);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    Delete
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Assignment Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Assignment</DialogTitle>
            <DialogDescription>
              Fill in the assignment details. Students will be notified once published.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="create-title">Assignment Title</Label>
              <Input
                id="create-title"
                placeholder="e.g., Chapter 6 - Statistics Practice Set"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Class</Label>
                <Select value={assignClass} onValueChange={(v) => v && setAssignClass(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10-A">Class 10-A</SelectItem>
                    <SelectItem value="10-B">Class 10-B</SelectItem>
                    <SelectItem value="9-A">Class 9-A</SelectItem>
                    <SelectItem value="9-B">Class 9-B</SelectItem>
                    <SelectItem value="8-A">Class 8-A</SelectItem>
                    <SelectItem value="7-C">Class 7-C</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Select value={subject} onValueChange={(v) => v && setSubject(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mathematics">Mathematics</SelectItem>
                    <SelectItem value="Science">Science</SelectItem>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Hindi">Hindi</SelectItem>
                    <SelectItem value="Social Science">Social Science</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="create-due">Due Date</Label>
                <Input
                  id="create-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="create-marks">Max Marks</Label>
                <Input
                  id="create-marks"
                  type="number"
                  min={0}
                  value={maxMarks}
                  onChange={(e) => setMaxMarks(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-desc">Description / Instructions</Label>
              <Textarea
                id="create-desc"
                placeholder="Provide detailed instructions for the assignment..."
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Attachment (optional)</Label>
              <div className="border-2 border-dashed rounded-lg p-4 text-center hover:bg-muted/50 cursor-pointer transition-colors">
                <Upload className="h-6 w-6 mx-auto text-muted-foreground mb-1" />
                <p className="text-sm text-muted-foreground">
                  Click to upload or drag & drop
                </p>
                <p className="text-xs text-muted-foreground">PDF, DOC, DOCX, JPG, PNG (Max 10MB)</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateSubmit}>
              <Plus className="h-4 w-4 mr-2" />
              Create Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Assignment Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Assignment</DialogTitle>
            <DialogDescription>Update assignment details.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Assignment Title</Label>
              <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Class</Label>
                <Select value={assignClass} onValueChange={(v) => v && setAssignClass(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10-A">Class 10-A</SelectItem>
                    <SelectItem value="10-B">Class 10-B</SelectItem>
                    <SelectItem value="9-A">Class 9-A</SelectItem>
                    <SelectItem value="9-B">Class 9-B</SelectItem>
                    <SelectItem value="8-A">Class 8-A</SelectItem>
                    <SelectItem value="7-C">Class 7-C</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Select value={subject} onValueChange={(v) => v && setSubject(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mathematics">Mathematics</SelectItem>
                    <SelectItem value="Science">Science</SelectItem>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Hindi">Hindi</SelectItem>
                    <SelectItem value="Social Science">Social Science</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-due">Due Date</Label>
                <Input id="edit-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-marks">Max Marks</Label>
                <Input id="edit-marks" type="number" min={0} value={maxMarks} onChange={(e) => setMaxMarks(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-desc">Description / Instructions</Label>
              <Textarea id="edit-desc" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={handleEditSubmit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Assignment</DialogTitle>
            <DialogDescription>
              Remove &ldquo;{selectedAssignment?.title}&rdquo;? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Submissions Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Submissions: {selectedAssignment?.title}
            </DialogTitle>
            <DialogDescription>
              Class {selectedAssignment?.class} | Due:{' '}
              {selectedAssignment &&
                new Date(selectedAssignment.dueDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
            </DialogDescription>
          </DialogHeader>
          {submissionData && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-green-700">{submissionData.submitted.length}</p>
                  <p className="text-xs text-green-600">Submitted</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-amber-700">{submissionData.pending.length}</p>
                  <p className="text-xs text-amber-600">Pending</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-blue-700">
                    {selectedAssignment ? selectedAssignment.submissions + selectedAssignment.total - selectedAssignment.submissions : 0}
                  </p>
                  <p className="text-xs text-blue-600">Total Students</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-green-700 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Submitted ({submissionData.submitted.length})
                </h4>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {submissionData.submitted.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between px-3 py-2 rounded bg-green-50/50 border border-green-100"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono bg-green-100 px-1.5 py-0.5 rounded">
                          {s.rollNo}
                        </span>
                        <span className="text-sm">{s.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {selectedAssignment?.dueDate
                            ? new Date(selectedAssignment.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                            : ''}
                        </span>
                        <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                          Submitted
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {submissionData.pending.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-amber-700 mb-2 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4" />
                    Pending ({submissionData.pending.length})
                  </h4>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {submissionData.pending.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between px-3 py-2 rounded bg-amber-50/50 border border-amber-100"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono bg-amber-100 px-1.5 py-0.5 rounded">
                            {s.rollNo}
                          </span>
                          <span className="text-sm">{s.name}</span>
                        </div>
                        <Badge variant="secondary" className="bg-amber-100 text-amber-700 text-xs">
                          Pending
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                const pendingCount = submissionData?.pending.length ?? 0;
                sendMessage({
                  to: `Pending students — ${selectedAssignment?.title ?? 'assignment'}`,
                  recipient: `Class ${selectedAssignment?.class ?? ''}`,
                  recipientCount: pendingCount || 1,
                  subject: `Reminder: ${selectedAssignment?.title ?? 'Assignment'} due`,
                  body: `Please submit ${selectedAssignment?.title ?? 'the assignment'} by ${selectedAssignment?.dueDate ?? 'the due date'}.`,
                  channel: 'App Notification',
                  senderRole: 'teacher',
                });
                setViewOpen(false);
                toast.success(`Reminder sent to ${pendingCount} pending students`);
              }}
            >
              Send Reminder to Pending
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
