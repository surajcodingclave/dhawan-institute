'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useCurrentFamily } from '@/hooks/use-current-records';
import { useFeesStore } from '@/lib/stores/fees-store';
import { familyFeeSummary, formatINR, calculateSiblingFeeFromStructure } from '@/lib/selectors';
import { downloadCsv } from '@/lib/export';
import { toast } from 'sonner';
import { getSiblingOrderLabel } from '@/data/families';
import { CURRENT_BILLING_MONTH, CURRENT_DUE_DATE } from '@/data/fees';
import {
  IndianRupee,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Receipt,
  Gift,
  Calendar,
} from 'lucide-react';

function formatDueDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function ParentFeesPage() {
  const { family, children } = useCurrentFamily();
  const feeRecords = useFeesStore((s) => s.feeRecords);
  const feeStructure = useFeesStore((s) => s.feeStructure);
  const familyPayments = useFeesStore((s) => s.familyPayments);
  const collectFamilyFees = useFeesStore((s) => s.collectFamilyFees);

  const summary = family ? familyFeeSummary(family, children, feeRecords) : null;
  const familyPayment = family
    ? familyPayments.find((p) => p.familyId === family.id)
    : undefined;

  if (!family || !summary) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Monthly Fee</h1>
        <p className="text-muted-foreground">No family fee record found.</p>
      </div>
    );
  }

  const dueDate = summary.records[0]?.dueDate ?? CURRENT_DUE_DATE;
  const billingMonth = summary.records[0]?.billingMonth ?? CURRENT_BILLING_MONTH;

  const annualGross = summary.children.reduce(
    (s, c) => s + calculateSiblingFeeFromStructure(feeStructure.find((f) => f.class === c.class), c.siblingOrder).grossAnnual,
    0
  );
  const annualDiscount = summary.children.reduce(
    (s, c) => s + calculateSiblingFeeFromStructure(feeStructure.find((f) => f.class === c.class), c.siblingOrder).discountAnnual,
    0
  );
  const annualNet = annualGross - annualDiscount;
  const monthPaidPct =
    summary.netAmount > 0 ? Math.round((summary.paid / summary.netAmount) * 1000) / 10 : 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Monthly Fee — {billingMonth}
          </h1>
          <p className="text-muted-foreground">
            Combined fees for all {summary.childCount} children · Due {formatDueDate(dueDate)}
          </p>
        </div>
        {summary.due > 0 ? (
          <Button
            size="lg"
            onClick={() => {
              const dueIds = summary.records.filter((r) => r.due > 0).map((r) => r.id);
              collectFamilyFees(
                family.id,
                family.primaryContact,
                dueIds,
                summary.due,
                'Online',
                'Parent portal — combined sibling fees'
              );
              toast.success(`Paid ${formatINR(summary.due)} for all children`);
            }}
          >
            <CreditCard className="mr-2 h-4 w-4" />
            Pay All — {formatINR(summary.due)}
          </Button>
        ) : (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100 text-sm px-3 py-1.5">
            <CheckCircle2 className="h-4 w-4 mr-1.5" />
            All siblings paid for {billingMonth}
          </Badge>
        )}
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Family Total (This Month)</p>
                <p className="text-2xl font-bold">{formatINR(summary.netAmount)}</p>
                <p className="text-xs text-muted-foreground">
                  Gross {formatINR(summary.grossAmount)}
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
                <p className="text-xs font-medium text-muted-foreground">Sibling Savings (This Month)</p>
                <p className="text-2xl font-bold text-emerald-600">{formatINR(summary.totalDiscount)}</p>
                <p className="text-xs text-muted-foreground">
                  ~{formatINR(annualDiscount)} / year
                </p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Gift className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Paid This Month</p>
                <p className="text-2xl font-bold text-green-600">{formatINR(summary.paid)}</p>
                <p className="text-xs text-muted-foreground">{monthPaidPct}% of monthly total</p>
              </div>
              <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className={summary.due > 0 ? 'border-red-200' : undefined}>
          <CardContent className="px-4 pt-4 pb-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Balance Due</p>
                <p className={`text-2xl font-bold ${summary.due > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatINR(summary.due)}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Due {formatDueDate(dueDate)}
                </p>
              </div>
              <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${summary.due > 0 ? 'bg-red-100' : 'bg-green-100'}`}>
                {summary.due > 0 ? (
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
            <span className="text-sm font-bold">{monthPaidPct}%</span>
          </div>
          <Progress value={monthPaidPct} className="h-3" />
          <p className="text-xs text-muted-foreground mt-2">
            Annual projection (×12): net {formatINR(annualNet)} · sibling savings {formatINR(annualDiscount)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Per-Child Monthly Breakdown</CardTitle>
          <CardDescription>
            Sibling order determines tuition concession — 1st child full fee, 2nd 15%, 3rd 25%
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Child</TableHead>
                <TableHead>Sibling Order</TableHead>
                <TableHead className="text-right">Gross</TableHead>
                <TableHead className="text-right">Concession</TableHead>
                <TableHead className="text-right">Net Payable</TableHead>
                <TableHead className="text-right">Paid</TableHead>
                <TableHead className="text-right">Due</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {summary.records.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <p className="font-medium">{r.studentName}</p>
                    <p className="text-xs text-muted-foreground">
                      Class {r.class}-{r.section}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-normal">
                      {getSiblingOrderLabel(r.siblingOrder)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{formatINR(r.grossAmount)}</TableCell>
                  <TableCell className="text-right text-emerald-600">
                    {r.discountAmount > 0 ? (
                      <span>
                        −{formatINR(r.discountAmount)}
                        <span className="text-xs text-muted-foreground ml-1">({r.discountPercent}%)</span>
                      </span>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatINR(r.amount)}</TableCell>
                  <TableCell className="text-right text-green-600">{formatINR(r.paid)}</TableCell>
                  <TableCell className="text-right">
                    {r.due > 0 ? (
                      <span className="text-red-600 font-medium">{formatINR(r.due)}</span>
                    ) : (
                      formatINR(0)
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge
                      className={
                        r.status === 'Paid'
                          ? 'bg-green-100 text-green-700 hover:bg-green-100'
                          : r.status === 'Partial'
                            ? 'bg-amber-100 text-amber-800 hover:bg-amber-100'
                            : undefined
                      }
                      variant={r.status === 'Pending' ? 'destructive' : 'secondary'}
                    >
                      {r.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-muted/40">
                <TableCell colSpan={2} className="font-semibold">
                  Family Total — {billingMonth}
                </TableCell>
                <TableCell className="text-right font-semibold">{formatINR(summary.grossAmount)}</TableCell>
                <TableCell className="text-right font-semibold text-emerald-600">
                  −{formatINR(summary.totalDiscount)}
                </TableCell>
                <TableCell className="text-right font-semibold">{formatINR(summary.netAmount)}</TableCell>
                <TableCell className="text-right font-semibold text-green-600">{formatINR(summary.paid)}</TableCell>
                <TableCell className="text-right font-semibold text-red-600">{formatINR(summary.due)}</TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {familyPayment && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Receipt className="h-4 w-4" />
              Combined Payment History
            </CardTitle>
            <CardDescription>{familyPayment.billingMonth}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-sm font-medium">{familyPayment.remarks}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {familyPayment.paymentDate} · {familyPayment.paymentMode} · Receipt:{' '}
                  {familyPayment.receiptNo}
                </p>
                <p className="text-xs text-muted-foreground">
                  Covered: {summary.children.map((c) => c.name.split(' ')[0]).join(', ')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">{formatINR(familyPayment.amount)}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    downloadCsv(`${familyPayment.receiptNo}.csv`, [{
                      Receipt: familyPayment.receiptNo,
                      Family: family.primaryContact,
                      Amount: familyPayment.amount,
                      Mode: familyPayment.paymentMode,
                      Date: familyPayment.paymentDate,
                      Remarks: familyPayment.remarks,
                    }]);
                    toast.success('Receipt downloaded');
                  }}
                >
                  Download Receipt
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
