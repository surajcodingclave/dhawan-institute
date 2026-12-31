'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useCurrentFamily } from '@/hooks/use-current-records';
import { useExamsStore } from '@/lib/stores/exams-store';
import { downloadCsv } from '@/lib/export';
import { toast } from 'sonner';
import { Download, TrendingUp, TrendingDown, Trophy, Award } from 'lucide-react';

function gradeColor(grade: string) {
  if (grade.includes('A+')) return 'bg-green-100 text-green-800';
  if (grade.includes('A')) return 'bg-blue-100 text-blue-800';
  if (grade.includes('B+')) return 'bg-yellow-100 text-yellow-800';
  if (grade.includes('B')) return 'bg-orange-100 text-orange-800';
  return 'bg-red-100 text-red-800';
}

export default function ParentAcademicsPage() {
  const { children } = useCurrentFamily();
  const results = useExamsStore((s) => s.results);
  const examTypes = useExamsStore((s) => s.examTypes);
  const [selectedId, setSelectedId] = useState(children[0]?.id ?? '');
  const child = children.find((c) => c.id === selectedId) ?? children[0];

  const childResults = child ? results.filter((r) => r.studentId === child.id) : [];
  const [selectedExam, setSelectedExam] = useState('');
  const halfYearlyResult = childResults.find((r) => r.examId === selectedExam) ?? childResults[childResults.length - 1];
  const examName = halfYearlyResult
    ? examTypes.find((e) => e.id === halfYearlyResult.examId)?.name ?? 'Examination'
    : '';

  const strongest = halfYearlyResult?.subjects.reduce((a, b) =>
    a.obtainedMarks > b.obtainedMarks ? a : b
  );
  const weakest = halfYearlyResult?.subjects.reduce((a, b) =>
    a.obtainedMarks < b.obtainedMarks ? a : b
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Academic Performance</h1>
          <p className="text-muted-foreground">
            {child ? `${child.name}'s exam results and analysis` : 'No child linked'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {children.length > 1 && (
            <Select value={selectedId} onValueChange={(v) => v && setSelectedId(v)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select child" />
              </SelectTrigger>
              <SelectContent>
                {children.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button
            variant="outline"
            onClick={() => {
              if (!halfYearlyResult || !child) {
                toast.error('No result to download');
                return;
              }
              downloadCsv(`${child.name.replace(/\s+/g, '-')}-report-card.csv`, halfYearlyResult.subjects.map((sub) => ({
                Subject: sub.name,
                MaxMarks: sub.maxMarks,
                Obtained: sub.obtainedMarks,
                Grade: sub.grade,
              })));
              toast.success('Report card downloaded');
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            Download Report Card
          </Button>
        </div>
      </div>

      {!!childResults.length && <div className="space-y-2"><p className="text-sm font-medium">Examination scorecard</p><Select items={childResults.map((r) => ({ value: r.examId, label: examTypes.find((e) => e.id === r.examId)?.name ?? r.examId }))} value={halfYearlyResult?.examId ?? ''} onValueChange={(value) => value && setSelectedExam(value)}><SelectTrigger className="w-full sm:w-72"><SelectValue placeholder="Select examination" /></SelectTrigger><SelectContent>{childResults.map((r) => <SelectItem key={r.examId} value={r.examId}>{examTypes.find((e) => e.id === r.examId)?.name ?? r.examId}</SelectItem>)}</SelectContent></Select></div>}
      {!halfYearlyResult ? (
        <p className="text-sm text-muted-foreground">No exam results available for this child.</p>
      ) : (
        <>
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="px-4 pt-4 pb-4 text-center">
            <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-1" />
            <p className="text-2xl font-bold">{halfYearlyResult.percentage}%</p>
            <p className="text-xs text-muted-foreground">Overall Percentage</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4 text-center">
            <Award className="h-8 w-8 text-purple-500 mx-auto mb-1" />
            <p className="text-2xl font-bold">#{halfYearlyResult.rank}</p>
            <p className="text-xs text-muted-foreground">Class Rank</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4 text-center">
            <TrendingUp className="h-8 w-8 text-green-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-green-600">{strongest?.name}</p>
            <p className="text-xs text-muted-foreground">Strongest ({strongest?.obtainedMarks}/{strongest?.maxMarks})</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4 text-center">
            <TrendingDown className="h-8 w-8 text-red-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-red-600">{weakest?.name}</p>
            <p className="text-xs text-muted-foreground">Needs Work ({weakest?.obtainedMarks}/{weakest?.maxMarks})</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{examName} - Subject-wise Results</CardTitle>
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
              {halfYearlyResult.subjects.map((sub) => (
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
                <TableCell className="text-center">{halfYearlyResult.totalMarks}</TableCell>
                <TableCell className="text-center">{halfYearlyResult.obtainedTotal}</TableCell>
                <TableCell className="text-center">{halfYearlyResult.percentage}%</TableCell>
                <TableCell className="text-center">
                  <Badge className={gradeColor(halfYearlyResult.grade)}>{halfYearlyResult.grade}</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Subject Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {halfYearlyResult.subjects.map((sub) => {
              const pct = (sub.obtainedMarks / sub.maxMarks) * 100;
              return (
                <div key={sub.name} className="flex items-center gap-4">
                  <span className="text-sm font-medium w-32 shrink-0">{sub.name}</span>
                  <div className="flex-1 h-6 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 90
                          ? 'bg-green-500'
                          : pct >= 75
                          ? 'bg-blue-500'
                          : pct >= 60
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold w-14 text-right">{pct.toFixed(0)}%</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
        </>
      )}
    </div>
  );
}
