'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuthStore } from '@/lib/store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useTimetableStore } from '@/lib/stores/timetable-store';
import { useAnnouncementsStore } from '@/lib/stores/announcements-store';
import { useAssignmentsStore } from '@/lib/stores/assignments-store';
import { useMessagesStore } from '@/lib/stores/messages-store';
import { useCurrentTeacher } from '@/hooks/use-current-records';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { toast } from 'sonner';
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  BookOpen, Clock, ClipboardList, TrendingUp,
  CheckSquare, PenTool, FileText, MessageCircle,
  Calendar, AlertCircle, Megaphone, Star,
} from 'lucide-react';

const classPerformanceData = [
  { name: '10-A', avg: 89 },
  { name: '9-B', avg: 85 },
  { name: '8-A', avg: 91 },
  { name: '7-C', avg: 88 },
];

const attendancePieData = [
  { name: 'Present', value: 92.5, color: '#10b981' },
  { name: 'Absent', value: 5, color: '#ef4444' },
  { name: 'Late', value: 2.5, color: '#f59e0b' },
];

const todaySchedule = [
  { period: 1, subject: 'Mathematics', class: 'Class 10-A', room: 'Room 201' },
  { period: 2, subject: 'Mathematics', class: 'Class 9-B', room: 'Room 105' },
  { period: 3, subject: 'Mathematics', class: 'Class 8-A', room: 'Room 108' },
  { period: 4, subject: 'Mathematics', class: 'Class 10-A', room: 'Room 201' },
  { period: 5, subject: 'Free Period', class: '-', room: 'Staff Room' },
  { period: 6, subject: 'Mathematics', class: 'Class 7-C', room: 'Room 112' },
  { period: 7, subject: 'Remedial Class', class: 'Class 9-B', room: 'Room 105' },
  { period: 8, subject: 'Mathematics', class: 'Class 10-A', room: 'Room 201' },
];

const upcomingDeadlines = [
  { title: 'Unit Test 4 marks entry - Class 10-A', date: '5th April 2026', priority: 'High' },
  { title: 'Assignment review - Class 8-A', date: '7th April 2026', priority: 'Medium' },
  { title: 'Annual exam paper submission', date: '10th April 2026', priority: 'High' },
];

const statCards = [
  {
    title: 'My Classes',
    value: 4,
    sub: 'This session',
    icon: BookOpen,
    gradient: 'from-blue-600 to-blue-400',
  },
  {
    title: "Today's Periods",
    value: 6,
    sub: '1 free period',
    icon: Clock,
    gradient: 'from-green-600 to-green-400',
  },
  {
    title: 'Pending Marks',
    value: 2,
    sub: 'Unit Test 4',
    icon: ClipboardList,
    gradient: 'from-amber-600 to-amber-400',
  },
  {
    title: 'Avg Attendance',
    value: '92.5%',
    sub: 'Across all classes',
    icon: TrendingUp,
    gradient: 'from-teal-600 to-teal-400',
  },
];

const quotes = [
  'A teacher affects eternity; one can never tell where their influence stops.',
  'Education is the most powerful weapon which you can use to change the world.',
  'The beautiful thing about learning is that nobody can take it away from you.',
];

