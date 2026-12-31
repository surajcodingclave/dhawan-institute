'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { useCurrentTeacher } from '@/hooks/use-current-records';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { todayISO } from '@/lib/ids';
import { toast } from 'sonner';
import { CheckCircle2, XCircle, Clock, CalendarDays, Users, RotateCcw } from 'lucide-react';

type AttendanceStatus = 'present' | 'absent' | 'late';

export default function TeacherAttendancePage() {
  const students = useStudentsStore((s) => s.students);
  const teacher = useCurrentTeacher();
  const batches = useAcademicStore((s) => s.classes);
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const submitClassAttendance = useAttendanceStore((s) => s.submitClassAttendance);
  const assignedBatches = batches.filter((batch) => batch.schedule?.some((slot) => slot.teacherId === teacher?.id) || teacher?.batchNumbers?.includes(batch.classNumber));
  const [selectedClass, setSelectedClass] = useState('');
  const activeClass = selectedClass || (assignedBatches[0] ? `${assignedBatches[0].classNumber}-${assignedBatches[0].sections[0]}` : '');

  const classNum = parseInt(activeClass.split('-')[0]);
  const section = activeClass.split('-')[1];
  const filteredStudents = students.filter(
    (s) => s.class === classNum && s.section === section && s.status === 'active'
  );

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const [attendanceState, setAttendanceState] = useState<Record<string, AttendanceStatus>>(() => {
    const initial: Record<string, AttendanceStatus> = {};
    students
      .filter((s) => s.class === classNum && s.section === section && s.status === 'active')
      .forEach((s) => {
        initial[s.id] = 'present';
      });
    return initial;
  });

  const getStatus = (id: string): AttendanceStatus => attendanceState[id] || 'present';

  const toggleStatus = (id: string, status: AttendanceStatus) => {
    setAttendanceState((prev) => ({ ...prev, [id]: status }));
  };

  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    filteredStudents.forEach((s) => {
      const status = getStatus(s.id);
      if (status === 'present') present++;
      else if (status === 'absent') absent++;
      else late++;
    });
    return { present, absent, late };
  }, [attendanceState, filteredStudents]);

  const markAllPresent = () => {
    const newState = { ...attendanceState };
    filteredStudents.forEach((s) => {
      newState[s.id] = 'present';
    });
    setAttendanceState(newState);
  };

  const handleSubmit = () => {
    if (filteredStudents.length === 0) {
      toast.error('No students in this class');
      return;
    }
    submitClassAttendance(
      todayISO(),
      classNum,
      section,
      filteredStudents.map((s) => ({
        studentId: s.id,
        studentName: s.name,
        class: classNum,
        section,
        status: getStatus(s.id),
      }))
    );
    toast.success(`Attendance saved for ${activeClass}`, {
      description: `${counts.present} present · ${counts.absent} absent · ${counts.late} late`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mark Attendance</h1>
        <p className="text-muted-foreground">Daily student attendance management</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
        <div className="w-48">
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Batch</label>
          <Select items={assignedBatches.flatMap((batch) => batch.sections.map((sec) => ({ value: `${batch.classNumber}-${sec}`, label: `${batch.name} (${sec})` })))} value={activeClass} onValueChange={(v) => v && setSelectedClass(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Class" />
            </SelectTrigger>
            <SelectContent>
              {assignedBatches.flatMap((batch) => batch.sections.map((sec) => <SelectItem key={`${batch.id}-${sec}`} value={`${batch.classNumber}-${sec}`}>{batch.name} ({sec})</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground pb-2">
          <CalendarDays className="h-4 w-4" />
          {today}
        </div>
        <div className="sm:ml-auto flex gap-2">
          <Button variant="outline" size="sm" onClick={markAllPresent}>
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Mark All Present
          </Button>
        </div>
      </div>

      {/* Live Counter Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-green-200">
          <CardContent className="pt-4 pb-4 text-center">
            <CheckCircle2 className="h-6 w-6 text-green-600 mx-auto mb-1" />
            <p className="text-3xl font-bold text-green-700">{counts.present}</p>
            <p className="text-xs text-muted-foreground">Present</p>
            <p className="text-xs text-green-600 font-medium mt-0.5">
              {filteredStudents.length > 0
                ? Math.round((counts.present / filteredStudents.length) * 100)
                : 0}
              %
            </p>
          </CardContent>
        </Card>
        <Card className="border-red-200">
          <CardContent className="pt-4 pb-4 text-center">
            <XCircle className="h-6 w-6 text-red-600 mx-auto mb-1" />
            <p className="text-3xl font-bold text-red-700">{counts.absent}</p>
            <p className="text-xs text-muted-foreground">Absent</p>
            <p className="text-xs text-red-600 font-medium mt-0.5">
              {filteredStudents.length > 0
                ? Math.round((counts.absent / filteredStudents.length) * 100)
                : 0}
              %
            </p>
          </CardContent>
        </Card>
        <Card className="border-amber-200">
          <CardContent className="pt-4 pb-4 text-center">
            <Clock className="h-6 w-6 text-amber-600 mx-auto mb-1" />
            <p className="text-3xl font-bold text-amber-700">{counts.late}</p>
            <p className="text-xs text-muted-foreground">Late</p>
            <p className="text-xs text-amber-600 font-medium mt-0.5">
              {filteredStudents.length > 0
                ? Math.round((counts.late / filteredStudents.length) * 100)
                : 0}
              %
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Student Attendance List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5" />
              Students &mdash; {assignedBatches.find((b) => b.classNumber === classNum)?.name ?? 'Batch'} ({activeClass}) · {filteredStudents.length} students
            </CardTitle>
            <Badge variant="secondary">
              {counts.present} / {filteredStudents.length} Present
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {/* Table header */}
          <div className="flex items-center justify-between py-2 px-3 mb-1 text-xs font-medium text-muted-foreground border-b">
            <div className="flex items-center gap-3 w-1/2">
              <span className="w-10 text-center">Roll</span>
              <span>Student Name</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-20 text-center">Present</span>
              <span className="w-20 text-center">Absent</span>
              <span className="w-20 text-center">Late</span>
              <span className="w-16 text-center">Overall</span>
            </div>
          </div>

          <div className="space-y-1">
            {filteredStudents.map((student) => {
              const status = getStatus(student.id);
              const attendance = studentAttendance.find((a) => a.studentId === student.id);
              return (
                <div
                  key={student.id}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg border transition-colors ${
                    status === 'present'
                      ? 'bg-green-50/50 border-green-100'
                      : status === 'absent'
                      ? 'bg-red-50/50 border-red-100'
                      : 'bg-amber-50/50 border-amber-100'
                  }`}
                >
                  <div className="flex items-center gap-3 w-1/2">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold">{student.rollNo}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{student.name}</p>
                      <p className="text-xs text-muted-foreground">{student.id}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Present radio */}
                    <label className="w-20 flex justify-center">
                      <input
                        type="radio"
                        name={`attendance-${student.id}`}
                        checked={status === 'present'}
                        onChange={() => toggleStatus(student.id, 'present')}
                        className="sr-only"
                      />
                      <button
                        type="button"
                        onClick={() => toggleStatus(student.id, 'present')}
                        className={`h-8 px-3 text-xs rounded-md border transition-all font-medium ${
                          status === 'present'
                            ? 'bg-green-600 text-white border-green-600 shadow-sm'
                            : 'bg-white text-muted-foreground border-input hover:bg-green-50 hover:text-green-700'
                        }`}
                      >
                        Present
                      </button>
                    </label>
                    {/* Absent radio */}
                    <label className="w-20 flex justify-center">
                      <input
                        type="radio"
                        name={`attendance-${student.id}`}
                        checked={status === 'absent'}
                        onChange={() => toggleStatus(student.id, 'absent')}
                        className="sr-only"
                      />
                      <button
                        type="button"
                        onClick={() => toggleStatus(student.id, 'absent')}
                        className={`h-8 px-3 text-xs rounded-md border transition-all font-medium ${
                          status === 'absent'
                            ? 'bg-red-600 text-white border-red-600 shadow-sm'
                            : 'bg-white text-muted-foreground border-input hover:bg-red-50 hover:text-red-700'
                        }`}
                      >
                        Absent
                      </button>
                    </label>
                    {/* Late radio */}
                    <label className="w-20 flex justify-center">
                      <input
                        type="radio"
                        name={`attendance-${student.id}`}
                        checked={status === 'late'}
                        onChange={() => toggleStatus(student.id, 'late')}
                        className="sr-only"
                      />
                      <button
                        type="button"
                        onClick={() => toggleStatus(student.id, 'late')}
                        className={`h-8 px-3 text-xs rounded-md border transition-all font-medium ${
                          status === 'late'
                            ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                            : 'bg-white text-muted-foreground border-input hover:bg-amber-50 hover:text-amber-700'
                        }`}
                      >
                        Late
                      </button>
                    </label>
                    {/* Overall attendance */}
                    <span className="w-16 text-center text-xs font-medium text-muted-foreground">
                      {attendance?.percentage ?? '-'}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Submit Section */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t">
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-green-500" />
                Present: <strong>{counts.present}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-500" />
                Absent: <strong>{counts.absent}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-amber-500" />
                Late: <strong>{counts.late}</strong>
              </span>
            </div>
            <Button onClick={handleSubmit}>
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Submit Attendance
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
