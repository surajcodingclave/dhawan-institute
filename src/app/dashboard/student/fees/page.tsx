'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useFeesStore } from '@/lib/stores/fees-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { formatINR } from '@/lib/selectors';
import { toast } from 'sonner';
import { CURRENT_BILLING_MONTH, CURRENT_DUE_DATE } from '@/data/fees';
import { IndianRupee, CreditCard, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';

function formatDueDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function StudentFeesPage() {
  const student = useCurrentStudent();
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const feeStructure = useFeesStore((s) => s.feeStructure);
  const collectFee = useFeesStore((s) => s.collectFee);
  const batches = useAcademicStore((s) => s.classes);

  const record = student ? feeRecords.find((r) => r.studentId === student.id) : undefined;
  const structure = record
    ? feeStructure.find((f) => f.class === record.class)
    : student
      ? feeStructure.find((f) => f.class === student.class)
      : undefined;

  if (!student) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Monthly Fee</h1>
        <p className="text-muted-foreground">No fee record found for this student.</p>
      </div>
    );
  }

  const batch = batches.find((item) => item.classNumber === student.class && item.sections.includes(student.section));
  const fallbackAmount = batch?.fee ? Math.round(batch.fee / 12) : structure?.monthly ?? 0;
  const effectiveRecord = record ?? { id: '', studentId: student.id, studentName: student.name, class: student.class, section: student.section, amount: fallbackAmount, paid: 0, due: fallbackAmount, status: 'Pending' as const, dueDate: CURRENT_DUE_DATE, billingMonth: CURRENT_BILLING_MONTH, paymentDate: undefined, receiptNo: undefined };
  const monthlyFee = effectiveRecord.amount;
  const annualFee = structure?.totalAnnual ?? (batch?.fee ?? monthlyFee * 12);
  const billingMonth = effectiveRecord.billingMonth || CURRENT_BILLING_MONTH;
  const dueDate = effectiveRecord.dueDate || CURRENT_DUE_DATE;
  const paidPercentage = effectiveRecord.amount > 0 ? Math.round((effectiveRecord.paid / effectiveRecord.amount) * 1000) / 10 : 0;

  const monthlyHistory = [{
    month: billingMonth, amount: effectiveRecord.amount, paid: effectiveRecord.paid, due: effectiveRecord.due,
    status: effectiveRecord.status === 'Paid' ? ('Paid' as const) : effectiveRecord.due > 0 ? ('Due' as const) : ('Partial' as const),
    date: effectiveRecord.paymentDate, receipt: effectiveRecord.receiptNo,
  }];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Monthly Fee — {billingMonth}
          </h1>
          <p className="text-muted-foreground">
            Batch {batch?.name ?? `${student.class}-${student.section}`} · Due {formatDueDate(dueDate)}
          </p>
        </div>
        {record && effectiveRecord.due > 0 ? (
          <Button
            size="lg"
            onClick={() => {
              collectFee(effectiveRecord.id, effectiveRecord.due, 'Online');
              toast.success(`Paid ${formatINR(effectiveRecord.due)} online`);
            }}
          >
            <CreditCard className="mr-2 h-4 w-4" />
            Pay Now — {formatINR(effectiveRecord.due)}
          </Button>
        ) : (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 text-sm px-3 py-1.5">
            <CheckCircle2 className="h-4 w-4 mr-1.5" />
            Paid for {billingMonth}
          </Badge>
        )}
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Total Course Fee</p>
                <p className="text-2xl font-bold">{formatINR(annualFee || monthlyFee)}</p>
                <p className="text-xs text-muted-foreground">
                  Annual {formatINR(annualFee)} (×12)
                </p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <IndianRupee className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Total Paid</p>
                <p className="text-2xl font-bold text-green-600">{formatINR(effectiveRecord.paid)}</p>
                <p className="text-xs text-muted-foreground">{paidPercentage}% of monthly fee</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className={effectiveRecord.due > 0 ? 'border-red-200' : undefined}>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Balance Due</p>
                <p className={`text-2xl font-bold ${effectiveRecord.due > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatINR(effectiveRecord.due)}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Due {formatDueDate(dueDate)}
                </p>
              </div>
              <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${effectiveRecord.due > 0 ? 'bg-red-100' : 'bg-green-100'}`}>
                {effectiveRecord.due > 0 ? (
                  <AlertCircle className="h-6 w-6 text-red-600" />
                ) : (
                  <IndianRupee className="h-6 w-6 text-green-600" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">{billingMonth} payment progress</span>
            <span className="text-sm font-bold">{paidPercentage}%</span>
          </div>
          <Progress value={paidPercentage} className="h-3" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Monthly Payment History</CardTitle>
          <CardDescription>Session 2025-26 · monthly installments</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Billing Month</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Paid</TableHead>
                <TableHead className="text-right">Due</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead>Payment Date</TableHead>
                <TableHead>Receipt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthlyHistory.map((m) => (
                <TableRow key={m.month} className={m.month === billingMonth ? 'bg-muted/40' : undefined}>
                  <TableCell className="font-medium">
                    {m.month}
                    {m.month === billingMonth && (
                      <Badge variant="secondary" className="ml-2 font-normal text-xs">
                        Current
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">{formatINR(m.amount)}</TableCell>
                  <TableCell className="text-right text-green-600">
                    {formatINR(m.paid)}
                  </TableCell>
                  <TableCell className="text-right">
                    {m.due > 0 ? (
                      <span className="text-red-600 font-medium">{formatINR(m.due)}</span>
                    ) : (
                      formatINR(0)
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      className={
                        m.status === 'Paid'
                          ? 'bg-green-100 text-green-700 hover:bg-green-100'
                          : undefined
                      }
                      variant={m.status === 'Due' ? 'destructive' : 'secondary'}
                    >
                      {m.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{m.date ?? '—'}</TableCell>
                  <TableCell className="text-xs">{m.receipt ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
