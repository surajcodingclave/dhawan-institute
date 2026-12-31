'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { useCurrentTeacher } from '@/hooks/use-current-records';
import { Search, Users } from 'lucide-react';

export default function TeacherStudentsPage() {
  const students = useStudentsStore((s) => s.students);
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const teacher = useCurrentTeacher();
  const batches = useAcademicStore((s) => s.classes);
  const assignedBatches = batches.filter((batch) => batch.schedule?.some((slot) => slot.teacherId === teacher?.id) || teacher?.batchNumbers?.includes(batch.classNumber));
  const [selectedClass, setSelectedClass] = useState('');
  const activeClass = selectedClass || (assignedBatches[0] ? `${assignedBatches[0].classNumber}-${assignedBatches[0].sections[0]}` : '');
  const [search, setSearch] = useState('');

  const classNum = parseInt(activeClass.split('-')[0]);
  const section = activeClass.split('-')[1];

  const filteredStudents = students
    .filter(
      (s) =>
        s.class === classNum &&
        s.section === section &&
        s.status === 'active' &&
        (search === '' || s.name.toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a, b) => a.rollNo - b.rollNo);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Students</h1>
        <p className="text-muted-foreground">View student directory for your classes</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="w-48">
          <Select items={assignedBatches.flatMap((batch) => batch.sections.map((sec) => ({ value: `${batch.classNumber}-${sec}`, label: `${batch.name} (${sec})` })))} value={activeClass} onValueChange={(v) => v && setSelectedClass(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Class" />
            </SelectTrigger>
            <SelectContent>
              {assignedBatches.flatMap((batch) => batch.sections.map((sec) => <SelectItem key={`${batch.id}-${sec}`} value={`${batch.classNumber}-${sec}`}>{batch.name} ({sec})</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search student..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">
              {assignedBatches.find((batch) => batch.classNumber === classNum)?.name ?? 'Batch'} ({activeClass}) · {filteredStudents.length} students
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Roll</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead className="text-center">Attendance %</TableHead>
                <TableHead>Parent Phone</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No students found for this class
                  </TableCell>
                </TableRow>
              ) : (
                filteredStudents.map((student) => {
                  const attendance = studentAttendance.find((a) => a.studentId === student.id);
                  const pct = attendance?.percentage ?? 0;
                  return (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.rollNo}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{student.name}</p>
                          <p className="text-xs text-muted-foreground">
                            F: {student.fatherName}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            student.gender === 'Male'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-pink-50 text-pink-700'
                          }
                        >
                          {student.gender}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={`font-medium ${
                            pct >= 90
                              ? 'text-green-600'
                              : pct >= 75
                              ? 'text-amber-600'
                              : 'text-red-600'
                          }`}
                        >
                          {pct}%
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{student.phone}</TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant="secondary"
                          className="bg-green-50 text-green-700 text-xs"
                        >
                          Active
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
