'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useExamsStore } from '@/lib/stores/exams-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { useCurrentTeacher } from '@/hooks/use-current-records';
import { downloadCsv } from '@/lib/export';
import { toast } from 'sonner';
import type { ExamResult } from '@/data/exams';
import { Eye, Download, FileText, Award } from 'lucide-react';

export default function TeacherReportCardsPage() {
  const students = useStudentsStore((s) => s.students);
  const results = useExamsStore((s) => s.results);
  const examTypes = useExamsStore((s) => s.examTypes);
  const teacher = useCurrentTeacher();
  const batches = useAcademicStore((s) => s.classes);
  const assignedBatches = batches.filter((batch) => batch.schedule?.some((slot) => slot.teacherId === teacher?.id) || teacher?.batchNumbers?.includes(batch.classNumber));
  const [selectedClass, setSelectedClass] = useState('');
  const activeClass = selectedClass || (assignedBatches[0] ? `${assignedBatches[0].classNumber}-${assignedBatches[0].sections[0]}` : '');
  const [viewResult, setViewResult] = useState<ExamResult | null>(null);

  const classNum = parseInt(activeClass.split('-')[0]);
  const section = activeClass.split('-')[1];
  const filteredStudents = students.filter(
    (s) => s.class === classNum && s.section === section && s.status === 'active'
  );

  const classResults = results.filter(
    (r) => r.class === classNum && r.section === section
  );

  const sampleResult = classResults[0];

  const examNameFor = (examId: string) => examTypes.find((e) => e.id === examId)?.name ?? examId;

  const handleGenerate = (studentName: string, result: ExamResult | undefined) => {
    if (!result) {
      toast.error(`No result on file for ${studentName}`);
      return;
    }
    downloadCsv(`${studentName.replace(/\s+/g, '-')}-report-card.csv`, result.subjects.map((sub) => ({
      Student: result.studentName,
      Exam: examNameFor(result.examId),
      Subject: sub.name,
      MaxMarks: sub.maxMarks,
      Obtained: sub.obtainedMarks,
      Grade: sub.grade,
    })));
    toast.success(`Report downloaded for ${studentName}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Report Cards</h1>
        <p className="text-muted-foreground">View and generate student report cards</p>
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Students - {assignedBatches.find((b) => b.classNumber === classNum)?.name ?? 'Batch'} ({activeClass})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Roll</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="w-24 text-center">Percentage</TableHead>
                  <TableHead className="w-20 text-center">Rank</TableHead>
                  <TableHead className="w-40 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => {
                  const result = classResults.find((r) => r.studentId === student.id);
                  return (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.rollNo}</TableCell>
                      <TableCell>{student.name}</TableCell>
                      <TableCell className="text-center">
                        {result ? `${result.percentage}%` : '-'}
                      </TableCell>
                      <TableCell className="text-center">
                        {result ? (
                          <Badge variant="secondary">{result.rank}</Badge>
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            className="h-8 px-2 text-xs"
                            onClick={() => {
                              if (!result) {
                                toast.error(`No result on file for ${student.name}`);
                                return;
                              }
                              setViewResult(result);
                            }}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            className="h-8 px-2 text-xs"
                            onClick={() => handleGenerate(student.name, result)}
                          >
                            <Download className="h-3 w-3 mr-1" />
                            Generate
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Sample Report Card Preview */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-600" />
              <CardTitle className="text-lg">Report Card Preview</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {sampleResult ? (
              <div className="space-y-4">
                <div className="text-center border-b pb-3">
                  <p className="text-xs text-muted-foreground">Saraswati Vidya Mandir</p>
                  <p className="text-sm font-bold mt-1">{sampleResult.studentName}</p>
                  <p className="text-xs text-muted-foreground">
                    Class {sampleResult.class}-{sampleResult.section} | {examNameFor(sampleResult.examId)}
                  </p>
                </div>

                <div className="space-y-2">
                  {sampleResult.subjects.map((sub) => (
                    <div key={sub.name} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{sub.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{sub.obtainedMarks}/{sub.maxMarks}</span>
                        <Badge variant="secondary" className="text-xs w-8 justify-center">
                          {sub.grade}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-3 space-y-1">
                  <div className="flex justify-between text-sm font-medium">
                    <span>Total</span>
                    <span>
                      {sampleResult.obtainedTotal}/{sampleResult.totalMarks}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span>Percentage</span>
                    <span>{sampleResult.percentage}%</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span>Grade</span>
                    <Badge variant="secondary">{sampleResult.grade}</Badge>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span>Rank</span>
                    <Badge variant="secondary">{sampleResult.rank}</Badge>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">No results available for this class</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!viewResult} onOpenChange={(open) => { if (!open) setViewResult(null); }}>
        <DialogContent className="sm:max-w-md">
          {viewResult && (
            <>
              <DialogHeader>
                <DialogTitle>{viewResult.studentName}</DialogTitle>
                <DialogDescription>
                  Class {viewResult.class}-{viewResult.section} · {examNameFor(viewResult.examId)}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2 py-2">
                {viewResult.subjects.map((sub) => (
                  <div key={sub.name} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{sub.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{sub.obtainedMarks}/{sub.maxMarks}</span>
                      <Badge variant="secondary" className="text-xs w-8 justify-center">
                        {sub.grade}
                      </Badge>
                    </div>
                  </div>
                ))}
                <div className="border-t pt-3 space-y-1">
                  <div className="flex justify-between text-sm font-medium">
                    <span>Total</span>
                    <span>{viewResult.obtainedTotal}/{viewResult.totalMarks}</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span>Percentage</span>
                    <span>{viewResult.percentage}%</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span>Grade</span>
                    <Badge variant="secondary">{viewResult.grade}</Badge>
                  </div>
                  <div className="flex justify-between text-sm font-medium">
                    <span>Rank</span>
                    <Badge variant="secondary">{viewResult.rank}</Badge>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setViewResult(null)}>Close</Button>
                <Button onClick={() => { handleGenerate(viewResult.studentName, viewResult); setViewResult(null); }}>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
