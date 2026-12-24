'use client';

import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, Users, Building2, IndianRupee, CalendarCheck, FileText, Download, Play } from 'lucide-react';
import { downloadCsv } from '@/lib/export';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useUsersStore } from '@/lib/stores/users-store';

function flattenRows(rows: Record<string, unknown>[]): Record<string, unknown>[] {
  return rows.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join('; ') : value && typeof value === 'object' ? JSON.stringify(value) : value,
      ])
    )
  );
}

const reports = [
  {
    id: 'usage',
    title: 'System Usage Report',
    description: 'Active users, login frequency, module usage statistics, and peak usage times across all coaching centres.',
    icon: BarChart3,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    source: 'users' as const,
  },
  {
    id: 'activity',
    title: 'User Activity Report',
    description: 'Detailed user activity logs, session durations, and feature usage patterns by role and centre.',
    icon: Users,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    source: 'users' as const,
  },
  {
    id: 'schools',
    title: 'Coaching Performance Report',
    description: 'Academic results comparison, pass percentages, topper lists, and performance trends across campuses.',
    icon: Building2,
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    source: 'students' as const,
  },
  {
    id: 'finance',
    title: 'Financial Overview Report',
    description: 'Fee collection summary, pending dues, revenue trends, expense breakdowns, and financial projections.',
    icon: IndianRupee,
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    source: 'fees' as const,
  },
  {
    id: 'attendance',
    title: 'Attendance Analytics Report',
    description: 'Student and staff attendance rates, class-wise breakdowns, absentee patterns, and monthly trends.',
    icon: CalendarCheck,
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
    source: 'attendance' as const,
  },
  {
    id: 'exams',
    title: 'Exam Analytics Report',
    description: 'Subject-wise performance analysis, grade distributions, difficulty levels, and improvement tracking.',
    icon: FileText,
    iconBg: 'bg-teal-100',
    iconColor: 'text-teal-600',
    source: 'students' as const,
  },
];

export default function ReportsPage() {
  const students = useStudentsStore((s) => s.students);
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const users = useUsersStore((s) => s.users);

  const rowsFor = (source: (typeof reports)[number]['source']) => {
    if (source === 'users') return flattenRows(users.map((u) => ({ ...u })));
    if (source === 'fees') return flattenRows(feeRecords.map((r) => ({ ...r })));
    if (source === 'attendance') return flattenRows(studentAttendance.map((r) => ({ ...r })));
    return flattenRows(students.map((s) => ({ ...s })));
  };

  const filenameFor = (title: string) => `${title.toLowerCase().replace(/\s+/g, '-')}.csv`;

  const exportReport = (report: (typeof reports)[number]) => {
    const rows = rowsFor(report.source);
    if (rows.length === 0) {
      toast.error(`No data for ${report.title}`);
      return;
    }
    downloadCsv(filenameFor(report.title), rows);
    toast.success(`Downloaded ${report.title}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-muted-foreground">Generate and download system reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.id}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg ${report.iconBg} flex items-center justify-center`}>
                  <report.icon className={`h-5 w-5 ${report.iconColor}`} />
                </div>
                <CardTitle className="text-base">{report.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{report.description}</p>
              <div className="flex gap-2">
                <Button className="flex-1" size="sm" onClick={() => exportReport(report)}>
                  <Play className="h-3.5 w-3.5 mr-1" />
                  Generate
                </Button>
                <Button variant="outline" size="sm" onClick={() => exportReport(report)}>
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
