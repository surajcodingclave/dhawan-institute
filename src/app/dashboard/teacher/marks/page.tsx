'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { useCurrentTeacher } from '@/hooks/use-current-records';
import { useExamsStore } from '@/lib/stores/exams-store';
import { downloadCsv } from '@/lib/export';
import { toast } from 'sonner';
import type { SubjectResult } from '@/data/exams';
import { Save, Download, TrendingUp, TrendingDown, BarChart3, Users, Percent } from 'lucide-react';

function getGrade(marks: number): string {
  if (marks >= 91) return 'A1';
  if (marks >= 81) return 'A2';
  if (marks >= 71) return 'B1';
  if (marks >= 61) return 'B2';
  if (marks >= 51) return 'C1';
  if (marks >= 41) return 'C2';
  if (marks >= 33) return 'D';
  return 'E';
}

function gradeColor(grade: string): string {
  if (grade === 'A1') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (grade === 'A2') return 'bg-green-50 text-green-700 border-green-200';
  if (grade === 'B1') return 'bg-blue-50 text-blue-700 border-blue-200';
  if (grade === 'B2') return 'bg-sky-50 text-sky-700 border-sky-200';
  if (grade === 'C1') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (grade === 'C2') return 'bg-yellow-50 text-yellow-700 border-yellow-200';
  if (grade === 'D') return 'bg-orange-50 text-orange-700 border-orange-200';
  return 'bg-red-50 text-red-700 border-red-200';
}

