'use client';

import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useFinanceStore } from '@/lib/stores/finance-store';
import { downloadCsv } from '@/lib/export';
import {
  FileText,
  BarChart3,
  IndianRupee,
  Users,
  Receipt,
  Calculator,
  Download,
  Eye,
} from 'lucide-react';

const reports = [
  {
    title: 'Income Statement',
    description: 'Monthly/annual income and revenue report with fee collection, grants, and other income sources.',
    icon: BarChart3,
    iconColor: 'text-green-600',
    iconBg: 'bg-green-100',
    lastGenerated: '2026-03-31',
    format: 'PDF / Excel',
    kind: 'fees' as const,
  },
  {
    title: 'Balance Sheet',
    description: 'Assets, liabilities, and equity summary for the current financial year.',
    icon: Calculator,
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-100',
    lastGenerated: '2026-03-31',
    format: 'PDF',
    kind: 'both' as const,
  },
  {
    title: 'Fee Collection Report',
    description: 'Detailed class-wise and student-wise fee collection status with pending amounts.',
    icon: IndianRupee,
    iconColor: 'text-purple-600',
    iconBg: 'bg-purple-100',
    lastGenerated: '2026-04-01',
    format: 'PDF / Excel',
    kind: 'fees' as const,
  },
  {
    title: 'Payroll Summary',
    description: 'Monthly payroll breakdown with salary, deductions, EPF, TDS, and net pay details.',
    icon: Users,
    iconColor: 'text-orange-600',
    iconBg: 'bg-orange-100',
    lastGenerated: '2026-03-28',
    format: 'PDF / Excel',
    kind: 'payroll' as const,
  },
  {
    title: 'Expense Report',
    description: 'Category-wise expense analysis with vendor payments and budget utilization.',
    icon: Receipt,
    iconColor: 'text-red-600',
    iconBg: 'bg-red-100',
    lastGenerated: '2026-03-30',
    format: 'PDF / Excel',
    kind: 'expenses' as const,
  },
  {
    title: 'GST Report',
    description: 'GST filing report with input/output tax, IGST, CGST, and SGST breakdowns.',
    icon: FileText,
    iconColor: 'text-teal-600',
    iconBg: 'bg-teal-100',
    lastGenerated: '2026-03-31',
    format: 'PDF',
    kind: 'fees' as const,
  },
];

export default function FinancialReportsPage() {
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const expenses = useFinanceStore((s) => s.expenses);
  const payrollRuns = useFinanceStore((s) => s.payrollRuns);

  const downloadReport = (title: string, kind: 'fees' | 'expenses' | 'payroll' | 'both') => {
    if (kind === 'expenses') {
      downloadCsv(
        'expenses.csv',
        expenses.map((e) => ({
          id: e.id,
          date: e.date,
          category: e.category,
          description: e.description,
          amount: e.amount,
          vendor: e.vendor,
          status: e.status,
        }))
      );
    } else if (kind === 'payroll') {
      downloadCsv(
        'payroll-runs.csv',
        payrollRuns.map((p) => ({
          id: p.id,
          month: p.month,
          year: p.year,
          processedAt: p.processedAt,
          employeeCount: p.employeeCount,
          totalNet: p.totalNet,
          status: p.status,
        }))
      );
    } else if (kind === 'both') {
      downloadCsv('fees.csv', feeRecords.map(feeRow));
      downloadCsv(
        'expenses.csv',
        expenses.map((e) => ({
          id: e.id,
          date: e.date,
          category: e.category,
          description: e.description,
          amount: e.amount,
          vendor: e.vendor,
          status: e.status,
        }))
      );
    } else {
      downloadCsv('fees.csv', feeRecords.map(feeRow));
    }
    toast.success(`${title} downloaded`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Financial Reports</h2>
        <p className="text-muted-foreground">Generate and download financial reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                    <CardTitle className="text-base">{report.title}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">{report.description}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0 mt-auto">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                  <span>Last generated: {report.lastGenerated}</span>
                  <Badge variant="secondary" className="text-xs">{report.format}</Badge>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => downloadReport(report.title, report.kind)}
                  >
                    <Eye className="h-3.5 w-3.5 mr-1" />
                    Generate
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => downloadReport(report.title, report.kind)}
                  >
                    <Download className="h-3.5 w-3.5 mr-1" />
                    Download
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function feeRow(r: { id: string; studentId: string; studentName: string; class: number; section: string; amount: number; paid: number; due: number; status: string; paymentDate: string | null; paymentMode: string | null; receiptNo: string | null }) {
  return {
    id: r.id,
    studentId: r.studentId,
    studentName: r.studentName,
    class: r.class,
    section: r.section,
    amount: r.amount,
    paid: r.paid,
    due: r.due,
    status: r.status,
    paymentDate: r.paymentDate ?? '',
    paymentMode: r.paymentMode ?? '',
    receiptNo: r.receiptNo ?? '',
  };
}
