'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatCard } from '@/components/dashboard/stat-card';
import { useExamsStore } from '@/lib/stores/exams-store';
import { useBatches } from '@/hooks/use-batches';
import { useStudentsStore } from '@/lib/stores/students-store';
import { BookOpen, Trophy, TrendingUp, Award } from 'lucide-react';

function getStatusBadge(status: string) {
  switch (status) {
    case 'Completed':
      return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Completed</Badge>;
    case 'Ongoing':
      return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">Ongoing</Badge>;
    case 'Upcoming':
      return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">Upcoming</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

export default function AcademicsPage() {
  const examTypes = useExamsStore((s) => s.examTypes);
  const results = useExamsStore((s) => s.results);
  const batches = useBatches();
  const students = useStudentsStore((s) => s.students);

  const classToppers = (() => {
    const topperMap = new Map<number, (typeof results)[0]>();
    results.forEach((r) => {
      const existing = topperMap.get(r.class);
      if (!existing || r.percentage > existing.percentage) {
        topperMap.set(r.class, r);
      }
    });
    return Array.from(topperMap.values()).sort((a, b) => b.class - a.class);
  })();

  const avgPercentage = results.length
    ? Math.round((results.reduce((sum, r) => sum + r.percentage, 0) / results.length) * 10) / 10
    : 0;
  const passCount = results.filter((r) => r.percentage >= 33).length;
  const passPercentage = results.length ? Math.round((passCount / results.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Academics</h1>
        <p className="text-muted-foreground">Exam schedules, results, and academic performance</p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Exams" value={examTypes.length} change="This session" icon={BookOpen} iconColor="text-blue-600" iconBg="bg-blue-100" />
        <StatCard title="Pass Rate" value={`${passPercentage}%`} change="All exams combined" changeType="positive" icon={Trophy} iconColor="text-green-600" iconBg="bg-green-100" />
        <StatCard title="Avg Marks" value={`${avgPercentage}%`} change="Across all classes" icon={TrendingUp} iconColor="text-purple-600" iconBg="bg-purple-100" />
        <StatCard title="Class Toppers" value={classToppers.length} change="Half Yearly / Pre-Board" icon={Award} iconColor="text-orange-600" iconBg="bg-orange-100" />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Configured Batches & Subjects</CardTitle></CardHeader>
        <CardContent><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{batches.map((batch) => <div key={batch.id} className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-4"><div className="flex items-center justify-between"><div><p className="text-xs uppercase tracking-wide text-indigo-600">Batch {batch.classNumber}</p><h3 className="font-semibold">{batch.name}</h3></div><Badge variant="secondary">{students.filter((student) => student.class === batch.classNumber).length} students</Badge></div><div className="mt-3 flex flex-wrap gap-1.5">{(batch.subjects || []).map((subject) => <Badge key={subject} className="bg-white text-indigo-700" variant="outline">{subject}</Badge>)}</div><p className="mt-3 text-xs text-slate-500">Sections: {batch.sections.join(', ')} · Fee: {batch.fee === undefined ? 'Not set' : `₹${batch.fee.toLocaleString('en-IN')}`}</p></div>)}{!batches.length && <p className="text-sm text-slate-500">No batches configured yet.</p>}</div></CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Exam Schedule (Session 2025-26)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Exam Name</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {examTypes.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="font-medium">{e.name}</TableCell>
                    <TableCell>
                      {new Date(e.startDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </TableCell>
                    <TableCell>
                      {new Date(e.endDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </TableCell>
                    <TableCell className="text-center">{getStatusBadge(e.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Results Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: 'A+ (90%+)', count: results.filter((r) => r.percentage >= 90).length, color: 'bg-green-500' },
              { label: 'A (80-89%)', count: results.filter((r) => r.percentage >= 80 && r.percentage < 90).length, color: 'bg-blue-500' },
              { label: 'B+ (70-79%)', count: results.filter((r) => r.percentage >= 70 && r.percentage < 80).length, color: 'bg-yellow-500' },
              { label: 'B (60-69%)', count: results.filter((r) => r.percentage >= 60 && r.percentage < 70).length, color: 'bg-orange-500' },
              { label: 'Below 60%', count: results.filter((r) => r.percentage < 60).length, color: 'bg-red-500' },
            ].map((g) => (
              <div key={g.label} className="flex items-center gap-3">
                <span className="text-sm w-24 shrink-0">{g.label}</span>
                <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${g.color}`}
                    style={{ width: `${results.length ? (g.count / results.length) * 100 : 0}%` }}
                  />
                </div>
                <span className="text-sm font-semibold w-8 text-right">{g.count}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Trophy className="h-4 w-4 text-yellow-500" />
              Class Toppers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {classToppers.map((t) => (
                <div key={t.studentId} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center shrink-0">
                    <Award className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold">{t.studentName}</p>
                    <p className="text-xs text-muted-foreground">
                      Class {t.class}-{t.section} | Rank #{t.rank}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-600">{t.percentage}%</p>
                    <p className="text-xs text-muted-foreground">{t.obtainedTotal}/{t.totalMarks}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