export default function TeacherMarksPage() {
  const students = useStudentsStore((s) => s.students);
  const teacher = useCurrentTeacher();
  const batches = useAcademicStore((s) => s.classes);
  const examTypes = useExamsStore((s) => s.examTypes);
  const results = useExamsStore((s) => s.results);
  const addExam = useExamsStore((s) => s.addExam);
  const [newExamName, setNewExamName] = useState('');
  const [maximum, setMaximum] = useState('100');
  const saveMarks = useExamsStore((s) => s.saveMarks);
  const assignedBatches = batches.filter((batch) => batch.schedule?.some((slot) => slot.teacherId === teacher?.id) || teacher?.batchNumbers?.includes(batch.classNumber));
  const [selectedClass, setSelectedClass] = useState('');
  const activeClass = selectedClass || (assignedBatches[0] ? `${assignedBatches[0].classNumber}-${assignedBatches[0].sections[0]}` : '');
  const [subjectChoice, setSelectedSubject] = useState('');
  const [examChoice, setSelectedExam] = useState('');
  const selectedExam = examTypes.some((e) => e.id === examChoice) ? examChoice : examTypes[0]?.id ?? '';

  const classNum = parseInt(activeClass.split('-')[0]);
  const section = activeClass.split('-')[1];
  const filteredStudents = students.filter(
    (s) => s.class === classNum && s.section === section && s.status === 'active'
  );

  const selectedBatch = assignedBatches.find((b) => b.classNumber === classNum);
  const subjects = selectedBatch?.subjects ?? [];
  const selectedSubject = subjects.includes(subjectChoice) ? subjectChoice : subjects[0] ?? '';
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({});
  const context = JSON.stringify([activeClass, selectedExam, selectedSubject]);
  const marks = Object.fromEntries(filteredStudents.map((student) => {
    const saved = results.find((r) => r.studentId === student.id && r.examId === selectedExam)?.subjects.find((sub) => sub.name === selectedSubject);
    return [student.id, drafts[context]?.[student.id] ?? (saved ? String(saved.obtainedMarks) : '')];
  }));
  const savedMaximum = results.find((r) => r.class === classNum && r.section === section && r.examId === selectedExam)?.subjects.find((sub) => sub.name === selectedSubject)?.maxMarks;
  const [maximumDrafts, setMaximumDrafts] = useState<Record<string, string>>({});
  const maxMarks = Number(maximumDrafts[context] ?? savedMaximum ?? maximum);

  const summary = (() => {
    const entered: number[] = [];
    filteredStudents.forEach((s) => {
      const val = marks[s.id];
      if (val && val.trim() !== '') {
        const num = Number(val);
        if (!isNaN(num)) entered.push(num);
      }
    });
    if (entered.length === 0) {
      return { count: 0, highest: 0, lowest: 0, average: 0, passPercent: 0 };
    }
    const highest = Math.max(...entered);
    const lowest = Math.min(...entered);
    const average = entered.reduce((a, b) => a + b, 0) / entered.length;
    const passed = entered.filter((m) => m / maxMarks * 100 >= 33).length;
    const passPercent = (passed / entered.length) * 100;
    return { count: entered.length, highest, lowest, average: Math.round(average * 10) / 10, passPercent: Math.round(passPercent * 10) / 10 };
  })();

  const examName = examTypes.find((e) => e.id === selectedExam)?.name || 'Select examination';

  const handleSave = () => {
    if (!selectedExam || !selectedSubject || !activeClass || !Number.isFinite(maxMarks) || maxMarks <= 0) { toast.error('Select a batch, subject, examination and valid maximum marks'); return; }
    if (Object.values(marks).some((v) => v.trim() !== '' && (!Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > maxMarks))) { toast.error('Marks must be between zero and maximum marks'); return; }
    const toSave = filteredStudents.filter((s) => {
      const val = marks[s.id];
      return val && val.trim() !== '' && !isNaN(Number(val));
    });
    if (toSave.length === 0) {
      toast.error('Enter marks for at least one student');
      return;
    }
    toSave.forEach((student) => {
      const obtained = Number(marks[student.id]);
      const latest = useExamsStore.getState().results;
      const existing = latest.find((r) => r.studentId === student.id && r.examId === selectedExam);
      const subjects: SubjectResult[] = existing ? existing.subjects.map((sub) => ({ ...sub })) : [];
      const row: SubjectResult = {
        name: selectedSubject,
        maxMarks,
        obtainedMarks: obtained,
        grade: getGrade(obtained / maxMarks * 100),
      };
      const idx = subjects.findIndex((sub) => sub.name === selectedSubject);
      if (idx >= 0) subjects[idx] = row;
      else subjects.push(row);
      saveMarks(student.id, student.name, classNum, section, selectedExam, subjects);
    });
    toast.success(`Results published for ${toSave.length} students. Students and parents can view their scorecards.`);
  };

  const handleDownload = () => {
    downloadCsv(`marksheet-${selectedClass}-${selectedSubject}.csv`, filteredStudents.map((s) => {
      const val = marks[s.id] || '';
      const obtained = val.trim() !== '' ? parseInt(val) : '';
      return {
        Roll: s.rollNo,
        Name: s.name,
        ID: s.id,
        Subject: selectedSubject,
        Exam: examName,
        MaxMarks: maxMarks,
        Obtained: obtained,
        Grade: typeof obtained === 'number' && !isNaN(obtained) ? getGrade(obtained) : '',
      };
    }));
    toast.success('Marksheet downloaded');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Enter Marks</h1>
        <p className="text-muted-foreground">Select a batch, subject and examination. Saved results appear on student and parent scorecards.</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="w-full sm:w-48">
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
            <div className="w-full sm:w-48">
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Subject</label>
              <Select items={subjects.map((name) => ({ value: name, label: name }))} value={selectedSubject} onValueChange={(v) => v && setSelectedSubject(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => <SelectItem key={subject} value={subject}>{subject}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-52">
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Examination</label>
              <Select items={examTypes.map((exam) => ({ value: exam.id, label: exam.name }))} value={selectedExam} onValueChange={(v) => v && setSelectedExam(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Exam" />
                </SelectTrigger>
                <SelectContent>
                  {examTypes.map((exam) => (
                    <SelectItem key={exam.id} value={exam.id}>
                      {exam.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-40"><label htmlFor="maximum-marks" className="text-xs font-medium text-muted-foreground mb-1.5 block">Maximum marks</label><Input id="maximum-marks" type="number" min="1" value={maximumDrafts[context] ?? savedMaximum ?? maximum} onChange={(e) => { setMaximum(e.target.value); setMaximumDrafts((prev) => ({ ...prev, [context]: e.target.value })); }} /></div>
          </div>
          <div className="mt-5 rounded-lg border bg-muted/30 p-4"><label htmlFor="new-exam" className="text-sm font-medium">Add an examination</label><p className="mt-1 text-xs text-muted-foreground">For example: Sessional 1, Unit Test 1, Monthly Test or Final Examination.</p><div className="mt-3 flex flex-wrap gap-2"><Input id="new-exam" className="sm:max-w-xs" placeholder="Examination name" value={newExamName} onChange={(e) => setNewExamName(e.target.value)} /><Button variant="outline" onClick={() => {
            const name = newExamName.trim(); if (!name) { toast.error('Enter an examination name'); return; }
            const existing = examTypes.find((e) => e.name.toLowerCase() === name.toLowerCase());
            const date = new Date().toISOString().slice(0, 10);
            const exam = existing ?? addExam({ name, startDate: date, endDate: date, status: 'Completed' });
            setSelectedExam(exam.id); setNewExamName('');
          }}>Add examination</Button></div></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">
              {selectedSubject} &mdash; {examName} &mdash; {selectedBatch?.name ?? 'Select batch'} ({section})
            </CardTitle>
            <Badge variant="secondary" className="text-xs">
              Max Marks: {maxMarks}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Roll No</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead className="w-28 text-center">Max Marks</TableHead>
                  <TableHead className="w-36 text-center">Obtained Marks</TableHead>
                  <TableHead className="w-24 text-center">Grade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!filteredStudents.length && <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No active students in this batch.</TableCell></TableRow>}
                {filteredStudents.map((student, idx) => {
                  const val = marks[student.id] || '';
                  const obtained = val.trim() !== '' ? parseInt(val) : NaN;
                  const grade = !isNaN(obtained) ? getGrade(obtained) : '-';
                  return (
                    <TableRow key={student.id} className={idx % 2 === 0 ? 'bg-muted/30' : ''}>
                      <TableCell className="font-medium text-center">{student.rollNo}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{student.name}</p>
                          <p className="text-xs text-muted-foreground">{student.id}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-medium">{maxMarks}</TableCell>
                      <TableCell className="text-center">
                        <Input
                          type="number"
                          min={0}
                          max={maxMarks}
                          className="w-24 mx-auto text-center"
                          value={val}
                          onChange={(e) => {
                            const newVal = e.target.value;
                            if (newVal === '' || (Number(newVal) >= 0 && parseInt(newVal) <= maxMarks)) {
                              setDrafts((prev) => ({ ...prev, [context]: { ...prev[context], [student.id]: newVal } }));
                            }
                          }}
                          placeholder="--"
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        {grade !== '-' ? (
                          <Badge variant="outline" className={`${gradeColor(grade)} font-semibold`}>
                            {grade}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Grade Legend */}
          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <p className="text-xs font-medium text-muted-foreground mb-2">Grade Scale (percentage)</p>
            <div className="flex flex-wrap gap-2">
              {[
                { grade: 'A1', range: '91-100' },
                { grade: 'A2', range: '81-90' },
                { grade: 'B1', range: '71-80' },
                { grade: 'B2', range: '61-70' },
                { grade: 'C1', range: '51-60' },
                { grade: 'C2', range: '41-50' },
                { grade: 'D', range: '33-40' },
                { grade: 'E', range: '<33' },
              ].map((g) => (
                <span key={g.grade} className={`text-xs px-2 py-0.5 rounded border ${gradeColor(g.grade)}`}>
                  {g.grade}: {g.range}
                </span>
              ))}
            </div>
          </div>

          {/* Summary */}
          {summary.count > 0 && (
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="bg-blue-50 rounded-lg p-3 text-center">
                <Users className="h-4 w-4 text-blue-600 mx-auto mb-1" />
                <p className="text-lg font-bold text-blue-700">{summary.count}</p>
                <p className="text-xs text-blue-600">Students Entered</p>
              </div>
              <div className="bg-emerald-50 rounded-lg p-3 text-center">
                <TrendingUp className="h-4 w-4 text-emerald-600 mx-auto mb-1" />
                <p className="text-lg font-bold text-emerald-700">{summary.highest}</p>
                <p className="text-xs text-emerald-600">Highest Marks</p>
              </div>
              <div className="bg-red-50 rounded-lg p-3 text-center">
                <TrendingDown className="h-4 w-4 text-red-600 mx-auto mb-1" />
                <p className="text-lg font-bold text-red-700">{summary.lowest}</p>
                <p className="text-xs text-red-600">Lowest Marks</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3 text-center">
                <BarChart3 className="h-4 w-4 text-purple-600 mx-auto mb-1" />
                <p className="text-lg font-bold text-purple-700">{summary.average}</p>
                <p className="text-xs text-purple-600">Class Average</p>
              </div>
              <div className="bg-amber-50 rounded-lg p-3 text-center">
                <Percent className="h-4 w-4 text-amber-600 mx-auto mb-1" />
                <p className="text-lg font-bold text-amber-700">{summary.passPercent}%</p>
                <p className="text-xs text-amber-600">Pass Rate</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-end">
            <Button variant="outline" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download Marksheet
            </Button>
            <Button disabled={!selectedExam || !selectedSubject || !filteredStudents.length} onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Save & Publish Results
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
