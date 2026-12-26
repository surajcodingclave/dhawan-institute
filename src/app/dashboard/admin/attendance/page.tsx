'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatCard } from '@/components/dashboard/stat-card';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useBatches } from '@/hooks/use-batches';
import { todayISO } from '@/lib/ids';
import { toast } from 'sonner';
import { UserCheck, UserX, Clock, CalendarOff, Eye, ClipboardCheck } from 'lucide-react';

interface ClassSummary {
  class: number;
  section: string;
  percentage: number;
  present: number;
  total: number;
}

function getBarColor(pct: number) {
  if (pct >= 95) return 'bg-green-500';
  if (pct >= 90) return 'bg-green-400';
  if (pct >= 80) return 'bg-yellow-500';
  return 'bg-red-500';
}

function getBadgeVariant(pct: number): 'default' | 'secondary' | 'destructive' {
  if (pct >= 90) return 'default';
  if (pct >= 80) return 'secondary';
  return 'destructive';
}

export default function AttendancePage() {
  const students = useStudentsStore((s) => s.students);
  const batches = useBatches();
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const monthlyStats = useAttendanceStore((s) => s.monthlyStats);
  const dailyRecords = useAttendanceStore((s) => s.dailyRecords);
  const marks = useAttendanceStore((s) => s.marks);
  const submitClassAttendance = useAttendanceStore((s) => s.submitClassAttendance);

  const classAttendanceSummary: ClassSummary[] = (() => {
    const map = new Map<string, { present: number; total: number }>();
    studentAttendance.forEach((s) => {
      const key = `${s.class}-${s.section}`;
      const existing = map.get(key) || { present: 0, total: 0 };
      existing.present += s.totalPresent;
      existing.total += s.totalDays;
      map.set(key, existing);
    });
    return Array.from(map.entries())
      .map(([key, val]) => {
        const [cls, section] = key.split('-');
        return {
          class: Number(cls),
          section,
          percentage: val.total ? Math.round((val.present / val.total) * 1000) / 10 : 0,
          present: val.present,
          total: val.total,
        };
      })
      .sort((a, b) => a.class - b.class || a.section.localeCompare(b.section));
  })();

  const latestDaily = dailyRecords[0];
  const presentToday = latestDaily?.classWise.reduce((s, c) => s + c.present, 0) ?? 0;
  const absentToday = latestDaily?.classWise.reduce((s, c) => s + c.absent, 0) ?? 0;
  const totalToday = presentToday + absentToday;
  const presentPct = totalToday ? ((presentToday / totalToday) * 100).toFixed(1) : '0.0';
  const absentPct = totalToday ? ((absentToday / totalToday) * 100).toFixed(1) : '0.0';
  const [viewClass, setViewClass] = useState<ClassSummary | null>(null);
  const [showMarkForm, setShowMarkForm] = useState(false);
  const [markClass, setMarkClass] = useState('');
  const [filterBatch, setFilterBatch] = useState('');
  const [filterDate, setFilterDate] = useState(todayISO());
  const [studentPage, setStudentPage] = useState(1);

  const classStudents = useMemo(() => {
    if (!viewClass) return [];
    return studentAttendance.filter((s) => s.class === viewClass.class && s.section === viewClass.section);
  }, [viewClass, studentAttendance]);

  const markClassStudents = useMemo(() => {
    if (!markClass) return [];
    const [cls, sec] = markClass.split('-');
    return students.filter((s) => s.class === Number(cls) && s.section === sec && s.status === 'active');
  }, [markClass, students]);

  const [attendanceMarks, setAttendanceMarks] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});

  const handleOpenMarkForm = () => {
    setShowMarkForm(true);
    setMarkClass('');
    setAttendanceMarks({});
  };

  const handleClassSelect = (v: string) => {
    if (!v) return;
    setMarkClass(v);
    const [cls, sec] = v.split('-');
    const studs = students.filter((s) => s.class === Number(cls) && s.section === sec && s.status === 'active');
    const defaults: Record<string, 'Present' | 'Absent' | 'Late'> = {};
    studs.forEach((s) => { defaults[s.id] = 'Present'; });
    setAttendanceMarks(defaults);
  };

  const handleSubmitAttendance = () => {
    if (!markClass) return;
    const [cls, sec] = markClass.split('-');
    const marks = markClassStudents.map((s) => ({
      studentId: s.id,
      studentName: s.name,
      class: s.class,
      section: s.section,
      status: (attendanceMarks[s.id] ?? 'Present').toLowerCase() as 'present' | 'absent' | 'late',
    }));
    submitClassAttendance(todayISO(), Number(cls), sec, marks);
    setShowMarkForm(false);
    toast.success(`Attendance submitted for Class ${markClass}`);
  };

  const classOptions = batches.flatMap((batch) => batch.sections.map((section) => `${batch.classNumber}-${section}`));
  const filteredMarks = useMemo(() => {
    const visibleStudents = students.filter((student) => !filterBatch || `${student.class}-${student.section}` === filterBatch);
    const saved = filterBatch ? marks[`${filterDate}:${filterBatch}`] || [] : Object.entries(marks).filter(([key]) => key.startsWith(`${filterDate}:`)).flatMap(([, entries]) => entries);
    return visibleStudents.map((student) => saved.find((mark) => mark.studentId === student.id) || { studentId: student.id, studentName: student.name, class: student.class, section: student.section, status: 'not-marked' as const, markedAt: undefined });
  }, [filterBatch, filterDate, marks, students]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground">Today&apos;s attendance overview and class-wise reports</p>
        </div>
        <Button onClick={handleOpenMarkForm}>
          <ClipboardCheck className="mr-2 h-4 w-4" />
          Mark Attendance
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard title="Present Today" value={presentToday.toLocaleString('en-IN')} change={`${presentPct}% of total`} changeType="positive" icon={UserCheck} iconColor="text-green-600" iconBg="bg-green-100" />
        <StatCard title="Absent Today" value={absentToday.toLocaleString('en-IN')} change={`${absentPct}% of total`} changeType="negative" icon={UserX} iconColor="text-red-600" iconBg="bg-red-100" />
        <StatCard title="Late Arrivals" value={0} change="From today's marks" changeType="negative" icon={Clock} iconColor="text-yellow-600" iconBg="bg-yellow-100" />
        <StatCard title="On Leave" value={0} change="Approved leaves" icon={CalendarOff} iconColor="text-purple-600" iconBg="bg-purple-100" />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Student Attendance Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2"><div><label className="text-sm font-medium">Batch</label><Select value={filterBatch} onValueChange={(value) => value && setFilterBatch(value)}><SelectTrigger className="mt-1"><SelectValue placeholder="Select batch" /></SelectTrigger><SelectContent>{classOptions.map((option) => <SelectItem key={option} value={option}>{batches.find((batch) => batch.classNumber === Number(option.split('-')[0]))?.name || `Batch ${option.split('-')[0]}`} · Section {option.split('-')[1]}</SelectItem>)}</SelectContent></Select></div><div><label className="text-sm font-medium">Attendance date</label><input type="date" className="mt-1 h-10 w-full rounded-md border bg-white px-3 text-sm" value={filterDate} onChange={(event) => setFilterDate(event.target.value)} /></div></div>
          <div className="overflow-x-auto rounded-lg border"><Table><TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Batch</TableHead><TableHead>Status</TableHead><TableHead>Marked at</TableHead></TableRow></TableHeader><TableBody>{filteredMarks.length ? filteredMarks.slice((studentPage - 1) * 25, studentPage * 25).map((mark) => <TableRow key={mark.studentId}><TableCell className="font-medium">{mark.studentName}<span className="block text-xs text-slate-500">{mark.studentId}</span></TableCell><TableCell>{mark.class}-{mark.section}</TableCell><TableCell><Badge className={mark.status === 'present' ? 'bg-green-100 text-green-700' : mark.status === 'absent' ? 'bg-red-100 text-red-700' : mark.status === 'late' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'}>{mark.status === 'present' ? 'Present' : mark.status === 'absent' ? 'Absent' : mark.status === 'late' ? 'Late' : 'Not marked'}</Badge></TableCell><TableCell>{mark.markedAt ? new Date(mark.markedAt).toLocaleString('en-IN') : '—'}</TableCell></TableRow>) : <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">No active students found.</TableCell></TableRow>}</TableBody></Table></div><div className="flex items-center justify-between text-sm text-slate-500"><span>{filteredMarks.length} students</span><div className="flex items-center gap-2"><Button size="sm" variant="outline" disabled={studentPage === 1} onClick={() => setStudentPage((page) => page - 1)}>Previous</Button><span>Page {studentPage} of {Math.max(1, Math.ceil(filteredMarks.length / 25))}</span><Button size="sm" variant="outline" disabled={studentPage >= Math.ceil(filteredMarks.length / 25)} onClick={() => setStudentPage((page) => page + 1)}>Next</Button></div></div>
        </CardContent>
      </Card>

      <Card className="hidden">
        <CardHeader>
          <CardTitle className="text-base">Class-wise Attendance Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[120px]">Class</TableHead>
                  <TableHead>Attendance %</TableHead>
                  <TableHead className="w-[100px] text-right">Percentage</TableHead>
                  <TableHead className="w-[80px] text-center">Status</TableHead>
                  <TableHead className="w-[80px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classAttendanceSummary.map((c) => (
                  <TableRow key={`${c.class}-${c.section}`}>
                    <TableCell className="font-medium">
                      Class {c.class}-{c.section}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${getBarColor(c.percentage)}`}
                            style={{ width: `${c.percentage}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold">{c.percentage}%</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={getBadgeVariant(c.percentage)}>
                        {c.percentage >= 90 ? 'Good' : c.percentage >= 80 ? 'Fair' : 'Low'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => setViewClass(c)}>
                        <Eye className="mr-1 h-3.5 w-3.5" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card className="hidden">
        <CardHeader>
          <CardTitle className="text-base">Monthly Attendance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead className="text-center">Working Days</TableHead>
                  <TableHead>Avg Attendance</TableHead>
                  <TableHead className="text-right">Percentage</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monthlyStats.map((m) => (
                  <TableRow key={m.month}>
                    <TableCell className="font-medium">{m.month}</TableCell>
                    <TableCell className="text-center">{m.totalWorkingDays}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden max-w-40">
                          <div
                            className={`h-full rounded-full ${getBarColor(m.avgAttendance)}`}
                            style={{ width: `${m.avgAttendance}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold">{m.avgAttendance}%</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={getBadgeVariant(m.avgAttendance)}>
                        {m.avgAttendance >= 90 ? 'Good' : m.avgAttendance >= 80 ? 'Fair' : 'Low'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* VIEW CLASS ATTENDANCE MODAL */}
      <Dialog open={!!viewClass} onOpenChange={(open) => !open && setViewClass(null)}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Class {viewClass?.class}-{viewClass?.section} Attendance</DialogTitle>
            <DialogDescription>
              Student-wise attendance details | Overall: {viewClass?.percentage}%
            </DialogDescription>
          </DialogHeader>
          {viewClass && (
            <div className="py-2">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead className="text-center">Present</TableHead>
                      <TableHead className="text-center">Absent</TableHead>
                      <TableHead className="text-center">Total</TableHead>
                      <TableHead className="text-right">%</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {classStudents.map((s) => (
                      <TableRow key={s.studentId}>
                        <TableCell className="font-medium">{s.studentName}</TableCell>
                        <TableCell className="text-center text-green-600 font-medium">{s.totalPresent}</TableCell>
                        <TableCell className="text-center text-red-600 font-medium">{s.totalAbsent}</TableCell>
                        <TableCell className="text-center">{s.totalDays}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant={getBadgeVariant(s.percentage)}>{s.percentage}%</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                    {classStudents.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                          No student records found for this class
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewClass(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MARK ATTENDANCE FORM DIALOG */}
      <Dialog open={showMarkForm} onOpenChange={(open) => { if (!open) { setShowMarkForm(false); setMarkClass(''); setAttendanceMarks({}); } }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Mark Attendance</DialogTitle>
            <DialogDescription>
              Date: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Select Batch</label>
              <Select value={markClass} onValueChange={(v) => v && handleClassSelect(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a class" />
                </SelectTrigger>
                <SelectContent>
                  {classOptions.map((opt) => (
                    <SelectItem key={opt} value={opt}>{batches.find((batch) => batch.classNumber === Number(opt.split('-')[0]))?.name || `Batch ${opt.split('-')[0]}`} · {opt.split('-')[1]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {markClass && markClassStudents.length > 0 && (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead className="text-center w-[200px]">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {markClassStudents.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium text-sm">{s.name}</TableCell>
                        <TableCell>
                          <div className="flex gap-1 justify-center">
                            {(['Present', 'Absent', 'Late'] as const).map((status) => {
                              const isActive = attendanceMarks[s.id] === status;
                              const colorMap = {
                                Present: isActive ? 'bg-green-100 text-green-700 border-green-300' : '',
                                Absent: isActive ? 'bg-red-100 text-red-700 border-red-300' : '',
                                Late: isActive ? 'bg-yellow-100 text-yellow-700 border-yellow-300' : '',
                              };
                              return (
                                <label key={status} className={`flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 text-xs ${colorMap[status]}`}>
                                  <input type="radio" name={`attendance-${s.id}`} value={status} checked={isActive} onChange={() => setAttendanceMarks((prev) => ({ ...prev, [s.id]: status }))} />
                                  {status}
                                </label>
                              );
                            })}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {markClass && markClassStudents.length > 0 && (
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span>P: <strong className="text-green-600">{Object.values(attendanceMarks).filter((v) => v === 'Present').length}</strong></span>
                <span>A: <strong className="text-red-600">{Object.values(attendanceMarks).filter((v) => v === 'Absent').length}</strong></span>
                <span>L: <strong className="text-yellow-600">{Object.values(attendanceMarks).filter((v) => v === 'Late').length}</strong></span>
                <span>Total: <strong>{markClassStudents.length}</strong></span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowMarkForm(false); setMarkClass(''); setAttendanceMarks({}); }}>Cancel</Button>
            <Button onClick={handleSubmitAttendance} disabled={!markClass}>Submit Attendance</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
