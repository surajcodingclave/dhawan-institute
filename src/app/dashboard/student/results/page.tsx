'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useExamsStore } from '@/lib/stores/exams-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { downloadCsv } from '@/lib/export';
import { toast } from 'sonner';
import type { ExamResult } from '@/data/exams';
import { Download, Trophy, TrendingUp, Award } from 'lucide-react';

function gradeColor(grade: string) {
  if (grade.includes('A+')) return 'bg-green-100 text-green-800';
  if (grade.includes('A')) return 'bg-blue-100 text-blue-800';
  if (grade.includes('B+')) return 'bg-yellow-100 text-yellow-800';
  if (grade.includes('B')) return 'bg-orange-100 text-orange-800';
  return 'bg-red-100 text-red-800';
}

export default function StudentResultsPage() {
  const student = useCurrentStudent();
  const results = useExamsStore((s) => s.results);
  const examTypes = useExamsStore((s) => s.examTypes);
  const batches = useAcademicStore((s) => s.classes);

  const myResults = student ? results.filter((r) => r.studentId === student.id) : [];
  const examsWithResults = examTypes.filter((e) => myResults.some((r) => r.examId === e.id));
  const batch = student ? batches.find((b) => b.classNumber === student.class && b.sections.includes(student.section)) : undefined;

  const handleDownload = () => {
    const rows = myResults.flatMap((r) => {
      const examName = examTypes.find((e) => e.id === r.examId)?.name ?? r.examId;
      return r.subjects.map((sub) => ({
        Exam: examName,
        Subject: sub.name,
        MaxMarks: sub.maxMarks,
        Obtained: sub.obtainedMarks,
        Grade: sub.grade,
      }));
    });
    if (rows.length === 0) {
      toast.error('No results to download');
      return;
    }
    downloadCsv(`${student?.name.replace(/\s+/g, '-') ?? 'student'}-report-card.csv`, rows);
    toast.success('Report downloaded');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Exam Results</h1>
          <p className="text-muted-foreground">View your examination performance</p>
        </div>
        <Button variant="outline" onClick={handleDownload}>
          <Download className="mr-2 h-4 w-4" />
          Download Report
        </Button>
      </div>

      {student && (
        <Card className="border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-cyan-50">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">Student scorecard</p>
              <p className="text-lg font-semibold">{student.name}</p>
              <p className="text-sm text-muted-foreground">ID: {student.id} · Batch: {batch?.name ?? `${student.class}-${student.section}`}</p>
            </div>
            <Badge variant="outline">{myResults.length} exam{myResults.length === 1 ? '' : 's'} published</Badge>
          </CardContent>
        </Card>
      )}

      {examsWithResults.length === 0 ? (
        <p className="text-sm text-muted-foreground">No exam results available yet.</p>
      ) : (
        <Tabs defaultValue={examsWithResults[0].id} className="space-y-4">
          <TabsList>
            {examsWithResults.map((exam) => (
              <TabsTrigger key={exam.id} value={exam.id}>
                {exam.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {examsWithResults.map((exam) => {
            const result = myResults.find((r) => r.examId === exam.id);
            if (!result) return null;
            return (
              <TabsContent key={exam.id} value={exam.id} className="space-y-4">
                <ResultCard result={result} examName={exam.name} />
              </TabsContent>
            );
          })}
        </Tabs>
      )}
    </div>
  );
}

function ResultCard({
  result,
  examName,
}: {
  result: ExamResult;
  examName: string;
}) {
  return (
    <>
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="px-4 pt-4 pb-4 text-center">
            <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-1" />
            <p className="text-2xl font-bold">{result.obtainedTotal}/{result.totalMarks}</p>
            <p className="text-xs text-muted-foreground">Total Marks</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4 text-center">
            <TrendingUp className="h-8 w-8 text-blue-500 mx-auto mb-1" />
            <p className="text-2xl font-bold">{result.percentage}%</p>
            <p className="text-xs text-muted-foreground">Percentage</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4 text-center">
            <Award className="h-8 w-8 text-purple-500 mx-auto mb-1" />
            <p className="text-2xl font-bold">#{result.rank}</p>
            <p className="text-xs text-muted-foreground">Class Rank</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4 text-center">
            <div className={`h-10 w-10 rounded-full mx-auto mb-1 flex items-center justify-center text-lg font-bold ${gradeColor(result.grade)}`}>
              {result.grade}
            </div>
            <p className="text-xs text-muted-foreground mt-2">Overall Grade</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{examName} - Subject-wise Marks</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead className="text-center">Max Marks</TableHead>
                <TableHead className="text-center">Obtained</TableHead>
                <TableHead className="text-center">Percentage</TableHead>
                <TableHead className="text-center">Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.subjects.map((sub) => (
                <TableRow key={sub.name}>
                  <TableCell className="font-medium">{sub.name}</TableCell>
                  <TableCell className="text-center">{sub.maxMarks}</TableCell>
                  <TableCell className="text-center font-semibold">{sub.obtainedMarks}</TableCell>
                  <TableCell className="text-center">
                    {((sub.obtainedMarks / sub.maxMarks) * 100).toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className={gradeColor(sub.grade)}>{sub.grade}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="font-bold bg-muted/50">
                <TableCell>Total</TableCell>
                <TableCell className="text-center">{result.totalMarks}</TableCell>
                <TableCell className="text-center">{result.obtainedTotal}</TableCell>
                <TableCell className="text-center">{result.percentage}%</TableCell>
                <TableCell className="text-center">
                  <Badge className={gradeColor(result.grade)}>{result.grade}</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
