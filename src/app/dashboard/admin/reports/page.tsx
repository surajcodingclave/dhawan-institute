'use client';

import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ClipboardCheck,
  IndianRupee,
  GraduationCap,
  Users,
  Bus,
  TrendingUp,
  Download,
  Gift,
} from 'lucide-react';
import { downloadCsv } from '@/lib/export';
import { useAttendanceStore } from '@/lib/stores/attendance-store';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useFamiliesStore } from '@/lib/stores/families-store';
import { useExamsStore } from '@/lib/stores/exams-store';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { useTransportStore } from '@/lib/stores/transport-store';
import { useStudentsStore } from '@/lib/stores/students-store';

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
    title: 'Attendance Report',
    description: 'Daily, weekly, and monthly attendance summaries for all classes. Includes absentee lists and trend analysis.',
    icon: ClipboardCheck,
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-100',
    source: 'attendance' as const,
  },
  {
    title: 'Fee Collection Report',
    description: 'Detailed fee collection status including paid, pending, partial payments, and concession details by class.',
    icon: IndianRupee,
    iconColor: 'text-green-600',
    iconBg: 'bg-green-100',
    source: 'fees' as const,
  },
  {
    title: 'Sibling & Family Fee Report',
    description: 'Multi-child family statements, sibling tuition concessions by order, combined dues, and family receipt audit trail.',
    icon: Gift,
    iconColor: 'text-emerald-600',
    iconBg: 'bg-emerald-100',
    source: 'families' as const,
  },
  {
    title: 'Academic Report',
    description: 'Exam results, grade distribution, class averages, subject-wise performance, and topper lists.',
    icon: GraduationCap,
    iconColor: 'text-purple-600',
    iconBg: 'bg-purple-100',
    source: 'exams' as const,
  },
  {
    title: 'Staff Report',
    description: 'Staff attendance, leave records, salary details, and department-wise strength analysis.',
    icon: Users,
    iconColor: 'text-orange-600',
    iconBg: 'bg-orange-100',
    source: 'staff' as const,
  },
  {
    title: 'Transport Report',
    description: 'Route-wise student counts, vehicle utilization, driver details, and trip logs.',
    icon: Bus,
    iconColor: 'text-cyan-600',
    iconBg: 'bg-cyan-100',
    source: 'transport' as const,
  },
  {
    title: 'Student Progress Report',
    description: 'Individual student academic progress tracking across multiple exams with trend graphs.',
    icon: TrendingUp,
    iconColor: 'text-pink-600',
    iconBg: 'bg-pink-100',
    source: 'students' as const,
  },
];

export default function ReportsPage() {
  const studentAttendance = useAttendanceStore((s) => s.studentAttendance);
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const families = useFamiliesStore((s) => s.families);
  const results = useExamsStore((s) => s.results);
  const teachers = useTeachersStore((s) => s.teachers);
  const routes = useTransportStore((s) => s.routes);
  const students = useStudentsStore((s) => s.students);

  const rowsFor = (source: (typeof reports)[number]['source']) => {
    if (source === 'attendance') return flattenRows(studentAttendance.map((r) => ({ ...r })));
    if (source === 'fees') return flattenRows(feeRecords.map((r) => ({ ...r })));
    if (source === 'families') return flattenRows(families.map((r) => ({ ...r })));
    if (source === 'exams') return flattenRows(results.map((r) => ({ ...r })));
    if (source === 'staff') return flattenRows(teachers.map((t) => ({ ...t, subjects: t.subjects.join('; ') })));
    if (source === 'transport') return flattenRows(routes.map((r) => ({ ...r, stops: r.stops.map((s) => s.name).join('; ') })));
    return flattenRows(students.map((s) => ({ ...s })));
  };

  const exportReport = (report: (typeof reports)[number]) => {
    const rows = rowsFor(report.source);
    if (rows.length === 0) {
      toast.error(`No data for ${report.title}`);
      return;
    }
    downloadCsv(`${report.title.toLowerCase().replace(/\s+/g, '-')}.csv`, rows);
    toast.success(`Downloaded ${report.title}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">Generate and download coaching centre reports</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reports.map((report) => {
          const Icon = report.icon;
          return (
            <Card key={report.title} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className={`h-10 w-10 rounded-lg ${report.iconBg} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${report.iconColor}`} />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{report.title}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-xs text-muted-foreground mb-4 flex-1">{report.description}</p>
                <Button variant="outline" className="w-full" onClick={() => exportReport(report)}>
                  <Download className="mr-2 h-4 w-4" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