export default function TeacherDashboard() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const teacher = useCurrentTeacher();
  const batches = useAcademicStore((s) => s.classes);
  const students = useStudentsStore((s) => s.students);
  const periods = useTimetableStore((s) => s.periods);
  const announcements = useAnnouncementsStore((s) => s.announcements);
  const addAssignment = useAssignmentsStore((s) => s.addAssignment);
  const sendMessage = useMessagesStore((s) => s.sendMessage);
  const [activeDialog, setActiveDialog] = useState<string | null>(null);

  // Create Assignment form state
  const [assignTitle, setAssignTitle] = useState('');
  const [assignClass, setAssignClass] = useState('');
  const [assignSubject, setAssignSubject] = useState('');
  const [assignDueDate, setAssignDueDate] = useState('');
  const [assignDescription, setAssignDescription] = useState('');
  const [assignMaxMarks, setAssignMaxMarks] = useState('');

  // Message Parents form state
  const [msgClass, setMsgClass] = useState('');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');

  const today = new Date();
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const quote = quotes[today.getDay() % quotes.length];
  const recentAnnouncements = announcements.slice(0, 3);
  const assignedBatches = batches.filter((batch) => batch.schedule?.some((slot) => slot.teacherId === teacher?.id) || teacher?.batchNumbers?.includes(batch.classNumber));
  const assignedStudents = students.filter((s) => assignedBatches.some((batch) => batch.classNumber === s.class && batch.sections.includes(s.section)) && s.status === 'active');
  const dynamicStats = statCards.map((card) => card.title === 'My Classes' ? { ...card, value: assignedBatches.length, sub: 'Assigned batches' } : card.title === "Today's Periods" ? { ...card, value: assignedBatches.reduce((n, b) => n + (b.schedule?.filter((slot) => slot.days.some((d) => d.toLowerCase().startsWith(dayNames[today.getDay()].slice(0, 3).toLowerCase()))).length ?? 0), 0), sub: 'Today' } : card.title === 'Avg Attendance' ? { ...card, value: '—', sub: `${assignedStudents.length} assigned students` } : card);
  const teacherTodaySchedule = assignedBatches.flatMap((batch) => (batch.schedule ?? []).filter((slot) => slot.teacherId === teacher?.id && slot.days.some((d) => d.toLowerCase().startsWith(dayNames[today.getDay()].slice(0, 3).toLowerCase()))).map((slot) => ({ ...slot, batchName: batch.name, section: batch.sections[0] })));
  const teacherPerformanceData = assignedBatches.map((batch) => ({ name: batch.name, avg: 0 }));
  const teacherAttendanceData = [{ name: 'Present', value: 0, color: '#10b981' }, { name: 'Absent', value: 0, color: '#ef4444' }, { name: 'Late', value: 0, color: '#f59e0b' }];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 text-white shadow-lg">
        <h1 className="text-2xl font-bold tracking-tight">Good Morning, {teacher?.name ?? user?.name ?? 'Teacher'}</h1>
        <p className="text-sm opacity-90 mt-1">{teacher?.employeeId ?? ''} · {teacher?.designation ?? 'Teacher'} · {teacher?.department ?? ''}</p>
        <p className="text-sm opacity-90 mt-1">{dateStr}</p>
        <p className="text-xs opacity-75 mt-2 italic max-w-xl">&ldquo;{quote}&rdquo;</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {dynamicStats.map((card) => (
          <div
            key={card.title}
            className={`rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white shadow-lg`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium opacity-90">{card.title}</span>
              <card.icon className="h-5 w-5 opacity-80" />
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-xs opacity-80 mt-1">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Today's Schedule */}
      <Card className="rounded-2xl shadow-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">Today&apos;s Schedule</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {teacherTodaySchedule.length ? teacherTodaySchedule.map((slot, index) => {
              const isFree = false;
              return (
                <div
                  key={slot.period}
                  className={`flex items-center gap-4 p-3 rounded-xl border transition-colors ${
                    isFree ? 'bg-muted/40 border-dashed' : 'hover:bg-muted/50'
                  }`}
                >
                  {/* Period bubble */}
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                    isFree ? 'bg-gray-200 text-gray-500' : 'bg-blue-100 text-blue-700'
                  }`}>
                    <span className="text-xs font-bold">{index + 1}</span>
                  </div>
                  {/* Time */}
                  <div className="w-32 shrink-0">
                    <p className="text-xs text-muted-foreground">
                      {slot.startTime} - {slot.endTime}
                    </p>
                  </div>
                  {/* Subject */}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${isFree ? 'text-muted-foreground' : ''}`}>
                      {slot.subject}
                    </p>
                  </div>
                  {/* Class & Room */}
                  <div className="flex items-center gap-2 shrink-0">
                    {!isFree && (
                      <Badge variant="secondary" className="text-xs">{slot.batchName}</Badge>
                    )}
                    <span className="text-xs text-muted-foreground">{slot.teacherName ?? 'Teacher'}</span>
                  </div>
                </div>
              );
            }) : <p className="py-8 text-center text-sm text-muted-foreground">No batch classes scheduled today.</p>}
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Class Performance BarChart */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Class Performance (Half Yearly)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={teacherPerformanceData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="avg" radius={[6, 6, 0, 0]}>
                    {teacherPerformanceData.map((_, i) => (
                      <Cell key={i} fill={['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b'][i]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Attendance PieChart */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Student Attendance Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={teacherAttendanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, value }) => `${name} ${value}%`}
                  >
                    {teacherAttendanceData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Announcements */}
        <Card className="lg:col-span-1 rounded-2xl shadow-md">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-rose-500" />
              <CardTitle className="text-lg">Recent Announcements</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentAnnouncements.map((ann) => {
              const priorityColor: Record<string, string> = {
                High: 'bg-red-100 text-red-700',
                Medium: 'bg-amber-100 text-amber-700',
                Low: 'bg-blue-100 text-blue-700',
              };
              return (
                <div key={ann.id} className="border-b last:border-0 pb-3 last:pb-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-semibold line-clamp-1">{ann.title}</h4>
                    <Badge className={`text-[10px] ${priorityColor[ann.priority]}`}>
                      {ann.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{ann.content}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Badge variant="outline" className="text-[10px]">{ann.category}</Badge>
                    <span className="text-[10px] text-muted-foreground">{ann.date}</span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Button
              className="h-auto py-4 flex flex-col gap-1.5 bg-gradient-to-br from-green-600 to-green-400 text-white shadow-md hover:opacity-90"
              onClick={() => router.push('/dashboard/teacher/attendance')}
            >
              <CheckSquare className="h-5 w-5" />
              <span className="text-xs font-medium">Mark Attendance</span>
            </Button>
            <Button
              className="h-auto py-4 flex flex-col gap-1.5 bg-gradient-to-br from-blue-600 to-blue-400 text-white shadow-md hover:opacity-90"
              onClick={() => router.push('/dashboard/teacher/marks')}
            >
              <PenTool className="h-5 w-5" />
              <span className="text-xs font-medium">Enter Marks</span>
            </Button>
            <Button
              className="h-auto py-4 flex flex-col gap-1.5 bg-gradient-to-br from-purple-600 to-purple-400 text-white shadow-md hover:opacity-90"
              onClick={() => setActiveDialog('create-assignment')}
            >
              <FileText className="h-5 w-5" />
              <span className="text-xs font-medium">Create Assignment</span>
            </Button>
            <Button
              className="h-auto py-4 flex flex-col gap-1.5 bg-gradient-to-br from-rose-600 to-rose-400 text-white shadow-md hover:opacity-90"
              onClick={() => setActiveDialog('message-parents')}
            >
              <MessageCircle className="h-5 w-5" />
              <span className="text-xs font-medium">Message Parents</span>
            </Button>
          </CardContent>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className="rounded-2xl shadow-md">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-500" />
              <CardTitle className="text-lg">Upcoming Deadlines</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingDeadlines.map((dl, i) => (
              <div key={i} className="flex items-start gap-3 border-b last:border-0 pb-3 last:pb-0">
                <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${
                  dl.priority === 'High' ? 'bg-red-100' : 'bg-amber-100'
                }`}>
                  <Star className={`h-4 w-4 ${
                    dl.priority === 'High' ? 'text-red-600' : 'text-amber-600'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{dl.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{dl.date}</p>
                </div>
                <Badge
                  variant="outline"
                  className={`text-[10px] shrink-0 ${
                    dl.priority === 'High' ? 'border-red-300 text-red-700' : 'border-amber-300 text-amber-700'
                  }`}
                >
                  {dl.priority}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Create Assignment Dialog */}
      <Dialog open={activeDialog === 'create-assignment'} onOpenChange={(open) => !open && setActiveDialog(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Assignment</DialogTitle>
            <DialogDescription>Create a new assignment for your class.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="assign-title">Title</Label>
              <Input id="assign-title" placeholder="e.g. Chapter 5 - Quadratic Equations" value={assignTitle} onChange={(e) => setAssignTitle(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Class</Label>
                <Select value={assignClass} onValueChange={(v) => v && setAssignClass(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10-A">Class 10-A</SelectItem>
                    <SelectItem value="9-B">Class 9-B</SelectItem>
                    <SelectItem value="8-A">Class 8-A</SelectItem>
                    <SelectItem value="7-C">Class 7-C</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Subject</Label>
                <Select value={assignSubject} onValueChange={(v) => v && setAssignSubject(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mathematics">Mathematics</SelectItem>
                    <SelectItem value="Science">Science</SelectItem>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Hindi">Hindi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="assign-due">Due Date</Label>
                <Input id="assign-due" type="date" value={assignDueDate} onChange={(e) => setAssignDueDate(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="assign-marks">Max Marks</Label>
                <Input id="assign-marks" type="number" placeholder="e.g. 20" value={assignMaxMarks} onChange={(e) => setAssignMaxMarks(e.target.value)} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="assign-desc">Description</Label>
              <Textarea id="assign-desc" placeholder="Assignment instructions..." rows={3} value={assignDescription} onChange={(e) => setAssignDescription(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveDialog(null)}>Cancel</Button>
            <Button onClick={() => {
              if (!assignTitle.trim()) {
                toast.error('Enter an assignment title');
                return;
              }
              const classLabel = assignClass || '10-A';
              const [cls, sec] = classLabel.split('-');
              const total = students.filter(
                (s) => s.class === parseInt(cls) && s.section === sec && s.status === 'active'
              ).length;
              addAssignment({
                title: assignTitle.trim(),
                class: classLabel,
                subject: assignSubject || 'Mathematics',
                dueDate: assignDueDate || new Date().toISOString().slice(0, 10),
                total,
                maxMarks: parseInt(assignMaxMarks) || 20,
                description: assignDescription,
                createdBy: user?.name,
              });
              setActiveDialog(null);
              setAssignTitle('');
              setAssignClass('');
              setAssignSubject('');
              setAssignDueDate('');
              setAssignDescription('');
              setAssignMaxMarks('');
              toast.success('Assignment created');
            }}>
              Create Assignment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Message Parents Dialog */}
      <Dialog open={activeDialog === 'message-parents'} onOpenChange={(open) => !open && setActiveDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Message Parents</DialogTitle>
            <DialogDescription>Send a message to parents of your class.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label>Class</Label>
              <Select value={msgClass} onValueChange={(v) => v && setMsgClass(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10-A">Class 10-A</SelectItem>
                  <SelectItem value="9-B">Class 9-B</SelectItem>
                  <SelectItem value="8-A">Class 8-A</SelectItem>
                  <SelectItem value="7-C">Class 7-C</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="msg-subject">Subject</Label>
              <Input id="msg-subject" placeholder="e.g. Regarding upcoming test" value={msgSubject} onChange={(e) => setMsgSubject(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="msg-body">Message</Label>
              <Textarea id="msg-body" placeholder="Type your message to parents..." rows={4} value={msgBody} onChange={(e) => setMsgBody(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActiveDialog(null)}>Cancel</Button>
            <Button onClick={() => {
              if (!msgSubject.trim() || !msgBody.trim()) {
                toast.error('Enter a subject and message');
                return;
              }
              const classLabel = msgClass || '10-A';
              const [cls, sec] = classLabel.split('-');
              const count = students.filter(
                (s) => s.class === parseInt(cls) && s.section === sec && s.status === 'active'
              ).length;
              sendMessage({
                to: `Parents of Class ${classLabel}`,
                recipient: `Parents of Class ${classLabel}`,
                recipientCount: count || 1,
                subject: msgSubject.trim(),
                body: msgBody.trim(),
                channel: 'SMS & App',
                senderRole: 'teacher',
              });
              setActiveDialog(null);
              setMsgClass('');
              setMsgSubject('');
              setMsgBody('');
              toast.success('Message sent');
            }}>
              Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
